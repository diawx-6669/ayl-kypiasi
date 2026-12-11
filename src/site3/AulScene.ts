import * as THREE from 'three';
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
  private clock = new THREE.Clock();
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
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, this.lite ? 1 : 1.75));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = !this.lite;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    const night = new THREE.Color('#0b1720');
    this.scene.background = night;
    this.scene.fog = new THREE.Fog(night, 34, 78);

    const hemi = new THREE.HemisphereLight('#7f9cc8', '#2a1f18', 1.25);
    this.scene.add(hemi);
    const moon = new THREE.DirectionalLight('#b8c9ff', 2.1);
    moon.position.set(-14, 22, -10);
    moon.castShadow = !this.lite;
    moon.shadow.mapSize.set(this.small ? 1024 : 2048, this.small ? 1024 : 2048);
    const sc = moon.shadow.camera;
    sc.left = -14; sc.right = 14; sc.top = 14; sc.bottom = -14; sc.near = 1; sc.far = 60;
    moon.shadow.bias = -0.0008;
    moon.shadow.normalBias = 0.03;
    this.scene.add(moon);
    const warm = new THREE.DirectionalLight('#ffb36b', 0.35);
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
        gl_FragColor = vec4(vec3(0.92,0.95,1.0), vA*smoothstep(0.5,0.0,d)); }`,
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
        if (m.name === 'window_glow') { m.emissiveIntensity = 1.7; m.toneMapped = true; }
        if (m.name === 'lamp_glow') { m.emissiveIntensity = 4; lampPositions.push(mesh.getWorldPosition(new THREE.Vector3())); }
        if (m.name === 'water') { m.roughness = 0.08; m.metalness = 0.35; m.color.set('#1d4f6a'); }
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

  private setupGame() {
    const c = new OrbitControls(this.camera, this.canvas);
    c.enableDamping = true;
    c.enablePan = false;
    c.minDistance = 9;
    c.maxDistance = 40;
    c.minPolarAngle = 0.35;
    c.maxPolarAngle = 1.15;
    c.autoRotate = true;
    c.autoRotateSpeed = 0.5;
    c.target.set(0, -0.5, 0);
    const portrait = (this.canvas.clientWidth || 1) / (this.canvas.clientHeight || 1) < 0.9;
    this.camera.position.set(portrait ? 11 : 14, portrait ? 13 : 12.5, portrait ? 15 : 18);
    c.update();
    this.controls = c;
    this.canvas.addEventListener('pointerdown', () => { c.autoRotate = false; this.focusPos = null; this.focusLook = null; });
    this.canvas.addEventListener('click', this.onClick);
    this.canvas.addEventListener('pointermove', this.onHover);
  }

  /** Fly the game camera to a place (or back to the overview with null). */
  focus(poi: string | null) {
    if (!this.controls) return;
    this.controls.autoRotate = false;
    if (!poi || !this.pois[poi]) {
      this.focusLook = new THREE.Vector3(0, -0.5, 0);
      this.focusPos = new THREE.Vector3(14, 12.5, 18);
      return;
    }
    const p = this.pois[poi];
    const dir = new THREE.Vector3(p.x, 0, p.z).normalize();
    if (dir.lengthSq() < 0.01) dir.set(0, 0, 1);
    this.focusLook = p.clone();
    this.focusPos = p.clone().add(dir.multiplyScalar(6.5)).add(new THREE.Vector3(0, 5.5, 0));
  }

  /** Close dive onto a place (used right before a case opens). */
  dive(poi: string) {
    if (!this.controls || !this.pois[poi]) return;
    const p = this.pois[poi];
    const dir = this.camera.position.clone().sub(p).setY(0).normalize();
    this.controls.autoRotate = false;
    this.focusLook = p.clone();
    this.focusPos = p.clone().add(dir.multiplyScalar(2.4)).add(new THREE.Vector3(0, 1.8, 0));
  }

  /** Pushpins over case locations (game map). Colour = state. */
  setMarkers(list: Marker[]) {
    for (const m of this.markers) this.scene.remove(m);
    this.markers = [];
    for (const mk of list) {
      const p = this.pois[mk.poi];
      if (!p) continue;
      const g = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({ color: mk.color, roughness: 0.35, emissive: mk.color, emissiveIntensity: 0.35 });
      const head = new THREE.Mesh(new THREE.SphereGeometry(mk.locked ? 0.22 : 0.32, 18, 12), mat);
      head.position.y = 0.3;
      const needle = new THREE.Mesh(new THREE.ConeGeometry(0.05, 2.0, 6), new THREE.MeshStandardMaterial({ color: '#c9ccd1', metalness: 0.9, roughness: 0.25 }));
      needle.rotation.x = Math.PI;
      needle.position.y = -0.9;
      const hit = new THREE.Mesh(new THREE.SphereGeometry(0.9, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.y = -0.2;
      g.add(head, needle, hit);
      g.position.copy(p).add(new THREE.Vector3(0, 2.3, 0));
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
    const id = this.pick(e);
    if (id) this.onPick?.(id);
  };
  private onHover = (e: PointerEvent) => {
    this.hovered = this.pick(e);
    this.canvas.style.cursor = this.hovered ? 'pointer' : 'grab';
  };

  /** Project a POI to screen px — used for the HTML labels that float over the 3D aul. */
  project(name: string, w: number, h: number): { x: number; y: number; visible: boolean } | null {
    const p = this.pois[name];
    if (!p) return null;
    const v = p.clone().add(new THREE.Vector3(0, 2.6, 0)).project(this.camera);
    return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h, visible: v.z < 1 };
  }

  private onPointer = (e: PointerEvent) => {
    this.mouse.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
  };

  resize = () => {
    const w = this.canvas.clientWidth || innerWidth;
    const h = this.canvas.clientHeight || innerHeight;
    if (!w || !h) return;
    // mobile URL bar show/hide fires resize while scrolling; reallocating buffers then causes jank
    if (this.lite && w === this.lastW && Math.abs(h - this.camera.aspect ** -1 * w) < 160 && this.lastW) return;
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
    const time = this.clock.elapsedTime;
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
      this.raf = requestAnimationFrame(loop);
      if (!this.running || !this.visible || document.hidden) { this.clock.getDelta(); return; }
      if (this.lite) {
        const now = performance.now();
        if (now - this.lastFrame < 31) return;
        this.lastFrame = now;
      }
      const dt = Math.min(this.clock.getDelta(), 0.05);
      const time = this.clock.elapsedTime;
      if (this.controls) {
        if (this.focusPos && this.focusLook) {
          const k2 = 1 - Math.pow(0.03, dt);
          this.camera.position.lerp(this.focusPos, k2);
          this.controls.target.lerp(this.focusLook, k2);
          if (this.camera.position.distanceTo(this.focusPos) < 0.05) { this.focusPos = null; this.focusLook = null; }
        }
        this.controls.update();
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
    cancelAnimationFrame(this.raf);
    this.io?.disconnect();
    removeEventListener('resize', this.resize);
    removeEventListener('pointermove', this.onPointer);
    this.controls?.dispose();
    this.canvas.removeEventListener('click', this.onClick);
    this.canvas.removeEventListener('pointermove', this.onHover);
    this.renderer.dispose();
  }
}
