// RC WORLD KIT - STEAM TRAIN (locomotive + tender + passenger coaches), TRACK and STEAM.
// The train runs along +x on a straight track at z = 0. Every part is a real 3D mesh with PBR materials (painted metal, brass, red
// wheels with spokes, wood-sided coaches with lit windows), so it takes the scene light and casts real shadows.
//   <Track m={useTrainMats()} x0={-120} x1={50} />
//   <Train m={...} front={xf} dist={distance travelled (wheel spin)} f={frame} cars={2} />
// Layout along x from the front buffer (x = front) backwards: loco 9.2 m, tender 5.0 m, then coaches of COACH_L each (+ 0.4 m gaps).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {metal, pbr, siding, woodPlanks, gravel, radialTex, sign, rng} from './mats';

export type V3 = [number, number, number];
export const LOCO_L = 9.2, TENDER_L = 5.0, COACH_L = 12, GAP = 0.4;
/** cab centre (x behind the front buffer), floor height and the driver's side window (z) */
export const CAB = {dx: -7.4, floor: 1.55, winZ: -1.38};
/** coach k (0 = first behind the tender): x of its front end behind the train front */
export const coachFront = (k: number) => -(LOCO_L + GAP + TENDER_L + GAP + k * (COACH_L + GAP));
/** the two doors of a coach (x offsets from the coach front), floor height */
export const COACH_DOORS = [-2.2, -COACH_L + 2.2], COACH_FLOOR = 1.0;
export const RAIL_TOP = 0.24;

const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 28), CYL8 = new THREE.CylinderGeometry(1, 1, 1, 12), DISC = new THREE.CircleGeometry(1, 28);
const SPH = new THREE.SphereGeometry(1, 20, 14), PLANE = new THREE.PlaneGeometry(1, 1);

export function useTrainMats() {
  return useMemo(() => {
    const body = pbr(metal('#2c6448', 11), {rough: 0.35, metal: 0.35});          // deep green loco paint
    const black = pbr(metal('#1c1a1a', 12), {rough: 0.5, metal: 0.5});
    const smoke = pbr(metal('#2a2624', 13), {rough: 0.65, metal: 0.3});
    const brass = new THREE.MeshStandardMaterial({color: '#d4a548', roughness: 0.25, metalness: 0.9});
    const red = new THREE.MeshStandardMaterial({color: '#a8281e', roughness: 0.45, metalness: 0.3});
    const steel = new THREE.MeshStandardMaterial({color: '#9a9ca4', roughness: 0.3, metalness: 0.9});
    const coal = pbr(gravel(5), {rep: [3, 1.5], rough: 0.9, tint: '#2a2622'});
    const coach = pbr(siding(358, 55, 30, 81), {rep: [COACH_L / 1.2, 3], rough: 0.5, ns: 0.8});
    const cream = pbr(siding(42, 45, 80, 83), {rep: [COACH_L / 1.2, 1], rough: 0.55, ns: 0.6});
    const roof = pbr(metal('#3a3532', 14), {rough: 0.7, metal: 0.2});
    const wood = pbr(woodPlanks(28, 40, 40, 4, 85), {rep: [2, 1], rough: 0.8});
    const win = new THREE.MeshStandardMaterial({color: '#20160e', emissive: '#ffc874', emissiveMap: sign(256, 128, coachWindow), emissiveIntensity: 1.25, roughness: 0.15, metalness: 0.3});
    const wheel = new THREE.MeshStandardMaterial({map: sign(256, 256, wheelFace), roughness: 0.45, metalness: 0.3});
    const lamp = new THREE.MeshStandardMaterial({color: '#fff6d8', emissive: '#ffe2a0', emissiveIntensity: 6});
    const plate = new THREE.MeshStandardMaterial({map: sign(256, 96, numberPlate), roughness: 0.3, metalness: 0.6});
    const tenderSide = new THREE.MeshStandardMaterial({map: sign(512, 192, (g, w, h) => linedPanel(g, w, h, 'MAPLE CREEK')), roughness: 0.35, metalness: 0.3});
    const coachBand = new THREE.MeshStandardMaterial({map: sign(1024, 96, coachLetters), roughness: 0.5});
    const lining = new THREE.MeshStandardMaterial({color: '#e0b850', roughness: 0.3, metalness: 0.8});
    const puff = new THREE.MeshBasicMaterial({color: '#f4ece2', map: radialTex(0.25), transparent: true, depthWrite: false, opacity: 0.6});
    const rail = new THREE.MeshStandardMaterial({color: '#8c8478', roughness: 0.35, metalness: 0.85});
    const sleeper = pbr(woodPlanks(25, 25, 26, 1, 87), {rep: [1, 1], rough: 0.9});
    const ballast = pbr(gravel(71), {rep: [1, 1], rough: 0.95, ns: 1.4});
    return {body, black, smoke, brass, red, steel, coal, coach, cream, roof, wood, win, wheel, lamp, plate, puff, rail, sleeper, ballast, tenderSide, coachBand, lining};
  }, []);
}
export type TrainMats = ReturnType<typeof useTrainMats>;

