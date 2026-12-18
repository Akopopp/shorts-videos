// PATH: code/src/engine/kits/arctic/houses.ts   (NEW FILE - part 6 of the Longyearbyen set; FIXED: power-line wire orientation)
// Static town pieces built into the merged Build (arcticMats.ts): Longyearbyen houses on STILTS (posts + braces, platform, plank walls,
// corner trims, gable roof with snow slabs and icicles, framed windows - lit or dark - with snow on the sills, door with a little snowy
// canopy, steps up to the door with a railing, chimney), the church with its steeple, street lamps, power poles + sagging wires,
// snowmobiles, the cemetery (leaning half-buried crosses, fence), the airstrip furniture (hangar, edge markers, windsock), snow drifts.
// Material keys: wood (planks, vertex tint) | trim | roof | snow | metal | dark | glass (emissive, lit window) | glassOff | bulb | icicle | pool.
// Hard surfaces use boxes (flat normals), round things (drifts, mounds, caps) use spheres (smooth normals).
import * as THREE from 'three';
import {Build, G, darkHex, type P3} from './arcticMats';
import {HOUSES, LAMPS, LAMP_BULB_Y, POLES, SNOWMOBILES, CHURCH, CEMETERY, CROSSES, GATE, AIRSTRIP, HANGAR, STREET, type House} from './arcticData';

const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const SNOW = '#f2f4fa', STILT = '#4a3a36', DARKWOOD = '#5a463e';
/** triangle prism (gable end): base -0.5..0.5 on x, apex at y 1, extruded 1 along z, centred */
const GABLE = (() => { const s = new THREE.Shape(); s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0, 1); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {depth: 1, bevelEnabled: false}); g.translate(0, 0, -0.5); g.clearGroups(); return g; })();
const ICICLE = (() => { const g = new THREE.ConeGeometry(1, 1, 6); g.rotateX(Math.PI); g.translate(0, -0.5, 0); return g; })();
const UP = new THREE.Vector3(0, 1, 0);

