// 25_rcroad ready-made car models (CC BY, see /mnt/project-files/rc_road_world/MODEL_CREDITS.md). Loaded once from public/cars,
// scaled to a target length, nose turned to +x, wheels on y 0, paint recoloured, glass made see-through, badges hidden.
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {staticFile} from 'remotion';

/** texture patch: on material `mat`'s colour map, fill boxes [x0, y0, x1, y1, colour] / discs [cx, cy, r, colour] (0..1 of the image) */
type Patch = {mat: string; box?: [number, number, number, number, string][]; disc?: [number, number, number, string][]};
export type GlbSpec = {file: string; len: number; paint: string[]; glass: RegExp; hide?: RegExp; yaw?: number; dropMap?: boolean; patch?: Patch[]; tint?: Record<string, string>; mul?: string; mulMat?: Record<string, string>; mulK?: number; greyMat?: Record<string, string>; split?: {node: string; big: string; rest: string}; inner?: RegExp; winMask?: string; cabin?: [number, number, number, number, number]};
export const GLB: Record<string, GlbSpec> = {
  // badges and name plates painted out of the texture atlas (no brand marks on screen)
  'audi-a6': {file: 'audi-a6', len: 4.95, paint: ['Metallic'], glass: /glass|Translucent/i, tint: {material_0: '#5c4f4c', material_3: '#262224'}, inner: /^material_[03]$/, patch: [{mat: 'material_1',
    box: [[0.028, 0.32, 0.345, 0.405, '#ececea'], [0.565, 0.148, 0.68, 0.182, '#16171b'], [0.585, 0.178, 0.67, 0.212, '#16171b'], [0.18, 0.62, 0.28, 0.655, '#101012'], [0.735, 0.945, 0.9, 0.975, '#1b2140']],
    disc: [[0.625, 0.385, 0.026, '#a9adb2'], [0.62, 0.727, 0.026, '#a9adb2']]}]},
  'audi-a4': {file: 'audi-a4', len: 4.75, paint: ['hull.001'], glass: /Glass/i},
  'volvo-s60': {file: 'volvo-s60', len: 4.6, paint: ['body'], glass: /window|lglass|glass/i, hide: /badge|emblem/i},
  'lexus-es': {file: 'lexus-es', len: 4.97, paint: ['Part1Mtl'], glass: /Glass|Window/i, dropMap: true},
  'generico-sedan': {file: 'generico-sedan', len: 4.7, paint: ['Body_5'], glass: /Glass/i},
  'range-rover': {file: 'land-rover-range-rover', len: 4.95, split: {node: 'Object_31', big: '#c4c5c2', rest: '#1c1d20'}, paint: ['PaintFl1Mtl'], glass: /glass/i, hide: /Nummernschild|Hk2Mtl|Interior0061Mtl/i, tint: {Interior0061Mtl: '#cfcac0', Interior0101Mtl: '#d9d6cf', Interior0111Mtl: '#36373b', Object_32: '#c4c5c2', Doorlfok0081Mtl: '#3a3b3f', Interior0071Mtl: '#2b2c2f'}, patch: [{mat: 'Black1Mtl',
    box: [[0.245, 0.0, 0.41, 0.095, '#2c2c2e'], [0.28, 0.57, 0.39, 0.64, '#f2f2f0'], [0.43, 0.18, 0.53, 0.45, '#fbfbfa'], [0.94, 0.17, 0.99, 0.47, '#fbfbfa'], [0.12, 0.28, 0.2, 0.48, '#1e1e20'], [0.785, 0.02, 0.84, 0.085, '#fbfbfa']]}]},
  // RC's black SUV at dusk: same Range Rover, body and trim dark
  'range-rover-black': {file: 'land-rover-range-rover', len: 4.95, split: {node: 'Object_31', big: '#141518', rest: '#0e0f11'}, paint: ['PaintFl1Mtl'], glass: /glass/i, hide: /Nummernschild|Hk2Mtl|Interior0061Mtl/i, tint: {Interior0101Mtl: '#2a2b2e', Interior0111Mtl: '#202124', Object_32: '#17181b', Doorlfok0081Mtl: '#1a1b1e', Interior0071Mtl: '#1c1d20'}},
  // teal Kia Soul: one baked-texture material, recoloured blue to RC teal offline (kia-soul-teal.glb), plate and hub badge painted out
  'kia-soul': {file: 'kia-soul-teal', len: 4.2, paint: [], glass: /^$/, winMask: 'kia-soul-winmask.png', cabin: [-1.75, 1.05, 0.86, 1.0, 1.5], yaw: Math.PI, mul: '#66ad91'}, // multiply to RC's mint teal (measured RC 23-27 s: rgb 30,166,144)
  // RC 29.5-32.4: the lime sports car with the red bow, and the white van it hits head-on
  'gallardo': {file: 'lamborghini-gallardo-lp560', len: 4.35, paint: ['gallardo_paint'], glass: /glass/i, yaw: Math.PI, hide: /spoiler_LW2/, tint: {gallardo_wheel_01a: '#17171a'}},
  'express': {file: 'chevrolet-express', len: 5.7, paint: ['CGphong5SG1'], glass: /^$/},
  // RC 43.7-62.26: the cream woodie wagon of the dashcam story, and the dark red brake-checker ahead of it
  'caprice': {file: 'chevrolet-caprice-sw', len: 5.45, paint: ['Bsecolor'], glass: /Windows/i, hide: /Boxes1Mtl|RoofRackB1Mtl/, mulMat: {Meshpart1Mtl: '#ffe8c4', Meshpart3Mtl: '#ffe8c4'}, mulK: 1.9, greyMat: {Meshpart6Mtl: '#a9bdb2'}},
  'generico-suv': {file: 'generico-suv', len: 4.8, paint: ['Body_7'], glass: /Glass/i},
};
GLB['range-rover-black'].patch = GLB['range-rover'].patch; // shared file, so the same texture patch
const RAW = new Map<string, Promise<THREE.Group>>();
function loadRaw(file: string) {
  let p = RAW.get(file);
  if (!p) { const ld = new GLTFLoader(); ld.setMeshoptDecoder(MeshoptDecoder);
    p = new Promise((res, rej) => ld.load(staticFile(`cars/${file}.glb`), (g) => res(g.scene), undefined, rej)); RAW.set(file, p); }
  return p;
}
function patchMaps(root: THREE.Object3D, patches: Patch[]) {
  const done = new Set<THREE.Material>();
  root.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; for (const mm of (Array.isArray(m.material) ? m.material : [m.material]) as THREE.MeshStandardMaterial[]) {
    const P = patches.find((x) => x.mat === mm.name); if (!P || done.has(mm) || !mm.map?.image) continue; done.add(mm);
    const img = mm.map.image as CanvasImageSource & {width: number; height: number}, c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d')!; g.drawImage(img, 0, 0); const W = c.width, H = c.height;
    for (const [x0, y0, x1, y1, col] of P.box ?? []) { g.fillStyle = col; g.fillRect(x0 * W, y0 * H, (x1 - x0) * W, (y1 - y0) * H); }
    for (const [cx, cy, r, col] of P.disc ?? []) { g.fillStyle = col; g.beginPath(); g.arc(cx * W, cy * H, r * W, 0, Math.PI * 2); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.flipY = mm.map.flipY; t.colorSpace = mm.map.colorSpace; t.wrapS = mm.map.wrapS; t.wrapT = mm.map.wrapT; t.anisotropy = 8; mm.map = t; mm.needsUpdate = true; } });
}
const PATCHED = new Map<string, Promise<THREE.Group>>();
function loadPatched(S: GlbSpec) {
  let p = PATCHED.get(S.file);
  if (!p) { p = loadRaw(S.file).then((g) => { if (S.patch) patchMaps(g, S.patch); return g; }); PATCHED.set(S.file, p); }
  return p;
}
/** colour the largest connected piece of a mesh one colour and the rest another (vertex colours) */
function splitColours(g: THREE.BufferGeometry, big: string, rest: string) {
  if (g.getAttribute('color')) return; const pos = g.getAttribute('position'), n = pos.count, idx = g.getIndex();
  const par = new Int32Array(n).map((_, i) => i), f = (a: number): number => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; };
  const u = (a: number, b: number) => { a = f(a); b = f(b); if (a !== b) par[a] = b; };
  const key = new Map<string, number>(); for (let i = 0; i < n; i++) { const k = `${pos.getX(i).toFixed(4)},${pos.getY(i).toFixed(4)},${pos.getZ(i).toFixed(4)}`; const o = key.get(k); if (o === undefined) key.set(k, i); else u(i, o); }
  const tri = idx ? idx.count / 3 : n / 3, at = (i: number) => idx ? idx.getX(i) : i, area = new Map<number, number>();
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
  for (let t = 0; t < tri; t++) { const a = at(3 * t), b = at(3 * t + 1), c = at(3 * t + 2); u(a, b); u(b, c); }
  for (let t = 0; t < tri; t++) { const a = at(3 * t), b = at(3 * t + 1), c = at(3 * t + 2); A.fromBufferAttribute(pos, a); B.fromBufferAttribute(pos, b); C.fromBufferAttribute(pos, c);
    const r = f(a); area.set(r, (area.get(r) ?? 0) + B.sub(A).cross(C.sub(A)).length()); }
  let top = -1, best = -1; for (const [r, ar] of area) if (ar > best) { best = ar; top = r; }
  const cb = new THREE.Color(big).convertSRGBToLinear(), cr = new THREE.Color(rest).convertSRGBToLinear(), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const c = f(i) === top ? cb : cr; col.set([c.r, c.g, c.b], 3 * i); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
}
/** a ready car: nose +x, wheels on y 0, centred on x/z */
export async function glbCar(model: string, col: string): Promise<THREE.Group> {
  const S = GLB[model], raw = (await loadPatched(S)).clone(true), out = new THREE.Group();
  raw.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(raw), sz = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
  const alongZ = sz.z > sz.x, k = S.len / Math.max(sz.x, sz.z);
  const pivot = new THREE.Group(); pivot.add(raw); raw.position.set(-c.x, -b.min.y, -c.z);
  pivot.scale.setScalar(k); pivot.rotation.y = (alongZ ? -Math.PI / 2 : 0) + (S.yaw ?? 0); out.add(pivot);
  raw.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; m.castShadow = true; m.receiveShadow = true;
    const mats = (Array.isArray(m.material) ? m.material : [m.material]).map((mm) => {
      const name = mm.name ?? ''; if (S.hide?.test(name) || S.hide?.test(m.name)) { m.visible = false; return mm; }
      if (S.split && m.name === S.split.node) { m.geometry = m.geometry.clone(); m.geometry.deleteAttribute('color'); splitColours(m.geometry, S.split.big, S.split.rest); const src = mm as THREE.MeshStandardMaterial; return new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.75, normalMap: src.normalMap ?? null}); }
      const tk = S.tint?.[m.name] ?? S.tint?.[m.parent?.name ?? ''] ?? S.tint?.[name]; if (tk) { const src = mm as THREE.MeshStandardMaterial;
        // cabin trim (RC: dark satin leather, no drawn outlines): soft sheen, and kept off the ink layer
        if (S.inner?.test(name)) { m.layers.set(3); return new THREE.MeshStandardMaterial({color: tk, roughness: 0.5, metalness: 0.05, envMapIntensity: 0.6, normalMap: src.normalMap ?? null}); }
        return new THREE.MeshStandardMaterial({color: tk, roughness: 0.75, normalMap: src.normalMap ?? null}); }
      if (S.paint.includes(name)) { const dk = new THREE.Color(col).getHSL({h: 0, s: 0, l: 0}).l < 0.12; const p = new THREE.MeshPhysicalMaterial({color: col, roughness: dk ? 0.42 : 0.32, metalness: 0.15, clearcoat: dk ? 0.2 : 0.35, clearcoatRoughness: 0.06, envMapIntensity: dk ? 0.22 : 0.45});
        const src = mm as THREE.MeshStandardMaterial; if (!S.dropMap && src.normalMap) p.normalMap = src.normalMap; return p; }
      if (S.glass.test(name)) { const g = new THREE.MeshPhysicalMaterial({color: '#b7c6d4', roughness: 0.03, metalness: 0, transparent: true, opacity: 0.16, envMapIntensity: 0.5, depthWrite: false, side: THREE.DoubleSide}); return g; }
      const s = mm as THREE.MeshStandardMaterial; if ('envMapIntensity' in s) s.envMapIntensity = 1.1; const gk = S.greyMat?.[name]; if (gk && s.map) { const c = s.clone(); c.map = greyTex(s.map); c.color.set(gk); c.envMapIntensity = 0.3; c.roughness = 0.7; return c; }
      const mk = S.mulMat?.[name]; if (mk && s.color) { const c = s.clone(); c.color.multiply(new THREE.Color(mk)).multiplyScalar(S.mulK ?? 1); c.envMapIntensity = 0.4; c.roughness = Math.max(c.roughness ?? 0.5, 0.8); return c; } if (S.mul && s.color) { const c = s.clone(); c.color.multiply(new THREE.Color(S.mul)); c.envMapIntensity = 0.5; return c; } return mm; });
    m.material = Array.isArray(m.material) ? mats : mats[0]; });
  // baked-texture cars (one mesh, windows painted in): cut the window texels out of the body and lay a tinted glass skin there,
  // so the drivers inside show through like RC
  if (S.winMask) { const [cut, glass] = await winMasks(S.winMask); const add: [THREE.Mesh, THREE.Mesh][] = [];
    raw.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh || Array.isArray(m.material)) return;
      const b = (m.material as THREE.MeshStandardMaterial).clone(); b.alphaMap = cut; b.alphaTest = 0.5; b.side = THREE.DoubleSide; m.material = b;
      const gm = new THREE.MeshPhysicalMaterial({color: '#3a4450', roughness: 0.08, metalness: 0, transparent: true, opacity: 0.32, alphaMap: glass, envMapIntensity: 0.5, depthWrite: false, side: THREE.DoubleSide});
      const gl = new THREE.Mesh(m.geometry, gm); gl.position.copy(m.position); gl.quaternion.copy(m.quaternion); gl.scale.copy(m.scale); gl.renderOrder = 6; add.push([m, gl]); });
    for (const [m, gl] of add) m.parent!.add(gl); }
  // hollow baked cars get a plain dark cabin: a tub up to the beltline (open top), dash, seat backs and a headliner
  if (S.cabin) { const [x0, x1, hw, belt, roof] = S.cabin, cm = new THREE.MeshStandardMaterial({color: "#3b3f46", roughness: 0.85}),
      tub = new THREE.MeshStandardMaterial({color: '#25282d', roughness: 0.9, side: THREE.BackSide}), B = (w: number, h: number, d: number, x: number, y: number, z: number, mt = cm) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mt); q.position.set(x, y, z); q.receiveShadow = true; out.add(q); };
    B(x1 - x0, belt - 0.3, 2 * hw, (x0 + x1) / 2, (belt + 0.3) / 2, 0, tub);
    B(0.45, 0.22, 2 * hw - 0.1, x1 - 0.25, belt - 0.08, 0);
    for (const z of [-0.4, 0.4]) { B(0.14, 0.5, 0.5, -0.62, belt - 0.12, z); }
    B(0.14, 0.45, 2 * hw - 0.2, x0 + 0.45, belt - 0.14, 0);
    const hl = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, 2 * hw), new THREE.MeshStandardMaterial({color: '#3a3d44', roughness: 0.9})); hl.rotation.x = Math.PI / 2; hl.position.set((x0 + x1) / 2, roof, 0); out.add(hl); }
  return out;
}
const WIN = new Map<string, Promise<[THREE.Texture, THREE.Texture]>>();
function winMasks(file: string) {
  let p = WIN.get(file);
  if (!p) { p = new Promise((res) => { const img = new Image(); img.crossOrigin = 'anonymous'; img.onload = () => {
      const mk = (inv: boolean) => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d')!;
        if (inv) { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'difference'; } g.drawImage(img, 0, 0);
        const t = new THREE.CanvasTexture(c); t.flipY = false; return t; };
      res([mk(true), mk(false)]); }; img.src = staticFile('cars/' + file); }); WIN.set(file, p); }
  return p;
}

/** a greyscale copy of a baked texture (RC's dash is plain grey-green plastic, the model's is walnut) */
const greyCache = new WeakMap<THREE.Texture, THREE.Texture>();
function greyTex(t: THREE.Texture) { const hit = greyCache.get(t); if (hit) return hit; const im = t.image as CanvasImageSource & {width: number; height: number}; if (!im?.width) return t;
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d')!; g.filter = 'grayscale(1) brightness(1.15)'; g.drawImage(im, 0, 0);
  const o = new THREE.CanvasTexture(c); o.flipY = t.flipY; o.colorSpace = t.colorSpace; o.wrapS = t.wrapS; o.wrapT = t.wrapT; o.channel = t.channel; greyCache.set(t, o); return o; }