const Bx: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3}> = ({p, s, m, r}) => <mesh geometry={BOX} material={m} position={p} scale={s} rotation={r} castShadow receiveShadow />;
/** a cylinder lying along x */
const CylX: React.FC<{p: V3; r: number; l: number; m: THREE.Material; geo?: THREE.BufferGeometry}> = ({p, r, l, m, geo = CYL}) =>
  <mesh geometry={geo} material={m} position={p} rotation={[0, 0, Math.PI / 2]} scale={[r, l, r]} castShadow receiveShadow />;
/** a wheel on the z side s (axis along z), spinning by `ang` */
const Wheel: React.FC<{x: number; y: number; z: number; r: number; ang: number; m: TrainMats; w?: number}> = ({x, y, z, r, ang, m, w = 0.14}) => <group position={[x, y, z]}>
  <mesh geometry={CYL} material={m.red} rotation={[Math.PI / 2, 0, 0]} scale={[r, w, r]} castShadow />
  <mesh geometry={CYL} material={m.steel} rotation={[Math.PI / 2, 0, 0]} scale={[r * 1.04, w * 0.6, r * 1.04]} position={[0, 0, -Math.sign(z) * w * 0.5]} />
  <mesh geometry={DISC} material={m.wheel} position={[0, 0, Math.sign(z) * (w / 2 + 0.002)]} rotation={[0, z < 0 ? Math.PI : 0, z < 0 ? -ang : ang]} scale={r * 0.98} />
</group>;

