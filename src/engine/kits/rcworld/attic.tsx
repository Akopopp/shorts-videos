// RC WORLD KIT - ATTIC BEDROOM AT NIGHT (measured on Rick Clips "What the Grave Bell Really Meant", 13.4-15.2 s). Painted/toon world
// (the engine's ink pass outlines it): warm vertical-plank walls under an A-frame roof with dark rafters, a small window onto a snowy
// blue night, a framed portrait, a wooden bed with turned posts, a patchwork quilt, a nightstand with a candle (the key light),
// a glass, a braided rug. Cool blue night fill, one warm flickering candle.
//   const m = useAtticMats();  <AtticRoom m={m} f={f} />   ATTIC.bed = where the sleeper sits
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {pbr, woodPlanks, rng, sign, radialTex} from './mats';
import {XV} from '../../look/look';

type V3 = [number, number, number];
type G = CanvasRenderingContext2D;
const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 20), SPH = new THREE.SphereGeometry(1, 16, 12), PLANE = new THREE.PlaneGeometry(1, 1);
/** room: back wall z = -1.6, floor y = 0; v15 RE-LAID on RC f6 (camera at the foot of the bed, tools/rcmatch/cam.py back-projection):
 *  a LOW A-frame (ridge 2.8 over x = cx, roof pitch ~0.95), window just left-above the sleeper's head, a small portrait left of it,
 *  a taller candle + glass on a wider nightstand, the rug left of the footboard. The bed's head against the back wall. */
export const ATTIC = {back: -1.6, ridge: 2.8, eave: 1.0, half: 1.9, cx: 0.19, bed: {x: 0.35, z: -0.55, top: 0.62}, candle: [-0.654, 0.86, -0.75] as V3,
  stand: [-0.56, -0.75] as [number, number]};
function quilt(g: G, w: number, h: number) {
  // RC quilt: small warm patches (red, orange, yellow, olive-green, teal-blue, plum), slightly faded, dark seams, a few split patches
  const C = ['#d8452e', '#e8862a', '#e8c040', '#7aa040', '#3a8ab8', '#8a4a9a', '#c83a4a', '#e06a30', '#4a6ac0'], r = rng(9), n = 4;   // v15: RC's patches are big
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = (i * w) / n, y = (j * h) / n, s = w / n;
    g.fillStyle = C[Math.floor(r() * C.length)]; g.fillRect(x, y, s + 1, s + 1);
    if (r() < 0.12) { g.fillStyle = C[Math.floor(r() * C.length)]; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s, y); g.lineTo(x, y + s); g.fill(); }
    g.strokeStyle = 'rgba(40,20,20,.35)'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, s - 2, s - 2); }
  g.fillStyle = 'rgba(120,110,130,.16)'; g.fillRect(0, 0, w, h);   // faded
}
function patchwork(g: G, w: number, h: number) {
  // v15c RC blanket: big muted patches (rust, orange, ochre, olive, teal, plum, dusty rose), a dark seam round each and a cream RUNNING
  // STITCH along it (the little dashes read as fabric 'hairs'), a few patches split on the diagonal, soft fabric fuzz specks
  const C = ['#cf4236', '#e47a2c', '#6f8f5a', '#9a3e86', '#3d6dc0', '#e2a03a', '#b5313e', '#d6603a', '#7a489c', '#4f8a72'], r = rng(21), n = 6, s = w / n;   // v15e RC: SATURATED patches (red, orange, sage, magenta, blue, ochre)
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const x = i * s, y = j * s; g.fillStyle = C[Math.floor(r() * C.length)]; g.fillRect(x, y, s + 1, s + 1);
    if (r() < 0.22) { g.fillStyle = C[Math.floor(r() * C.length)]; g.beginPath(); if (r() < 0.5) { g.moveTo(x, y); g.lineTo(x + s, y); g.lineTo(x, y + s); } else { g.moveTo(x + s, y); g.lineTo(x + s, y + s); g.lineTo(x, y + s); } g.fill(); }
    for (let k = 0; k < 40; k++) { g.fillStyle = r() < 0.5 ? 'rgba(255,240,220,.07)' : 'rgba(30,10,30,.07)'; g.fillRect(x + r() * s, y + r() * s, 2 + r() * 3, 1 + r() * 2); }
  }
  g.strokeStyle = 'rgba(36,18,26,.28)'; g.lineWidth = 2;
  for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); }
  g.strokeStyle = 'rgba(255,240,220,.75)'; g.lineWidth = 1.8; g.setLineDash([6, 7]);
  for (let i = 0; i <= n; i++) for (const o of [-6, 6]) { g.beginPath(); g.moveTo(i * s + o, 0); g.lineTo(i * s + o, h); g.stroke(); g.beginPath(); g.moveTo(0, i * s + o); g.lineTo(w, i * s + o); g.stroke(); }
  g.setLineDash([]);
}
/** v15e the RC quilt is ATTACHED to the sleeper: its top edge (a cream folded hem) runs just in front of his waist and moves with him
 *  every frame; the turned-down flap ends in a dark FOLD LINE where his fists rest; then it drapes over his lap + knees, a few big folds,
 *  and hangs over both sides of the mattress. Coarse grid + flat shading = RC's faceted low-poly cloth. */
