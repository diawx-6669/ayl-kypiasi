import * as THREE from 'three';
import { batchScenery, disposeTree, SettlementScene } from './SettlementScene';
import type { Layout } from '../shared/settlement';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export type Marker = { poi: string; color: string; id: string; locked?: boolean };

/** Camera stops. `pos` is relative to the POI (in three.js Y-up space), `look` nudges the target. */
export type Stop = { poi: string; pos: [number, number, number]; look?: [number, number, number] };

export const STOPS: Stop[] = [
  { poi: 'poi_school', pos: [4.4, 4.6, 8.6], look: [0, 0.3, 0] },
  { poi: 'poi_bus', pos: [6.2, 3.6, 6.0], look: [0.8, 0, 0] },
  { poi: 'poi_bridge', pos: [-6.0, 4.0, 5.8] },
  { poi: 'poi_house', pos: [4.8, 4.2, 6.6] },
];

const lerp = THREE.MathUtils.lerp;
const ease = (t: number) => t * t * (3 - 2 * t);

/** Phones, tablets and weak laptops: no shadows, no bloom, lower resolution, 30 fps. */
export function isLite() {
  const nav = navigator as Navigator & { deviceMemory?: number };
  return matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 700 ||
    (nav.deviceMemory !== undefined && nav.deviceMemory <= 4) || (navigator.hardwareConcurrency || 8) <= 4;
}