/** STEAM LOCOMOTIVE, front buffer at local x = 0 */
const Loco: React.FC<{m: TrainMats; ang: number; f: number}> = ({m, ang, f}) => {
  const by = 2.35, br = 0.95, drv = [-2.3, -3.95, -5.6], rr = 0.78, crank = 0.32;
  return <group>
    {/* frame, buffer beam, cowcatcher */}
    <Bx p={[-4.4, 1.05, 0]} s={[8.6, 0.32, 2.5]} m={m.black} />
    <Bx p={[-0.15, 1.05, 0]} s={[0.3, 0.55, 2.9]} m={m.red} />
    {[-1, 1].map((s) => <mesh key={s} geometry={CYL8} material={m.steel} position={[0.08, 1.15, s * 1.0]} rotation={[0, 0, Math.PI / 2]} scale={[0.13, 0.3, 0.13]} />)}
    {Array.from({length: 7}, (_, i) => <Bx key={i} p={[0.25, 0.62, -1.05 + i * 0.35]} s={[0.07, 0.8, 0.06]} m={m.red} r={[0, 0, -0.75]} />)}
    <Bx p={[0.05, 0.35, 0]} s={[0.25, 0.08, 2.4]} m={m.red} />
    {/* boiler + smokebox + bands + domes + stack + headlamp */}
    <CylX p={[-3.55, by, 0]} r={br} l={5.0} m={m.body} />
    <CylX p={[-1.0, by, 0]} r={br * 1.04} l={1.1} m={m.smoke} />
    <mesh geometry={DISC} material={m.smoke} position={[-0.44, by, 0]} rotation={[0, Math.PI / 2, 0]} scale={br * 0.95} />
    <mesh geometry={CYL8} material={m.brass} position={[-0.42, by, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.16, 0.06, 0.16]} />
    <Bx p={[-0.62, by - 0.55, 0.0]} s={[0.12, 0.26, 0.5]} m={m.plate} />
    {[-2.0, -3.1, -4.2, -5.3].map((x) => <CylX key={x} p={[x, by, 0]} r={br + 0.02} l={0.1} m={m.brass} />)}
    <mesh geometry={CYL} material={m.smoke} position={[-1.05, 3.55, 0]} scale={[0.27, 1.0, 0.27]} castShadow />
    <mesh material={m.smoke} position={[-1.05, 4.15, 0]} castShadow><cylinderGeometry args={[0.46, 0.27, 0.35, 24]} /></mesh>
    <mesh geometry={SPH} material={m.brass} position={[-3.1, by + br, 0]} scale={[0.36, 0.45, 0.36]} castShadow />
    <mesh geometry={SPH} material={m.body} position={[-4.6, by + br, 0]} scale={[0.32, 0.36, 0.32]} castShadow />
    <mesh geometry={CYL8} material={m.brass} position={[-5.4, by + br + 0.2, 0]} scale={[0.06, 0.4, 0.06]} />
    <Bx p={[-0.55, by + br + 0.25, 0]} s={[0.45, 0.42, 0.42]} m={m.black} />
    <mesh geometry={DISC} material={m.lamp} position={[-0.32, by + br + 0.25, 0]} rotation={[0, Math.PI / 2, 0]} scale={0.15} />
    {/* running boards + cylinders */}
    {[-1, 1].map((s) => <group key={s}>
      <Bx p={[-3.6, 1.62, s * 1.15]} s={[5.2, 0.06, 0.5]} m={m.black} />
      <CylX p={[-1.3, 1.25, s * 1.15]} r={0.32} l={1.1} m={m.black} />
      <CylX p={[-1.3, 1.25, s * 1.15]} r={0.34} l={0.08} m={m.brass} />
    </group>)}
    {/* wheels + rods (rods follow the crank angle) */}
    {[-1, 1].map((s) => <group key={'w' + s}>
      {drv.map((x) => <Wheel key={x} x={x} y={rr} z={s * 1.12} r={rr} ang={ang / rr} m={m} />)}
      <Wheel x={-0.95} y={0.45} z={s * 1.0} r={0.42} ang={ang / 0.42} m={m} w={0.1} />
      <Wheel x={-7.6} y={0.5} z={s * 1.0} r={0.48} ang={ang / 0.48} m={m} w={0.1} />
      {(() => { const ph = ang / rr + (s > 0 ? 0 : Math.PI / 2), dx = Math.cos(ph) * crank, dy = Math.sin(ph) * crank, zz = s * 1.24;
        return <><Bx p={[(drv[0] + drv[2]) / 2 + dx, rr + dy, zz]} s={[drv[0] - drv[2] + 0.2, 0.1, 0.05]} m={m.steel} />
          <Bx p={[(-1.3 + drv[1]) / 2 + dx / 2, 1.0 + dy / 2, zz + s * 0.03]} s={[Math.hypot(drv[1] - (-1.3), 0.3), 0.09, 0.05]} m={m.steel} r={[0, 0, Math.atan2(rr + dy - 1.25, drv[1] + dx + 1.3)]} /></>; })()}
    </group>)}
    {/* CAB: open side windows (the driver shows through the -z side) */}
    <group position={[CAB.dx, 0, 0]}>
      <Bx p={[0, 1.3, 0]} s={[2.3, 0.1, 2.9]} m={m.black} />
      <Bx p={[1.12, 2.8, 0]} s={[0.08, 2.9, 2.9]} m={m.body} />
      {[-1, 1].map((s) => <group key={s}>
        <Bx p={[0, 2.0, s * 1.42]} s={[2.3, 1.3, 0.06]} m={m.body} />
        <Bx p={[0.0, 2.68, s * 1.42]} s={[2.32, 0.07, 0.09]} m={m.brass} />
        <Bx p={[1.1, 3.4, s * 1.42]} s={[0.12, 1.5, 0.08]} m={m.body} /><Bx p={[-1.1, 3.4, s * 1.42]} s={[0.12, 1.5, 0.08]} m={m.body} />
      </group>)}
      <Bx p={[-1.12, 2.0, 0]} s={[0.06, 1.3, 2.9]} m={m.body} />
      <Bx p={[0, 4.15, 0]} s={[2.6, 0.08, 3.25]} m={m.roof} /><Bx p={[0, 4.24, 0]} s={[2.4, 0.1, 2.2]} m={m.roof} /><Bx p={[0, 4.3, 0]} s={[2.2, 0.06, 1.0]} m={m.roof} />
      <Bx p={[0, 2.1, -1.47]} s={[0.7, 0.32, 0.02]} m={m.plate} />
    </group>
    {/* DETAIL: bell, whistle, brass handrails on stanchions, injector pipes, red valance, sand pipes, cab steps, red roof edge, lamps */}
    <group position={[-2.35, by + br + 0.05, 0]}>
      <Bx p={[0, 0.25, 0]} s={[0.06, 0.5, 0.5]} m={m.black} />
      <mesh material={m.brass} position={[0, 0.32, 0]} castShadow><cylinderGeometry args={[0.1, 0.2, 0.26, 16]} /></mesh>
    </group>
    <mesh material={m.brass} position={[-5.9, by + br + 0.25, 0.25]} scale={[0.06, 0.45, 0.06]} geometry={CYL8} />
    <mesh material={m.brass} position={[-5.9, by + br + 0.5, 0.25]} scale={0.09} geometry={SPH} />
    {[-1, 1].map((s) => <group key={'d' + s}>
      <CylX p={[-3.55, by + 0.45, s * (br + 0.1)]} r={0.025} l={4.6} m={m.brass} geo={CYL8} />
      {[-1.5, -2.7, -3.9, -5.1].map((x) => <Bx key={x} p={[x, by + 0.38, s * (br + 0.05)]} s={[0.03, 0.14, 0.12]} m={m.brass} />)}
      <CylX p={[-3.4, by - 0.62, s * (br - 0.08)]} r={0.05} l={4.2} m={m.black} geo={CYL8} />
      <CylX p={[-3.4, by - 0.45, s * (br - 0.02)]} r={0.035} l={3.6} m={m.steel} geo={CYL8} />
      <Bx p={[-3.6, 1.5, s * 1.4]} s={[5.2, 0.16, 0.03]} m={m.red} />
      <Bx p={[CAB.dx + 1.0, 0.85, s * 1.35]} s={[0.4, 0.05, 0.3]} m={m.black} /><Bx p={[CAB.dx + 1.0, 0.55, s * 1.35]} s={[0.4, 0.05, 0.3]} m={m.black} />
      <Bx p={[CAB.dx, 4.21, s * 1.62]} s={[2.62, 0.1, 0.03]} m={m.red} />
      <mesh geometry={CYL8} material={m.brass} position={[CAB.dx + 1.05, 3.4, s * 1.5]} scale={[0.025, 1.4, 0.025]} />
    </group>)}
    {[-0.9, -4.6].map((x) => <mesh key={x} geometry={CYL8} material={m.steel} position={[x - 0.2, by + br + 0.02, 0]} scale={[0.04, 0.3, 0.04]} />)}
    <Bx p={[-0.4, 1.32, 0]} s={[0.04, 0.16, 2.2]} m={m.lining} />
    <mesh geometry={DISC} material={m.plate} position={[-0.43, by, 0.002]} rotation={[0, Math.PI / 2, 0]} scale={0.32} />
    {/* glow of the headlamp */}
    <pointLight position={[0.2, by + br + 0.25, 0]} intensity={2.5} distance={6} color={'#ffe2a0'} />
    {f < 0 && null}
  </group>;
};
/** TENDER (coal), front at local x = 0 */
const Tender: React.FC<{m: TrainMats; ang: number}> = ({m, ang}) => <group>
  <Bx p={[-TENDER_L / 2, 1.0, 0]} s={[TENDER_L, 0.3, 2.5]} m={m.black} />
  <Bx p={[-TENDER_L / 2, 2.1, 0]} s={[TENDER_L - 0.2, 1.9, 2.7]} m={m.body} />
  <Bx p={[-TENDER_L / 2, 3.08, 0]} s={[TENDER_L - 0.4, 0.12, 2.5]} m={m.coal} />
  {[-0.9, 0.9].map((dy, i) => <mesh key={i} geometry={SPH} material={m.coal} position={[-TENDER_L / 2 + dy, 3.05, 0]} scale={[1.2, 0.35, 1.0]} />)}
  {[-1, 1].map((s) => <mesh key={'tp' + s} geometry={PLANE} material={m.tenderSide} position={[-TENDER_L / 2, 2.1, s * 1.356]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} scale={[TENDER_L - 0.4, 1.6, 1]} />)}
  <Bx p={[-TENDER_L / 2, 3.03, -1.36]} s={[TENDER_L - 0.2, 0.06, 0.04]} m={m.brass} /><Bx p={[-TENDER_L / 2, 3.03, 1.36]} s={[TENDER_L - 0.2, 0.06, 0.04]} m={m.brass} />
  {[-1, 1].flatMap((s) => [-0.9, -1.8, -3.2, -4.1].map((x) => <Wheel key={s + ':' + x} x={x} y={0.48} z={s * 1.0} r={0.48} ang={ang / 0.48} m={m} w={0.1} />))}