export type BlanketAt = {x: number; z: number; y: number};   // bed-local body-card x, z and his hip rise (m)
const sst = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const HEM = 0.02, FOLD = 0.045;   // depth (m, from the top edge) of the hem's lower edge and of the fold line
function blanketH(b: BlanketAt, x: number, z: number): number {
  const Ze = b.z + 0.03, u = z - Ze, dx = x - b.x, ax = Math.abs(x), w = Math.exp(-((dx / 0.44) ** 4));
  const top = 0.7 + (0.913 + b.y - 0.7) * w, fold = 0.7 + (0.8 + b.y - 0.7) * w;   // RC f12: hem top 2.23 R, fold 2.63 R under the face centre
  const legs = 0.7 + 0.075 * Math.exp(-((dx / 0.27) ** 2)) * (1 - sst(0.5, 1.1, u)) + 0.055 * Math.exp(-((dx / 0.24) ** 2) - (((u - 0.52) / 0.17) ** 2));
  let y = u < FOLD ? top + (fold - top) * sst(0, FOLD, u) : fold + (legs - fold) * sst(FOLD, 0.42, u);
  y += (0.022 * Math.sin(x * 9 + z * 6) + 0.012 * Math.sin(z * 12 - x * 5)) * sst(0.08, 0.35, u) * (1 - sst(0.58, 0.7, ax));
  if (ax > 0.6) y -= (ax - 0.6) * 3.2;
  if (z > 1.05) y -= (z - 1.05) * 2.2;
  return y;
}
function blanketGeo(b: BlanketAt, part: 'hem' | 'quilt'): THREE.BufferGeometry {
  const X0 = -0.78, X1 = 0.78, Z1 = 1.17, Ze = b.z + 0.03, NX = 24, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const rows = part === 'hem' ? [0, HEM * 0.5, HEM] : [HEM, FOLD * 0.75, FOLD, 0.075, 0.12, ...Array.from({length: 13}, (_, k) => 0.12 + ((Z1 - Ze - 0.12) * (k + 1)) / 13)];
  const jit = (i: number, j: number) => (part === 'quilt' && j > 3 ? 0.006 * Math.sin(i * 12.9898 + j * 78.233) : 0);   // facets read as cloth, not a sheet
  rows.forEach((o, j) => { for (let i = 0; i <= NX; i++) { const x = X0 + ((X1 - X0) * i) / NX, z = Ze + o, y = blanketH(b, x, z) + jit(i, j);
    pos.push(x, y, z); uv.push((x - X0) / 1.6, (z + 0.34) / 1.6); } });
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, c = a + NX + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** the fold line: a thin dark cord riding on the quilt surface right across the bed (RC draws it; his fists sit on it) */
function foldLine(b: BlanketAt): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [], z = b.z + 0.03 + FOLD;
  for (let i = 0; i <= 40; i++) { const x = -0.8 + (1.6 * i) / 40; pts.push(new THREE.Vector3(x, blanketH(b, x, z) + 0.005, z + 0.004)); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.0048, 6, false);
}
const BL_CACHE = new Map<string, {hem: THREE.BufferGeometry; quilt: THREE.BufferGeometry; line: THREE.BufferGeometry}>();
function blanketSet(b: BlanketAt) {
  const k = [b.x, b.z, b.y].map((v) => v.toFixed(4)).join(','); let s = BL_CACHE.get(k);
  if (!s) { if (BL_CACHE.size > 64) BL_CACHE.clear(); s = {hem: blanketGeo(b, 'hem'), quilt: blanketGeo(b, 'quilt'), line: foldLine(b)}; BL_CACHE.set(k, s); }
  return s;
}
function nightWindow(g: G, w: number, h: number) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a2a78'); gr.addColorStop(0.7, '#3a5cc0'); gr.addColorStop(1, '#a8c0f0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const r = rng(4); g.fillStyle = '#ffffff'; for (let i = 0; i < 90; i++) { g.globalAlpha = 0.4 + 0.6 * r(); g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 2.5, 0, 7); g.fill(); } g.globalAlpha = 1;
  g.fillStyle = '#e8f0ff'; g.beginPath(); g.moveTo(0, h * 0.78); for (let x = 0; x <= w; x += 16) g.lineTo(x, h * (0.74 + 0.04 * Math.sin(x * 0.03))); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  for (const [x, s] of [[w * 0.25, 1], [w * 0.7, 0.8]] as [number, number][]) { g.fillStyle = '#1f4a5a'; g.beginPath(); g.moveTo(x, h * 0.32); g.lineTo(x - 30 * s, h * 0.76); g.lineTo(x + 30 * s, h * 0.76); g.fill();
    g.fillStyle = '#f4f8ff'; g.beginPath(); g.moveTo(x, h * 0.32); g.lineTo(x - 14 * s, h * 0.5); g.lineTo(x + 14 * s, h * 0.5); g.fill(); }
  g.fillStyle = '#ffd27a'; g.fillRect(w * 0.46, h * 0.56, 10, 10);
}
function portrait(g: G, w: number, h: number) { g.fillStyle = '#4a2a18'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8d8b8'; g.beginPath(); g.ellipse(w / 2, h / 2, w * 0.36, h * 0.4, 0, 0, 7); g.fill();
  g.fillStyle = '#3a2a20'; g.beginPath(); g.ellipse(w / 2, h * 0.45, w * 0.16, h * 0.18, 0, 0, 7); g.fill(); g.fillRect(w * 0.3, h * 0.6, w * 0.4, h * 0.25); }
