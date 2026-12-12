import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { PLOTS, type Building, type Layout } from '../shared/settlement';

const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const box = (x: number, y: number, z: number) => new THREE.BoxGeometry(x, y, z);
const cyl = (top: number, bottom: number, h: number, n = 16) => new THREE.CylinderGeometry(top, bottom, h, n);
const TAU = Math.PI * 2;

export function disposeTree(root: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  root.traverse(obj => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.geometry || !mesh.material) return;
    geometries.add(mesh.geometry);
    for (const mat of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) materials.add(mat);
  });
  geometries.forEach(g => g.dispose());
  materials.forEach(m => m.dispose());
}

/** Collapse the hundreds of static, same-material GLB details into a few draws.
 * Keep named POIs, animated groups and terrain intact. Meshes share materials. */
export function batchScenery(root: THREE.Object3D) {
  const groups = new Map<THREE.Material, THREE.Mesh[]>();
  for (const item of root.children) {
    if (['bus', 'mountains', 'terrain', 'water'].includes(item.name)) continue;
    item.traverse(n => {
      const m = n as THREE.Mesh;
      if (!m.isMesh || Array.isArray(m.material) || m.material.transparent || m.geometry.morphAttributes.position) return;
      const group = groups.get(m.material) || [];
      group.push(m);
      groups.set(m.material, group);
    });
  }
  const inverse = root.matrixWorld.clone().invert();
  for (const [mat, group] of groups) {
    if (group.length < 2) continue;
    const parts = group.map(mesh => {
      const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
      for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(name)) g.deleteAttribute(name);
      if (!g.attributes.normal) g.computeVertexNormals();
      g.applyMatrix4(inverse.clone().multiply(mesh.matrixWorld));
      return g;
    });
    const joined = mergeGeometries(parts);
    parts.forEach(g => g.dispose());
    if (!joined) continue;
    group.forEach(mesh => mesh.removeFromParent());
    const batch = new THREE.Mesh(joined, mat);
    batch.name = 'details_' + mat.name;
    batch.castShadow = group[0].castShadow;
    batch.receiveShadow = true;
    root.add(batch);
  }
}