</group>;
/** PASSENGER COACH: maroon wood siding, cream window band with lit windows, curved roof, 2 doors per side, bogies */
const Coach: React.FC<{m: TrainMats; ang: number; open?: number}> = ({m, ang, open = 0}) => {
  const L = COACH_L, cx = -L / 2;
  return <group>
    <Bx p={[cx, 0.95, 0]} s={[L - 0.4, 0.25, 2.4]} m={m.black} />
    <Bx p={[cx, 2.25, 0]} s={[L, 2.4, 2.8]} m={m.coach} />
    {[-1, 1].map((s) => <group key={s}>
      <Bx p={[cx, 2.75, s * 1.405]} s={[L - 0.2, 0.8, 0.02]} m={m.cream} />
      {Array.from({length: 8}, (_, i) => -1.9 - i * 1.15).filter((x) => COACH_DOORS.every((d) => Math.abs(x - d) > 0.7)).map((x) =>
        <mesh key={x} geometry={PLANE} material={m.win} position={[x, 2.75, s * 1.418]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} scale={[0.8, 0.62, 1]} />)}
      {COACH_DOORS.map((d) => <group key={d}>
        <Bx p={[d + (s > 0 ? open * 0.95 : 0), 2.15, s * (1.42 + (s > 0 ? open * 0.04 : 0))]} s={[0.92, 2.05, 0.03]} m={m.wood} />
        {s > 0 && open > 0.02 && <Bx p={[d, 2.15, 1.3]} s={[0.9, 2.05, 0.02]} m={m.black} />}
        <mesh geometry={PLANE} material={m.win} position={[d + (s > 0 ? open * 0.95 : 0), 2.75, s * (1.44 + (s > 0 ? open * 0.04 : 0))]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} scale={[0.5, 0.55, 1]} />
        <mesh geometry={CYL8} material={m.brass} position={[d + 0.3, 2.1, s * 1.46]} scale={[0.03, 0.03, 0.03]} />
        <Bx p={[d, 0.78, s * 1.5]} s={[0.9, 0.06, 0.32]} m={m.black} />
      </group>)}
      <Bx p={[cx, 1.08, s * 1.41]} s={[L, 0.12, 0.04]} m={m.brass} />
      <mesh geometry={PLANE} material={m.coachBand} position={[cx - 0.2, 1.62, s * 1.418]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} scale={[5.4, 0.5, 1]} />
    </group>)}
    <mesh material={m.roof} position={[cx, 1.35, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow><cylinderGeometry args={[2.6, 2.6, L + 0.1, 30, 1, true, 0.956, 1.23]} /></mesh>
    <Bx p={[cx, 3.98, 0]} s={[L - 1.2, 0.18, 1.0]} m={m.roof} />
    {[-1, 1].flatMap((s) => [-1.3, -2.6, -L + 1.3, -L + 2.6].map((x) => <Wheel key={s + ':' + x} x={x} y={0.45} z={s * 1.0} r={0.45} ang={ang / 0.45} m={m} w={0.1} />))}
    {[-1.95, -L + 1.95].map((x) => <Bx key={x} p={[x, 0.62, 0]} s={[2.0, 0.22, 2.2]} m={m.black} />)}
    {[0.05, -L - 0.05].map((x) => <group key={'e' + x}>{[-0.9, -0.3, 0.3, 0.9].map((z) => <mesh key={z} geometry={CYL8} material={m.brass} position={[x, 1.55, z]} scale={[0.02, 0.9, 0.02]} />)}
      <Bx p={[x, 2.0, 0]} s={[0.04, 0.04, 2.0]} m={m.brass} /></group>)}
  </group>;
};

/** the whole train at front position `front` (x), `dist` = distance travelled (for wheel spin) */
export const Train: React.FC<{m: TrainMats; front: number; dist: number; f: number; cars?: number; open?: number}> = ({m, front, dist, f, cars = 2, open = 0}) => {
  const ang = dist;
  return <group position={[front, 0, 0]}>
    <Loco m={m} ang={ang} f={f} />
    <group position={[-(LOCO_L + GAP), 0, 0]}><Tender m={m} ang={ang} /></group>
    {Array.from({length: cars}, (_, k) => <group key={k} position={[coachFront(k), 0, 0]}><Coach m={m} ang={ang} open={open} /></group>)}
  </group>;
};

/** STEAM from the stack: deterministic puffs, born along the stack's past path, rising, growing and fading; lit warm by the low sun */
export const Steam: React.FC<{m: TrainMats; f: number; frontAt: (t: number) => number; cam: V3; rate?: number}> = ({m, f, frontAt, cam, rate = 9}) => {
  const t = f / 30, n = 26, out: React.ReactNode[] = [], r = rng(5);
  const jit = useMemo(() => Array.from({length: 400}, () => [r(), r(), r()]), []);   // eslint-disable-line react-hooks/exhaustive-deps
  const k0 = Math.floor(t * rate);
  for (let k = k0; k > k0 - n && k >= 0; k--) {
    const tb = k / rate, a = t - tb; if (a < 0) continue;
    const j = jit[k % jit.length], x0 = frontAt(tb) - 1.05, s = 0.45 + a * (1.1 + 0.6 * j[0]);
    const pp: V3 = [x0 - a * 1.2 + (j[1] - 0.5) * 0.5, 4.4 + a * (1.4 + 0.5 * j[2]), (j[2] - 0.5) * 0.6 - a * 0.25];
    const dc = Math.hypot(pp[0] - cam[0], pp[1] - cam[1], pp[2] - cam[2]), near = Math.max(0, Math.min(1, (dc - s * 0.8 - 0.8) / 3));   // never fog the lens
    const op = Math.max(0, 0.65 * (1 - a / 2.6)) * near;
    if (op <= 0.01) continue;
    const mat = m.puff.clone(); mat.opacity = op;
    out.push(<mesh key={k} geometry={PLANE} material={mat} position={pp} scale={[s, s, s]}
      onUpdate={(o) => o.lookAt(cam[0], cam[1], cam[2])} renderOrder={4} />);
  }
  return <>{out}</>;
};

/** TRACK: ballast bed, sleepers (instanced), two rails */
export const Track: React.FC<{m: TrainMats; x0: number; x1: number; gauge?: number; bed?: number}> = ({m, x0, x1, gauge = 0.72, bed = 0.05}) => {
  const L = x1 - x0, n = Math.floor(L / 0.62);
  const inst = useMemo(() => { const im = new THREE.InstancedMesh(BOX, m.sleeper, n), o = new THREE.Object3D(), r = rng(3);
    for (let i = 0; i < n; i++) { o.position.set(x0 + i * 0.62, 0.13, 0); o.rotation.set(0, (r() - 0.5) * 0.04, 0); o.scale.set(0.24, 0.14, 2.6); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
    im.castShadow = true; im.receiveShadow = true; return im; }, [m, x0, n]);
  m.ballast.map!.repeat.set(L / 1.5, 2.5); m.ballast.normalMap!.repeat.set(L / 1.5, 2.5);
  return <>
    <mesh material={m.ballast} position={[(x0 + x1) / 2, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[L, 4.2]} /></mesh>
    <mesh material={m.ballast} position={[(x0 + x1) / 2, bed, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[L, 3.2]} /></mesh>
    <primitive object={inst} />
    {[-gauge, gauge].map((z) => <group key={z}>
      <Bx p={[(x0 + x1) / 2, RAIL_TOP - 0.05, z]} s={[L, 0.1, 0.07]} m={m.rail} />
      <Bx p={[(x0 + x1) / 2, 0.2, z]} s={[L, 0.03, 0.14]} m={m.rail} />
    </group>)}
  </>;
};

// ---------------- canvas art ----------------
type G = CanvasRenderingContext2D;
function wheelFace(g: G, w: number, h: number) {
  const c = w / 2; g.fillStyle = '#a8281e'; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill();
  g.fillStyle = '#2a1a16'; g.beginPath(); g.arc(c, c, c * 0.86, 0, 7); g.fill();
  g.strokeStyle = '#a8281e'; g.lineWidth = 14; for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(a) * c * 0.88, c + Math.sin(a) * c * 0.88); g.stroke(); }
  g.fillStyle = '#c03428'; g.beginPath(); g.arc(c, c, c * 0.26, 0, 7); g.fill(); g.fillStyle = '#d8d0c0'; g.beginPath(); g.arc(c, c, c * 0.1, 0, 7); g.fill();
  g.fillStyle = '#c03428'; g.beginPath(); g.arc(c + c * 0.5, c, c * 0.14, 0, 7); g.fill();   // crank pin boss
  g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 4; g.beginPath(); g.arc(c, c, c * 0.95, 3.6, 5.2); g.stroke();
}
function coachWindow(g: G, w: number, h: number) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffdca0'); gr.addColorStop(1, '#c88a40'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(80,40,20,.55)'; g.fillRect(0, h * 0.62, w, h * 0.38); g.fillStyle = 'rgba(60,30,15,.5)'; for (let i = 0; i < 3; i++) g.fillRect(30 + i * 80, h * 0.35, 34, h * 0.4);
  g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w * 0.3, 0); g.lineTo(0, h * 0.8); g.fill();
}
function numberPlate(g: G, w: number, h: number) {
  g.fillStyle = '#1c1a1a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d4a548'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12);
  g.fillStyle = '#d4a548'; g.font = 'bold 60px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.fillText('No 7', w / 2, 70);
}

function linedPanel(g: G, w: number, h: number, txt: string) {
  g.fillStyle = '#2c6448'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8c060'; g.lineWidth = 5; g.strokeRect(16, 16, w - 32, h - 32); g.lineWidth = 2; g.strokeRect(26, 26, w - 52, h - 52);
  g.fillStyle = '#f0cc6a'; g.textAlign = 'center'; g.font = 'bold 54px Anton, Impact, sans-serif'; g.fillText(txt, w / 2, h / 2 + 18);
  g.fillStyle = 'rgba(0,0,0,.35)'; for (let x = 8; x < w; x += 22) { g.beginPath(); g.arc(x, 8, 2.5, 0, 7); g.fill(); g.beginPath(); g.arc(x, h - 8, 2.5, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, 0, w, h * 0.25);
}
function coachLetters(g: G, w: number, h: number) {
  g.fillStyle = '#6e1c1a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f0cc6a'; g.textAlign = 'center'; g.font = 'bold 64px Anton, Impact, sans-serif'; g.fillText('MAPLE CREEK  RAILWAY', w / 2, 70);
}