export function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export class AulScene {
  renderer: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(34, 1, 0.1, 200);
  composer?: EffectComposer;
  pois: Record<string, THREE.Vector3> = {};
  pins: THREE.Object3D[] = [];
  thread?: THREE.Mesh;
  threadCount = 0;
  mountains?: THREE.Object3D;
  stars?: THREE.Points;
  water?: THREE.Mesh;
  bus?: THREE.Object3D;
  ready = false;
  running = true;
  /** 0 = hero orbit, 0..1 inside the investigation (stops), >1 = pull back */
  tour = -1;
  threadProgress = 0.08;
  mouse = new THREE.Vector2();
  private mouseS = new THREE.Vector2();
  private camPos = new THREE.Vector3(18, 12, 22);
  private camLook = new THREE.Vector3(0, 0, 0);
  private elapsed = 0;
  private lastTick = 0;
  private disposed = false;
  private sceneObserver?: ResizeObserver;
  private settlement?: SettlementScene;
  private dragStart?: { x: number; y: number };
  private dragged = false;
  private readonly lowMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private cameraFlight?: { start: THREE.Vector3; look: THREE.Vector3; elapsed: number; duration: number };
  private frameCost = 0;
  private sampleCount = 0;
  private baseDpr = 1;
  private readonly projectPoint = new THREE.Vector3();
  private raf = 0;
  private small: boolean;
  readonly lite: boolean;
  private visible = true;
  private io?: IntersectionObserver;
  private lastFrame = 0;
  private lastW = 0;
  onReady?: () => void;
  onFrame?: (s: AulScene) => void;

  mode: 'site' | 'game';
  controls?: OrbitControls;
  markers: THREE.Object3D[] = [];
  onPick?: (id: string) => void;
  hovered: string | null = null;
  private offX = 0;
  withThread = true;
  private focusPos: THREE.Vector3 | null = null;
  private focusLook: THREE.Vector3 | null = null;
  heroShift = -0.16;
  private ray = new THREE.Raycaster();

  constructor(private canvas: HTMLCanvasElement, opts: { mode?: 'site' | 'game'; thread?: boolean } = {}) {
    this.withThread = opts.thread !== false;
    this.mode = opts.mode || 'site';
    this.small = Math.min(innerWidth, innerHeight) < 700;
    this.lite = isLite();
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !this.lite, powerPreference: this.lite ? 'default' : 'high-performance' });
    this.baseDpr = Math.min(devicePixelRatio || 1, this.lite ? 1 : 1.5);
    this.renderer.setPixelRatio(this.baseDpr);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = !this.lite;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    const palette = getComputedStyle(canvas);
    const night = new THREE.Color(palette.getPropertyValue('--night').trim() || '#0b1720');
    const ice = new THREE.Color(palette.getPropertyValue('--ice').trim() || '#a9d4ff');
    this.scene.background = night;
    this.scene.fog = new THREE.Fog(night, 27, 63);

    const hemi = new THREE.HemisphereLight(ice, '#674d46', 1.62);
    this.scene.add(hemi);
    const moon = new THREE.DirectionalLight('#c7dbff', 2.34);
    moon.position.set(-14, 22, -10);
    moon.castShadow = !this.lite;
    moon.shadow.mapSize.set(this.small ? 1024 : 2048, this.small ? 1024 : 2048);
    const sc = moon.shadow.camera;
    sc.left = -14; sc.right = 14; sc.top = 14; sc.bottom = -14; sc.near = 1; sc.far = 60;
    moon.shadow.bias = -0.0008;
    moon.shadow.normalBias = 0.027;
    moon.shadow.radius = 3.5;
    this.scene.add(moon);
    const warm = new THREE.DirectionalLight('#ffc488', 0.64);
    warm.position.set(12, 6, 14);
    this.scene.add(warm);

    this.addSky();
    this.resize();
    this.renderer.setClearColor(night);

    if (!this.lite) {
      const composer = new EffectComposer(this.renderer);
      composer.addPass(new RenderPass(this.scene, this.camera));
      composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.55, 0.5, 0.9));
      composer.addPass(new OutputPass());
      this.composer = composer;
    }
    this.sceneObserver = new ResizeObserver(this.resize);
    this.sceneObserver.observe(canvas);
    addEventListener('resize', this.resize);
    addEventListener('pointermove', this.onPointer, { passive: true });
    // stop drawing when the canvas is scrolled away or the tab is hidden
    this.io = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; }, { rootMargin: '80px' });
    this.io.observe(canvas);
  }

  private addSky() {
    // stars on a dome
    const N = this.lite ? 500 : 1400;
    const p = new Float32Array(N * 3);
    const s = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const u = Math.random() * Math.PI * 2;
      const v = Math.random() * 0.48 * Math.PI + 0.04;
      const r = 70;
      p[i * 3] = Math.cos(u) * Math.cos(v) * r;
      p[i * 3 + 1] = Math.sin(v) * r - 6;
      p[i * 3 + 2] = Math.sin(u) * Math.cos(v) * r;
      s[i] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('seed', new THREE.BufferAttribute(s, 1));
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      fog: false,
      uniforms: { uTime: { value: 0 }, uPx: { value: this.renderer.getPixelRatio() } },
      vertexShader: `attribute float seed; uniform float uTime; uniform float uPx; varying float vA;
        void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); gl_Position = projectionMatrix*mv;
        vA = 0.35 + 0.65*abs(sin(uTime*(0.6+seed*1.4)+seed*40.0)); gl_PointSize = (1.0+seed*2.2)*uPx; }`,
      fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord-0.5); if(d>0.5) discard;
        gl_FragColor = vec4(vec3(0.92,0.95,1.0), vA*(1.-smoothstep(0.,0.5,d))); }`,
    });
    this.stars = new THREE.Points(g, m);
    this.scene.add(this.stars);

    // moon disc + halo
    const disc = new THREE.Mesh(new THREE.CircleGeometry(2.4, 48), new THREE.MeshBasicMaterial({ color: '#fff6dc', fog: false }));
    disc.position.set(-24, 26, -46);
    disc.lookAt(0, 0, 0);
    this.scene.add(disc);
    const halo = new THREE.Mesh(
      new THREE.CircleGeometry(10, 48),
      new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, fog: false,
        vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
        fragmentShader: 'varying vec2 vUv; void main(){ float d=length(vUv-0.5)*2.0; gl_FragColor=vec4(1.0,0.93,0.78, 0.22*pow(1.0-clamp(d,0.0,1.0),2.6)); }',
      })
    );
    halo.position.copy(disc.position).add(new THREE.Vector3(0.3, -0.2, 0.3));
    halo.lookAt(0, 0, 0);
    this.scene.add(halo);
  }

  async load(url: string) {
    const gltf = await new GLTFLoader().loadAsync(url);
    const root = gltf.scene;
    if (this.disposed) { disposeTree(root); return; }
    root.updateMatrixWorld(true);
    const lampPositions: THREE.Vector3[] = [];
    root.traverse((o) => {
      if (o.name.startsWith('poi_')) this.pois[o.name] = o.getWorldPosition(new THREE.Vector3());
      if (o.name === 'mountains') this.mountains = o;
      if (o.name === 'bus') this.bus = o;
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mats = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as THREE.MeshStandardMaterial[];
      const glow = mats.some((m) => m.name === 'window_glow' || m.name === 'lamp_glow' || m.name === 'moon');
      mesh.castShadow = !glow && !o.name.startsWith('mount') && !o.name.startsWith('snow');
      mesh.receiveShadow = true;
      for (const m of mats) {
        m.flatShading = true;
        if (m.name === 'window_glow') { m.emissive.set('#ffae52'); m.emissiveIntensity = 1.9; m.toneMapped = true; }
        if (m.name === 'lamp_glow') { m.emissiveIntensity = 4; lampPositions.push(mesh.getWorldPosition(new THREE.Vector3())); }
        if (m.name === 'water') { m.roughness = 0.08; m.metalness = 0.35; m.color.set('#1d4f6a'); }
        if (m.name.startsWith('roof_')) m.roughness = .69;
        if (m.name === 'steppe') m.color.set('#59765c');
        if (m.name === 'steppe_dry') m.color.set('#7b8862');
        if (m.name === 'mountain' || m.name === 'snow') m.fog = true;
        m.needsUpdate = true;
      }
      if (mesh.name === 'water') this.water = mesh;
    });
    root.updateMatrixWorld(true);
    // warm pools of light under street lamps (cheap: only the 4 lamps)
    for (const p of lampPositions.filter((_, i) => i < 6)) {
      const l = new THREE.PointLight('#ffb466', 6, 6, 1.6);
      l.position.copy(p).add(new THREE.Vector3(0, -0.15, 0));
      this.scene.add(l);
    }
    this.scene.add(root);
    for (const k of Object.keys(this.pois)) this.pois[k] = root.getObjectByName(k)!.getWorldPosition(new THREE.Vector3());
    if (root.getObjectByName('terrain')) {
      this.settlement = new SettlementScene(root, this.lite);
      this.settlement.anchors(this.pois);
      this.scene.add(this.settlement.group);
    }
    batchScenery(root);
    this.renderer.shadowMap.needsUpdate = true;
    if (this.mode === 'site') { if (this.withThread) this.buildThread(); }
    else this.setupGame();
    this.ready = true;
    this.onReady?.();
  }

  /** The red thread: drops from the sky, then is pinned at every clue, like on a detective's board. */
  private buildThread() {
    const pts: THREE.Vector3[] = [new THREE.Vector3(-14, 16, 10), new THREE.Vector3(-6, 9, 8)];
    const pinMat = new THREE.MeshStandardMaterial({ color: '#d1262f', roughness: 0.35, emissive: '#5a0a0e', emissiveIntensity: 0.6 });
    const needleMat = new THREE.MeshStandardMaterial({ color: '#c9ccd1', metalness: 0.9, roughness: 0.25 });
    STOPS.forEach((s, i) => {
      const p = this.pois[s.poi];
      if (!p) return;
      const top = p.clone().add(new THREE.Vector3(0, 2.1, 0));
      pts.push(top.clone().add(new THREE.Vector3(-0.6, 0.6, 0.5)), top, top.clone().add(new THREE.Vector3(0.7, 0.7, -0.3)));
      const pin = new THREE.Group();
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), pinMat);
      head.position.y = 0.2;
      const needle = new THREE.Mesh(new THREE.ConeGeometry(0.035, 1.6, 6), needleMat);
      needle.rotation.x = Math.PI;
      needle.position.y = -0.7;
      pin.add(head, needle);
      pin.position.copy(top);
      pin.scale.setScalar(0.001);
      pin.userData.i = i;
      this.scene.add(pin);
      this.pins.push(pin);
    });
    pts.push(new THREE.Vector3(10, 6, -4), new THREE.Vector3(16, 12, -14));
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.5);
    const seg = 520;
    const radial = 8;
    const geo = new THREE.TubeGeometry(curve, seg, 0.06, radial, false);
    this.threadCount = geo.index!.count;
    const mat = new THREE.MeshStandardMaterial({ color: '#d0202b', roughness: 0.55, emissive: '#8a0710', emissiveIntensity: 0.9 });
    this.thread = new THREE.Mesh(geo, mat);
    this.thread.castShadow = true;
    geo.setDrawRange(0, 0);
    this.scene.add(this.thread);
    // where along the curve each pin sits (for pin pop timing)
    const ts = STOPS.map((s) => {
      const p = this.pois[s.poi];
      if (!p) return 1;
      const top = p.clone().add(new THREE.Vector3(0, 2.1, 0));
      let best = 0;
      let bd = Infinity;
      for (let i = 0; i <= 400; i++) {
        const d = curve.getPointAt(i / 400).distanceTo(top);
        if (d < bd) { bd = d; best = i / 400; }
      }
      return best;
    });
    this.pins.forEach((p, i) => (p.userData.t = ts[i]));
  }

  setBuildings(layout: Layout, preview: number | null = null) {
    this.settlement?.update(layout, preview, this.lowMotion);
    this.renderer.shadowMap.needsUpdate = true;
  }

  private overview() {
    const portrait = this.camera.aspect < 1;
    const d = portrait ? Math.min(1.45, .87 / Math.max(this.camera.aspect, .45)) : 1;
    return new THREE.Vector3(5.4, 17.9, 20.4).multiplyScalar(d);
  }

  private setupGame() {
    const c = new OrbitControls(this.camera, this.canvas);
    c.enableDamping = !this.lowMotion;
    c.dampingFactor = .092;
    c.enablePan = true;
    c.screenSpacePanning = false;
    c.zoomSpeed = .78;
    c.panSpeed = .7;
    c.rotateSpeed = .62;
    c.minDistance = 6;
    c.maxDistance = 43;
    c.minPolarAngle = .26;
    c.maxPolarAngle = 1.045;
    c.target.set(0, .4, .3);
    this.camera.position.copy(this.overview());
    c.update();
    this.controls = c;
    this.canvas.addEventListener('pointerdown', this.beginDrag);
    this.canvas.addEventListener('wheel', this.breakFlight, { passive: true });
    this.canvas.addEventListener('click', this.onClick);
    this.canvas.addEventListener('pointermove', this.onHover);
    this.canvas.addEventListener('pointerleave', this.leave);
  }

  private breakFlight = () => {
    this.cameraFlight = undefined;
    this.focusPos = this.focusLook = null;
  };
  private beginDrag = (e: PointerEvent) => {
    this.breakFlight();
    this.dragged = !e.isPrimary;
    this.dragStart = {x:e.clientX, y:e.clientY};
  };
  private leave = () => { this.hovered = null; };

  private fly(target: THREE.Vector3, position: THREE.Vector3, duration: number) {
    if (!this.controls) return;
    this.focusPos = position;
    this.focusLook = target;
    this.cameraFlight = {
      start: this.camera.position.clone(), look:this.controls.target.clone(), elapsed:0,
      duration: this.lowMotion ? 0 : duration,
    };
  }

  focus(poi: string | null) {
    const p = poi && this.pois[poi];
    if (!p) { this.fly(new THREE.Vector3(0,.4,.3), this.overview(), .82); return; }
    const plot = poi!.startsWith('plot_');
    const look = p.clone().add(new THREE.Vector3(0,plot ? .48 : .45,0));
    const dir = new THREE.Vector3(p.x*.42,0,5 + p.z*.25).normalize();
    this.fly(look, look.clone().add(dir.multiplyScalar(plot ? 5.2 : 8.4)).add(new THREE.Vector3(0,plot ? 4.15 : 6.4,0)), .78);
  }

  dive(poi: string) {
    const p = this.pois[poi];
    if (!this.controls || !p) return;
    const dir = this.camera.position.clone().sub(p).setY(0).normalize();
    this.fly(p.clone(), p.clone().add(dir.multiplyScalar(4.8)).add(new THREE.Vector3(0,4.4,0)), .55);
  }

  zoom(scale: number) {
    if (!this.controls) return;
    const target = this.controls.target.clone();
    const dir = this.camera.position.clone().sub(target);
    dir.setLength(THREE.MathUtils.clamp(dir.length()*scale,6,43));
    this.fly(target,target.clone().add(dir),.31);
  }

  private updateCamera(dt: number) {
    const c = this.controls!;
    const flight = this.cameraFlight;
    if (flight && this.focusPos && this.focusLook) {
      flight.elapsed += dt;
      const t = flight.duration ? Math.min(1,flight.elapsed / flight.duration) : 1;
      const factor = ease(t);
      this.camera.position.lerpVectors(flight.start,this.focusPos,factor);
      c.target.lerpVectors(flight.look,this.focusLook,factor);
      if (flight.duration > .5) this.camera.position.y += Math.sin(factor*Math.PI)*1.9;
      if (t === 1) this.breakFlight();
    }
    c.update(dt);
    const x = THREE.MathUtils.clamp(c.target.x,-8.55,8.55), z = THREE.MathUtils.clamp(c.target.z,-8.5,9.1);
    this.camera.position.x += x-c.target.x;
    this.camera.position.z += z-c.target.z;
    c.target.x = x;
    c.target.z = z;
    this.camera.position.y = Math.max(3.82,this.camera.position.y);
    this.camera.lookAt(c.target);
    this.camera.updateMatrixWorld();
  }

  /** Pushpins over case locations (game map). Colour = state. */
  setMarkers(list: Marker[]) {
    for (const m of this.markers) { this.scene.remove(m); disposeTree(m); }
    this.markers = [];
    for (const mk of list) {
      const p = this.pois[mk.poi];
      if (!p) continue;
      const g = new THREE.Group();
      const mat = new THREE.MeshBasicMaterial({ color: mk.color });
      const head = new THREE.Mesh(new THREE.SphereGeometry(mk.locked ? 0.10 : 0.135, 18, 12), mat);
      head.position.y = 0.0;
      const needle = new THREE.Mesh(new THREE.ConeGeometry(0.028, .8, 6), new THREE.MeshBasicMaterial({ color: mk.color }));
      needle.rotation.x = Math.PI;
      needle.position.y = -.4;
      const hit = new THREE.Mesh(new THREE.SphereGeometry(0.9, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.y = -0.2;
      g.add(head, needle, hit);
      g.position.copy(p).add(new THREE.Vector3(0, mk.poi.startsWith('plot_') ? 1.47 : 1.7, 0));
      g.userData.id = mk.id;
      g.userData.locked = !!mk.locked;
      g.userData.base = g.position.y;
      this.scene.add(g);
      this.markers.push(g);
    }
  }

  private pick(e: MouseEvent): string | null {
    const r = this.canvas.getBoundingClientRect();
    const v = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(v, this.camera);
    const hits = this.ray.intersectObjects(this.markers, true);
    let o: THREE.Object3D | null = hits[0]?.object || null;
    while (o && !o.userData.id) o = o.parent;
    return o ? (o.userData.id as string) : null;
  }
  private onClick = (e: MouseEvent) => {
    if (this.dragged) return;
    const id = this.pick(e);
    if (id) this.onPick?.(id);
  };
  private onHover = (e: PointerEvent) => {
    if (e.buttons && this.dragStart && Math.hypot(this.dragStart.x-e.clientX,this.dragStart.y-e.clientY)>5) this.dragged = true;
    if (e.buttons) { this.hovered = null; return; }
    this.hovered = this.pick(e);
    this.canvas.style.cursor = this.hovered ? 'pointer' : 'grab';
  };

  /** Project a POI to screen px — used for the HTML labels that float over the 3D aul. */
  project(name: string, w: number, h: number): { x: number; y: number; visible: boolean } | null {
    const p = this.pois[name];
    if (!p) return null;
    const v = this.projectPoint.copy(p);
    v.y += name.startsWith('plot_') ? 1.5 : 1.75;
    v.project(this.camera);
    return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h, visible: v.z < 1 && v.z > -1 && Math.abs(v.x) < 1.06 && Math.abs(v.y) < 1.06 };
  }

  private onPointer = (e: PointerEvent) => {
    this.mouse.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
  };

  resize = () => {
    const w = this.canvas.clientWidth || innerWidth;
    const h = this.canvas.clientHeight || innerHeight;
    if (!w || !h) return;
    // mobile URL bar show/hide fires resize while scrolling; reallocating buffers then causes jank
    if (this.mode === 'site' && this.lite && w === this.lastW && Math.abs(h - this.camera.aspect ** -1 * w) < 160 && this.lastW) return;
    this.lastW = w;
    this.small = Math.min(w, h) < 700;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.fov = w / h < 0.8 ? 48 : 34;
    this.camera.updateProjectionMatrix();
    this.composer?.setSize(w, h);
  };

  /** Where the camera wants to be for the current scroll state. */
  private target(t: number, out: THREE.Vector3, look: THREE.Vector3) {
    const portrait = this.camera.aspect < 0.8;
    const time = this.lowMotion ? 0 : this.elapsed;
    if (this.tour < 0 || !this.ready) {
      const a = 0.6 + time * 0.045;
      const r = portrait ? 34 : 27;
      out.set(Math.sin(a) * r, portrait ? 17 : 13.5, Math.cos(a) * r);
      look.set(0, portrait ? -1 : -0.6, 0);
      return;
    }
    const n = STOPS.length;
    const x = THREE.MathUtils.clamp(this.tour, 0, 1) * (n + 1);
    // segment 0 = overview → stop0 ... segment n = last stop → overview
    const overview = new THREE.Vector3(14, 15, 20);
    const ovLook = new THREE.Vector3(0, -0.5, 0);
    const pt = (k: number, o: THREE.Vector3, l: THREE.Vector3) => {
      if (k < 0 || k >= n) { o.copy(overview); l.copy(ovLook); return; }
      const s = STOPS[k];
      const p = this.pois[s.poi] || new THREE.Vector3();
      const m = portrait ? 1.45 : 1;
      o.set(p.x + s.pos[0] * m, p.y + s.pos[1] * m, p.z + s.pos[2] * m);
      l.copy(p).add(new THREE.Vector3(...(s.look || [0, 0, 0])));
    };
    const k = Math.floor(x);
    const f = x - k;
    // dwell on each stop for the middle 45% of its segment
    const hold = (v: number) => ease(THREE.MathUtils.clamp((v - 0.25) / 0.5, 0, 1));
    const a = new THREE.Vector3(), al = new THREE.Vector3(), b = new THREE.Vector3(), bl = new THREE.Vector3();
    pt(k - 1, a, al);
    pt(k, b, bl);
    const e = hold(f);
    out.lerpVectors(a, b, e);
    // lift the camera mid-flight so it arcs over roofs
    out.y += Math.sin(e * Math.PI) * 3.5;
    look.lerpVectors(al, bl, e);
    void t;
  }

  start() {
    const tmpPos = new THREE.Vector3();
    const tmpLook = new THREE.Vector3();
    const loop = () => {
      if (this.disposed) return;
      this.raf = requestAnimationFrame(loop);
      if (!this.running || !this.visible || document.hidden) { this.lastTick = 0; return; }
      if (this.lite) {
        const now = performance.now();
        if (now - this.lastFrame < 31) return;
        this.lastFrame = now;
      }
      const now = performance.now();
      const interval = this.lastTick ? now - this.lastTick : 16.66;
      this.lastTick = now;
      const dt = Math.min(interval/1000, 0.06);
      this.elapsed += dt;
      if (this.ready && !this.lite) {
        this.frameCost += Math.min(interval, 65);
        if (++this.sampleCount >= 90) {
          const mean = this.frameCost / this.sampleCount;
          const dpr = this.renderer.getPixelRatio();
          const next = THREE.MathUtils.clamp(dpr + (mean > 23 ? -.18 : mean < 17.3 ? .08 : 0), .78, this.baseDpr);
          if (Math.abs(next-dpr) > .05) {
            this.renderer.setPixelRatio(next);
            this.composer?.setPixelRatio(next);
          }
          this.sampleCount = this.frameCost = 0;
        }
      }
      const time = this.lowMotion ? 0 : this.elapsed;
      this.settlement?.tick(time, this.lowMotion ? 0 : dt);
      if (this.controls) {
        this.updateCamera(dt);
        for (const m of this.markers) {
          const on = m.userData.id === this.hovered;
          m.position.y = m.userData.base + Math.sin(time * 2 + m.userData.base) * 0.12 + (on ? 0.3 : 0);
          m.rotation.y = m.userData.locked ? 0 : time * 0.8;
          const sc = THREE.MathUtils.lerp(m.scale.x, on ? 1.3 : 1, 0.2);
          m.scale.setScalar(sc);
        }
        if (this.stars) (this.stars.material as THREE.ShaderMaterial).uniforms.uTime.value = time;
        this.onFrame?.(this);
        if (this.composer) this.composer.render();
        else this.renderer.render(this.scene, this.camera);
        return;
      }
      this.mouseS.lerp(this.mouse, 1 - Math.pow(0.001, dt));
      this.target(time, tmpPos, tmpLook);
      tmpPos.x += this.mouseS.x * 1.2;
      tmpPos.y += -this.mouseS.y * 0.7;
      const k = 1 - Math.pow(0.02, dt);
      this.camPos.lerp(tmpPos, k);
      this.camLook.lerp(tmpLook, k);
      this.camera.position.copy(this.camPos);
      this.camera.lookAt(this.camLook);
      const wide = this.camera.aspect > 1.25;
      const wantOff = this.tour < 0 && wide ? this.heroShift : 0;
      this.offX = lerp(this.offX, wantOff, 1 - Math.pow(0.05, dt));
      const W = this.renderer.domElement.width, H = this.renderer.domElement.height;
      if (Math.abs(this.offX) > 0.001) this.camera.setViewOffset(W, H, this.offX * W, 0, W, H);
      else this.camera.clearViewOffset();

      if (this.thread) {
        const cur = this.thread.geometry.drawRange.count / this.threadCount;
        const next = lerp(cur, this.threadProgress, 1 - Math.pow(0.004, dt));
        const cnt = Math.floor((next * this.threadCount) / 3) * 3;
        this.thread.geometry.setDrawRange(0, cnt);
        for (const p of this.pins) {
          const on = next >= p.userData.t - 0.005;
          const s = lerp(p.scale.x, on ? 1 : 0.001, 1 - Math.pow(0.0005, dt));
          p.scale.setScalar(s);
          p.rotation.y = time * 0.6 + p.userData.i;
        }
      }
      if (this.stars) (this.stars.material as THREE.ShaderMaterial).uniforms.uTime.value = time;
      if (this.mountains) this.mountains.rotation.y = this.mouseS.x * 0.015;
      if (this.bus) this.bus.position.y += Math.sin(time * 9) * 0.0006; // engine idle
      this.onFrame?.(this);
      if (this.composer) this.composer.render();
      else this.renderer.render(this.scene, this.camera);
    };
    loop();
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.sceneObserver?.disconnect();
    this.canvas.removeEventListener('pointerdown',this.beginDrag);
    this.canvas.removeEventListener('wheel',this.breakFlight);
    this.canvas.removeEventListener('pointerleave',this.leave);
    this.io?.disconnect();
    removeEventListener('resize', this.resize);
    removeEventListener('pointermove', this.onPointer);
    this.controls?.dispose();
    this.canvas.removeEventListener('click', this.onClick);
    this.canvas.removeEventListener('pointermove', this.onHover);
    this.composer?.passes.forEach(p => p.dispose());
    this.composer?.dispose();
    disposeTree(this.scene);
    this.renderer.dispose();
  }
}
