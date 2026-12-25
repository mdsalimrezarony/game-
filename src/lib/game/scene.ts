import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { LEAD, ROUTE_LEN, STOPS, STRUCTURES, centre, distToRoad, halfWidth, place } from "../route";
import { isAnimal, type Folk, type Sim } from "./sim";

export type Quality = "high" | "low" | "min";
const FIELD = -0.95;
const rnd = (seed: number) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
type G = THREE.BufferGeometry;
type V3 = [number, number, number];
/** Paint a primitive and move it into place. */
function part(g: G, col: number, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0], sc: V3 = [1, 1, 1], tint = 0): G {
  const q = g.index ? g.toNonIndexed() : g;
  q.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...sc)));
  const c = new THREE.Color(col), n = q.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const f = 1 + tint * (((i * 7919) % 13) / 13 - 0.5); a[i * 3] = c.r * f; a[i * 3 + 1] = c.g * f; a[i * 3 + 2] = c.b * f; }
  q.setAttribute("color", new THREE.BufferAttribute(a, 3)); q.deleteAttribute("uv"); q.computeVertexNormals();
  return q;
}
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const cyl = (a: number, b: number, h: number, n = 7) => new THREE.CylinderGeometry(a, b, h, n);
const ball = (r: number, n = 7) => new THREE.SphereGeometry(r, n, Math.max(4, n - 2));
const blob = (r: number) => new THREE.IcosahedronGeometry(r, 1);
const join = (a: G[]) => mergeGeometries(a)!;
/** Darker underneath, sunlit on top, so a crown reads as a crown. */
function crown(g: G, from = 1.8): G { const p = g.attributes.position, c = g.attributes.color, b = new THREE.Box3().setFromBufferAttribute(p as THREE.BufferAttribute), h = Math.max(0.1, b.max.y - from); for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < from) continue; const u = (y - from) / h, f = 0.62 + u * 0.75, w = Math.max(0, u - 0.45) * 0.1; c.setXYZ(i, c.getX(i) * f + w, c.getY(i) * f + w * 0.9, c.getZ(i) * f); } return g; }