export function useAtticMats() {
  return useMemo(() => {
    const wall = pbr(woodPlanks(34, 30, 60, 6, 81, true), {rep: [2, 1], rough: 0.7, ns: 1.2});   // pale beige planks (RC), the candle warms them
    const roof = pbr(woodPlanks(248, 26, 33, 7, 83, true), {rep: [2, 2], rough: 0.75});   // v15 RC: the roof boards are cool blue-violet (moonlit shade)
    const beam = pbr(woodPlanks(238, 32, 17, 2, 85), {rep: [1, 3], rough: 0.6});   // dark navy rafters (RC)
    const floor = pbr(woodPlanks(26, 38, 30, 6, 87), {rep: [2, 2], rough: 0.6});
    const bedWood = pbr(woodPlanks(20, 50, 30, 3, 89), {rep: [1, 1], rough: 0.45});
    const footWood = pbr(woodPlanks(18, 40, 20, 3, 91), {rep: [1, 1], rough: 0.5});
    const quiltM = new THREE.MeshStandardMaterial({map: sign(512, 512, quilt), roughness: 0.9});
    const blanket = new THREE.MeshStandardMaterial({map: sign(1024, 1024, patchwork), roughness: 0.95, side: THREE.DoubleSide, flatShading: true});   // v15e RC: saturated + faceted
    const hem = new THREE.MeshStandardMaterial({color: '#f3ead8', roughness: 0.9, side: THREE.DoubleSide, flatShading: true});   // the folded-down cream hem
    const cord = new THREE.MeshBasicMaterial({color: '#1d1a2b'});
    const quiltMound = quiltM.clone(); quiltMound.map = quiltM.map!.clone(); quiltMound.map.wrapS = quiltMound.map.wrapT = THREE.RepeatWrapping; quiltMound.map.repeat.set(3.2, 1.4); quiltMound.map.needsUpdate = true;
    const sheet = new THREE.MeshStandardMaterial({color: '#f2ece0', roughness: 0.9});
    const win = new THREE.MeshBasicMaterial({map: sign(256, 256, nightWindow), toneMapped: false});
    const frame = new THREE.MeshStandardMaterial({color: '#f2efe8', roughness: 0.6});
    const pic = new THREE.MeshStandardMaterial({map: sign(128, 160, portrait), roughness: 0.7});
    const wax = new THREE.MeshStandardMaterial({color: '#f6f0e0', roughness: 0.5});
    const flame = new THREE.MeshBasicMaterial({color: '#ffc870', map: radialTex(0.0, '255,210,140'), transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending});
    const flameCore = new THREE.MeshBasicMaterial({color: '#fff2c0', toneMapped: false});
    const brass = new THREE.MeshStandardMaterial({color: '#c8a050', metalness: 1, roughness: 0.3});
    const glass = new THREE.MeshStandardMaterial({color: '#dfe8f0', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.45});
    const rug = new THREE.MeshStandardMaterial({roughness: 0.95, map: sign(256, 256, (g, w, h) => { const C = ['#6a5aa0', '#3e6aa8', '#b89850', '#4e8070', '#8a4a70', '#4a4a80'];   // muted braided rug (RC)
      for (let i = 12; i > 0; i--) { g.fillStyle = C[i % C.length]; g.beginPath(); g.arc(w / 2, h / 2, (i / 12) * w / 2, 0, 7); g.fill(); } })});
    return {wall, roof, beam, floor, bedWood, footWood, quiltM, quiltMound, blanket, hem, cord, sheet, win, frame, pic, wax, flame, flameCore, brass, glass, rug};
  }, []);
}
export type AtticMats = ReturnType<typeof useAtticMats>;
const Bx: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3}> = ({p, s, m, r}) => <mesh geometry={BOX} material={m} position={p} scale={s} rotation={r} castShadow receiveShadow />;
const Post: React.FC<{m: THREE.Material; p: V3; h: number}> = ({m, p, h}) => <group position={p}>
  <mesh geometry={CYL} material={m} position={[0, h / 2, 0]} scale={[0.055, h, 0.055]} castShadow receiveShadow />
  {[0.3, 0.55, 0.8].map((k) => <mesh key={k} geometry={SPH} material={m} position={[0, h * k, 0]} scale={[0.075, 0.04, 0.075]} castShadow />)}
  <mesh geometry={SPH} material={m} position={[0, h + 0.05, 0]} scale={0.08} castShadow />