/** Mesh kit: one vertex-coloured draw for a complete building and one for emissive windows. */
function makeHouse(b: Building, preview: boolean) {
  const group = new THREE.Group();
  const solid: THREE.BufferGeometry[] = [], lit: THREE.BufferGeometry[] = [];
  const paint = (g: THREE.BufferGeometry, color: string, x: number, y: number, z: number, glow = false) => {
    const geo = g.index ? g.toNonIndexed() : g;
    if (geo !== g) g.dispose();
    geo.translate(x, y, z);
    geo.deleteAttribute('uv');
    const c = new THREE.Color(color);
    const colors = new Float32Array(geo.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) c.toArray(colors, i);
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    (glow ? lit : solid).push(geo);
  };
  const cedar = '#804633', trim = '#bed3e3', red = '#bf373d', light = '#ffd89b';
  const window = (x: number, y: number, z: number, width = .21) => {
    paint(box(width + .06, .32, .04), cedar, x, y, z);
    paint(box(width, .24, .046), light, x, y, z, true);
    paint(box(.025, .26, .05), cedar, x, y, z);
  };
  const tree = (x: number, z: number, s: number) => {
    paint(cyl(.027, .055, .6 * s, 6), cedar, x, .3 * s, z);
    paint(new THREE.IcosahedronGeometry(.29 * s, 0).scale(.86, 1.3, .86), '#519278', x, .68 * s, z);
    paint(new THREE.IcosahedronGeometry(.19 * s, 0), '#9eae5a', x + .1, .88 * s, z);
  };
  paint(cyl(.93, .97, .21, 16), '#645344', 0, -.075, 0);
  paint(cyl(.91, .93, .052, 16), '#ad9368', 0, .04, 0);
  if (b.kind === 'yurt') {
    paint(cyl(.65, .68, .65, 20), '#f1e3c2', 0, .38, 0);
    paint(cyl(.24, .73, .34, 20), '#ffedd0', 0, .866, 0);
    for (const y of [.18, .58, .68]) paint(cyl(.69, .69, .045, 20), red, 0, y, 0);
    paint(cyl(.2, .25, .075), cedar, 0, 1.075, 0);
    paint(cyl(.165, .165, .018), light, 0, 1.117, 0, true);
    paint(box(.32, .52, .05), cedar, 0, .32, .664);
    paint(box(.238, .46, .06), light, 0, .29, .669, true);
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * TAU;
      paint(box(.085, .085, .018).rotateZ(Math.PI / 4).rotateY(a), red, .672 * Math.sin(a), .44, .672 * Math.cos(a));
    }
  } else if (b.kind === 'garden') {
    for (const side of [-1, 1]) {
      tree(side * .39, -.26, 1.2);
      tree(side * .46, .36, .78);
      for (let i = 0; i < 4; i++) paint(box(.055, .33, .055), cedar, side * .69, .20, i * .34 - .5);
      paint(box(.05, .08, 1.12), trim, side * .68, .28, 0);
    }
    paint(box(.14, .055, 1.53), '#cfc092', 0, .08, 0);
    if (b.upgraded) tree(0, -.62, 1.45);
  } else {
    const craft = b.kind === 'studio';
    paint(box(1.18, .77, .94), craft ? '#9bb4cb' : '#efdbb6', 0, .44, 0);
    const roof = craft ? '#284661' : '#b94139';
    for (const k of [-1, 1]) {
      paint(box(.815, .095, 1.18).rotateZ(-k * .53), roof, k * .346, 1, 0);
      window(k * .381, .458, .482);
    }
    paint(new THREE.CylinderGeometry(.655, .655, .96, 3).rotateX(Math.PI / 2).scale(1, .59, 1), trim, 0, .79, 0);
    paint(box(.277, .58, .05), cedar, 0, .342, .482);
    paint(box(.162, .16, .054), light, 0, .495, .484, true);
    paint(box(.17, .47, .17), cedar, .36, 1.077, -.215);
    paint(box(.22, .065, .22), trim, .36, 1.317, -.215);
    if (craft) {
      paint(box(1.15, .06, .35).rotateX(.21), '#284661', 0, .692, .62);
      for (const k of [-1, 1]) paint(box(.047, .65, .047), trim, k * .52, .363, .733);
    }
  }
  if (b.upgraded) {
    paint(cyl(.028, .036, 1.18, 8), cedar, -.72, .62, .395);
    paint(box(.16, .22, .16), light, -.72, 1.19, .395, true);
    paint(cyl(.018, .162, .12, 4), red, -.72, 1.35, .395);
    if (b.kind !== 'garden') tree(.7, -.37, 1);
    for (let i = -1; i <= 1; i++) paint(box(.3, .055, .095), trim, 0, .09, .79 + i * .118);
  }
  for (const list of [solid, lit]) {
    if (!list.length) continue;
    const geo = mergeGeometries(list)!;
    list.forEach(part => part.dispose());
    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true, flatShading: true, roughness: .84,
      emissive: list === lit ? '#ff9b38' : preview ? '#254364' : '#000000',
      emissiveIntensity: list === lit ? 1.55 : .8,
      transparent: preview, opacity: preview ? .76 : 1, depthWrite: !preview,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = !preview && list === solid;
    mesh.receiveShadow = !preview;
    group.add(mesh);
  }
  group.rotation.y = b.turn * Math.PI / 2;
  return group;
}

export class SettlementScene {
  readonly group = new THREE.Group();
  readonly land = new THREE.Group();
  readonly plots = new THREE.Group();
  private placed = new Map<number, { key: string; object: THREE.Group }>();
  private particles: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private positions: THREE.Vector3[];
  private halo: THREE.Mesh;
  private lastPlot = -1;
  private reveal = 1;