/* ---------- things ---------- */
function weaveTexture(seed: number) {
  const c = document.createElement("canvas"); c.width = 64; c.height = 128; const x = c.getContext("2d")!; const R = rnd(seed);
  const pal = ["#a81f2b", "#1f4a86", "#f2b90f", "#efeade", "#1d6b4a"];
  const base = pal[Math.floor(R() * 2)]; x.fillStyle = base; x.fillRect(0, 0, 64, 128);
  for (let b = 0; b < 8; b++) {
    x.fillStyle = pal[(b + seed) % 5]; if (b % 2) { for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(i * 16 + 8, b * 16); x.lineTo(i * 16 + 16, b * 16 + 8); x.lineTo(i * 16 + 8, b * 16 + 16); x.lineTo(i * 16, b * 16 + 8); x.fill(); } } else x.fillRect(0, b * 16 + 4, 64, 7);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
const treeMango = () => join([part(cyl(0.18, 0.28, 2.6), 0x5b4432, [0, 1.3, 0]), part(blob(1.9), 0x2f5a2c, [0, 3.9, 0], [0, 0, 0], [1.15, 0.85, 1.1], 0.25), part(blob(1.3), 0x3a6a33, [1.2, 3.3, 0.4], [0, 1, 0], [1, 0.8, 1], 0.25), part(blob(1.35), 0x28502a, [-1.1, 3.5, -0.5], [1, 0, 0], [1, 0.85, 1], 0.25)]);
const treeNeem = () => join([part(cyl(0.12, 0.2, 3.2), 0x6b5140, [0, 1.6, 0]), part(blob(1.3), 0x55803a, [0, 4.4, 0], [0, 0, 0], [1, 1.15, 1], 0.3), part(blob(0.9), 0x668f45, [0.8, 3.7, 0.2], [0, 1, 0], [1, 1, 1], 0.3), part(blob(0.85), 0x4b7534, [-0.7, 3.9, -0.4], [0, 2, 0], [1, 1, 1], 0.3)]);
const treeBetel = () => { const g = [part(cyl(0.07, 0.1, 7.2, 6), 0x9a917c, [0, 3.6, 0]), part(cyl(0.1, 0.09, 0.7, 6), 0x6f9a4a, [0, 7.3, 0])]; for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; g.push(part(new THREE.ConeGeometry(0.2, 1.8, 4), 0x3f7435, [Math.cos(a) * 0.75, 7.55 - (i % 2) * 0.22, Math.sin(a) * 0.75], [0, -a, -1.75 - (i % 2) * 0.25], [1, 1, 0.25], 0.2)); } return join(g); };
const banana = () => { const g = [part(cyl(0.1, 0.16, 1.7, 6), 0x8a9a58, [0, 0.85, 0])]; for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283 + i; g.push(part(new THREE.ConeGeometry(0.32, 1.9, 4), 0x5d9a3f, [Math.cos(a) * 0.62, 2.15, Math.sin(a) * 0.62], [0, -a, -0.95], [1, 1, 0.12], 0.2)); } return join(g); };
const bamboo = () => { const R = rnd(5), g: G[] = []; for (let i = 0; i < 15; i++) { const a = R() * 6.283, l = 0.12 + R() * 0.26, h = 5.5 + R() * 3, ox = Math.cos(a) * R() * 0.9, oz = Math.sin(a) * R() * 0.9; g.push(part(cyl(0.035, 0.055, h, 5), i % 3 ? 0x7f9a4a : 0x9aa458, [ox + Math.cos(a) * l * h * 0.5, h / 2, oz + Math.sin(a) * l * h * 0.5], [Math.sin(a) * l, 0, -Math.cos(a) * l])); for (let j = 0; j < 9; j++) { const u = 0.42 + j * 0.068, y2 = R() * 6.283; g.push(part(new THREE.ConeGeometry(0.17, 1.25 - j * 0.05, 3), j % 2 ? 0x7da04a : 0x5d8238, [ox + Math.cos(a) * l * h * u + Math.cos(y2) * 0.42, h * u - 0.1, oz + Math.sin(a) * l * h * u + Math.sin(y2) * 0.42], [0, -y2, -2.15 - R() * 0.4], [1, 1, 0.25], 0.3)); } } return join(g); };
const haystack = () => join([part(cyl(0.9, 1.25, 1.5, 10), 0xc9a24a, [0, 0.75, 0], [0, 0, 0], [1, 1, 1], 0.2), part(new THREE.ConeGeometry(1.25, 1.3, 10), 0xb88f3c, [0, 2.1, 0], [0, 0, 0], [1, 1, 1], 0.2), part(cyl(0.04, 0.04, 3.6, 5), 0x6d5334, [0, 1.8, 0])]);
function house(w: number, d: number, wall: number, tin: number, open = false) {
  const g: G[] = [part(box(w + 0.7, 0.35, d + 0.7), 0x9b7552, [0, 0.17, 0])], h = 2.1, rise = 0.95, sl = Math.hypot(d / 2 + 0.55, rise), an = Math.atan2(rise, d / 2 + 0.55);
  if (open) { for (const x of [-w / 2, 0, w / 2]) for (const z of [-d / 2, d / 2]) g.push(part(cyl(0.06, 0.07, h, 5), 0x8d7144, [x, h / 2 + 0.3, z])); g.push(part(box(w, h, 0.08), wall, [0, h / 2 + 0.3, -d / 2])); g.push(part(box(w * 0.8, 0.75, 0.5), 0x80603c, [0, 0.72, d / 2 - 0.3])); }
  else {
    g.push(part(box(w, h, d), wall, [0, h / 2 + 0.3, 0]));
    for (let x = -w / 2 + 0.35; x < w / 2; x += 0.7) g.push(part(box(0.05, h, d + 0.06), 0x7a5c38, [x, h / 2 + 0.3, 0]));
    g.push(part(box(w + 0.04, 0.05, d + 0.05), 0x7a5c38, [0, 1.4, 0]));
    g.push(part(box(0.85, 1.65, 0.1), 0x2f5d57, [0, 1.12, d / 2 + 0.02])); for (const x of [-w / 3, w / 3]) g.push(part(box(0.6, 0.6, 0.1), 0x3a2b20, [x, 1.5, d / 2 + 0.02]));
    const tri = new THREE.Shape(); tri.moveTo(-d / 2, 0); tri.lineTo(d / 2, 0); tri.lineTo(0, rise * 0.85);
    for (const x of [-w / 2, w / 2 - 0.06]) g.push(part(new THREE.ExtrudeGeometry(tri, { depth: 0.06, bevelEnabled: false }), wall, [x, h + 0.3, 0], [0, Math.PI / 2, 0]));
  }
  const ribs = Math.round((w + 0.9) / 0.3);
  for (const k of [1, -1]) for (let i = 0; i < ribs; i++) g.push(part(box(0.3, 0.05, sl), i % 2 ? tin : new THREE.Color(tin).multiplyScalar(0.84).getHex(), [-(w + 0.9) / 2 + 0.15 + i * 0.3, h + 0.3 + rise / 2, (k * (d / 2 + 0.55)) / 2], [k * an, 0, 0]));
  return join(g);
}
function person(shirt: number, lower: number, o: { sari?: boolean; child?: boolean; hat?: boolean; bag?: boolean; seat?: boolean } = {}) {
  const skin = 0x8a5a3c, g: G[] = [];
  if (!o.seat) { g.push(part(cyl(0.15, o.sari ? 0.27 : 0.2, 0.85, 8), lower, [0, 0.45, 0])); for (const x of [-0.08, 0.08]) g.push(part(box(0.09, 0.08, 0.2), skin, [x, 0.04, -0.04])); }
  g.push(part(cyl(0.18, 0.15, 0.55, 8), shirt, [0, 1.12, 0], [0, 0, 0], [1.15, 1, 0.75]), part(cyl(0.05, 0.05, 0.1, 6), skin, [0, 1.42, 0]), part(ball(0.125, 9), skin, [0, 1.56, 0], [0, 0, 0], [0.92, 1.12, 1]), part(ball(0.135, 9), 0x17120f, [0, 1.61, 0.025], [0, 0, 0], [0.95, 0.95, 1]));
  if (!o.seat) for (const x of [-1, 1]) g.push(part(cyl(0.045, 0.04, 0.55, 5), o.sari ? shirt : skin, [x * 0.24, 1.08, 0], [0, 0, x * 0.18]));
  if (o.sari) g.push(part(ball(0.17, 8), lower, [0, 1.6, 0.05], [0, 0, 0], [1, 1.05, 0.95]), part(box(0.16, 0.6, 0.05), lower, [0.06, 1.12, -0.15], [0, 0, 0.5]));
  if (o.hat) g.push(part(new THREE.ConeGeometry(0.36, 0.2, 12), 0xc7a45c, [0, 1.72, 0]));
  if (o.bag) g.push(part(box(0.26, 0.3, 0.12), 0x24507e, [0, 1.12, 0.2]));
  const m = join(g); if (o.child) m.scale(0.72, 0.72, 0.72); return m;
}
const cow = (c: number) => join([part(box(0.5, 0.55, 1.25), c, [0, 0.92, 0]), part(ball(0.3), c, [0, 1.2, -0.4], [0, 0, 0], [0.7, 0.6, 0.9]), part(box(0.24, 0.3, 0.5), c, [0, 1.22, -0.85], [0.45, 0, 0]), part(box(0.17, 0.17, 0.2), 0x4b3a30, [0, 1.06, -1.1]), ...[-1, 1].map((x) => part(new THREE.ConeGeometry(0.035, 0.24, 5), 0xe6dcc4, [x * 0.12, 1.48, -0.8], [0, 0, -x * 0.4])), ...[-1, 1].map((x) => part(box(0.2, 0.05, 0.1), c, [x * 0.2, 1.3, -0.72])), ...[[-0.17, -0.48], [0.17, -0.48], [-0.17, 0.48], [0.17, 0.48]].map(([x, z]) => part(cyl(0.06, 0.05, 0.68, 5), c, [x, 0.34, z])), part(cyl(0.02, 0.03, 0.7, 4), 0x3b2c22, [0, 0.8, 0.66], [0.15, 0, 0])]);
const goat = (c: number) => { const g = cow(c); g.scale(0.55, 0.55, 0.55); return g; };
const ducks = () => join([0, 1, 2, 3].flatMap((i) => { const x = (i % 2) * 0.35 - 0.17, z = i * 0.28 - 0.4, c = i % 2 ? 0xf3efe4 : 0x9b6f46; return [part(ball(0.13), c, [x, 0.16, z], [0, 0, 0], [0.8, 0.8, 1.3]), part(ball(0.065), i % 2 ? c : 0x2d5a3c, [x, 0.36, z - 0.16]), part(new THREE.ConeGeometry(0.03, 0.1, 4), 0xe39a1d, [x, 0.35, z - 0.25], [-1.57, 0, 0])]; }));
function wheelGeo(r: number, spokes = 10, wood = false) { const g: G[] = [part(new THREE.TorusGeometry(r, wood ? 0.05 : 0.028, 6, 22), wood ? 0x5d4227 : 0x1d1d1d, [0, 0, 0], [0, Math.PI / 2, 0]), part(cyl(0.045, 0.045, 0.14, 7), 0x8b8f90, [0, 0, 0], [0, 0, Math.PI / 2])]; for (let i = 0; i < spokes; i++) g.push(part(box(wood ? 0.04 : 0.012, r * 2, wood ? 0.05 : 0.012), wood ? 0x7a5733 : 0xb9bdbd, [0, 0, 0], [(i / spokes) * Math.PI, 0, 0])); return join(g); }
const cart = () => join([part(box(1.1, 0.1, 2.2), 0x8a6238, [0, 0.95, 0.9]), part(box(0.08, 0.08, 2.6), 0x6d4c2a, [0, 0.95, -1.1]), part(box(1.2, 0.1, 0.12), 0x6d4c2a, [0, 1.15, -1.9]), part(cyl(0.95, 0.95, 1.7, 12), 0xcaa64f, [0, 1.35, 1.0], [Math.PI / 2, 0, 0], [0.6, 1, 0.5], 0.2), ...[-1, 1].map((x) => { const w = wheelGeo(0.62, 5, true); w.translate(x * 0.66, 0.62, 1.0); return w; }), ...[-1, 1].map((x) => { const c = cow(x > 0 ? 0xd8cdb8 : 0xb9a78c); c.translate(x * 0.38, 0, -1.9); return c; }), (() => { const p = person(0xe7e2d5, 0x365f8a, { hat: true, seat: true }); p.translate(0, 0.15, -0.1); return p; })()]);
const tubewell = () => join([part(cyl(1.0, 1.05, 0.14, 12), 0xb5b2a8, [0, 0.07, 0]), part(cyl(0.07, 0.08, 0.95, 8), 0x3f6b55, [0, 0.6, 0]), part(cyl(0.11, 0.09, 0.3, 8), 0x3f6b55, [0, 1.15, 0]), part(cyl(0.03, 0.03, 0.4, 6), 0x3f6b55, [0, 0.95, 0.2], [1.3, 0, 0]), part(box(0.04, 0.05, 0.95), 0x2c4c3d, [0, 1.35, -0.35], [0.35, 0, 0]), part(cyl(0.17, 0.12, 0.26, 9), 0xa9b3b5, [0, 0.27, 0.45])]);
const mosque = () => join([part(box(5, 2.7, 3.6), 0xeae7da, [0, 1.35, 0]), part(box(5.3, 0.2, 3.9), 0x4c8a6d, [0, 2.75, 0]), part(new THREE.SphereGeometry(1.05, 14, 8, 0, 6.3, 0, 1.6), 0x4c8a6d, [0, 2.8, 0]), part(cyl(0.03, 0.05, 0.7, 5), 0xd8b545, [0, 4.1, 0]), ...[-1, 1].flatMap((x) => [part(cyl(0.16, 0.18, 3.7, 8), 0xeae7da, [x * 2.45, 1.85, 1.75]), part(ball(0.24, 8), 0x4c8a6d, [x * 2.45, 3.8, 1.75])]), ...[-1.4, 0, 1.4].map((x) => part(box(0.75, 1.5, 0.1), 0x35564b, [x, 0.95, 1.8]))]);
const flag = () => join([part(cyl(0.035, 0.05, 5, 6), 0xb7a375, [0, 2.5, 0]), part(box(1.1, 0.66, 0.02), 0x006a4e, [0.58, 4.6, 0]), part(cyl(0.21, 0.21, 0.04, 16), 0xf42a41, [0.53, 4.6, 0], [Math.PI / 2, 0, 0])]);
const boat = () => join([part(ball(1, 10), 0x5b4027, [0, 0.12, 0], [0, 0, 0], [0.5, 0.28, 2.3]), part(box(0.7, 0.05, 3), 0x9b7447, [0, 0.32, 0]), part(cyl(0.6, 0.6, 1.4, 10), 0xb7954f, [0, 0.4, 0.4], [Math.PI / 2, 0, 0], [0.75, 1, 0.8])]);
const sack = () => join([part(ball(0.3, 9), 0xc7a873, [0, 0, 0], [0, 0, 0], [0.95, 0.62, 1.35], 0.12), part(cyl(0.05, 0.1, 0.13, 6), 0xa98a58, [0, 0.02, -0.42], [1.57, 0, 0])]);
const stall = () => join([part(box(2, 0.08, 1.6), 0xd9d2c2, [0, 2.1, 0], [0.12, 0, 0]), ...[[-0.9, -0.6], [0.9, -0.6], [-0.9, 0.6], [0.9, 0.6]].map(([x, z]) => part(cyl(0.04, 0.04, 2.1, 5), 0x8d7144, [x, 1.05, z])), part(box(1.8, 0.4, 1), 0x8a6238, [0, 0.4, 0]), ...[0, 1, 2, 3, 4, 5].map((i) => part(blob(0.17), [0xd66a2c, 0x4f8b3a, 0xe6dfc9][i % 3], [-0.65 + (i % 3) * 0.6, 0.68, i > 2 ? 0.22 : -0.22]))]);

