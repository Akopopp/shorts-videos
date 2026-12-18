// 17_nobrakes set: the 16_train world (sky, landscape, countryside, station, track) + the runaway steam train with wheel sparks,
// red-hot brake shoes, the cab brake lever + firebox glow, the coach interior (aisle shot), the rear handbrake and Pip's ball.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {LOOK_SKY, LOOK_FOG, LOOK_LIGHT, LOOK_BG, LOOK_GRADE, X, type Tod} from '../../engine/look/look';
import {Countryside, useCountryMats, type CountryMats} from '../../engine/kits/rcworld/country';
LOOK_SKY.golden = {...LOOK_SKY.golden, stops: [[0, '#3a74d0'], [0.42, '#6fa6e6'], [0.7, '#b4d2ee'], [0.84, '#f2dcb8'], [0.92, '#ffd394'], [1, '#f2c48c']], cap: '#3a74d0'} as typeof LOOK_SKY.golden;
LOOK_FOG.golden = {color: '#cbd6e2', near: 70, far: 420};
LOOK_LIGHT.golden = {...LOOK_LIGHT.golden, sun: '#ffbf7a', sunI: 8.2, hemiI: 0.88, ambI: 0.1, rimI: 1.0, bounceI: 0.28};
LOOK_GRADE.golden = {...LOOK_GRADE.golden, ky: [0.0, 0.045, 0.19, 0.48, 0.78, 0.93, 1.0], sat: [1.05, 1.34, 1.2], vig: [0.46, 0.44]};
LOOK_BG.golden = '#7fb0e6';
import {applyKitLook} from '../../engine/kit/kit';
import {CAP} from '../../engine/render/captions';
/** captions: one word at a time, all WHITE (no yellow highlight) */
CAP.hi = '#ffffff';
import {Track, useTrainMats, type TrainMats} from '../../engine/kits/rcworld/train';
import {Train3D, Steam3D, TrainEnv, CAB, coachFront, COACH_L} from '../../engine/kits/rcworld/train3d';
import {Station, Landscape, SkyDome, PLATFORM, useStationMats, type StationMats} from '../../engine/kits/rcworld/station';
import {Sparks, BrakeShoes, HandBrake, Ball, CoachInterior} from '../../engine/kits/rcworld/brakes';
import {charPts3d} from '../../engine/chars/rig';
import {frontX, speed, distOf, locoBrake, coachBrake, shotOf, C2, CO, X_PIP, T_LIFT0} from './motion';
import {pipSave, PIP_EDGE, PIP_SAFE} from './stage';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const LAMP_GLOWS: [number, number, number][] = [];
export const SHAFTS: [number, number][] = [];
export const STORE_LIGHTS = false;
export const SHADOW_BOX: [number, number, number, number] = [-280, 60, -10, 14];
export const DOF_SCALE = 1;
type D = {t: TrainMats; s: StationMats; c: CountryMats};
export const useSetData = (): D => ({t: useTrainMats(), s: useStationMats(), c: useCountryMats()});
type P = {d: D; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
type V3 = [number, number, number];
const H = PLATFORM.h;
const BOXG = new THREE.BoxGeometry(1, 1, 1);
/** a lever from a floor pivot to (into) the hand gripping it */
const LeverTo: React.FC<{pivot: V3; hand: V3}> = ({pivot, hand}) => {
  const M = useMemo(() => ({gold: new THREE.MeshStandardMaterial({color: '#ffc75a', metalness: 1, roughness: 0.25}), red: new THREE.MeshStandardMaterial({color: '#d0281e', roughness: 0.35}), blk: new THREE.MeshStandardMaterial({color: '#18181c', metalness: 0.5, roughness: 0.4})}), []);
  const a = new THREE.Vector3(...pivot), b = new THREE.Vector3(...hand), d = b.clone().sub(a), L = d.length() + 0.06, q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return <>
    <mesh geometry={BOXG} material={M.blk} position={[pivot[0], pivot[1] + 0.07, pivot[2]]} scale={[0.24, 0.14, 0.24]} castShadow />
    <group position={pivot} quaternion={q}><mesh material={M.gold} position={[0, L / 2, 0]} castShadow><cylinderGeometry args={[0.03, 0.035, L, 12]} /></mesh></group>
  </>;
};
const DRV = [-3.4, -5.12, -6.84], TRK = [-1.4, -2.2, -3.0, -10.0, -10.8, -11.6];
/** spark points: the loco's driving wheels (both sides) and the last coach's wheels (handbrake) at time tb */
const locoPts = (tb: number): V3[] => { const x = frontX(tb); return [-1, 1].flatMap((s) => DRV.map((d): V3 => [x + d - 0.15, 0.26, s * 1.1])); };
const coachPts = (tb: number): V3[] => { const x = frontX(tb) + C2; return [-1, 1].flatMap((s) => TRK.map((d): V3 => [x + d - 0.1, 0.26, s * 1.0])); };
/** Hank's yank cycle (same formula as the 'yank' act, seed 2) -> lever angle */
export const yankPull = (f: number) => { const u = ((f + 6) % 11) / 11, sm = (x: number) => { const v = Math.min(1, Math.max(0, x)); return v * v * (3 - 2 * v); }; return u < 0.35 ? sm(u / 0.35) : 1 - sm((u - 0.35) / 0.65); };
/** Pip's ball, per shot */
function ballAt(t: number, name: string): {p: V3; r: V3} | null {
  const dribble = (t0: number): V3 => [X_PIP + 0.12, H + 0.15 + 0.55 * Math.abs(Math.sin(Math.PI * (t - t0) * 1.7)), PIP_EDGE[2] - 0.3];
  const rot: V3 = [t * 3.1, t * 1.7, 0];
  if (name === 'crowd') return {p: dribble(0), r: rot};
  if (name === 'ball') {
    if (t < 9.62) return {p: dribble(9.0), r: rot};
    if (t < 9.95) { const u = (t - 9.62) / 0.33; return {p: [X_PIP + 0.12 + 0.25 * u, H + 0.2 + 0.5 * Math.sin(Math.PI * u * 0.8) - (H - 0.15) * u * u, PIP_EDGE[2] - 0.3 - 1.33 * u], r: [t * 9, t * 4, 0]}; }
    const u = Math.min(1, (t - 9.95) / 0.5), b = Math.abs(Math.sin(Math.PI * Math.min(1, u * 1.6))) * 0.35 * (1 - u);
    return {p: [X_PIP + 0.37 - 0.3 * u, 0.34 + b, 0.97 - 0.75 * u], r: [t * 6 * (1 - u), t * 2, 0]};
  }
  if (name === 'pipsees' || name === 'scream') return {p: [X_PIP + 0.04, 0.74, 0.62], r: [0.3, 0.2, 0]};
  if (name === 'save') { const pp = pipSave(t), up = t >= T_LIFT0; return {p: [pp[0] + 0.04, pp[1] + 0.64, pp[2] + (up ? 0.3 : 0.27)], r: [0.3, 0.2, 0]}; }
  if (name === 'slide') return {p: [PIP_SAFE[0] - 0.05, H + 0.68, PIP_SAFE[2] + 0.22], r: [0.3, 0.2, 0]};
  if (name === 'end') {
    if (t < 27.3) return {p: [PIP_SAFE[0] + 0.12, H + 0.62, PIP_SAFE[2] + 0.25], r: [0.3, 0.2, 0]};
    const u = Math.min(1, (t - 27.3) / 1.1), b = Math.abs(Math.sin(Math.PI * u * 2.4)) * 0.42 * (1 - u * 0.7);
    const z = 3.3 - 1.9 * u, y = z > PLATFORM.z0 ? H + 0.14 + b + 0.48 * Math.max(0, 1 - u * 4) : Math.max(0.34, H + 0.14 - (PLATFORM.z0 - z) * 3.2);
    return {p: [PIP_SAFE[0] + 0.05 - 0.3 * u, y, z], r: [-t * 8, 0, 0]};
  }
  return null;
}
export const SetBefore: React.FC<P> = ({d, f, tod, cam, st, vel}) => {
  applyKitLook(tod, {shadow: false});
  const t = f / 30, s = shotOf(t), xf = frontX(t), cp: V3 = [cam.x, cam.y, cam.z];
  const ground = useMemo(() => new THREE.MeshStandardMaterial({color: '#7d9a4a', roughness: 1}), []);
  const fire = useMemo(() => new THREE.MeshStandardMaterial({color: '#ffb050', emissive: '#ff7a20', emissiveIntensity: 3.2}), []);
  const gauge = useMemo(() => new THREE.MeshStandardMaterial({color: '#f4ecd8', emissive: '#f4ecd8', emissiveIntensity: 0.25, roughness: 0.4}), []);
  const brass = useMemo(() => new THREE.MeshStandardMaterial({color: '#ffc75a', metalness: 1, roughness: 0.25}), []);
  fire.emissiveIntensity = 2.8 + 0.8 * Math.sin(t * 17) * Math.sin(t * 7.3);
  const ball = ballAt(t, s.name), inCab = s.name === 'lever', inCoach = s.name === 'aisle';
  const sparkRate = s.name === 'sparks' ? 260 : s.name === 'coming' || s.name === 'crank' ? 180 : 120;
  const cbx = xf + coachFront(2);
  const cabSide = useMemo(() => new THREE.MeshStandardMaterial({color: '#141418', metalness: 0.4, roughness: 0.3}), []);
  const hank = inCab ? st.people.find((q) => (q.who as string) === 'hank') : undefined;
  let lever: {pivot: V3; hand: V3} | null = null;
  if (hank) { const j = charPts3d(hank, f, cam, vel[st.people.indexOf(hank)]), b = j.feet, hr = j.handR, yawC = Math.atan2(cam.x - b.x, cam.z - b.z);
    const rx = Math.cos(yawC), rz = -Math.sin(yawC), sg = Math.sign((hr.x - b.x) * rx + (hr.z - b.z) * rz) || 1;
    lever = {pivot: [b.x + sg * rx * 0.52 + 0.12 * Math.sin(yawC), CAB.floor, b.z + sg * rz * 0.52 + 0.12 * Math.cos(yawC)], hand: [hr.x, hr.y, hr.z]}; }
  return <>
    <SkyDome sun={LOOK_LIGHT[tod].sunOff as [number, number, number]} cam={cp} />
    <mesh material={ground} position={[-300, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[700, 700]} /></mesh>
    <Landscape m={d.s} />
    <Countryside m={d.c} f={f} />
    <Station m={d.s} f={f} />
    <Track m={d.t} x0={-330} x1={50} gauge={1.04} bed={0.14} />
    <TrainEnv k={0.6} />
    {!X('notrain') && <Train3D front={xf} dist={distOf(t)} f={f} cars={3} open={0} hollow={inCoach ? 2 : -1} />}
    <BrakeShoes front={xf} k={locoBrake(t)} t={t} />
    <Steam3D f={f} frontAt={frontX} cam={cp} rate={speed(t) > 1 ? 11 : 4} />
    <Sparks t={t} pts={locoPts} k={locoBrake} v={speed} rate={sparkRate} seed={1} size={s.name === 'sparks' ? 1.25 : 1} />
    <Sparks t={t} pts={coachPts} k={coachBrake} v={speed} rate={sparkRate} seed={7} />
    {/* the cab: firebox door glow + gauges + the dead brake lever */}
    <group position={[xf + CAB.dx, 0, 0]}>
      <mesh material={fire} position={[1.18, 2.15, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[0.55, 0.42]} /></mesh>
      {[-0.45, 0.45].map((z, i) => <group key={i} position={[1.19, 3.15 + i * 0.12, z]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh material={gauge}><circleGeometry args={[0.11, 24]} /></mesh>
        <mesh material={brass} position={[0, 0, -0.01]}><circleGeometry args={[0.135, 24]} /></mesh></group>)}
      <pointLight position={[0.75, 2.3, 0]} intensity={inCab ? 7 * (0.85 + 0.15 * Math.sin(t * 23)) : 0} distance={4.5} decay={1.5} color={'#ff8a3a'} />
    </group>
    {/* the thick lower cab side (+z) so Hank can lean out of the window over it */}
    <mesh material={cabSide} position={[xf + CAB.dx + 0.05, 2.12, 1.53]} scale={[2.2, 1.2, 0.16]} castShadow receiveShadow geometry={BOXG} />
    <mesh material={brass} position={[xf + CAB.dx + 0.05, 2.73, 1.6]} scale={[2.22, 0.05, 0.05]} geometry={BOXG} />
    {lever && <LeverTo pivot={lever.pivot} hand={lever.hand} />}
    {/* the last coach: interior (aisle shot) + the rear handbrake wheel */}
    {inCoach && !X('noint') && <CoachInterior x={cbx} t={t} lamps={1} />}
    <HandBrake p={CO(t, -COACH_L - 0.62, 1.04, 0.85)} a={s.name === 'crank' ? -(t - 19) * 7.5 * (t < 20.6 ? 1 : 0.3) : 0} />
    {ball && <Ball p={ball.p} r={ball.r} />}
  </>;
};
export const SetAfter: React.FC<P> = () => null;
void C2;
