// RC WORLD KIT - MINE ROOM (measured on Rick Clips "How Mine Salting Worked", 35.6-38.6 s): a timbered side room of a gold mine.
// Sandy-orange rock with flat facet plates split by dark cracks (DISPLACED geometry, real relief + shadows), a rock vault over the
// left, a plank wall + a heavy square post on the right, a sand floor with pebbles, crates, a wash barrel, a floor lantern, a rail
// spur in the foreground. Lit by ONE warm overhead key (the story's interior spot) that makes a bright oval pool on the sand.
//   const m = useMineMats();  <MineRoom m={m} f={f} />
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {paint, pbr, tex, normalTex, rng, woodPlanks, type Rnd} from './mats';

type G = CanvasRenderingContext2D;
type V3 = [number, number, number];
const hsl = (h: number, s: number, l: number, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
const blot = (g: G, x: number, y: number, r: number, col: string) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); };

/** ROCK (v3, RC sandstone): smooth fBm undulation (big soft lumps) + wavy strata + a few thin cracks (ridged noise),
 *  sandy beige with warm/cool tonal drift, darker in hollows. Tileable (periodic value noise). */
function rockPaint(seed: number) {
  const R = 512;
  return paint(R, R, seed, (g, h, r: Rnd) => {
    const tab = new Float32Array(64 * 64).map(() => r());
    const vn = (x: number, y: number, per: number) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
      const at = (a: number, b: number) => tab[(((a % per) + per) % per) * 64 + (((b % per) + per) % per)];
      const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1); return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy; };
    const fbm = (x: number, y: number, o: number, base: number) => { let v = 0, amp = 0.5, f = base, n = 0; for (let i = 0; i < o; i++) { v += amp * vn(x * f, y * f, f); n += amp; amp *= 0.5; f *= 2; } return v / n; };
    const img = g.createImageData(R, R), him = h.createImageData(R, R);
    for (let y = 0; y < R; y++) for (let x = 0; x < R; x++) {
      const u = x / R, v = y / R, big = fbm(u, v, 3, 3), mid = fbm(u + 0.37, v + 0.11, 4, 6), fine = fbm(u + 0.7, v + 0.5, 3, 24);
      const strata = 0.5 + 0.5 * Math.sin((v * 14 + big * 3.2) * Math.PI), crackN = fbm(u + 0.2, v + 0.9, 4, 5), crack = Math.max(0, 1 - Math.abs(crackN - 0.5) * 95);
      const ht = 0.55 * big + 0.3 * mid + 0.08 * strata + 0.07 * fine - 0.35 * crack;
      const L = 46 + 36 * ht + 6 * strata + 5 * (fine - 0.5) - 12 * crack, S = 30 + 14 * (mid - 0.5) + 6 * strata, Hh = 30 + 8 * (big - 0.5);
      const col = new THREE.Color().setHSL(Hh / 360, Math.max(0.08, S / 100), Math.max(0.05, Math.min(0.92, L / 100)));
      const i4 = (y * R + x) * 4; img.data[i4] = col.r * 255; img.data[i4 + 1] = col.g * 255; img.data[i4 + 2] = col.b * 255; img.data[i4 + 3] = 255;
      const hv = Math.max(0, Math.min(255, 255 * ht)); him.data[i4] = him.data[i4 + 1] = him.data[i4 + 2] = hv; him.data[i4 + 3] = 255;
    }
    g.putImageData(img, 0, 0); h.putImageData(him, 0, 0);
    for (let k = 0; k < 5000; k++) { const x = r() * R, y = r() * R; g.fillStyle = r() > 0.5 ? `rgba(255,240,210,${0.12 * r()})` : `rgba(60,32,14,${0.14 * r()})`; g.fillRect(x, y, 1, 1); }
  });
}
/** SAND floor: warm fine sand, darker trodden patches, scattered pebbles (pebbles also in the height map) */
function sandPaint(seed: number) {
  return paint(1024, 1024, seed, (g, h, r: Rnd) => {
    g.fillStyle = hsl(36, 24, 64); g.fillRect(0, 0, 1024, 1024);
    for (let k = 0; k < 60; k++) { const x = r() * 1024, y = r() * 1024, rr = 60 + r() * 200; blot(g, x, y, rr, r() > 0.5 ? `rgba(120,80,45,${0.06 + 0.07 * r()})` : `rgba(255,240,210,${0.05 + 0.06 * r()})`); blot(h, x, y, rr, `rgba(${r() > 0.5 ? '90,90,90' : '170,170,170'},.15)`); }
    for (let k = 0; k < 26000; k++) { const x = r() * 1024, y = r() * 1024, v = r(); g.fillStyle = v > 0.5 ? `rgba(255,245,225,${0.18 * r()})` : `rgba(90,55,25,${0.2 * r()})`; g.fillRect(x, y, 1.6, 1.6); h.fillStyle = v > 0.5 ? 'rgba(255,255,255,.15)' : 'rgba(0,0,0,.15)'; h.fillRect(x, y, 1.6, 1.6); }
    for (let k = 0; k < 140; k++) { const x = r() * 1024, y = r() * 1024, rr = 1.5 + r() * 3.5, L = 30 + r() * 40;
      g.fillStyle = hsl(28 + r() * 12, 20 + r() * 25, L); g.beginPath(); g.ellipse(x, y, rr, rr * (0.6 + 0.4 * r()), r() * 3, 0, 7); g.fill();
      g.fillStyle = `rgba(255,240,220,.35)`; g.beginPath(); g.ellipse(x - rr * 0.25, y - rr * 0.3, rr * 0.4, rr * 0.25, 0, 0, 7); g.fill();
      const gr = h.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, '#f0f0f0'); gr.addColorStop(1, 'rgba(128,128,128,0)'); h.fillStyle = gr; h.fillRect(x - rr, y - rr, 2 * rr, 2 * rr); }
  });
}
/** stencilled crate side (CANDLES / 40 LBS - our own fake brand) */
function crateSide(g: G, w: number, h: number) {
  g.fillStyle = '#d8b878'; g.fillRect(0, 0, w, h); const r = rng(5);
  for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(120,80,30,${0.15 + 0.2 * r()})`; g.lineWidth = 1 + r() * 2; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 4, w * 0.6, y - 4, w, y + 2); g.stroke(); }
  g.strokeStyle = 'rgba(90,60,20,.7)'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12);
  g.fillStyle = 'rgba(70,45,20,.8)'; g.textAlign = 'center'; g.font = 'bold 44px serif'; g.fillText('LAMP OIL', w / 2, h * 0.48); g.font = 'bold 30px serif'; g.fillText('20 GAL', w / 2, h * 0.7);
}
export function useMineMats() {
  return useMemo(() => {
    const rp = rockPaint(31), sp = sandPaint(33);
    const rockMat = (rep: [number, number], disp: number) => new THREE.MeshStandardMaterial({map: tex(rp.c, rep), normalMap: normalTex(rp.hc, 2.4, rep), roughness: 0.92,
      displacementMap: tex(rp.hc, rep, false), displacementScale: disp, displacementBias: -disp / 2});
    const rockWall = rockMat([1.4, 0.8], 0.5), rockVault = rockMat([1.8, 1.4], 0.45); rockVault.side = THREE.BackSide;
    const sand = new THREE.MeshStandardMaterial({map: tex(sp.c, [3, 3]), normalMap: normalTex(sp.hc, 2.2, [3, 3]), roughness: 0.95});
    const planks = pbr(woodPlanks(30, 48, 40, 7, 41), {rep: [3, 1], rough: 0.7, ns: 1.4});
    const planksH = pbr(woodPlanks(28, 46, 36, 5, 43), {rep: [1, 4], rough: 0.7, ns: 1.4});
    const timber = pbr(woodPlanks(26, 52, 30, 2, 45), {rep: [1, 3], rough: 0.65, ns: 1.6});
    const crate = new THREE.MeshStandardMaterial({map: tex((() => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; crateSide(c.getContext('2d')!, 256, 256); return c; })()), roughness: 0.8});
    const barrel = pbr(woodPlanks(26, 50, 34, 10, 47), {rep: [2, 1], rough: 0.6});
    const iron = new THREE.MeshStandardMaterial({color: '#2a2622', metalness: 0.7, roughness: 0.45});
    const water = new THREE.MeshStandardMaterial({color: '#7fa2b8', metalness: 0.2, roughness: 0.08, envMapIntensity: 1.5});
    const glass = new THREE.MeshStandardMaterial({color: '#fff3d0', emissive: '#ffcf7a', emissiveIntensity: 3.2, transparent: true, opacity: 0.85});
    const brass = new THREE.MeshStandardMaterial({color: '#c8a050', metalness: 1, roughness: 0.3});
    const pebble = new THREE.MeshStandardMaterial({color: '#b89a7a', roughness: 0.9});
    const rail = new THREE.MeshStandardMaterial({color: '#4a4542', metalness: 0.8, roughness: 0.35});
    return {rockWall, rockVault, sand, planks, planksH, timber, crate, barrel, iron, water, glass, brass, pebble, rail};
  }, []);
}
export type MineMats = ReturnType<typeof useMineMats>;
const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 28), SPH = new THREE.SphereGeometry(1, 12, 9);
const Bx: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3}> = ({p, s, m, r}) => <mesh geometry={BOX} material={m} position={p} scale={s} rotation={r} castShadow receiveShadow />;
/** lantern on the floor / hung: brass base + cap, glowing glass, wire bail */
export const Lantern: React.FC<{m: MineMats; p: V3; s?: number; light?: number}> = ({m, p, s = 1, light = 1.6}) => <group position={p} scale={s}>
  <mesh geometry={CYL} material={m.brass} position={[0, 0.02, 0]} scale={[0.085, 0.04, 0.085]} castShadow />
  <mesh geometry={CYL} material={m.glass} position={[0, 0.15, 0]} scale={[0.06, 0.2, 0.06]} />
  <mesh geometry={CYL} material={m.brass} position={[0, 0.27, 0]} scale={[0.07, 0.04, 0.07]} castShadow />
  <mesh position={[0, 0.33, 0]} material={m.iron}><torusGeometry args={[0.06, 0.006, 6, 20, Math.PI]} /></mesh>
  {light > 0 && <pointLight position={[0, 0.16, 0]} intensity={light} distance={3.2} decay={1.8} color={'#ffb85e'} />}
</group>;
/** a paper wall calendar: '1909 / SEPTEMBER' + a day grid (RC 41 s) */
export const Calendar: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => {
  const mat = useMemo(() => { const c = document.createElement('canvas'); c.width = 128; c.height = 176; const g = c.getContext('2d')!;
    g.fillStyle = '#f1e7cf'; g.fillRect(0, 0, 128, 176); g.fillStyle = '#5a3a28'; g.font = 'bold 13px serif'; g.textAlign = 'center';
    g.fillText('MINER SUPPLY CO.', 64, 18); g.font = 'bold 22px serif'; g.fillText('1909', 64, 44); g.font = 'bold 12px serif'; g.fillText('SEPTEMBER', 64, 62);
    g.strokeStyle = 'rgba(90,58,40,.55)'; g.lineWidth = 1; for (let r = 0; r <= 5; r++) { g.beginPath(); g.moveTo(12, 72 + r * 18); g.lineTo(116, 72 + r * 18); g.stroke(); }
    for (let q = 0; q <= 7; q++) { g.beginPath(); g.moveTo(12 + q * 14.9, 72); g.lineTo(12 + q * 14.9, 162); g.stroke(); }
    g.fillStyle = '#b8362c'; g.fillRect(70, 110, 10, 3);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshStandardMaterial({map: t, roughness: 0.85}); }, []);
  return <group position={p} scale={s}><mesh material={mat}><planeGeometry args={[0.34, 0.47]} /></mesh>
    <mesh position={[0, 0.25, 0.005]}><boxGeometry args={[0.36, 0.035, 0.012]} /><meshStandardMaterial color={'#8a2c28'} /></mesh></group>;
};
/** the hanging red miner's lantern at the top right of the pay-out shot (RC 43.2-45.3 s) */
export const RedLantern: React.FC<{p: V3}> = ({p}) => <group position={p}>
  <mesh position={[0, 0.32, 0]}><cylinderGeometry args={[0.004, 0.004, 0.6, 6]} /><meshStandardMaterial color={'#2a2622'} /></mesh>
  <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.055, 0.065, 0.06, 18]} /><meshStandardMaterial color={'#7a1c1a'} metalness={0.4} roughness={0.5} /></mesh>
  <mesh position={[0, -0.09, 0]}><cylinderGeometry args={[0.06, 0.06, 0.16, 18]} /><meshStandardMaterial color={'#ffd9a0'} emissive={'#ffb86a'} emissiveIntensity={2.2} transparent opacity={0.9} /></mesh>
  <mesh position={[0, -0.2, 0]}><cylinderGeometry args={[0.07, 0.06, 0.05, 18]} /><meshStandardMaterial color={'#8e211e'} metalness={0.4} roughness={0.5} /></mesh>
  <pointLight position={[0, -0.09, 0.05]} intensity={1.2} distance={2.5} decay={1.8} color={'#ffb86a'} />
</group>;
/** v24 (23_rcmine): wing = the room turns right past the post: a plank BACK wall (horizontal boards, facing the camera) runs on to
 *  the right with a calendar, a hanging red lantern and its own warm light (RC 40.3-45.3 s, where the miners stand). */
/** wingTop (wing only): height of the plank back wall; below 3.2 the rock ceiling slopes down onto it (RC cheats the set like this
 *  for its wide low 3-shot: the wall top drops to the miners' hat line and the rock fills the top quarter of the frame) */
export const MineRoom: React.FC<{m: MineMats; f: number; scale?: number; wing?: boolean; wingTop?: number}> = ({m, scale = 1, wing = false, wingTop = 3.2}) => {
  // wing: the vault stops at x = 1.0 / y = 3.6 (its low right flank would stand between the camera and the miners during the pan)
  const vault = useMemo(() => { const a = wing ? 0.25 : 0; const g = new THREE.CylinderGeometry(3.4, 3.4, 9, 96, 48, true, Math.PI * (0.5 + a), Math.PI * (1 - a)); return g; }, [wing]);
  const wall = useMemo(() => new THREE.PlaneGeometry(9, 5, 160, 90), []);
  /** wing ceiling: the same rock, darker + browner (RC: the low rock ceiling over the plank wall reads dark, lit from the lantern) */
  const ceil = useMemo(() => { const c = (m.rockWall as THREE.MeshStandardMaterial).clone(); c.color = new THREE.Color('#7a4c33'); return c; }, [m]);
  const pebbles = useMemo(() => { const im = new THREE.InstancedMesh(SPH, m.pebble, 160), o = new THREE.Object3D(), r = rng(9);
    for (let i = 0; i < 160; i++) { const side = r() < 0.5; let x = side ? -2.4 - r() * 1.2 : 1.6 + r() * 0.45, z = -2.8 + r() * 5.5;
      // wing: no side wall on the right any more - those pebbles scatter thinly along the base of the plank back wall instead (RC)
      if (wing && !side) { x = 1.75 + (x - 1.6) * 8.4; z = -1.02 + ((z + 2.8) / 5.5) ** 3 * 2.2; if (i % 3) x = 99; }
      o.position.set(x, 0.02, z); const s = 0.025 + r() * 0.05; o.scale.set(s * (1 + r()), s * 0.6, s); o.rotation.set(0, r() * 6, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
    im.castShadow = true; im.receiveShadow = true; return im; }, [m, wing]);
  return <group scale={scale}>
    {/* sand floor */}
    <mesh material={m.sand} rotation={[-Math.PI / 2, 0, 0]} position={[-0.5, 0, 0.5]} receiveShadow><planeGeometry args={[16, 16]} /></mesh>
    <primitive object={pebbles} />
    {/* back rock wall (displaced) + the vault over the left (the inside of a half cylinder along z) */}
    <mesh geometry={wall} material={m.rockWall} position={[-0.8, 2.4, -3.9]} receiveShadow castShadow />
    <mesh geometry={vault} material={m.rockVault} position={[-1.4, 1.2, 0.2]} rotation={[Math.PI / 2, 0, 0]} receiveShadow />
    {/* right: plank wall (horizontal boards) + heavy square post + cap beam */}
    {!wing && <mesh material={m.planks} position={[1.55, 1.6, -1.2]} rotation={[0, -Math.PI / 2, 0]} receiveShadow castShadow><planeGeometry args={[4, 3.2]} /></mesh>}
    {wing && <>
      <mesh material={m.planks} position={[1.55, 1.6, -2.15]} rotation={[0, -Math.PI / 2, 0]} receiveShadow castShadow><planeGeometry args={[2.1, 3.2]} /></mesh>
      <mesh material={m.planks} position={[3.6, wingTop / 2, -1.12]} rotation={[0, 0, Math.PI / 2]} receiveShadow castShadow><planeGeometry args={[wingTop, 4.2]} /></mesh>
      {[2.3, 3.7, 5.1].map((x) => <Bx key={x} p={[x, wingTop / 2, -1.06]} s={[0.14, wingTop, 0.1]} m={m.timber} />)}
      <Bx p={[3.6, wingTop + 0.05, -0.9]} s={[4.4, 0.3, 0.34]} m={m.timber} />
      {wingTop >= 3.2 ? <mesh geometry={wall} material={ceil} position={[3.6, 3.45, 0.6]} rotation={[Math.PI / 2, 0, 0]} receiveShadow />
        : <mesh geometry={wall} material={ceil} position={[3.6, wingTop + 0.2 + 2.5 * Math.sin(0.2), -1.12 + 2.5 * Math.cos(0.2)]} rotation={[Math.PI / 2 - 0.2, 0, 0]} receiveShadow />}
      <Calendar p={[2.75, 2.05, -1.07]} />
      <RedLantern p={[3.0, wingTop >= 3.2 ? 2.75 : wingTop + 0.25, 1.2]} />
      <Bx p={[4.4, 0.35, -0.75]} s={[0.7, 0.7, 0.5]} m={m.crate} r={[0, -0.15, 0]} />
      <pointLight position={[2.9, wingTop >= 3.2 ? 2.7 : 2.25, 1.3]} intensity={5.5} distance={7} decay={1.5} color={'#ffc27a'} />
    </>}
    {[-2.6, -1.3, 0.0].map((z, i) => <Bx key={i} p={[1.5, 1.6, z]} s={[0.12, 3.2, 0.16]} m={m.timber} />)}
    <Bx p={[1.0, 1.65, -0.15]} s={[0.3, 3.3, 0.3]} m={m.timber} />
    {!(wing && wingTop < 3.2) && <Bx p={[1.0, 3.25, -1.5]} s={[0.32, 0.3, 3.0]} m={m.timber} />}
    <Bx p={[0.0, 3.3, -2.75]} s={[4.4, 0.32, 0.36]} m={m.timber} />
    {/* back-left: crates, a pick leaning on them; centre-back: wash barrel with water; lanterns */}
    <Bx p={[-2.2, 0.3, -2.4]} s={[0.8, 0.6, 0.6]} m={m.crate} r={[0, 0.25, 0]} />
    <Bx p={[-2.15, 0.85, -2.45]} s={[0.7, 0.5, 0.55]} m={m.crate} r={[0, 0.1, 0]} />
    <Bx p={[-2.9, 0.3, -0.7]} s={[0.6, 0.6, 0.6]} m={m.crate} r={[0, -0.2, 0]} />
    <group position={[0.85, 0, -1.25]}>
      <mesh geometry={CYL} material={m.barrel} position={[0, 0.28, 0]} scale={[0.42, 0.56, 0.42]} castShadow receiveShadow />
      {[0.08, 0.48].map((y) => <mesh key={y} geometry={CYL} material={m.iron} position={[0, y, 0]} scale={[0.43, 0.04, 0.43]} />)}
      <mesh material={m.water} position={[0, 0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.39, 28]} /></mesh>
    </group>
    <Lantern m={m} p={[-0.85, 0, -0.35]} light={1.4} />
    {/* warm bounce washing the back rock from above-left (RC: the rock face glows, brightest near the light) */}
    <pointLight position={[-1.2, 3.0, -1.6]} intensity={3.2} distance={5.5} decay={1.4} color={'#ffcf90'} />
    <Lantern m={m} p={[-2.05, 1.1, -2.45]} s={0.8} light={0.8} />
    {/* rail spur along the foreground left */}
    {[-0.36, 0.36].map((d) => <Bx key={d} p={[-2.0 + d, 0.05, 3.0]} s={[0.06, 0.08, 7]} m={m.rail} r={[0, 0.32, 0]} />)}
    {Array.from({length: 9}, (_, i) => <Bx key={'sl' + i} p={[-2.0 + (i - 4) * 0.78 * Math.sin(0.32), 0.03, 3.0 + (i - 4) * 0.78 * Math.cos(0.32)]} s={[1.1, 0.06, 0.18]} m={m.timber} r={[0, 0.32, 0]} />)}
  </group>;
};