/* ---------- the world ---------- */
export class Scene3D {
  renderer: THREE.WebGLRenderer; scene = new THREE.Scene(); cam: THREE.PerspectiveCamera; private sun: THREE.DirectionalLight;
  private chunks: { g: THREE.Group; s: number }[] = []; private mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  private van = new THREE.Group(); private body = new THREE.Group(); private front = new THREE.Group(); private wheels: THREE.Mesh[] = []; private legs: THREE.Mesh[] = []; private crankM!: THREE.Mesh; private rider!: THREE.Group;
  private cargo = new THREE.Group(); private cargoKey = ""; private folkM = new Map<number, THREE.Object3D>(); private waiting = new Map<string, THREE.Object3D>();
  private helpers: THREE.Object3D[] = []; private camPos = new THREE.Vector3(); private look = new THREE.Vector3(); private first = true; private birds: THREE.Mesh[] = []; private t = 0; private sway: THREE.IUniform<number> = { value: 0 }; private geoCache = new Map<string, G>(); private water: THREE.Mesh[] = [];
  still = false; private puffs: { s: THREE.Sprite; x: number; z: number; o: number; home: number }[] = []; private mist: { s: THREE.Sprite; a: number; d: number }[] = []; private dust: { s: THREE.Sprite; life: number }[] = []; private dustT = 0;

