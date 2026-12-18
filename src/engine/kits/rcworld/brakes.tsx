// RC WORLD KIT - RUNAWAY TRAIN FX (17_nobrakes): wheel SPARKS (streaks, additive, bloom), glowing BRAKE SHOES, the cab brake LEVER,
// the coach HANDBRAKE wheel, a beach BALL and a full COACH INTERIOR (seats, lamps, racks, panelling) that sits inside a Train3D coach.
//   <Sparks t={t} pts={(tb) => V3[]} k={(tb) => 0..1} v={(tb) => m/s} />      sparks born at each point, streaming back from the wheels
//   <BrakeShoes front={x} k={0..1} />   <Lever p={[x,y,z]} a={rad} />   <HandBrake p={...} a={rad} />   <Ball p={...} r={rot} />
//   <CoachInterior x={coach front x} t={t} lamps={0..1} />
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {rng, pbr, woodPlanks, sign} from './mats';
import {COACH_L} from './train3d';

export type V3 = [number, number, number];
const BOX = new THREE.BoxGeometry(1, 1, 1), SPH = new THREE.SphereGeometry(1, 24, 16), CYL = new THREE.CylinderGeometry(1, 1, 1, 16), PLANE = new THREE.PlaneGeometry(1, 1);
const TOR = new THREE.TorusGeometry(1, 0.06, 10, 40);

// ---------------- SPARKS ----------------
const MAX_SPARKS = 2600;
type SparkSrc = {t: number; pts: (tb: number) => V3[]; k: (tb: number) => number; v: (tb: number) => number; rate?: number; seed?: number; size?: number; light?: boolean};
/** hash 0..1 of two ints (deterministic per particle: a render frame always shows the same sparks) */
const h2 = (a: number, b: number) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
export const Sparks: React.FC<SparkSrc> = ({t, pts, k, v, rate = 140, seed = 1, size = 1, light = true}) => {
  const im = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({color: '#ffffff', toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false});
    const g = new THREE.InstancedMesh(BOX, m, MAX_SPARKS); g.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAX_SPARKS * 3), 3);
    g.frustumCulled = false; g.renderOrder = 6; return g;
  }, []);
  const o = useMemo(() => new THREE.Object3D(), []), col = useMemo(() => new THREE.Color(), []), c0 = useMemo(() => new THREE.Color('#fff2b8'), []), c1 = useMemo(() => new THREE.Color('#ff6a18'), []);
  const LMAX = 0.5; let n = 0; const sum = [0, 0, 0]; let ns = 0, kk = 0;
  for (let j = Math.floor((t - LMAX) * rate); j <= Math.floor(t * rate) && n < MAX_SPARKS; j++) {
    const tb = j / rate, a = t - tb; if (a < 0) continue;
    const kb = k(tb); if (kb <= 0.01) continue; const P = pts(tb), vt = v(tb);
    for (let e = 0; e < P.length && n < MAX_SPARKS; e++) {
      const r1 = h2(j + seed * 999, e), r2 = h2(e + 17, j * 3 + seed), r3 = h2(j * 7 + e, seed + 5), r4 = h2(j + e * 13, seed * 3 + 1);
      if (r1 > kb) continue;
      const L = 0.16 + 0.32 * r2; if (a > L) continue;
      const side = P[e][2] >= 0 ? 1 : -1, sp = 0.6 + 0.4 * kb;
      const vr: V3 = [-(4 + 10 * r3) * sp, 0.6 + 3.8 * r4, side * (0.3 + 2.2 * r2)];
      const p: V3 = [P[e][0] + (vr[0] + vt) * a, Math.max(0.03, P[e][1] + vr[1] * a - 4.9 * a * a), P[e][2] + vr[2] * a];
      const dir = new THREE.Vector3(vr[0], vr[1] - 9.8 * a, vr[2]); const sl = dir.length(); dir.multiplyScalar(1 / (sl || 1));
      const len = Math.min(0.75, sl * 0.045) * (1 - 0.5 * a / L) * size, th = 0.0065 * size * (1 - 0.4 * a / L);
      o.position.set(p[0], p[1], p[2]); o.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir); o.scale.set(len, th, th); o.updateMatrix();
      im.setMatrixAt(n, o.matrix); col.copy(c0).lerp(c1, Math.min(1, a / L * 1.1)).multiplyScalar(3.2 * (1 - 0.55 * a / L)); im.setColorAt(n, col); n++;
      if (a < 0.05) { sum[0] += P[e][0]; sum[1] += P[e][1]; sum[2] += P[e][2]; ns++; kk = Math.max(kk, kb); }
    }
  }
  im.count = n; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
  const lp: V3 = ns ? [sum[0] / ns, sum[1] / ns + 0.3, sum[2] / ns] : [0, -50, 0], fl = 0.75 + 0.25 * Math.sin(t * 61) * Math.sin(t * 23);
  return <>
    <primitive object={im} />
    {light && <pointLight position={lp} intensity={ns ? 9 * kk * fl : 0} distance={7} decay={1.6} color={'#ff9a3a'} />}
  </>;
};