</group>;
export const AtticRoom: React.FC<{m: AtticMats; f: number; bl?: BlanketAt}> = ({m, f, bl}) => {
  const B = blanketSet(bl ?? {x: 0, z: -0.15, y: 0.03});
  const {back, ridge, eave, half, cx, bed, candle, stand} = ATTIC, t = f / 30, fl = 0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 5.3 + 1);
  const slope = Math.atan2(ridge - eave, half), rl = Math.hypot(half, ridge - eave), D = 7.0, zc = back + D / 2;   // the roof runs on past the lens
  return <group>
    <mesh material={m.floor} position={[cx, 0, zc]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[2 * half + 1, D]} /></mesh>
    <mesh material={m.rug} position={[-1.0, 0.01, 0.0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.6, 1.0, 1]} receiveShadow><circleGeometry args={[0.6, 40]} /></mesh>
    {/* back wall: a pentagon of vertical planks (walls up to the eaves + the gable) */}
    <mesh material={m.wall} position={[cx, ridge / 2, back]} receiveShadow><planeGeometry args={[2 * half, ridge]} /></mesh>
    {/* roof slopes (inside faces) + rafters */}
    {[-1, 1].map((s) => <group key={s}>
      <mesh material={m.roof} position={[cx + s * half / 2, (eave + ridge) / 2, zc]} rotation={[0, 0, s * (Math.PI / 2 - slope)]} receiveShadow>
        <boxGeometry args={[0.05, rl, D]} /></mesh>
      {[back + 0.15, back + 1.5, back + 2.9, back + 4.3].map((z, i) => <Bx key={i} p={[cx + s * half / 2, (eave + ridge) / 2 - 0.08, z]} s={[0.16, rl, 0.16]} m={m.beam} r={[0, 0, s * (Math.PI / 2 - slope)]} />)}
      <mesh material={m.wall} position={[cx + s * half, eave / 2, zc]} rotation={[0, -s * Math.PI / 2, 0]} receiveShadow><planeGeometry args={[D, eave]} /></mesh>
    </group>)}
    <Bx p={[cx, ridge - 0.05, zc]} s={[0.18, 0.18, D]} m={m.beam} />
    {/* window (night outside), portrait - v15: placed where RC f6 has them */}
    <group position={[0.235, 1.67, back + 0.02]} scale={[0.684, 0.759, 1]}>
      <mesh geometry={PLANE} material={m.win} scale={[0.82, 0.72, 1]} />
      {[[0, 0.39, 0.96, 0.07], [0, -0.39, 1.02, 0.09], [0.44, 0, 0.07, 0.82], [-0.44, 0, 0.07, 0.82], [0, 0, 0.04, 0.72], [0, 0, 0.82, 0.04]].map(([x, y, w, h], i) =>
        <Bx key={i} p={[x, y, 0.03]} s={[w, h, 0.05]} m={m.frame} />)}
    </group>
    <group position={[-0.33, 1.6, back + 0.03]} scale={[0.56, 0.56, 1]}><Bx p={[0, 0, 0]} s={[0.36, 0.44, 0.04]} m={m.beam} /><mesh geometry={PLANE} material={m.pic} position={[0, 0, 0.025]} scale={[0.28, 0.36, 1]} /></group>
    {/* bed: headboard with posts, frame, mattress, pillow, quilt over the sleeper's legs, footboard */}
    <group position={[bed.x, 0, bed.z]}>
      <Post m={m.bedWood} p={[-0.62, 0, -0.95]} h={1.2} /><Post m={m.bedWood} p={[0.62, 0, -0.95]} h={1.2} />
      <Bx p={[0, 0.92, -0.95]} s={[1.2, 0.6, 0.05]} m={m.bedWood} />
      <Bx p={[0, 0.32, 0.1]} s={[1.3, 0.28, 2.1]} m={m.bedWood} />
      <Bx p={[0, 0.52, 0.1]} s={[1.24, 0.14, 2.0]} m={m.sheet} />
      <mesh geometry={SPH} material={m.sheet} position={[-0.18, 0.74, -0.78]} scale={[0.4, 0.16, 0.13]} rotation={[0.5, 0, 0.12]} castShadow receiveShadow />
      {/* v15e the quilt attached to him: cream hem at his waist, the fold line his fists rest on, faceted patchwork over the lap */}
      <mesh geometry={B.quilt} material={m.blanket} castShadow receiveShadow />
      <mesh geometry={B.hem} material={m.hem} receiveShadow />
      <mesh geometry={B.line} material={m.cord} />

      {/* solid dark footboard rising a little above the quilt (RC: the big dark panel across the bottom of the wide frame) */}
      <Post m={m.bedWood} p={[-0.73, 0, 1.2]} h={0.7} /><Post m={m.bedWood} p={[0.73, 0, 1.2]} h={0.7} />
      <Bx p={[0, 0.48, 1.22]} s={[1.44, 0.5, 0.06]} m={m.footWood} /><Bx p={[0, 0.75, 1.22]} s={[1.52, 0.05, 0.1]} m={m.footWood} />
    </group>
    {/* nightstand + candle (the key light) + glass */}
    <group position={[stand[0], 0, stand[1]]}>
      <Bx p={[0, 0.38, 0]} s={[0.57, 0.76, 0.42]} m={m.bedWood} /><Bx p={[0, 0.78, 0]} s={[0.63, 0.04, 0.48]} m={m.bedWood} />
      <Bx p={[0, 0.5, 0.215]} s={[0.46, 0.16, 0.02]} m={m.beam} /><mesh geometry={SPH} material={m.brass} position={[0, 0.5, 0.235]} scale={0.02} />
      <group position={[candle[0] - stand[0], 0, 0]}>
        <mesh geometry={CYL} material={m.brass} position={[0, 0.81, 0]} scale={[0.1, 0.02, 0.1]} />
        <mesh geometry={CYL} material={m.wax} position={[0, 0.94, 0]} scale={[0.045, 0.24, 0.045]} castShadow />
        {/* flame: a solid teardrop core + an additive glow card (RC: a bright flame with a soft halo) */}
        <mesh geometry={SPH} material={m.flameCore} position={[0, 1.096, 0]} scale={[0.022, 0.05 * fl, 0.022]} />
        <mesh geometry={PLANE} material={m.flame} position={[0, 1.09, 0.03]} scale={[0.34 * fl, 0.4 * fl, 1]} renderOrder={5} />
        <pointLight position={[0.0, 1.12, 0.12]} intensity={5.5 * fl * XV('cand', 1)} distance={6} decay={XV('cdec', 1.6)} color={'#ffb35c'} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.001} />
      </group>
      <mesh geometry={CYL} material={m.glass} position={[0.13, 0.9, 0.05]} scale={[0.045, 0.18, 0.045]} />
    </group>
  </group>;
};