  constructor(canvas: HTMLCanvasElement, public quality: Quality) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: quality === "high", powerPreference: "high-performance" });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 1.12;
    this.cam = new THREE.PerspectiveCamera(60, 1, 0.15, 420);
    const fog = new THREE.Color(0xdcdfd3); this.scene.background = fog; this.scene.fog = new THREE.Fog(fog, 16, 125);
    this.scene.add(new THREE.HemisphereLight(0xe8f0f5, 0x9a8c5e, 1.75));
    this.sun = new THREE.DirectionalLight(0xffe2b0, 2.5); this.scene.add(this.sun, this.sun.target);
    this.sun.shadow.mapSize.set(1024, 1024); const c = this.sun.shadow.camera; c.left = c.bottom = -17; c.right = c.top = 17; c.near = 1; c.far = 70; this.sun.shadow.bias = -0.0008; this.sun.shadow.normalBias = 0.03;
    this.renderer.shadowMap.type = THREE.PCFShadowMap; this.setQuality(quality);
    this.sky(); this.ground(); this.road(); this.nature(); this.village(); this.air(); this.buildVan();
  }
  setQuality(q: Quality) {
    this.quality = q; this.renderer.setPixelRatio(q === "high" ? Math.min(2, devicePixelRatio) : q === "low" ? Math.min(1, devicePixelRatio) : 0.6); this.renderer.shadowMap.enabled = q === "high"; this.sun.castShadow = q === "high";
    this.scene.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m && "needsUpdate" in m) m.needsUpdate = true; });
  }
  resize(w: number, h: number) { this.renderer.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = w < h ? 74 : 58; this.cam.updateProjectionMatrix(); }
  private cached(k: string, f: () => G) { let g = this.geoCache.get(k); if (!g) { g = f(); this.geoCache.set(k, g); } return g; }
  private sky() {
    const g = new THREE.SphereGeometry(380, 24, 12), top = new THREE.Color(0x86b4cc), low = new THREE.Color(0xe6e6da), col: number[] = [];
    for (let i = 0; i < g.attributes.position.count; i++) { const y = Math.max(0, g.attributes.position.getY(i) / 380); const c = low.clone().lerp(top, Math.min(1, y * 1.7)); col.push(c.r, c.g, c.b); }
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    const sky = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); sky.name = "sky"; sky.renderOrder = -2; this.scene.add(sky);
    const cv = document.createElement("canvas"); cv.width = cv.height = 128; const x = cv.getContext("2d")!, gr = x.createRadialGradient(64, 64, 6, 64, 64, 64); gr.addColorStop(0, "rgba(255,250,226,1)"); gr.addColorStop(0.17, "rgba(255,240,196,.95)"); gr.addColorStop(0.24, "rgba(255,232,180,.35)"); gr.addColorStop(1, "rgba(255,230,180,0)"); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), fog: false, depthWrite: false, transparent: true })); sp.scale.set(95, 95, 1); sp.name = "sunsprite"; this.scene.add(sp);
    const bg = new THREE.BufferGeometry(); bg.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0.12, -0.5, 0.16, 0, 0, 0, -0.12, 0, 0, 0.12, 0, 0, -0.12, 0.5, 0.16, 0], 3));
    for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ color: 0x3b4543, side: THREE.DoubleSide })); this.birds.push(b); this.scene.add(b); }
  }
  /** Plots of mustard, potato, stubble and seedling paddy laid on a grid. */
  private plot(i: number, j: number): 0 | 1 | 2 | 3 { const h = Math.abs(Math.sin(Math.floor(i / 2) * 12.9898 + Math.floor(j / 2) * 78.233) * 43758.5453) % 1; return h < 0.46 ? 0 : h < 0.68 ? 1 : h < 0.86 ? 2 : 3; }
  private river(s: number) { return s > 330 && s < 760 ? -34 : null; }
  private inRiver(x: number, z: number) { for (let s = 330; s <= 760; s += 15) { const c = centre(s); const p = place(s, -44); void c; if (Math.hypot(p.x - x, p.z - z) < 15) return true; } return false; }
  private ground() {
    const cell = 11, seen = new Set<string>(), pos: number[][] = [[], [], [], []], uv: number[][] = [[], [], [], []], tex = [0, 1, 2, 3].map((k) => this.fieldTex(k)), dykes: G[] = [];
    for (let s = -LEAD; s <= ROUTE_LEN + LEAD; s += 9) { const c = centre(s), ci = Math.round(c.x / cell), cj = Math.round(c.z / cell);
      for (let i = ci - 8; i <= ci + 8; i++) for (let j = cj - 2; j <= cj + 2; j++) { const key = i + "," + j; if (seen.has(key)) continue; seen.add(key); const k = this.plot(i, j), x = i * cell, z = j * cell, a = cell / 2; pos[k].push(x - a, 0, z - a, x - a, 0, z + a, x + a, 0, z + a, x - a, 0, z - a, x + a, 0, z + a, x + a, 0, z - a); uv[k].push(0, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0); if (Math.abs(i - ci) < 5) { if (this.plot(i + 1, j) !== k) dykes.push(part(box(0.5, 0.2, cell), 0x86804c, [x + a, 0.02, z])); if (this.plot(i, j + 1) !== k) dykes.push(part(box(cell, 0.2, 0.5), 0x86804c, [x, 0.02, z + a])); } } }
    for (let k = 0; k < 4; k++) { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos[k], 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv[k], 2)); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: tex[k] })); m.position.y = FIELD; m.receiveShadow = true; this.scene.add(m); }
    const dk = new THREE.Mesh(join(dykes), this.mat); dk.position.y = FIELD; this.scene.add(dk);
    const under = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshLambertMaterial({ color: 0x9aa45f })); under.rotation.x = -Math.PI / 2; under.position.set(0, FIELD - 0.12, -700); this.scene.add(under);
    const rp: number[] = []; for (let s = 330; s < 760; s += 12) { const a = place(s, -34), b = place(s, -56), c = place(s + 12, -34), d = place(s + 12, -56); const y = FIELD + 0.06; rp.push(a.x, y, a.z, c.x, y, c.z, b.x, y, b.z, c.x, y, c.z, d.x, y, d.z, b.x, y, b.z); }
    const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.Float32BufferAttribute(rp, 3)); rg.computeVertexNormals(); this.scene.add(new THREE.Mesh(rg, new THREE.MeshPhongMaterial({ color: 0x7fa3a4, specular: 0xfff0d0, shininess: 60, side: THREE.DoubleSide })));
  }
  private fieldTex(k: number) {
    const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d")!, R = rnd(k + 11); const base = ["#a8a33a", "#8a7a50", "#b39a5e", "#6f8f4a"][k]; x.fillStyle = base; x.fillRect(0, 0, 256, 256);
    if (k === 1) for (let i = 0; i < 16; i++) { x.fillStyle = "#7a6440"; x.fillRect(0, i * 16, 256, 7); for (let j = 0; j < 40; j++) { x.fillStyle = R() < 0.5 ? "#4f7a35" : "#5f8b3e"; x.beginPath(); x.arc(R() * 256, i * 16 + 11 + R() * 3, 2.5 + R() * 2.5, 0, 7); x.fill(); } }
    else for (let i = 0; i < 5200; i++) { x.fillStyle = [["#f0cf1c", "#e3bc12", "#f7dd3a", "#6d8a35", "#d9b414"], [], ["#c9b077", "#9d854b", "#d3bd86", "#a8925a"], ["#7fa552", "#5e8240", "#8fb35f", "#547a3a"]][k][Math.floor(R() * [5, 1, 4, 4][k])]; x.fillRect(R() * 256, R() * 256, 1.5 + R() * 2.5, 1.5 + R() * 3.5); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  private road() {
    const c = document.createElement("canvas"); c.width = 256; c.height = 512; const x = c.getContext("2d")!, R = rnd(3); x.fillStyle = "#ffffff"; x.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 9000; i++) { const v = 190 + R() * 65; x.fillStyle = `rgba(${v},${v * 0.97},${v * 0.92},.6)`; x.fillRect(R() * 256, R() * 512, 1 + R() * 3, 1 + R() * 5); }
    for (let i = 0; i < 46; i++) { x.fillStyle = "rgba(120,95,70,.09)"; x.beginPath(); x.ellipse(R() * 256, R() * 512, 3 + R() * 9, 5 + R() * 16, 0, 0, 7); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, map: t }), earth = new THREE.Color(0xc09a6b), rut = new THREE.Color(0x9a764e), grass = new THREE.Color(0x8d9a52), bank = new THREE.Color(0x7f8a45), low = new THREE.Color(0x6e7a3c), edge = new THREE.Color(0xa98c58);
    const R2 = rnd(9), STEP = 1, CH = 60;
    for (let a = -LEAD; a < ROUTE_LEN + LEAD; a += CH) {
      const p: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = []; let rows = 0, cols = 0;
      for (let s = a; s <= Math.min(a + CH, ROUTE_LEN + LEAD - 1); s += STEP) {
        const wl = halfWidth(s, -1), wr = halfWidth(s, 1), n = Math.sin(s * 1.7) * 0.05 + Math.sin(s * 0.63) * 0.06, tt = 0.55;
        const sec: [number, number, THREE.Color][] = [[-wl - 1.35, FIELD - 0.05, low], [-wl - 0.5 + n, -0.38, bank], [-wl, -0.03, edge], [-wl + 0.22, 0, earth], [-tt - 0.16, 0, earth], [-tt, -0.045, rut], [-tt + 0.17, 0, earth], [0, 0.025, Math.sin(s * 0.31) > -0.2 ? grass : earth], [tt - 0.17, 0, earth], [tt, -0.045, rut], [tt + 0.16, 0, earth], [wr - 0.22, 0, earth], [wr, -0.03, edge], [wr + 0.5 + n, -0.38, bank], [wr + 1.35, FIELD - 0.05, low]];
        cols = sec.length; for (const [d, y, cc] of sec) { const q = place(s, d), f = 0.93 + R2() * 0.14; p.push(q.x, y, q.z); col.push(cc.r * f, cc.g * f, cc.b * f); uv.push(d / 4, s / 8); } rows++;
      }
      for (let r = 0; r < rows - 1; r++) for (let k = 0; k < cols - 1; k++) { const i = r * cols + k; idx.push(i, i + 1, i + cols, i + 1, i + cols + 1, i + cols); }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; this.scene.add(m);
    }
    for (const q of STRUCTURES) { const g: G[] = []; const steps = Math.ceil(q.len / 1.5);
      for (let i = 0; i < steps; i++) { const s = q.s + (i + 0.5) * (q.len / steps), th = centre(s).th;
        for (const k of [-1, 1]) { const w = halfWidth(s, k) + 0.12, e = place(s, k * w);
          if (q.kind === "culvert") g.push(part(box(0.24, 1.5, q.len / steps + 0.06), 0xb9a894, [e.x, -0.35, e.z], [0, -th, 0], [1, 1, 1], 0.1));
          else { g.push(part(cyl(0.045, 0.05, 2.1, 6), 0x9c8a4b, [e.x, 0, e.z], [0, 0, 0])); for (const y of [0.5, 0.92]) g.push(part(cyl(0.035, 0.035, q.len / steps + 0.1, 5), 0xb09a55, [e.x, y, e.z], [Math.PI / 2, 0, th])); } }
        if (q.kind === "bridge") for (let j = 0; j < 7; j++) { const c2 = centre(q.s + (i + j / 7) * (q.len / steps)); g.push(part(cyl(0.055, 0.055, 2.9, 5), j % 2 ? 0xb8a25c : 0xa38d4a, [c2.x, 0.0, c2.z], [0, -c2.th, Math.PI / 2])); } }
      const m = new THREE.Mesh(join(g), this.mat); m.castShadow = m.receiveShadow = true; this.scene.add(m); const w = place(q.s + q.len / 2, 0), pond = new THREE.Mesh(new THREE.PlaneGeometry(26, q.len - 1), new THREE.MeshPhongMaterial({ color: 0x6f9396, specular: 0xffeecc, shininess: 50 })); pond.rotation.set(-Math.PI / 2, 0, -w.th); pond.position.set(w.x, FIELD + 0.08, w.z); this.scene.add(pond); }
  }
  private chunk(s: number) { const k = Math.floor(s / 60); let c = this.chunks.find((q) => q.s === k); if (!c) { c = { g: new THREE.Group(), s: k }; this.chunks.push(c); this.scene.add(c.g); } return c.g; }
  private scatter(key: string, make: () => G, list: { s: number; x: number; y: number; z: number; r: number; k: number }[], shadow: boolean, mat: THREE.Material = this.mat) {
    const by = new Map<number, typeof list>(); for (const i of list) { const c = Math.floor(i.s / 60); by.set(c, [...(by.get(c) ?? []), i]); }
    const g = this.cached(key, make), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    for (const [c, l] of by) { const im = new THREE.InstancedMesh(g, mat, l.length); l.forEach((i, n) => { q.setFromAxisAngle(up, i.r); im.setMatrixAt(n, m4.compose(new THREE.Vector3(i.x, i.y, i.z), q, new THREE.Vector3(i.k, i.k, i.k))); }); im.castShadow = shadow; im.computeBoundingSphere(); this.chunk(c * 60 + 1).add(im); }
  }
  private taken: { x: number; z: number; r: number }[] = [];
  private free(x: number, z: number, r: number, road: number) { return distToRoad(x, z) > road && !this.taken.some((t) => Math.hypot(t.x - x, t.z - z) < t.r + r); }
  private nature() {
    this.layoutVillage();
    const R = rnd(42), cell = 11, must: Parameters<Scene3D["scatter"]>[2] = [], pot: typeof must = [], trees: Record<string, typeof must> = { mango: [], neem: [], betel: [], bamboo: [], banana: [], tuft: [] };
    for (let s = -40; s < ROUTE_LEN + 50; s += 0.42) for (const side of [-1, 1]) {
      const d = side * (halfWidth(s, side) + 1.6 + Math.pow(R(), 1.6) * 13), p = place(s, d); if (!this.free(p.x, p.z, 0.2, 3.1) || (d < -25)) continue;
      const k = this.plot(Math.round(p.x / cell), Math.round(p.z / cell)), it = { s, x: p.x, y: FIELD, z: p.z, r: R() * 6.28, k: 0.8 + R() * 0.55 }; if (k === 0) { must.push(it); if (R() < 0.75) { const p2 = place(s, d + side * 0.7); if (distToRoad(p2.x, p2.z) > 3) must.push({ ...it, x: p2.x, z: p2.z, r: R() * 6 }); } } else if (k === 1 && R() < 0.5) pot.push(it);
    }
    for (let s = -40; s < ROUTE_LEN + 50; s += 0.9) for (const side of [-1, 1]) { const p = place(s, side * (halfWidth(s, side) + 0.25 + R() * 0.8)); trees.tuft.push({ s, x: p.x, y: -0.45, z: p.z, r: R() * 6, k: 0.7 + R() * 0.8 }); }
    for (let s = -45; s < ROUTE_LEN + 55; s += 4.5) for (const side of [-1, 1]) {
      const grove = s > 1130 && s < 1330, d = side * (4.6 + R() * (grove ? 9 : 22)), p = place(s, d); if (R() > (grove ? 0.85 : 0.5) || !this.free(p.x, p.z, 1.6, 4.3) || this.inRiver(p.x, p.z)) continue;
      const q = R(), key = grove ? (q < 0.75 ? "bamboo" : "neem") : q < 0.3 ? "betel" : q < 0.52 ? "mango" : q < 0.72 ? "neem" : q < 0.86 ? "banana" : "bamboo"; trees[key].push({ s, x: p.x, y: FIELD, z: p.z, r: R() * 6.28, k: 0.75 + R() * 0.45 }); this.taken.push({ x: p.x, z: p.z, r: 1.2 });
    }
    // a soft tree line far away, so the plain has a horizon
    for (let s = -40; s < ROUTE_LEN + 50; s += 5) for (const side of [-1, 1]) { const p = place(s, side * (52 + R() * 22)); if (distToRoad(p.x, p.z, 9) > 38) trees[R() < 0.6 ? "mango" : "betel"].push({ s, x: p.x, y: FIELD, z: p.z, r: R() * 6, k: 1.1 + R() * 0.8 }); }
    const swayMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); swayMat.onBeforeCompile = (sh) => { sh.uniforms.uT = this.sway; sh.vertexShader = "uniform float uT;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph = instanceMatrix[3].x * .7 + instanceMatrix[3].z * .5; transformed.x += sin(uT * 1.7 + ph) * .07 * position.y; transformed.z += cos(uT * 1.3 + ph) * .05 * position.y;\n#endif"); };
    const mustard = () => { const q = rnd(8), g: G[] = []; for (let i = 0; i < 6; i++) { const x = (q() - 0.5) * 0.7, z = (q() - 0.5) * 0.7, h = 0.62 + q() * 0.32; g.push(part(box(0.02, h, 0.02), 0x6d8c38, [x, h / 2, z], [q() * 0.2, 0, q() * 0.2])); for (let m = 0; m < 5; m++) g.push(part(new THREE.TetrahedronGeometry(0.045 + q() * 0.02), m % 2 ? 0xf6d21c : 0xf0c60f, [x + (q() - 0.5) * 0.13, h - m * 0.045 + 0.05, z + (q() - 0.5) * 0.13], [q() * 3, q() * 3, 0])); g.push(part(new THREE.ConeGeometry(0.1, 0.3, 4), 0x5f8536, [x, 0.17, z])); } return join(g); };
    this.scatter("mustard", mustard, must, false, swayMat);
    this.scatter("potato", () => join([0, 1, 2].map((i) => part(new THREE.IcosahedronGeometry(0.17), i ? 0x4d7a36 : 0x629045, [i * 0.22 - 0.2, 0.13, (i % 2) * 0.15], [i, i, 0], [1, 0.75, 1], 0.3))), pot, false);
    this.scatter("tuft", () => join([0, 1, 2, 3, 4].map((i) => part(new THREE.ConeGeometry(0.035, 0.42, 3), i % 2 ? 0x8f9c4e : 0x71863d, [Math.cos(i * 1.3) * 0.12, 0.19, Math.sin(i * 1.3) * 0.12], [Math.sin(i * 1.3) * 0.4, 0, -Math.cos(i * 1.3) * 0.4]))), trees.tuft, false, swayMat);
    this.scatter("mango", () => crown(treeMango(), 2.4), trees.mango, true); this.scatter("neem", () => crown(treeNeem(), 2.9), trees.neem, true); this.scatter("betel", treeBetel, trees.betel, true); this.scatter("bamboo", () => crown(bamboo(), 0.5), trees.bamboo, true); this.scatter("banana", banana, trees.banana, true);
  }
  private spots: { s: number; d: number; k: string; r: number }[] = [];
  private layoutVillage() {
    this.spots = [
      { s: 8, d: 9, k: "loom", r: 5 }, { s: 24, d: -9.5, k: "home", r: 7 }, { s: 50, d: 10, k: "rugs", r: 3.5 }, { s: 105, d: -10, k: "home", r: 7 }, { s: 128, d: -4.6, k: "blank", r: 1.5 }, { s: 172, d: 11, k: "pond", r: 8 }, { s: 252, d: 6, k: "tubewell", r: 2 }, { s: 262, d: -10, k: "home", r: 7 }, { s: 312, d: 11, k: "home", r: 7 }, { s: 385, d: 10.5, k: "haywork", r: 4 },
      { s: 455, d: 11, k: "mosque", r: 5 }, { s: 500, d: -34.5, k: "boats", r: 4 }, { s: 528, d: 9, k: "home", r: 7 }, { s: 565, d: 6.8, k: "rugs", r: 3.5 }, { s: 612, d: 11.5, k: "loom", r: 5 }, { s: 672, d: -10, k: "pond", r: 8 }, { s: 751, d: 6.8, k: "tea", r: 3.4 }, { s: 772, d: -10.5, k: "home", r: 7 }, { s: 812, d: 7.4, k: "haywork", r: 4 }, { s: 880, d: -11, k: "home", r: 7 }, { s: 985, d: 12, k: "school", r: 8 }, { s: 1022, d: -10.5, k: "pond", r: 8 },
      { s: 1098, d: 11.5, k: "home", r: 7 }, { s: 1252, d: -7, k: "tubewell", r: 2 }, { s: 1268, d: 7.4, k: "rugs", r: 3.5 }, { s: 1300, d: -12, k: "home", r: 7 }, { s: 1395, d: 12, k: "home", r: 7 }, { s: 1482, d: 8, k: "haat", r: 7 }, { s: 1506, d: -8, k: "haat", r: 7 }, { s: 1532, d: 9, k: "haat", r: 7 },
    ];
    for (const q of this.spots) { const p = place(q.s, q.d); this.taken.push({ x: p.x, z: p.z, r: q.r }); }
  }
  private add(g: G, s: number, x: number, y: number, z: number, ry: number, shadow = true, mat: THREE.Material = this.mat) { const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = shadow; m.receiveShadow = true; this.chunk(s).add(m); return m; }
  private village() {
    const R = rnd(77), mud = [0xa67c52, 0xc2a16b, 0xb08e5a, 0x9c7a58], tin = [0xaab4b6, 0x9f6a4c, 0xb9c0bf, 0x8fa3a8];
    this.spots.forEach((q, n) => {
      const p = place(q.s, q.d), face = -p.th - (Math.sign(q.d) * Math.PI) / 2; // front turned to the road
      const L = (dx: number, dz: number) => ({ x: p.x + Math.cos(face) * dx + Math.sin(face) * dz, z: p.z - Math.sin(face) * dx + Math.cos(face) * dz });
      const put = (key: string, f: () => G, dx: number, dz: number, ry = 0, y = FIELD) => { const o = L(dx, dz); if (distToRoad(o.x, o.z) < 3.4) return null; return this.add(this.cached(key, f), q.s, o.x, y, o.z, face + ry); };
      if (["home", "loom", "school", "tea", "haat"].includes(q.k)) { const y = put("yard" + (q.k === "school" ? "S" : ""), () => part(cyl(q.k === "school" ? 7.5 : 5.6, q.k === "school" ? 8 : 6.2, 0.3, 14), 0xb8966a, [0, 0.12, 0], [0, 0, 0], [1, 1, 0.8]), 0, 0.5); if (y) y.castShadow = false; }
      if (q.k === "home") { const w = n % 4; put("house" + w, () => house(4.6 + (w % 2), 3, mud[w], tin[w]), 0, -1.4); put("house2" + w, () => house(3, 2.4, mud[(w + 1) % 4], tin[(w + 2) % 4]), 4.6, 0.6, -Math.PI / 2); put("hay", haystack, -4, 1.2); put("banana", banana, -3.6, -2.6); put("betel", treeBetel, 3, -3.6); put("betel", treeBetel, 1.8, -4); if (n % 2) put("cowT", () => cow(0xa8764a), -2.4, 2.4, 1); put("clothes", () => join([part(cyl(0.03, 0.03, 1.6, 5), 0x8d7144, [-1.3, 0.8, 0]), part(cyl(0.03, 0.03, 1.6, 5), 0x8d7144, [1.3, 0.8, 0]), part(box(2.6, 0.02, 0.02), 0xe0d9c8, [0, 1.55, 0]), part(box(0.8, 0.9, 0.02), 0xb8323a, [-0.6, 1.08, 0]), part(box(0.6, 0.6, 0.02), 0xe9e4d6, [0.25, 1.23, 0]), part(box(0.5, 0.8, 0.02), 0x2c6a8f, [0.9, 1.13, 0])]), 1.8, 2.6, 0.3); }
      if (q.k === "loom" || q.k === "rugs") {
        if (q.k === "loom") put("loomhouse", () => house(6.5, 3.2, 0xb08e5a, 0xa3adb0, true), 0, -1.2);
        for (let i = 0; i < 4; i++) { const o = L(-2.7 + i * 1.8, q.k === "loom" ? 2.6 : 0); if (distToRoad(o.x, o.z) < 3.2) continue; const rug = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 2), new THREE.MeshLambertMaterial({ map: weaveTexture(n * 4 + i), side: THREE.DoubleSide })); rug.position.set(o.x, FIELD + 1.25, o.z); rug.rotation.y = face; rug.castShadow = true; this.chunk(q.s).add(rug); }
        const o = L(0, q.k === "loom" ? 2.55 : -0.05); this.add(this.cached("rail", () => join([part(cyl(0.04, 0.04, 7.4, 5), 0xb09a55, [0, 2.28, 0], [0, 0, Math.PI / 2]), ...[-3.6, 0, 3.6].map((x) => part(cyl(0.045, 0.05, 2.4, 5), 0x9c8a4b, [x, 1.2, 0]))])), q.s, o.x, FIELD, o.z, face);
      }
      if (q.k === "tubewell") put("tw", tubewell, 0, 0);
      if (q.k === "haywork") { put("hay", haystack, -1.4, 0); put("hay", haystack, 1.7, -0.8); }
      if (q.k === "mosque") put("mosque", mosque, 0, -0.5);
      if (q.k === "tea") { put("teahouse", () => house(3.6, 2.4, 0x8f7046, 0x9f6a4c, true), 0, -0.6); put("bench", () => join([part(box(2, 0.08, 0.35), 0x7c5a35, [0, 0.45, 0]), part(box(0.08, 0.45, 0.3), 0x6b4c2c, [-0.8, 0.22, 0]), part(box(0.08, 0.45, 0.3), 0x6b4c2c, [0.8, 0.22, 0])]), 0, 1.9); put("pm1", () => person(0xe6e0d2, 0x3a6a8c), -1.5, 1.6, 2.5); put("pm2", () => person(0x86a6b8, 0x7a4038), 1.5, 1.4, -2.6); }
      if (q.k === "school") { put("school", () => house(10, 3.4, 0xe2d3a5, 0xa3adb0), 0, -1.8); put("flag", flag, 4.2, 2.6); put("kid1", () => person(0xf1f1ea, 0x27518a, { child: true }), -2, 2.5, 0.5); put("kid2", () => person(0xf1f1ea, 0x27518a, { child: true }), -1.2, 2.9, 2.5); }
      if (q.k === "haat") { put("stall", stall, -2.4, 0.4); put("stall", stall, 2.2, -0.3); put("pm3", () => person(0xc8b070, 0x355f4b, { hat: true }), -2.2, -1.1); put("pw1", () => person(0x983244, 0x2f7d62, { sari: true }), 0.4, 1.5, 2); put("pm1", () => person(0xe6e0d2, 0x3a6a8c), 2.4, 1.6, 3); put("betel", treeBetel, 5, -2); }
      if (q.k === "boats") { const o = place(q.s, -38), o2 = place(q.s + 26, -42); this.add(this.cached("boat", boat), q.s, o.x, FIELD, o.z, -p.th + 0.2); this.add(this.cached("boat", boat), q.s, o2.x, FIELD, o2.z, -p.th - 0.1); }
      if (q.k === "pond") { const m = new THREE.Mesh(new THREE.CircleGeometry(6.4, 22), new THREE.MeshPhongMaterial({ color: 0x6d9190, specular: 0xfff0d0, shininess: 70 })); m.rotation.x = -Math.PI / 2; m.position.set(p.x, FIELD + 0.1, p.z); this.chunk(q.s).add(m); const ring = this.add(this.cached("pondring", () => part(new THREE.TorusGeometry(6.6, 0.45, 5, 26), 0x8a8a4e, [0, 0, 0], [Math.PI / 2, 0, 0], [1, 1, 0.6])), q.s, p.x, FIELD + 0.05, p.z, 0); ring.castShadow = false; put("banana", banana, -6.4, -4); put("betel", treeBetel, 6.2, -4.5); this.add(this.cached("ducks", ducks), q.s, p.x + 1, FIELD + 0.08, p.z, R() * 6); }
    });
    for (let s = 70, i = 0; s < ROUTE_LEN - 30; s += 47, i++) { const side = i % 2 ? 1 : -1, q = place(s, side * (6.5 + (i % 4) * 2.4)); if (!this.free(q.x, q.z, 0.9, 4.6) || this.inRiver(q.x, q.z)) continue; const m = this.add(this.cached("work" + (i % 3), () => [person(0xd9d2bf, 0x3a6a8c, { hat: true }), person(0x983244, 0xc0562f, { sari: true }), person(0x7fa0b4, 0x5a4a78, { hat: true })][i % 3]), s, q.x, FIELD, q.z, i * 1.9); m.rotation.order = "YXZ"; m.rotation.x = -0.5; }
    for (const st of STOPS) {
      const p = place(st.s, halfWidth(st.s, -1) * -1 - 0.45), c = document.createElement("canvas"); c.width = 256; c.height = 160; const x = c.getContext("2d")!; x.fillStyle = "#f2b90f"; x.fillRect(0, 0, 256, 160); x.fillStyle = "#a81f2b"; for (let i = 0; i < 8; i++) for (const y of [0, 142]) { x.beginPath(); x.moveTo(i * 32 + 16, y); x.lineTo(i * 32 + 32, y + 9); x.lineTo(i * 32 + 16, y + 18); x.lineTo(i * 32, y + 9); x.fill(); }
      x.fillStyle = "#14231f"; x.textAlign = "center"; const fam = getComputedStyle(document.documentElement).getPropertyValue("--font-baloo") || "sans-serif"; x.font = `800 40px ${fam}`; x.fillText(st.bn, 128, 72, 240); x.font = `700 34px ${fam}`; x.fillText(String(st.s).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]) + " মি", 128, 118);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const b = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.78, 0.05), [0, 1, 2, 3, 4, 5].map((i) => (i > 3 ? new THREE.MeshLambertMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.4 }) : new THREE.MeshLambertMaterial({ color: 0x7a4e2f })))); const front = place(st.s - 0.1, halfWidth(st.s, -1) * -1 - 0.45); b.position.set(front.x, 1.95, front.z); b.rotation.y = -p.th; b.castShadow = true; this.chunk(st.s).add(b);
      this.add(this.cached("pole", () => part(cyl(0.05, 0.06, 3.4, 6), 0xa8934f, [0, 0.75, 0])), st.s, p.x, -0.1, p.z, 0);
    }
  }
  /** Low winter mist, cooking smoke and road dust. A handful of soft sprites, so cheap phones cope. */
  private air() {
    const cv = document.createElement("canvas"); cv.width = cv.height = 64; const x = cv.getContext("2d")!, g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(0.5, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    const map = new THREE.CanvasTexture(cv), mk = (color: number, opacity: number) => new THREE.Sprite(new THREE.SpriteMaterial({ map, color, opacity, transparent: true, depthWrite: false }));
    for (let i = 0; i < 9; i++) { const s = mk(0xeef0e8, 0.3); (s.material as THREE.SpriteMaterial).fog = false; s.scale.set(46, 5.5, 1); this.mist.push({ s, a: ((i * 61) % 100) / 100, d: 34 + (i % 3) * 16 }); this.scene.add(s); }
    for (const q of this.spots.filter((k) => k.k === "home")) { const p = place(q.s, q.d + Math.sign(q.d) * 3.4); for (let i = 0; i < 5; i++) { const s = mk(0xd9dcda, 0.3); this.chunk(q.s).add(s); this.puffs.push({ s, x: p.x, z: p.z, o: i / 5, home: q.s }); } }
    for (let i = 0; i < 10; i++) { const s = mk(0xd2b48a, 0); this.dust.push({ s, life: 0 }); this.scene.add(s); }
  }
  private moveAir(sim: Sim, dt: number) {
    const T = this.still ? 0 : this.t;
    this.mist.forEach((m, i) => { const u = (m.a + T * 0.004) % 1, c = place(sim.s + m.d, (u - 0.5) * 120); m.s.position.set(c.x, FIELD + 1.5 + (i % 2) * 0.7, c.z); });
    for (const q of this.puffs) { if (Math.abs(q.home - sim.s) > 120) continue; const u = (q.o + T * 0.09) % 1; q.s.position.set(q.x + u * u * 2.6, 2.1 + u * 5.5, q.z + u); const k = 0.7 + u * 2.6; q.s.scale.set(k, k, 1); (q.s.material as THREE.SpriteMaterial).opacity = 0.34 * Math.sin(u * Math.PI); }
    this.dustT += dt; if (this.dustT > 0.16 && sim.v > 2.6 && !sim.done && !this.still) { this.dustT = 0; const d = this.dust.find((q) => q.life <= 0); if (d) { d.life = 1; const side = this.dust.indexOf(d) % 2 ? 0.5 : -0.5, p = place(sim.s - 0.35, sim.d + side); d.s.position.set(p.x, 0.12, p.z); } }
    for (const d of this.dust) { if (d.life <= 0) { d.s.visible = false; continue; } d.life -= dt * 1.1; d.s.visible = true; const k = 0.25 + (1 - d.life) * 0.9; d.s.scale.set(k, k * 0.7, 1); d.s.position.y += dt * 0.22; (d.s.material as THREE.SpriteMaterial).opacity = Math.max(0, d.life) * 0.3; }
  }
  private buildVan() {
    const wood = [0xa9743f, 0x97642f, 0xb5814b, 0x8d5c2c], g: G[] = [];
    for (let i = 0; i < 9; i++) g.push(part(box(0.112, 0.045, 1.5), wood[i % 4], [-0.46 + i * 0.115, 0.72, 0.02]));
    for (const z of [-0.6, 0, 0.6]) g.push(part(box(1.06, 0.06, 0.07), 0x6a4522, [0, 0.67, z]));
    for (const x of [-0.5, 0.5]) g.push(part(box(0.05, 0.09, 1.52), 0xa81f2b, [x, 0.75, 0.02])); g.push(part(box(1.05, 0.09, 0.05), 0x1f4a86, [0, 0.75, 0.79])); for (let i = 0; i < 6; i++) g.push(part(box(0.09, 0.09, 0.012), 0xf2b90f, [-0.42 + i * 0.168, 0.75, 0.82], [0, 0, 0.785]));
    g.push(part(cyl(0.03, 0.03, 1.02, 6), 0x3a3f42, [0, 0.36, 0], [0, 0, Math.PI / 2])); for (const x of [-0.38, 0.38]) g.push(part(box(0.05, 0.34, 0.05), 0x3a3f42, [x, 0.52, 0]));
    const tube = (a: V3, b: V3, r = 0.022, c = 0x2c5a50) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()), e = new THREE.Euler().setFromQuaternion(q), m = A.clone().add(B).multiplyScalar(0.5); return part(cyl(r, r, d.length(), 6), c, [m.x, m.y, m.z], [e.x, e.y, e.z]); };
    g.push(tube([0, 0.32, -0.95], [0, 0.95, -0.82]), tube([0, 0.32, -0.95], [0, 0.82, -1.5]), tube([0, 0.86, -0.84], [0, 0.9, -1.48]), tube([0, 0.32, -0.95], [-0.2, 0.5, -0.6]), tube([0, 0.32, -0.95], [0.2, 0.5, -0.6]), part(box(0.2, 0.06, 0.27), 0x2a211b, [0, 1.0, -0.8]), tube([0.1, 0.33, -0.95], [0.1, 0.36, -0.05], 0.01, 0x222222), tube([0.1, 0.26, -0.95], [0.1, 0.3, -0.05], 0.01, 0x222222));
    const bm = new THREE.Mesh(join(g), this.mat); bm.castShadow = true; bm.receiveShadow = true; this.body.add(bm);
    const wg = wheelGeo(0.36); for (const [x, z] of [[-0.5, 0], [0.5, 0]]) { const w = new THREE.Mesh(wg, this.mat); w.position.set(x, 0.37, z); w.castShadow = true; this.wheels.push(w); this.body.add(w); }
    const fw = new THREE.Mesh(wg, this.mat); fw.position.set(0, 0.37, -0.12); fw.castShadow = true; this.wheels.push(fw); this.front.add(fw);
    const hb = new THREE.Mesh(join([tube([0.05, 0.37, -0.12], [0.03, 0.95, 0.07], 0.016), tube([-0.05, 0.37, -0.12], [-0.03, 0.95, 0.07], 0.016), tube([0, 0.9, 0.05], [0, 1.12, 0.1], 0.02, 0x9aa0a1), tube([-0.27, 1.14, 0.22], [0, 1.12, 0.08], 0.016, 0x9aa0a1), tube([0.27, 1.14, 0.22], [0, 1.12, 0.08], 0.016, 0x9aa0a1), part(ball(0.045, 8), 0xe8c24a, [0.13, 1.18, 0.13]), part(box(0.1, 0.02, 0.5), 0xa81f2b, [0, 0.77, -0.12])]), this.mat); hb.castShadow = true; this.front.add(hb); this.front.position.set(0, 0, -1.58); this.body.add(this.front);
    this.rider = new THREE.Group(); const torso = person(0xe9e4d4, 0x2f6b8a, { seat: true }); torso.translate(0, -0.84, 0);
    const up = new THREE.Mesh(join([torso, part(cyl(0.19, 0.2, 0.26, 8), 0x2f6b8a, [0, 0.04, 0]), part(box(0.2, 0.03, 0.42), 0xb8323a, [0.13, 0.56, 0], [0, 0, -0.3]), part(cyl(0.04, 0.035, 0.62, 5), 0xe9e4d4, [-0.22, 0.3, -0.27], [1.15, 0, -0.12]), part(cyl(0.04, 0.035, 0.62, 5), 0xe9e4d4, [0.22, 0.3, -0.27], [1.15, 0, 0.12])]), this.mat); up.castShadow = true; up.rotation.x = -0.2; this.rider.add(up); this.rider.position.set(0, 1.05, -0.8); this.body.add(this.rider);
    const lg = part(cyl(0.05, 0.075, 1, 6), 0x8a5a3c, [0, -0.5, 0]); for (let i = 0; i < 2; i++) { const l = new THREE.Mesh(lg, this.mat); l.castShadow = true; this.legs.push(l); this.body.add(l); }
    this.crankM = new THREE.Mesh(join([part(box(0.02, 0.34, 0.03), 0x9aa0a1), part(box(0.12, 0.02, 0.07), 0x222222, [0.08, 0.17, 0]), part(box(0.12, 0.02, 0.07), 0x222222, [-0.08, -0.17, 0]), part(cyl(0.09, 0.09, 0.015, 12), 0x55595a, [0.1, 0, 0], [0, 0, Math.PI / 2])]), this.mat); this.crankM.position.set(0, 0.32, -0.95); this.body.add(this.crankM);
    this.body.add(this.cargo); this.van.add(this.body); this.scene.add(this.van);
    const sh = [person(0xc8b070, 0x355f4b), person(0x86a6b8, 0x7a4038), person(0x983244, 0x2f7d62, { sari: true })]; sh.forEach((q) => { const m = new THREE.Mesh(q, this.mat); m.castShadow = true; m.visible = false; this.helpers.push(m); this.scene.add(m); });
  }
  private goodsMesh(kind: string, qty: number, high: boolean) {
    const g = new THREE.Group();
    for (let i = 0; i < qty; i++) {
      if (kind === "potato") { const m = new THREE.Mesh(this.cached("sack", sack), this.mat); const lay = high ? i : Math.floor(i / 3), c = high || i > 2 ? 0 : i - (Math.min(3, qty) - 1) / 2; m.position.set(c * 0.33, 0.93 + lay * 0.32, 0.12 + (high ? (i % 2) * 0.05 : 0)); m.rotation.y = high ? i * 1.57 : 0.05 * c; m.castShadow = true; g.add(m); }
      else { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 1.05, 12), new THREE.MeshLambertMaterial({ map: weaveTexture(i + 3) })); const lay = high ? i : i < 3 ? 0 : 1, c = high || i > 2 ? 0 : i - (Math.min(3, qty) - 1) / 2; m.rotation.set(0, 0, Math.PI / 2); m.position.set(0, 0.9 + lay * 0.27, 0.1 + c * 0.32); m.castShadow = true; g.add(m); }
    }
    return g;
  }
  private folkMesh(f: Folk) {
    const shirts = [0xe6e0d2, 0x86a6b8, 0xc8b070, 0x9aa66a, 0xb06a4a, 0x6f8fae], low = [0x3a6a8c, 0x7a4038, 0x355f4b, 0x5a4a78, 0x2f6b8a, 0x8a5a2c];
    const g = f.kind === "farmer" ? person(shirts[f.col], low[f.col], { hat: f.col % 2 === 0 }) : f.kind === "child" ? person(0xf1f1ea, 0x27518a, { child: true, bag: true }) : f.kind === "woman" ? join([person(0x983244, f.col % 2 ? 0xc0562f : 0x2f7d62, { sari: true }), part(box(1.3, 0.03, 1.7), 0xd9b45e, [0.9, 0.03, 0], [0, 0, 0], [1, 1, 1], 0.2)]) : f.kind === "cow" ? cow(f.col % 2 ? 0xa8764a : 0xe4dccb) : f.kind === "goat" ? goat(f.col % 2 ? 0x2c2420 : 0x8d6a48) : f.kind === "duck" ? ducks() : cart();
    if (f.kind === "woman") g.rotateY(f.home > 0 ? 0 : Math.PI); const m = new THREE.Mesh(g, this.mat); m.castShadow = true; return m;
  }
  /** A red cloth on a bamboo stick where the last ride ended. */
  markFall(s: number) {
    for (const side of [-1, 1]) { const p = place(s, side * (halfWidth(s, side) + 0.3)); this.add(this.cached("pole", () => part(cyl(0.05, 0.06, 3.4, 6), 0xa8934f, [0, 0.75, 0])), s, p.x, -0.9, p.z, 0);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.42), new THREE.MeshBasicMaterial({ color: 0xc0242f, side: THREE.DoubleSide })), q = place(s, side * (halfWidth(s, side) + 0.3) + side * 0.38); m.position.set(q.x, 1.3, q.z); m.rotation.y = -p.th; this.chunk(s).add(m); }
  }
  frame(sim: Sim, dt: number, view: "ride" | "attract" = "ride") {
    this.t += dt; if (!this.still) this.sway.value = this.t;
    const p = place(sim.s, sim.d), yaw = -(p.th + sim.eps), slow = sim.sinceEnd;
    let roll = -sim.side * sim.lift * 0.42 - Math.sign(sim.delta) * Math.min(1, sim.ratio) * -0.05, y = 0, dx = 0;
    if (!sim.done && sim.over > -0.05) { roll -= (sim.d > 0 ? 1 : -1) * Math.min(0.16, (sim.over + 0.05) * 0.8); y = -Math.max(0, sim.over) * 0.3; }
    const fell = sim.done && ["tipped", "left_road", "hit_wall"].includes(sim.done);
    if (fell) { const u = Math.min(1, slow / 0.8), back = Math.max(0, Math.min(1, (slow - 2.6) / 1.4)), k = u * u * (1 - back * back * (3 - 2 * back)), off = sim.done === "left_road"; const max = sim.done === "hit_wall" ? 0.35 : 1.32; roll = -sim.side * max * k; dx = sim.side * (off ? 1.25 * u * (1 - back * 0.55) : 0.35 * k); y = off ? -0.85 * Math.min(1, u * 1.2) * (1 - back * 0.55) + 0.25 * k : 0.28 * k; }
    this.van.position.set(p.x + Math.cos(p.th) * dx, y + Math.abs(Math.sin(sim.s * 5)) * 0.008 * Math.min(1, sim.v), p.z + Math.sin(p.th) * dx); this.van.rotation.set(0, yaw, 0); this.body.rotation.z = roll; this.body.rotation.x = Math.sin(sim.s * 3.1) * 0.004 * sim.v;
    this.front.rotation.y = -sim.delta * 1.35; const spin = -sim.s / 0.37; for (const w of this.wheels) w.rotation.x = spin;
    this.crankM.rotation.x = -sim.crank; this.rider.rotation.z = Math.sin(sim.crank) * 0.035 + sim.lift * sim.side * 0.35; this.rider.position.y = 1.05 + Math.abs(Math.sin(sim.crank)) * 0.012;
    this.legs.forEach((l, i) => { const a = -sim.crank + i * Math.PI, sx = i ? -0.09 : 0.09, py = 0.33 + Math.cos(a) * 0.17, pz = -0.95 + Math.sin(a) * 0.17, hip = new THREE.Vector3(sx, 1.03, -0.84), foot = new THREE.Vector3(sx, py, pz), d = foot.clone().sub(hip); l.position.copy(hip); l.scale.set(1, d.length(), 1); l.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.normalize()); });
    const loads = sim.loads().filter((l) => l.kind && l.qty), key = JSON.stringify(loads); if (key !== this.cargoKey) { this.cargoKey = key; this.cargo.clear(); let up = 0; for (const l of loads) { const g = this.goodsMesh(l.kind!, l.qty, l.stacking === "high"); g.position.y = up; up += l.stacking === "high" ? l.qty * 0.3 : Math.ceil(l.qty / 3) * 0.34; this.cargo.add(g); } }
    for (const f of sim.folk) { const near = f.s - sim.s > -25 && f.s - sim.s < 130; let m = this.folkM.get(f.id); if (!near) { if (m) m.visible = false; continue; } if (!m) { m = this.folkMesh(f); this.folkM.set(f.id, m); this.scene.add(m); } m.visible = true; const q = place(f.s, f.d), half = halfWidth(f.s, Math.sign(f.d) || 1), drop = Math.max(0, Math.abs(f.d) - half), gy = -Math.min(0.5, drop * 0.75); m.position.set(q.x, gy + (f.vs && !this.still ? Math.abs(Math.sin(this.t * 6 + f.phase)) * 0.03 : 0), q.z); const cross = f.kind === "cow" || f.kind === "goat" || f.kind === "duck"; m.rotation.y = cross ? -q.th + (Math.cos(this.t * 0.35 + f.phase) > 0 ? -1.25 : 1.25) : f.kind === "woman" ? -q.th : -q.th + (f.vs < 0 ? Math.PI : 0); if (isAnimal(f.kind)) m.rotation.x = Math.sin(this.t * 2 + f.phase) * 0.015; }
    for (const j of sim.jobs) { let m = this.waiting.get(j.id); if (!m) { m = this.goodsMesh(j.kind, j.qty, false); const q = place(j.pickS, -(halfWidth(j.pickS, -1) + 0.05)); m.position.set(q.x, -0.72, q.z); m.rotation.y = -q.th; this.waiting.set(j.id, m); this.scene.add(m); } m.visible = j.state === "waiting"; }
    this.helpers.forEach((h, i) => { h.visible = !!fell && slow > 1; if (!h.visible) return; const u = Math.min(1, (slow - 1) / 1.5), a = [2.4, 3.6, 4.5][i], r = 5 - 3.55 * u, c = this.van.position; h.position.set(c.x + Math.cos(a + p.th) * r, Math.max(-0.7, y - 0.05 + (u < 1 ? Math.abs(Math.sin(slow * 9 + i)) * 0.05 : 0)), c.z + Math.sin(a + p.th) * r); h.rotation.y = Math.atan2(h.position.x - c.x, h.position.z - c.z); h.rotation.x = slow > 2.6 && slow < 4 ? -0.3 : 0; });
    // camera: low, behind, both sides of the road in view
    const th = p.th + sim.eps * 0.45, fx = Math.sin(th), fz = -Math.cos(th), wide = this.cam.aspect < 1;
    const back = view === "attract" ? 4.1 : wide ? 4.9 : 4.5, up = view === "attract" ? 1.75 : wide ? 2.25 : 1.95, sideV = view === "attract" && !wide ? -1.15 : 0; const aim = place(sim.s + 6.5, sim.d * 0.4);
    const want = new THREE.Vector3(p.x - fx * back + Math.cos(th) * sideV, up, p.z - fz * back + Math.sin(th) * sideV), at = new THREE.Vector3(aim.x, 0.75, aim.z); if (view === "attract" && !wide) { at.x -= Math.cos(th) * 1.7; at.z -= Math.sin(th) * 1.7; } if (sim.done) { at.lerp(this.van.position, Math.min(1, slow)); }
    const k = this.first ? 1 : 1 - Math.exp(-dt * 5); this.first = false; this.camPos.lerp(want, k); this.look.lerp(at, k); this.cam.position.copy(this.camPos); this.cam.lookAt(this.look); if (!this.still) this.cam.rotateZ(-sim.delta * 0.05 * Math.min(1, sim.v / 3));
    const sd = new THREE.Vector3(-0.62, 0.5, -0.6).normalize(); this.sun.target.position.copy(this.van.position); this.sun.position.copy(this.van.position).addScaledVector(sd, 34);
    const sky = this.scene.getObjectByName("sky")!, sp = this.scene.getObjectByName("sunsprite")!; sky.position.copy(this.cam.position); sp.position.copy(this.cam.position).add(new THREE.Vector3(-0.45, 0.24, -1).normalize().multiplyScalar(340));
    this.birds.forEach((b, i) => { const a = this.t * 0.05 + i * 0.09; b.position.set(this.cam.position.x + Math.sin(a) * 45 - 10 + (i % 3) * 2, 19 + (i % 4), this.cam.position.z - 52 + i * 1.6); b.scale.set(1.5, 1 + Math.sin(this.t * 7 + i) * 1.3, 1.5); });
    this.moveAir(sim, dt);
    const now = Math.floor(sim.s / 60); for (const c of this.chunks) c.g.visible = c.s >= now - 1 && c.s <= now + (this.quality === "min" ? 1 : 2);
    this.renderer.render(this.scene, this.cam);
  }
  dispose() { this.scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose?.(); const q = m.material as THREE.Material | THREE.Material[] | undefined; for (const i of Array.isArray(q) ? q : q ? [q] : []) { (i as THREE.MeshLambertMaterial).map?.dispose(); i.dispose(); } }); this.renderer.dispose(); }
}