// ---------------- BRAKE SHOES (the loco's driving wheels: red-hot blocks rubbing the treads) ----------------
const DRV = [-3.4, -5.12, -6.84];
export const BrakeShoes: React.FC<{front: number; k: number; t: number}> = ({front, k, t}) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({color: '#2a1a12', emissive: '#ff4a10', emissiveIntensity: 0, roughness: 0.6}), []);
  mat.emissiveIntensity = k * (3.2 + 0.8 * Math.sin(t * 37));
  return <group position={[front, 0, 0]}>
    {[-1, 1].flatMap((s) => DRV.map((x, i) => <mesh key={s + ':' + i} geometry={BOX} material={mat} position={[x - 0.78, 0.62, s * 1.12]} rotation={[0, 0, 0.35]} scale={[0.12, 0.5, 0.17]} />))}
  </group>;
};

// ---------------- the cab BRAKE LEVER (pivot at the floor, gold rod, red knob) ----------------
export const Lever: React.FC<{p: V3; a: number; ry?: number}> = ({p, a, ry = 0}) => {
  const M = useMemo(() => ({gold: new THREE.MeshStandardMaterial({color: '#ffc75a', metalness: 1, roughness: 0.25}), red: new THREE.MeshStandardMaterial({color: '#d0281e', roughness: 0.35}),
    blk: new THREE.MeshStandardMaterial({color: '#18181c', metalness: 0.5, roughness: 0.4})}), []);
  return <group position={p} rotation={[0, ry, 0]}>
    <mesh geometry={BOX} material={M.blk} position={[0, 0.06, 0]} scale={[0.22, 0.12, 0.18]} castShadow />
    <group rotation={[0, 0, a]}>
      <mesh geometry={CYL} material={M.gold} position={[0, 0.5, 0]} scale={[0.028, 1.0, 0.028]} castShadow />
      <mesh geometry={SPH} material={M.red} position={[0, 1.02, 0]} scale={0.07} castShadow />
    </group>
  </group>;
};

// ---------------- coach HANDBRAKE (vertical post + spoked wheel on the end platform) ----------------
export const HandBrake: React.FC<{p: V3; a: number}> = ({p, a}) => {
  const M = useMemo(() => ({gold: new THREE.MeshStandardMaterial({color: '#ffc75a', metalness: 1, roughness: 0.25}), blk: new THREE.MeshStandardMaterial({color: '#1a1a1e', metalness: 0.5, roughness: 0.35})}), []);
  return <group position={p}>
    <mesh geometry={CYL} material={M.blk} position={[0, 0.6, 0]} scale={[0.035, 1.2, 0.035]} castShadow />
    <group position={[0, 1.22, 0]} rotation={[0, a, 0]}>
      <mesh geometry={TOR} material={M.gold} rotation={[Math.PI / 2, 0, 0]} scale={0.3} castShadow />
      {[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} geometry={BOX} material={M.gold} rotation={[0, (i * Math.PI) / 3, 0]} position={[0, 0, 0]} scale={[0.58, 0.025, 0.025]} />)}
      <mesh geometry={SPH} material={M.gold} scale={0.05} />
      <mesh geometry={CYL} material={M.blk} position={[0.27, 0.07, 0]} scale={[0.02, 0.14, 0.02]} />
    </group>
  </group>;
};