function windowAt(b: Build, x: number, y: number, z: number, w: number, h: number, trim: string, lit: boolean) {
  b.add(lit ? 'glass' : 'glassOff', G.plane, '#ffffff', [x, y, z + 0.015], [w, h, 1], undefined, 'keep');
  for (const [px, py, sx, sy] of [[x, y + h / 2 + 0.05, w + 0.22, 0.1], [x, y - h / 2 - 0.05, w + 0.22, 0.1], [x - w / 2 - 0.05, y, 0.1, h], [x + w / 2 + 0.05, y, 0.1, h], [x, y, 0.05, h], [x, y + 0.08, w, 0.05]] as [number, number, number, number][])
    b.box('trim', trim, [px, py, z + 0.04], [sx, sy, 0.08]);
  b.box('trim', trim, [x, y - h / 2 - 0.12, z + 0.08], [w + 0.3, 0.06, 0.18]);
  b.add('snow', G.hemi, SNOW, [x, y - h / 2 - 0.09, z + 0.09], [w * 0.55, 0.06, 0.1]);
}
export function stiltHouse(b: Build, h: House) {
  const {w, d, h: H, col, trim, roof, stilt: S} = h, y0 = S + 0.2, R = d * 0.36, ang = Math.atan2(R, d / 2 + 0.3), Ls = Math.hypot(d / 2 + 0.45, R + 0.1);
  const frame = (extra = 0) => new THREE.Matrix4().makeTranslation(h.x, 0, h.z).multiply(new THREE.Matrix4().makeRotationY((h.face === 1 ? 0 : Math.PI) + extra));
  b.base = frame();
  for (const sx of [-1, 0, 1]) for (const sz of [-1, 1]) {
    const px = sx * (w / 2 - 0.25), pz = sz * (d / 2 - 0.25);
    b.box('dark', STILT, [px, S / 2, pz], [0.22, S, 0.22]);
    b.add('snow', G.hemi, SNOW, [px, 0, pz], [0.32, 0.12, 0.32]);
  }
  for (const sz of [-1, 1]) for (const sx of [-1, 1]) { const len = Math.hypot(w / 2 - 0.25, S); b.box('dark', STILT, [sx * (w / 4 - 0.12), S / 2, sz * (d / 2 - 0.25)], [len, 0.1, 0.08], [0, 0, sx * sz * Math.atan2(S, w / 2 - 0.25)]); }
  b.box('dark', DARKWOOD, [0, S + 0.1, 0], [w + 0.3, 0.2, d + 0.3]);
  b.box('wood', col, [0, y0 + H / 2, 0], [w, H, d]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box('trim', trim, [sx * (w / 2 + 0.01), y0 + H / 2, sz * (d / 2 + 0.01)], [0.16, H, 0.16]);
  b.box('trim', trim, [0, y0 + 0.06, 0], [w + 0.08, 0.12, d + 0.08]); b.box('trim', trim, [0, y0 + H - 0.08, 0], [w + 0.08, 0.16, d + 0.08]);
  for (const sx of [-1, 1]) b.add('wood', GABLE, col, [sx * w / 2, y0 + H, 0], [d, R, 0.12], [0, Math.PI / 2, 0]);
  for (const sz of [-1, 1]) {
    b.box('roof', roof, [0, y0 + H + R / 2 + 0.05, sz * (d / 4 + 0.08)], [w + 0.7, 0.14, Ls], [sz * ang, 0, 0]);
    b.box('snow', SNOW, [0, y0 + H + R / 2 + 0.17, sz * (d / 4 + 0.08)], [w + 0.6, 0.16, Ls - 0.08], [sz * ang, 0, 0]);
    b.add('snow', G.cyl, SNOW, [0, y0 + H - 0.02, sz * (d / 2 + 0.42)], [0.12, w + 0.6, 0.12], [0, 0, Math.PI / 2]);
    const n = Math.floor((w + 0.4) / 0.32);
    for (let i = 0; i < n; i++) { const r = hash(h.seed * 17 + i * 3 + (sz > 0 ? 0 : 99)); if (r < 0.35) continue;
      b.add('icicle', ICICLE, '#d6ecfa', [-w / 2 - 0.15 + (i + 0.5) * ((w + 0.3) / n), y0 + H - 0.1, sz * (d / 2 + 0.4)], [0.035 + r * 0.025, 0.12 + r * 0.45, 0.035 + r * 0.025]); }
  }
  b.box('roof', darkHex(roof, 0.8), [0, y0 + H + R + 0.12, 0], [w + 0.7, 0.12, 0.22]);
  const lit = (i: number) => hash(h.seed * 9.1 + i) > 0.22, nf = w > 8 ? 3 : 2;
  for (let i = 0; i < nf; i++) { const x = -w / 2 + (w * (i + 0.5)) / nf + (i === 0 ? 0.35 : 0); if (Math.abs(x - -w * 0.28) < 0.9) continue; windowAt(b, x, y0 + H * 0.55, d / 2, 0.95, 1.05, trim, lit(i)); }
  b.base = frame(Math.PI); for (let i = 0; i < 2; i++) windowAt(b, -w / 4 + i * w / 2, y0 + H * 0.55, d / 2, 0.9, 1.0, trim, lit(10 + i));
  for (const sx of [-1, 1]) { b.base = frame(sx * Math.PI / 2); windowAt(b, 0, y0 + H * 0.58, w / 2, 0.8, 0.9, trim, lit(20 + sx)); }
  b.base = frame();
  const dx = -w * 0.28, dz = d / 2;
  b.box('dark', darkHex(col, 0.5), [dx, y0 + 0.98, dz + 0.03], [0.95, 1.95, 0.08]);
  for (const [px, py, sx, sy] of [[dx, y0 + 2.0, 1.2, 0.1], [dx - 0.55, y0 + 0.98, 0.1, 1.95], [dx + 0.55, y0 + 0.98, 0.1, 1.95]] as [number, number, number, number][]) b.box('trim', trim, [px, py, dz + 0.06], [sx, sy, 0.1]);
  b.add('metal', G.sph, '#d8b860', [dx + 0.32, y0 + 0.95, dz + 0.1], [0.04, 0.04, 0.04], undefined, 'keep');
  b.box('roof', roof, [dx, y0 + 2.25, dz + 0.4], [1.5, 0.08, 0.85], [0.18, 0, 0]); b.box('snow', SNOW, [dx, y0 + 2.34, dz + 0.4], [1.42, 0.1, 0.78], [0.18, 0, 0]);
  const steps = 5, run = 1.6;
  for (let i = 0; i < steps; i++) { const y = (S + 0.2) * ((i + 1) / steps), z = dz + run - (run * (i + 0.5)) / steps;
    b.box('dark', DARKWOOD, [dx, y - 0.06, z], [1.1, 0.1, run / steps + 0.02]); b.box('snow', SNOW, [dx, y + 0.0, z], [1.0, 0.04, run / steps - 0.04]);
    b.box('dark', STILT, [dx, y / 2, z], [0.9, y, 0.06]); }
  for (const sx of [-1, 1]) { b.box('dark', STILT, [dx + sx * 0.58, (S + 1.1) / 2 + 0.2, dz + run * 0.5], [0.06, 0.06, Math.hypot(run, S) + 0.2], [Math.atan2(S, run), 0, 0]);
    b.box('dark', STILT, [dx + sx * 0.58, 0.55, dz + run + 0.02], [0.08, 1.1, 0.08]); }
  b.add('pool', G.plane, '#ffffff', [dx + 0.6, 0.03, dz + run + 1.6], [4.4, 3.0, 1], [-Math.PI / 2, 0, 0], 'keep');
  if (h.chim) { const cx = w * 0.22, cz = -d * 0.1, top = y0 + H + R * 0.72 + 0.9;
    b.box('trim', '#6a3a34', [cx, top - 0.65, cz], [0.5, 1.4, 0.5]); b.box('trim', '#4a2a26', [cx, top + 0.06, cz], [0.62, 0.1, 0.62]); b.add('snow', G.hemi, SNOW, [cx, top + 0.1, cz], [0.32, 0.12, 0.32]); }
  for (const sz of [-1, 1]) b.add('snow', G.hemi, SNOW, [0, 0, sz * (d / 2 + 0.3)], [w * 0.55, 0.35, 0.7]);
  b.base = new THREE.Matrix4();
}
export function church(b: Build) {
  const {x, z} = CHURCH, w = 8, d = 12, H = 5, S = 0.8, y0 = S, R = 3.2, col = '#8a3a2e', trim = '#f2eee4';
  b.base = new THREE.Matrix4().makeTranslation(x, 0, z);
  b.box('dark', DARKWOOD, [0, S / 2, 0], [w + 0.4, S, d + 0.4]);
  b.box('wood', col, [0, y0 + H / 2, 0], [w, H, d]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box('trim', trim, [sx * (w / 2 + 0.01), y0 + H / 2, sz * (d / 2 + 0.01)], [0.18, H, 0.18]);
  for (const sz of [-1, 1]) b.add('wood', GABLE, col, [0, y0 + H, sz * d / 2], [w, R, 0.14]);
  const ang = Math.atan2(R, w / 2 + 0.3), Ls = Math.hypot(w / 2 + 0.5, R + 0.1);
  for (const sx of [-1, 1]) { b.box('roof', '#2e3440', [sx * (w / 4 + 0.08), y0 + H + R / 2 + 0.05, 0], [Ls, 0.16, d + 0.7], [0, 0, -sx * ang]);
    b.box('snow', SNOW, [sx * (w / 4 + 0.08), y0 + H + R / 2 + 0.19, 0], [Ls - 0.1, 0.18, d + 0.6], [0, 0, -sx * ang]); }
  for (const sx of [-1, 1]) { b.base = new THREE.Matrix4().makeTranslation(x, 0, z).multiply(new THREE.Matrix4().makeRotationY(sx * Math.PI / 2)); for (let i = 0; i < 4; i++) windowAt(b, -d / 2 + 1.8 + i * 2.8, y0 + 2.6, w / 2, 0.8, 2.0, trim, true); }
  b.base = new THREE.Matrix4().makeTranslation(x, 0, z);
  const tz = d / 2 + 1.4, TH = 9;
  b.box('wood', col, [0, TH / 2, tz], [3, TH, 3]); for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box('trim', trim, [sx * 1.51, TH / 2, tz + sz * 1.51], [0.16, TH, 0.16]);
  b.box('trim', trim, [0, TH, tz], [3.4, 0.25, 3.4]); b.add('roof', G.pyr, '#2e3440', [0, TH + 2.6, tz], [2.3, 5.2, 2.3], [0, Math.PI / 4, 0]);
  b.add('snow', G.pyr, SNOW, [0, TH + 1.1, tz], [2.4, 2.2, 2.4], [0, Math.PI / 4, 0]);
  b.box('metal', '#d8b860', [0, TH + 5.8, tz], [0.1, 1.2, 0.1]); b.box('metal', '#d8b860', [0, TH + 6.05, tz], [0.6, 0.1, 0.1]);
  b.base = new THREE.Matrix4().makeTranslation(x, 0, z + tz); windowAt(b, 0, 6.6, 1.5, 0.8, 1.2, trim, true);
  b.box('dark', '#4a2a24', [0, 1.3, 1.53], [1.4, 2.4, 0.08]); b.box('trim', trim, [0, 2.6, 1.56], [1.7, 0.14, 0.1]);
  b.add('pool', G.plane, '#ffffff', [0, 0.03, 4.5], [6, 4, 1], [-Math.PI / 2, 0, 0], 'keep');
  b.base = new THREE.Matrix4();
}
export function lampPosts(b: Build) {
  for (const [x, , z] of LAMPS) { const s = z > 0 ? -1 : 1;
    b.add('metal', G.cyl, '#2a2e3a', [x, 2.5, z], [0.07, 5, 0.07]); b.add('metal', G.cyl, '#2a2e3a', [x, 0.25, z], [0.16, 0.5, 0.16]);
    b.box('metal', '#2a2e3a', [x, 4.95, z + s * 0.5], [0.08, 0.08, 1.1]);
    b.add('metal', G.cone, '#2a3a44', [x, LAMP_BULB_Y + 0.12, z + s * 1.0], [0.32, 0.22, 0.32]); b.add('snow', G.hemi, SNOW, [x, LAMP_BULB_Y + 0.22, z + s * 1.0], [0.26, 0.1, 0.26]);
    b.add('bulb', G.sph, '#ffffff', [x, LAMP_BULB_Y - 0.02, z + s * 1.0], [0.13, 0.11, 0.13], undefined, 'keep');
    b.add('pool', G.plane, '#ffffff', [x, 0.025, z + s * 1.0], [5.5, 5.5, 1], [-Math.PI / 2, 0, 0], 'keep');
    b.add('snow', G.hemi, SNOW, [x, 0, z], [0.45, 0.16, 0.45]); }
}
/** a thin cylinder from a to c (wires) */
function rod(b: Build, a: THREE.Vector3, c: THREE.Vector3, r: number, col: string) {
  const dd = c.clone().sub(a), L = dd.length(), mid = a.clone().lerp(c, 0.5), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, dd.normalize()));
  b.add('dark', G.cyl, col, [mid.x, mid.y, mid.z], [r, L, r], [e.x, e.y, e.z], 'keep');
}
export function powerPoles(b: Build) {
  POLES.forEach(([x, , z], i) => {
    b.add('dark', G.cyl, '#5a4436', [x, 4.25, z], [0.13, 8.5, 0.13]); b.box('dark', '#5a4436', [x, 7.9, z], [1.9, 0.14, 0.14]);
    for (const dx of [-0.8, 0, 0.8]) b.add('trim', G.cyl, '#d8dce4', [x + dx, 8.05, z], [0.05, 0.16, 0.05]);
    b.add('snow', G.hemi, SNOW, [x, 7.97, z], [0.9, 0.05, 0.08]);
    const n = POLES[i + 1]; if (!n) return;
    for (const dx of [-0.8, 0, 0.8]) { const a = new THREE.Vector3(x + dx, 8.1, z), c = new THREE.Vector3(n[0] + dx, 8.1, n[2]), m = a.clone().lerp(c, 0.5).add(new THREE.Vector3(0, -0.55, 0));
      rod(b, a, m, 0.018, '#1c1c24'); rod(b, m, c, 0.018, '#1c1c24'); }
  });
}
export function snowmobiles(b: Build) {
  for (const s of SNOWMOBILES) { b.base = new THREE.Matrix4().makeTranslation(...s.p).multiply(new THREE.Matrix4().makeRotationY(s.ry));
    for (const sz of [-1, 1]) { b.box('metal', '#2a2e36', [0.1, 0.06, sz * 0.42], [2.4, 0.05, 0.14]); b.box('metal', '#2a2e36', [1.32, 0.16, sz * 0.42], [0.36, 0.05, 0.14], [0, 0, 0.6]);
      b.box('dark', '#2a2e36', [0.3, 0.2, sz * 0.42], [0.06, 0.3, 0.06]); }
    b.box('dark', '#1c1c22', [-0.55, 0.32, 0], [1.3, 0.32, 0.55]);
    b.box('trim', s.col, [0.1, 0.55, 0], [1.9, 0.38, 0.8]); b.box('trim', s.col, [0.95, 0.5, 0], [0.7, 0.3, 0.74], [0, 0, -0.45]);
    b.box('dark', '#1c1c22', [-0.35, 0.83, 0], [1.0, 0.18, 0.56]);
    b.box('glassOff', '#ffffff', [0.55, 0.98, 0], [0.06, 0.38, 0.72], [0, 0, -0.5]);
    b.box('metal', '#c8ccd4', [0.42, 0.98, 0], [0.06, 0.06, 0.9]);
    b.add('snow', G.hemi, SNOW, [-0.35, 0.92, 0], [0.42, 0.08, 0.26]); }
  b.base = new THREE.Matrix4();
}
export function cemetery(b: Build) {
  const C = CEMETERY, WOOD = '#5a4a42';
  for (const c of CROSSES) { b.base = new THREE.Matrix4().makeTranslation(c.x, -c.sink, c.z).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(c.lean, (c.x * 0.3) % 0.4, c.roll)));
    const s = c.s; b.box('dark', WOOD, [0, 0.6 * s, 0], [0.12 * s, 1.2 * s, 0.1 * s]); b.box('dark', WOOD, [0, 0.88 * s, 0], [0.62 * s, 0.1 * s, 0.09 * s]);
    b.box('snow', SNOW, [0, 1.21 * s, 0], [0.16 * s, 0.05, 0.13 * s]); for (const sx of [-1, 1]) b.box('snow', SNOW, [sx * 0.2 * s, 0.94 * s, 0], [0.22 * s, 0.04, 0.12 * s]);
    b.base = new THREE.Matrix4(); b.add('snow', G.hemi, SNOW, [c.x, 0, c.z], [0.55, 0.28, 0.4]); }
  const post = (x: number, z: number) => { b.box('dark', WOOD, [x, 0.5, z], [0.12, 1.0, 0.12]); b.add('snow', G.hemi, SNOW, [x, 1.0, z], [0.09, 0.06, 0.09]); };
  const rail = (x0: number, z0: number, x1: number, z1: number) => { const L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(x1 - x0, z1 - z0);
    for (const y of [0.4, 0.82]) b.box('dark', WOOD, [(x0 + x1) / 2, y, (z0 + z1) / 2], [0.05, 0.08, L], [0, ry, 0]); b.box('snow', SNOW, [(x0 + x1) / 2, 0.88, (z0 + z1) / 2], [0.07, 0.04, L], [0, ry, 0]); };
  const x0 = C.x - C.w / 2, x1 = C.x + C.w / 2, z0 = C.z - C.d / 2, z1 = C.z + C.d / 2;
  for (let x = x0; x <= x1 + 1e-6; x += C.w / 8) { post(x, z0); if (Math.abs(x - GATE[0]) > 1.3) post(x, z1); }
  for (let z = z0 + C.d / 6; z < z1; z += C.d / 6) { post(x0, z); post(x1, z); }
  rail(x0, z0, x1, z0); rail(x0, z0, x0, z1); rail(x1, z0, x1, z1); rail(x0, z1, GATE[0] - 1.25, z1); rail(GATE[0] + 1.25, z1, x1, z1);
  for (let i = 0; i < 10; i++) b.add('snow', G.hemi, SNOW, [x0 + hash(i * 3.3) * C.w, 0, z0 + hash(i * 5.1) * C.d], [1.4 + hash(i) * 1.2, 0.3 + hash(i + 7) * 0.3, 1.0 + hash(i + 3) * 0.8]);
}
export function airstrip(b: Build) {
  const A = AIRSTRIP, Hh = HANGAR;
  b.box('snow', '#dfe4f0', [(A.x0 + A.x1) / 2, 0.01, A.z], [A.x1 - A.x0, 0.03, A.w]);
  for (let x = A.x0; x <= A.x1; x += 10) for (const sz of [-1, 1]) { b.add('trim', G.cone, '#e8682a', [x, 0.35, A.z + sz * (A.w / 2 + 0.4)], [0.22, 0.7, 0.22]); b.add('trim', G.cyl, '#f2eee4', [x, 0.36, A.z + sz * (A.w / 2 + 0.4)], [0.14, 0.12, 0.14]); }
  b.base = new THREE.Matrix4().makeTranslation(Hh.x, 0, Hh.z);
  b.box('trim', '#8a929e', [0, Hh.h * 0.35, 0], [Hh.w, Hh.h * 0.7, Hh.d]);
  b.add('roof', G.halfCyl, '#6a727e', [0, Hh.h * 0.7, 0], [Hh.w / 2, Hh.d, Hh.h * 0.45], [Math.PI / 2, 0, Math.PI / 2]);
  b.add('snow', G.halfCyl, SNOW, [0, Hh.h * 0.72, 0], [Hh.w / 2 - 0.4, Hh.d * 0.98, Hh.h * 0.47], [Math.PI / 2, 0, Math.PI / 2]);
  b.box('dark', '#3a3e48', [0, Hh.h * 0.32, Hh.d / 2 + 0.02], [Hh.w * 0.7, Hh.h * 0.62, 0.06]);
  for (let i = -3; i <= 3; i++) b.box('dark', '#2a2e38', [i * Hh.w * 0.1, Hh.h * 0.32, Hh.d / 2 + 0.05], [0.05, Hh.h * 0.6, 0.04]);
  b.base = new THREE.Matrix4();
  const wx = A.x0 + 6, wz = A.z - A.w / 2 - 3; b.add('metal', G.cyl, '#d8dce4', [wx, 3, wz], [0.06, 6, 0.06]);
  for (let i = 0; i < 4; i++) b.add('trim', G.cyl, i % 2 ? '#f2eee4' : '#e8682a', [wx + 0.3 + i * 0.36, 5.85, wz], [0.28 - i * 0.04, 0.36, 0.28 - i * 0.04], [0, 0, Math.PI / 2 + 0.25]);
}
export function streetDrifts(b: Build) {
  for (let x = STREET.x0; x < STREET.x1; x += 4.2) for (const sz of [-1, 1]) { const r = hash(x * 0.37 + sz);
    b.add('snow', G.hemi, SNOW, [x + r * 2, 0, sz * (STREET.z1 + 0.6 + r * 0.6)], [1.6 + r * 1.4, 0.25 + r * 0.35, 0.7 + r * 0.4]); }
}
export const BUILD_ALL = (b: Build) => { HOUSES.forEach((h) => stiltHouse(b, h)); church(b); lampPosts(b); powerPoles(b); snowmobiles(b); cemetery(b); airstrip(b); streetDrifts(b); };
export type {P3};