  constructor(root: THREE.Object3D, lite: boolean) {
    const terrain = root.getObjectByName('terrain')!;
    const down = new THREE.Raycaster(v3(), v3(0, -1, 0));
    const height = (x: number, z: number) => {
      down.ray.origin.set(x, 6, z);
      return down.intersectObject(terrain, true)[0]?.point.y ?? -.8;
    };
    this.positions = PLOTS.map(p => v3(p.x, height(p.x, p.z) + .026, p.z));
    this.group.add(this.land, this.plots);
    // Projected ambient contact: darkening only the ground under eaves, trees and yurts.
    const occluders = root.children.filter(o => /^(school|yurt_|house_|akimat|library|club|canteen|poplar_|shop|bus_stop)/.test(o.name));
    const shade = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI/2),
      new THREE.ShaderMaterial({
        depthWrite: false, transparent: true, polygonOffset: true, polygonOffsetFactor: -1,
        vertexShader: 'varying vec2 vUV; void main(){vUV=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
        fragmentShader: 'varying vec2 vUV;void main(){float a=1.-smoothstep(.18,.5,length(vUV-.5)); gl_FragColor=vec4(.013,.019,.028,a*.52);}',
      }), occluders.length);
    const size=v3(),center=v3();
    occluders.forEach((o,i)=>{
      const bounds = new THREE.Box3().setFromObject(o);
      bounds.getCenter(center); bounds.getSize(size);
      const y = height(center.x,center.z);
      shade.setMatrixAt(i, new THREE.Matrix4().makeScale(size.x*1.62,1,size.z*1.62).setPosition(center.x,y+.034,center.z));
    });
    this.land.add(shade);
    // Deterministic clusters of steppe grass, one draw even on smaller devices.
    let seed = 917;
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const obstacles = root.children.filter(o => !/^(terrain|water|mountains|poi_|sheep_)/.test(o.name)).map(o=>new THREE.Box3().setFromObject(o));
    const vertices: number[] = [], colors: number[] = [];
    for (let i=0; i<(lite ? 135 : 315); i++) {
      const x = (rnd()-.5)*20, z = (rnd()-.5)*20;
      if (x*x+z*z > 101 || PLOTS.some(p => (p.x-x)**2+(p.z-z)**2 < 1.05)) continue;
      const y = height(x,z);
      if (y < -.21 || obstacles.some(o => o.distanceToPoint(v3(x,y,z)) < .13)) continue;
      for (let b=0;b<6;b++) {
        const dx=x+(rnd()-.5)*.38, dz=z+(rnd()-.5)*.38;
        const h=.077+rnd()*.205;
        vertices.push(dx-.029,y-.043,dz, dx+h*.32,y+h,dz+.039, dx+.029,y-.043,dz+.016);
        colors.push(.049,.099,.08, .32,.43,.175, .073,.122,.085);
      }
    }
    const lawn = new THREE.BufferGeometry();
    lawn.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    lawn.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    this.land.add(new THREE.Mesh(lawn, new THREE.MeshLambertMaterial({ vertexColors:true, side:THREE.DoubleSide })));

    const p = new THREE.BufferGeometry();
    const points: number[] = [];
    for (let i = 0; i < (lite ? 24 : 85); i++) points.push((rnd()-.5)*15, .25+rnd()*2.05, 2.8+rnd()*4.5);
    p.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    this.particles = new THREE.Points(p,new THREE.ShaderMaterial({
      transparent:true, depthWrite:false, blending:THREE.AdditiveBlending,
      uniforms:{ time:{value:0} },
      vertexShader: `uniform float time; varying float alpha;
        void main(){
          float phase=position.x*19.71+position.z*15.4;
          vec3 q=position+vec3(.49*sin(time*.42+phase),.25*cos(time*.75+phase),.32*cos(time*.31+phase));
          vec4 v=modelViewMatrix*vec4(q,1.);
          gl_Position=projectionMatrix*v;
          gl_PointSize=clamp(92./max(-v.z,1.),2.0,8.);
          alpha=.09+.72*pow(.5+.5*sin(phase+time*1.65),2.);
        }`,
      fragmentShader:`varying float alpha;
        void main(){float a=1.-smoothstep(.04,.5,length(gl_PointCoord-.5));
        gl_FragColor=vec4(1.,.81,.39,alpha*a);}`,
    }));
    this.land.add(this.particles);
    this.halo = new THREE.Mesh(new THREE.RingGeometry(.92,.978,60).rotateX(-Math.PI/2),
      new THREE.MeshBasicMaterial({color:'#a9d4ff',transparent:true,opacity:.85,depthWrite:false, side:THREE.DoubleSide}));
    this.halo.visible = false;
    this.group.add(this.halo);
  }

  anchors(pois: Record<string, THREE.Vector3>) {
    this.positions.forEach((p,i)=>{ pois['plot_'+i] = p.clone(); });
  }

  update(layout: Layout, preview: number | null, reduced: boolean) {
    this.positions.forEach((p,i) => {
      const b = layout[i];
      const old = this.placed.get(i);
      const key = b ? [b.kind,b.upgraded,b.turn,preview === i].join('/') : '';
      if (old?.key === key) return;
      if (old) {
        old.object.removeFromParent();
        disposeTree(old.object);
        this.placed.delete(i);
      }
      if (!b) return;
      const object = makeHouse(b,preview === i);
      object.position.copy(p);
      this.plots.add(object);
      this.placed.set(i,{ key,object });
      if (!reduced && (old || preview !== null)) { this.lastPlot=i; this.reveal=0; }
    });
    this.halo.visible = preview !== null;
    if (preview !== null) this.halo.position.copy(this.positions[preview]).add(v3(0,.095,0));
  }

  tick(t: number, dt: number) {
    this.particles.material.uniforms.time.value=t;
    if (this.reveal < 1) {
      this.reveal = Math.min(1, this.reveal + dt*2.8);
      const f = this.reveal - 1;
      this.placed.get(this.lastPlot)?.object.scale.setScalar(1+2.4*f**3+1.4*f**2);
    }
  }
}