// ---------------- BALL (red / white / blue beach ball) ----------------
let BALL_M: THREE.MeshStandardMaterial | null = null;
export const Ball: React.FC<{p: V3; r?: V3; s?: number}> = ({p, r = [0, 0, 0], s = 0.14}) => {
  if (!BALL_M) BALL_M = new THREE.MeshStandardMaterial({roughness: 0.3, map: sign(256, 128, (g, w, h) => {
    const C = ['#e8302a', '#ffffff', '#2a6ae8', '#ffd23a', '#ffffff', '#2fb04a']; for (let i = 0; i < 6; i++) { g.fillStyle = C[i]; g.fillRect((i * w) / 6, 0, w / 6 + 1, h); }
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h * 0.08); g.fillRect(0, h * 0.92, w, h * 0.08); })});
  return <mesh geometry={SPH} material={BALL_M} position={p} rotation={r} scale={s} castShadow receiveShadow />;
};

// ---------------- COACH INTERIOR (local: coach front x = 0, body to -COACH_L, floor 1.12, ceiling 3.42, walls z = +-1.34) ----------------
const FL = 1.12, CE = 3.42, WZ = 1.34, WIN_Y0 = 2.31, WIN_Y1 = 2.93;
/** window centres (the coach shell's _wins), sorted front to back */
const WINS = Array.from({length: 11}, (_, k) => [-1.6 - k * 0.95, -2.1 - k * 0.95]).flat().sort((a, b) => b - a);
/** the bench rows (x of each bench's back) and which way it faces (+1 = faces the front) */
export const BENCHES: [number, 1 | -1][] = [[-1.0, -1], [-2.7, 1], [-3.3, -1], [-5.0, 1], [-5.6, -1], [-7.3, 1], [-7.9, -1], [-9.6, 1], [-10.2, -1], [-11.9, 1]];
/** a passenger seat (world offset from the coach front): bench index, side (+1 = +z), returns where to put a sitting figure */
export const seatAt = (b: number, side: 1 | -1): {x: number; y: number; z: number; face: number} => {
  const [bx, d] = BENCHES[b]; return {x: bx + d * 0.32, y: FL + 0.0, z: side * 0.82, face: d > 0 ? Math.PI / 2 : -Math.PI / 2};
};
function useInteriorMats() {
  return useMemo(() => {
    const floor = pbr(woodPlanks(28, 40, 34, 8, 21), {rep: [6, 1.4], rough: 0.55});
    const panel = pbr(woodPlanks(14, 55, 22, 10, 23, true), {rep: [8, 1], rough: 0.35});
    const cream = new THREE.MeshStandardMaterial({color: '#efe2c4', roughness: 0.7, side: THREE.DoubleSide});
    const ceil = new THREE.MeshStandardMaterial({color: '#f5ead2', roughness: 0.8, side: THREE.DoubleSide, map: sign(512, 128, (g, w, h) => {
      g.fillStyle = '#f5ead2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8a050'; g.lineWidth = 4; for (let i = 0; i < 8; i++) { const x = (i + 0.5) * w / 8; g.strokeRect(x - 26, 14, 52, h - 28); }
      g.strokeStyle = 'rgba(160,120,60,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); })});
    const carpet = new THREE.MeshStandardMaterial({color: '#9a2420', roughness: 0.9, map: sign(64, 512, (g, w, h) => {
      g.fillStyle = '#9a2420'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8a848'; g.fillRect(4, 0, 4, h); g.fillRect(w - 8, 0, 4, h);
      for (let y = 0; y < h; y += 32) { g.fillStyle = 'rgba(230,180,80,.5)'; g.beginPath(); g.moveTo(w / 2, y + 4); g.lineTo(w / 2 + 10, y + 16); g.lineTo(w / 2, y + 28); g.lineTo(w / 2 - 10, y + 16); g.fill(); } })});
    const velvet = new THREE.MeshStandardMaterial({color: '#2f7a5c', roughness: 0.85});
    const velvetD = new THREE.MeshStandardMaterial({color: '#245e47', roughness: 0.85});
    const brass = new THREE.MeshStandardMaterial({color: '#ffc75a', metalness: 1, roughness: 0.28});
    const glow = new THREE.MeshStandardMaterial({color: '#fff2d0', emissive: '#ffcc80', emissiveIntensity: 4, toneMapped: true});
    const clere = new THREE.MeshStandardMaterial({color: '#fff6dc', emissive: '#fff0c8', emissiveIntensity: 1.6, side: THREE.DoubleSide});
    const doorGlass = new THREE.MeshStandardMaterial({color: '#cfe4f4', emissive: '#bcd8f0', emissiveIntensity: 0.9});
    const dark = new THREE.MeshStandardMaterial({color: '#3a1c10', roughness: 0.5});
    return {floor, panel, cream, ceil, carpet, velvet, velvetD, brass, glow, clere, doorGlass, dark};
  }, []);
}
const Bx: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean}> = ({p, s, m, r, cast = true}) =>
  <mesh geometry={BOX} material={m} position={p} scale={s} rotation={r} castShadow={cast} receiveShadow />;
export const CoachInterior: React.FC<{x: number; t: number; lamps?: number}> = ({x, t, lamps = 1}) => {
  const M = useInteriorMats(); const L = COACH_L, x0 = -0.25, x1 = -L + 0.25, cx = (x0 + x1) / 2, len = x0 - x1;
  const mull: number[] = []; for (let i = 0; i + 1 < WINS.length; i++) mull.push((WINS[i] + WINS[i + 1]) / 2);
  const sway = (i: number) => 0.14 * Math.sin(t * 5.3 + i * 1.7) + 0.05 * Math.sin(t * 13 + i);
  return <group position={[x, 0, 0]}>
    {/* floor, carpet runner */}
    <mesh material={M.floor} position={[cx, FL, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[len, 2 * WZ]} /></mesh>
    <mesh material={M.carpet} position={[cx, FL + 0.004, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} receiveShadow><planeGeometry args={[0.66, len]} /></mesh>
    {[-1, 1].map((s) => <group key={'w' + s}>
      {/* lower panelling, the band above the windows, thin mullions, sill + brass rail */}
      <Bx p={[cx, (FL + WIN_Y0) / 2, s * WZ]} s={[len, WIN_Y0 - FL, 0.04]} m={M.panel} />
      <Bx p={[cx, (WIN_Y1 + CE) / 2, s * WZ]} s={[len, CE - WIN_Y1, 0.04]} m={M.cream} />
      <Bx p={[(x0 + WINS[0] + 0.21) / 2, (WIN_Y0 + WIN_Y1) / 2, s * WZ]} s={[x0 - WINS[0] - 0.21, WIN_Y1 - WIN_Y0, 0.04]} m={M.panel} />
      <Bx p={[(x1 + WINS[WINS.length - 1] - 0.21) / 2, (WIN_Y0 + WIN_Y1) / 2, s * WZ]} s={[WINS[WINS.length - 1] - 0.21 - x1, WIN_Y1 - WIN_Y0, 0.04]} m={M.panel} />
      {mull.map((m, i) => <Bx key={i} p={[m, (WIN_Y0 + WIN_Y1) / 2, s * (WZ - 0.01)]} s={[0.07, WIN_Y1 - WIN_Y0, 0.05]} m={M.dark} />)}
      <Bx p={[cx, WIN_Y0 - 0.02, s * (WZ - 0.06)]} s={[len, 0.05, 0.12]} m={M.dark} />
      <Bx p={[cx, WIN_Y0 - 0.12, s * (WZ - 0.03)]} s={[len, 0.025, 0.025]} m={M.brass} cast={false} />
      {/* luggage rack: two brass rods + brackets */}
      {[0.98, 1.2].map((z, i) => <mesh key={i} geometry={CYL} material={M.brass} position={[cx, 3.08 - i * 0.02, s * z]} rotation={[0, 0, Math.PI / 2]} scale={[0.014, len - 0.4, 0.014]} />)}
      {Array.from({length: 7}, (_, i) => <Bx key={'br' + i} p={[x0 - 0.6 - i * ((len - 1.2) / 6), 3.12, s * 1.17]} s={[0.03, 0.12, 0.36]} m={M.brass} cast={false} />)}
      {/* ceiling (flat outer parts), clerestory side walls with glowing lights, top */}
      <mesh material={M.ceil} position={[cx, CE, s * 0.98]} rotation={[Math.PI / 2, 0, 0]} castShadow><planeGeometry args={[len, 0.72]} /></mesh>
      <mesh material={M.cream} position={[cx, CE + 0.27, s * 0.62]} castShadow><planeGeometry args={[len, 0.54]} /></mesh>
      {Array.from({length: 11}, (_, k) => <mesh key={'cl' + k} material={M.clere} position={[-1.3 - k * 0.95, CE + 0.28, s * 0.615]}><planeGeometry args={[0.42, 0.22]} /></mesh>)}
    </group>)}
    <mesh material={M.ceil} position={[cx, CE + 0.54, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><planeGeometry args={[len, 1.24]} /></mesh>
    {/* end walls: wood with a glazed door in the middle */}
    {[x0, x1].map((xe, i) => <group key={'e' + i} position={[xe, 0, 0]}>
      {[-1, 1].map((s) => <Bx key={s} p={[0, (FL + CE) / 2, s * 0.86]} s={[0.05, CE - FL, 0.96]} m={M.panel} />)}
      <Bx p={[0, 3.12, 0]} s={[0.05, 0.6, 0.76]} m={M.panel} />
      <Bx p={[0, 1.95, 0]} s={[0.04, 1.66, 0.74]} m={M.dark} />
      <mesh geometry={PLANE} material={M.doorGlass} position={[i ? 0.03 : -0.03, 2.35, 0]} rotation={[0, i ? Math.PI / 2 : -Math.PI / 2, 0]} scale={[0.5, 0.62, 1]} />
      <mesh geometry={SPH} material={M.brass} position={[i ? 0.04 : -0.04, 1.95, 0.28]} scale={0.035} />
    </group>)}
    {/* benches: cushion, tall back, brass grab handle on top, end arm panel by the aisle */}
    {BENCHES.flatMap(([bx, d], bi) => [-1, 1].map((s) => {
      const zc = s * 0.86, w = 0.92;
      return <group key={'b' + bi + s}>
        <Bx p={[bx + d * 0.27, FL + 0.22, zc]} s={[0.5, 0.44, w]} m={M.dark} />
        <Bx p={[bx + d * 0.29, FL + 0.48, zc]} s={[0.52, 0.1, w - 0.02]} m={M.velvet} />
        <Bx p={[bx + d * 0.05, FL + 0.82, zc]} s={[0.1, 0.62, w - 0.02]} m={M.velvetD} />
        <Bx p={[bx, FL + 0.6, zc]} s={[0.06, 1.2, w + 0.02]} m={M.panel} />
        <mesh geometry={CYL} material={M.brass} position={[bx, FL + 1.26, s * 0.42]} scale={[0.03, 0.12, 0.03]} />
        <mesh geometry={SPH} material={M.brass} position={[bx, FL + 1.33, s * 0.42]} scale={0.045} />
      </group>; }))}
    {/* hanging oil lamps (swing with the rocking coach) */}
    {[-2.9, -6.5, -10.1].map((lx, i) => <group key={'l' + i} position={[lx, CE + 0.54, 0]} rotation={[sway(i) * 0.5, 0, sway(i)]}>
      <mesh geometry={CYL} material={M.brass} position={[0, -0.25, 0]} scale={[0.012, 0.5, 0.012]} />
      <mesh geometry={CYL} material={M.brass} position={[0, -0.52, 0]} scale={[0.1, 0.05, 0.1]} />
      <mesh geometry={SPH} material={M.glow} position={[0, -0.66, 0]} scale={[0.09 * lamps + 0.001, 0.12, 0.09]} />
      <mesh geometry={CYL} material={M.brass} position={[0, -0.82, 0]} scale={[0.07, 0.05, 0.07]} />
    </group>)}
    {[-3.6, -9.4].map((lx, i) => <pointLight key={'pl' + i} position={[lx, CE - 0.25, 0]} intensity={4.5 * lamps} distance={6.5} decay={1.5} color={'#ffc27a'} />)}
  </group>;
};
export const _r = rng;
