// 25_rcroad set: RC highway world A (road.tsx) + the car cast (cars.tsx). No characters yet.
import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {LOOK_LIGHT, LOOK_FOG, LOOK_BG, LOOK_GRADE, LOOK_SKY, LOOK_CHAR_TINT, type Tod} from '../../engine/look/look';
/** RC highway: hard high sun from behind the shot-3 camera, deep blue sky to a white hazy horizon, bright light asphalt */
LOOK_SKY.golden = {...LOOK_SKY.golden, stops: [[0, '#1a66db'], [0.5, '#4c99f0'], [0.85, '#bcd8f6'], [1, '#e4eefa']], cap: '#1a66db'} as typeof LOOK_SKY.golden;
LOOK_LIGHT.golden = {...LOOK_LIGHT.golden, sun: '#fff6e8', sunI: 4.6, sunOff: [2, 14, 8], skyFill: '#dfe3ea', groundFill: '#cfcbc4', hemiI: 1.05, ambI: 0.42, rimI: 0.3, bounceI: 0.3};
LOOK_FOG.golden = {color: '#dfeaf7', near: 30, far: 620}; // RC keeps the far tree band visible, only hazed
LOOK_BG.golden = '#4c99f0';
LOOK_GRADE.golden = {...LOOK_GRADE.golden, ky: [0.0, 0.07, 0.24, 0.52, 0.8, 0.95, 1.0], sat: [1.0, 1.12, 1.05], vig: [0.12, 0.2]};
/** RC 16.2-19.3 'the next week' open road (the 'workshop' slot): same day look, but the sun is on the camera side (-z), so the car flank facing camera is sunlit and its shadow falls away */
LOOK_LIGHT.workshop = {...LOOK_LIGHT.golden, sunOff: [3, 14, -8]};
LOOK_FOG.workshop = {color: '#d6e5f4', near: 12, far: 190}; LOOK_BG.workshop = LOOK_BG.golden; LOOK_GRADE.workshop = {...LOOK_GRADE.golden}; LOOK_SKY.workshop = LOOK_SKY.golden;
/** RC DUSK (19.3-27.7, the 'day' slot): low warm pink-orange sun from in front of the cars, violet sky fill, lavender haze */
LOOK_LIGHT.day = {...LOOK_LIGHT.golden, sun: '#ffbf94', sunI: 3.2, sunOff: [10, 3.2, -4], skyFill: '#7f7ad0', groundFill: '#4a4a86', hemiI: 0.62, amb: '#7a7fd0', ambI: 0.24, rim: '#ffb2cc', rimI: 0.8, bounceI: 0.18};
LOOK_FOG.day = {color: '#a08ad2', near: 40, far: 300};
LOOK_BG.day = '#5d55b8';
LOOK_GRADE.day = {...LOOK_GRADE.golden};
/** RC NIGHT (27.7-43.7, the 'indoor' slot; the engine's 'polar' slot recolours the cast): cool lavender moonlight from the camera side, blue sky fill, deep blue haze; practical lamps do the rest */
LOOK_LIGHT.indoor = {...LOOK_LIGHT.golden, shadowRadius: 10, sun: '#dcd2f4', sunI: 1.8, sunOff: [-3, 9, 10], skyFill: '#7a68c8', groundFill: '#6e6496', hemiI: 0.7, amb: '#5a4c96', ambI: 0.22, rim: '#b0a8f0', rimI: 0.3, bounce: '#9a88c0', bounceI: 0.1};
LOOK_CHAR_TINT.indoor = '#eee8f6';
LOOK_FOG.indoor = {color: '#26307a', near: 40, far: 320}; LOOK_BG.indoor = '#0e1a5c'; LOOK_GRADE.indoor = {...LOOK_GRADE.golden, ky: [0.0, 0.035, 0.13, 0.33, 0.58, 0.8, 0.95], sat: [1.08, 1.12, 1.0], vig: [0.2, 0.32]}; // RC night reads much darker than the day grade: deep navy shadows, only the lamps and the garage light stay bright LOOK_SKY.indoor = LOOK_SKY.golden;
// RC 43.7-62.26 rain: flat overcast light, cool and soft, a weak high sun, grey-blue haze
LOOK_LIGHT.polarday = {...LOOK_LIGHT.golden, shadowRadius: 12, sun: '#dbe4f0', sunI: 1.5, sunOff: [-2, 14, 6], skyFill: '#b4c6dc', groundFill: '#56607a', hemiI: 1.15, amb: '#8a9ab8', ambI: 0.38, rim: '#cfdcef', rimI: 0.25, bounceI: 0.12};
LOOK_FOG.polarday = {color: '#a9bccf', near: 18, far: 240}; LOOK_BG.polarday = '#8fa6bf'; LOOK_GRADE.polarday = {...LOOK_GRADE.golden, sat: [0.95, 1.0, 0.95], vig: [0.14, 0.24]}; LOOK_SKY.polarday = LOOK_SKY.golden;
import {applyKitLook} from '../../engine/kit/kit';
import {setRcCaptions} from '../../engine/render/captions';
import {Highway, RoadSky, useRoadMats, type RoadMats} from './road';
import {Cars, Debris, Smoke} from './cars';
import {PovDash} from './povdash';
import {Suburb, useSuburbMats} from './suburb';
import {OfficeSet, useOfficeMats} from './office';
/** RC 32.4-36.7: the insurance office */
export const inOffice = (t: number) => t >= 32.4 && t < 36.7;
const Office: React.FC<{t: number}> = ({t}) => { const m = useOfficeMats(); return <OfficeSet m={m} t={t} />; };
import {PoolSet} from './pool';
import {EndSet} from './end';
/** RC 36.7-38.7: the backyard pool at night */
export const inPool = (t: number) => t >= 36.7 && t < 38.7;
import {HospitalBed, MoneyBurst, PaidStamp, CaseProp, MoneyPile, Bundles, usePropMats} from './props';
import {PILE_H, PILE_BOX, PILE_SRC, PILE_T0, SPILL_H, SPILL_BOX} from './stage';
/** RC 10.4-16.2: the suburb world (house, lawn, driveway) instead of the highway */
export const inSuburb = (t: number) => (t >= 10.4 && t < 16.2) || (t >= 27.7 && t < 32.4) || (t >= 38.7 && t < 43.7);
export const isNight = (t: number) => t >= 27.7 && t < 43.7 && !(t >= 32.4 && t < 36.7);
const SuburbSet: React.FC<{st: Stage; cam: THREE.Vector3}> = ({st, cam}) => { const m = useSuburbMats(), pm = usePropMats(), t = st.things.t, sub = st.things.sub ?? {};
  // hand props sit in front of the holder, toward the camera
  const front = (p: number[], d: number, y: number, side = 0): [number, number, number] => { const dx = cam.x - p[0], dz = cam.z - p[2], L = Math.hypot(dx, dz) || 1; return [p[0] + (dx / L) * d + (-dz / L) * side, y, p[2] + (dz / L) * d + (dx / L) * side]; };
  const yawTo = (p: number[]) => Math.atan2(cam.x - p[0], cam.z - p[2]);
  if (t >= 38.7) return <><Suburb m={m} night door={1} moneyWin ventY={3.5} roofRise={1.5} grass={false} near pave />
      <MoneyPile t={t} t0={0} dur={0.1} flyers={0} src={[3.7, 1, 0.6]} n={9000} h={SPILL_H} box={SPILL_BOX} seed={5} />
      {/* RC 38.7-43.7: a cold white ring light on the garage ceiling floods the money and the driveway; the porch lamp stays warm */}
      <pointLight position={[3.7, 2.2, 0.2]} color="#eef1ff" intensity={14} distance={13} decay={1.5} />
      <mesh position={[3.7, 2.24, 0.1]} rotation={[Math.PI / 2, 0, 0]} scale={[4.8, 2.0, 1]}><planeGeometry /><meshBasicMaterial color={new THREE.Color(0.75, 0.78, 0.9)} toneMapped={false} side={THREE.DoubleSide} /></mesh>
      <mesh position={[3.7, 2.42, 0.4]} rotation={[Math.PI / 2, 0, 0]}><ringGeometry args={[0.55, 0.75, 40]} /><meshBasicMaterial color={new THREE.Color(3, 3, 3.2)} toneMapped={false} side={THREE.DoubleSide} /></mesh>
      <pointLight position={[-0.9, 2.7, 2.2]} color="#ffdca8" intensity={10} distance={16} decay={1.4} />
      <SmokeColumn t={t} at={[YARD2_LAMBO[0] - 1.2, 1.0, YARD2_LAMBO[1] - 1.4]} /></>;
  if (t >= 27.7) { const door = Math.max(0, Math.min(1, (t - 28.18) / 0.12));
    return <><Suburb m={m} night door={door} moneyWin ventY={3.5} roofRise={1.5} grass={false} near={t >= 29.5} />
      {t < 28.6 && <Bundles list={DOOR_ROW} />}
      {t < 29.5 ? <MoneyPile t={t} t0={PILE_T0} dur={0.18} flyers={240} src={PILE_SRC} n={12000} h={PILE_H} box={PILE_BOX} />
        : <MoneyPile t={t} t0={0} dur={0.1} flyers={0} src={[3.7, 1, 0.6]} n={9000} h={SPILL_H} box={SPILL_BOX} seed={5} />}
      {/* RC 29.5-32.4: a warm porch light on the house corner floods the money and the near driveway */}
      {t >= 29.5 && <pointLight position={[-0.9, 2.7, 2.2]} color="#ffdca8" intensity={10} distance={16} decay={1.4} />}
      {t >= 29.5 && t < 32.4 && <GiftBow pose={st.things.poses.find((q) => q.id === 'lambo')} />}
      {t >= T_HIT2 && t < 32.4 && <HitFx t={t - T_HIT2} poses={st.things.poses} />}</>; }
  return <><Suburb m={m} apron={st.things.t < 13} />
    {t >= 13.0 && <HospitalBed m={pm} p={BED.p} ry={BED.ry} />}
    {t >= 13.0 && <MoneyBurst m={pm} c={[BED.p[0], 0, BED.p[2]]} t={t} />}
    {sub.stamp && sub.agent && <PaidStamp m={pm} p={front(sub.agent, 0.15, 1.32, 0.28)} ry={yawTo(sub.agent)} tilt={-0.25} />}
    {t >= 11.9 && t < 13.0 && <CaseProp p={[-0.6, 0, 9.05]} ry={-0.6} open={0} />}
    {sub.case && sub.agent && <CaseProp p={front(sub.agent, 0.24, 0.62, -0.05)} ry={yawTo(sub.agent) + 0.35 + Math.PI} rx={-0.4} open={t >= 13.6 ? 1 : 0} />}
    {sub.zcase && <CaseProp p={front(sub.zcase, 0.5, sub.zcase[1] - 0.22, 0.28)} ry={yawTo(sub.zcase) + Math.PI} rx={-0.45} open={1} />}
  </>; };
import {CAST, T_HIT, T_HIT2, YARD2_LAMBO} from './traffic';
import {smokeTex} from './cars';
import {rng} from '../../engine/kits/rcworld/mats';
/** RC 28.17: bundles lying in a row along the foot of the garage door */
const DOOR_ROW: [number, number, number][] = [[1.6, 1.55, 0.2], [2.35, 1.7, -0.3], [3.15, 1.5, 0.1], [3.4, 1.62, 1.2], [4.2, 1.5, -0.2], [4.9, 1.66, 0.4], [5.6, 1.52, -0.1], [6.2, 1.7, 0.3]];
/** dent amount: the first crash (RC 3.0) stays on both cars until the 'next week' cut at 16.2 */
const crash = (t: number) => { const a = t >= 10.4 ? 0 : Math.max(0, Math.min(1, (t - T_HIT) / 0.12)), b = Math.max(0, Math.min(1, (t - T_HIT2) / 0.1)); return {red: a, suv: a, lambo: b, van: b}; };
import {BOX, SPOT, BED, type Stage} from './stage';
setRcCaptions();
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const LAMP_GLOWS: [number, number, number][] = [];
export const SHAFTS: [number, number][] = [];
export const STORE_LIGHTS = false;
export const SHADOW_BOX: [number, number, number, number] = [-1000, 1000, -20, 30];
export const DOF_SCALE = 1;
export const useSetData = () => useRoadMats();
type P = {d: RoadMats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const CAR_ENV: {tex: THREE.Texture | null} = {tex: null};
/** sky reflections for the car paint and glass: a PMREM of a blue-sky / grey-road gradient */
const Env: React.FC = () => {
  const {gl, scene} = useThree();
  const env = useMemo(() => { const s = new THREE.Scene(), g = new THREE.SphereGeometry(10, 32, 16);
    const m = new THREE.ShaderMaterial({side: THREE.BackSide, vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
      fragmentShader: `varying vec3 vD; void main(){ float y = vD.y; vec3 c = y > 0. ? mix(vec3(.9,.95,1.), vec3(.2,.48,.9), smoothstep(0.,.6,y)) : mix(vec3(.75,.76,.78), vec3(.35,.36,.38), smoothstep(0.,-.4,y));
        c += vec3(2.5) * smoothstep(.97,.995, dot(vD, normalize(vec3(.55,.7,.45)))); gl_FragColor = vec4(c,1.); }`});
    s.add(new THREE.Mesh(g, m)); const pm = new THREE.PMREMGenerator(gl); const t = pm.fromScene(s, 0.02).texture; pm.dispose(); return t; }, [gl]);
  CAR_ENV.tex = env;   // cars only: on the road / grass it turned the ground blue-white
  return null;
};
const SoftShadows: React.FC = () => { const {gl} = useThree(); if (gl.shadowMap.type !== THREE.VSMShadowMap) { gl.shadowMap.type = THREE.VSMShadowMap; gl.shadowMap.needsUpdate = true; } return null; };
export const SetBefore: React.FC<P> = ({d, st, tod, cam}) => { applyKitLook(tod, {shadow: false}); const dusk = st.things.t >= 18.6 && st.things.t < 27.7;
  return <><SoftShadows /><Env /><RoadSky cam={[cam.x, cam.y, cam.z]} m={d} dusk={dusk} night={isNight(st.things.t)} clouds={!inOffice(st.things.t)} rain={st.things.t >= 43.7} />{inOffice(st.things.t) ? <Office t={st.things.t} /> : inPool(st.things.t) ? <PoolSet t={st.things.t} /> : inSuburb(st.things.t) ? <SuburbSet st={st} cam={cam} /> : <Highway m={d} open={(st.things.t >= 16.2 && st.things.t < 27.7) || st.things.t >= 43.7} houses={st.things.t >= 23 && st.things.t < 27.7} dusk={st.things.t >= 18.6 && st.things.t < 23} rain={st.things.t >= 43.7} wet={(st.things.t >= 46.8 && st.things.t < 50) || (st.things.t >= 55.3 && st.things.t < 60.2)} />}{st.things.t >= 43.7 && <EndSet t={st.things.t} cam={cam} poses={st.things.poses} />}<Cars cast={CAST} poses={st.things.t >= 4.85 && st.things.t < 7.0 ? st.things.poses.filter((p) => p.id !== 'suv') : st.things.t >= 46.8 && st.things.t < 50 ? st.things.poses.filter((p) => p.id !== 'wagon') : st.things.poses} lamps={dusk} dmg={crash(st.things.t)} /><PovDash t={st.things.t} /><RedBox f={Math.round(st.things.t * 30)} red={st.things.red} cam={cam} /><Debris t={st.things.t} /><Smoke t={st.things.t} poses={st.things.poses} /><CabinLight t={st.things.t} poses={st.things.poses} /></>; };
export const SetAfter: React.FC<P> = () => null;

/** 0-1.5 s inside the red car: warm sun coming through the windows (RC 0.3 s reads warm and bright, not the cool shade of the open road) */
const CabinLight: React.FC<{t: number; poses: {id: string; p: number[]; yaw?: number}[]}> = ({t, poses}) => {
  const r = poses.find((q) => q.id === 'red'); if (!r || t >= 1.5) return null;
  const at = (lx: number, ly: number, lz: number): [number, number, number] => { const c = Math.cos(r.yaw ?? 0), s = Math.sin(r.yaw ?? 0); return [r.p[0] + lx * c + lz * s, r.p[1] + ly, r.p[2] - lx * s + lz * c]; };
  return <><pointLight position={at(0.3, 1.25, 0.1)} color="#ffd6a0" intensity={3} distance={3.2} decay={1.6} /><pointLight position={at(1.1, 1.0, -0.6)} color="#fff0dc" intensity={1.4} distance={2.5} decay={1.6} /></>;
};

/** RC 7.75-10.4: the red box (dash-cam case) - on the road by Chotu's feet, then held at his chest with both hands */
const RedBox: React.FC<{f: number; red?: number[]; cam: THREE.Vector3}> = ({f, red, cam}) => {
  const m = useMemo(() => [new THREE.MeshStandardMaterial({color: '#c9151d', roughness: 0.4}), new THREE.MeshStandardMaterial({color: '#3a0d10', roughness: 0.6})], []);
  if (!red || f < 232 || f >= 312) return null;
  let p: [number, number, number], ry = 0.3;
  if (f < BOX.pick) p = [red[0] + BOX.ground[0], 0.09, red[2] + BOX.ground[1]];
  else { const c = [red[0] + SPOT.chotu[0], red[2] + SPOT.chotu[1]], dx = cam.x - c[0], dz = cam.z - c[1], d = Math.hypot(dx, dz) || 1; p = [c[0] + (dx / d) * 0.13, 0.6, c[1] + (dz / d) * 0.16]; ry = Math.atan2(dx, dz); }
  return <group position={p} rotation={[0, ry, 0]}><mesh material={m[0]} scale={[0.44, 0.17, 0.2]} castShadow><boxGeometry /></mesh>
    <mesh material={m[1]} position={[0, 0.03, 0.101]} scale={[0.36, 0.025, 0.002]}><boxGeometry /></mesh><mesh material={m[1]} position={[0, -0.03, 0.101]} scale={[0.36, 0.025, 0.002]}><boxGeometry /></mesh></group>;
};

/** RC 29.8-32.4: a big red gift ribbon across the lime car's roof with a looped bow on top */
const GiftBow: React.FC<{pose?: {p: [number, number, number]; yaw: number; pitch?: number}}> = ({pose}) => {
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#d0101c', roughness: 0.35, clearcoat: 0.6, sheen: 0.4}), []);
  if (!pose) return null; const Y = 1.15;
  // car space: nose +x, the roof crown ~1.17 m up around x -0.2; the bow's two loops lean fore and aft so the side view shows them
  return <group position={pose.p} rotation={[0, pose.yaw, pose.pitch ?? 0, 'YXZ']}><group position={[-0.2, 0, 0]}>
    <mesh material={mat} position={[0, Y, 0]} castShadow><boxGeometry args={[1.35, 0.03, 0.18]} /></mesh>
    <mesh material={mat} position={[0, Y, 0]} castShadow><boxGeometry args={[0.18, 0.03, 1.2]} /></mesh>
    {[-1, 1].map((sd) => <mesh key={sd} material={mat} position={[sd * 0.2, Y + 0.2, 0]} rotation={[0, 0, -sd * 0.55]} scale={[1.25, 0.8, 1]} castShadow><torusGeometry args={[0.19, 0.075, 12, 28]} /></mesh>)}
    <mesh material={mat} position={[0, Y + 0.1, 0]} scale={[1, 0.9, 1.3]} castShadow><sphereGeometry args={[0.1, 14, 12]} /></mesh>
    {[-1, 1].map((sd) => <mesh key={'t' + sd} material={mat} position={[0.2 * sd, Y + 0.025, 0.1 * sd]} rotation={[0, sd * 0.5, 0]}><boxGeometry args={[0.4, 0.02, 0.11]} /></mesh>)}
  </group></group>; };

/** RC 30.83-32.4: at the head-on hit lime and white bits and glass fly out from between the noses, then grey smoke rises off the van's bonnet */
const HIT_BITS = (() => { const r = rng(203); return Array.from({length: 90}, (_, i) => ({c: i % 3, s: 0.03 + r() * 0.06, v: [(r() - 0.5) * 7, 1.2 + r() * 3.5, (r() - 0.5) * 4] as [number, number, number], spin: [r() * 9, r() * 9, r() * 9] as [number, number, number], y0: 0.3 + r() * 0.6})); })();
const PUFF = (() => { const r = rng(207); return Array.from({length: 26}, (_, i) => ({tb: 0.15 + i * 0.055, dx: (r() - 0.5) * 0.5, dz: (r() - 0.5) * 0.6, s: 0.7 + r() * 0.6, rot: r() * 6})); })();
const HitFx: React.FC<{t: number; poses: {id: string; p: [number, number, number]; yaw: number}[]}> = ({t, poses}) => {
  const mats = useMemo(() => [new THREE.MeshStandardMaterial({color: '#86cc16', roughness: 0.4}), new THREE.MeshStandardMaterial({color: '#e8e9ec', roughness: 0.4}), new THREE.MeshStandardMaterial({color: '#cfe4f2', roughness: 0.05, metalness: 0.3})], []);
  const sp = useMemo(() => Array.from({length: 26}, () => new THREE.SpriteMaterial({map: smokeTex(), color: '#7e828c', transparent: true, depthWrite: false, toneMapped: false})), []);
  const van = poses.find((q) => q.id === 'van'), lam = poses.find((q) => q.id === 'lambo'); if (!van || !lam) return null;
  const hx = lam.p[0], hz = (lam.p[2] + van.p[2]) / 2;
  const bits = HIT_BITS.map((d, i) => { const tl = (d.v[1] + Math.sqrt(d.v[1] ** 2 + 2 * 9.8 * d.y0)) / 9.8, a = Math.min(t, tl), sl = Math.max(0, t - tl), slide = Math.min(sl, 0.25);
    const x = hx + d.v[0] * (a + slide * 0.4), y = Math.max(0.015, d.y0 + d.v[1] * a - 4.9 * a * a), z = hz + d.v[2] * (a + slide * 0.4);
    return <mesh key={i} material={mats[d.c]} position={[x, y, z]} rotation={[d.spin[0] * a, d.spin[1] * a, d.spin[2] * a]} scale={[d.s * 1.4, d.s * 0.3, d.s]} castShadow><boxGeometry /></mesh>; });
  const vx = lam.p[0], vz = lam.p[2] + 1.9;
  const puffs = PUFF.map((d, i) => { const u = t - d.tb, life = 1.5; if (u <= 0 || u > life) return null; const f = u / life, m = sp[i]; m.opacity = 0.75 * Math.sin(Math.min(1, f * 3) * Math.PI / 2) * (1 - f) ** 0.8; m.rotation = d.rot + u * 0.5;
    return <sprite key={'p' + i} material={m} position={[vx + d.dx, 1.0 + u * 1.3, vz + d.dz]} scale={d.s * (1.1 + 2.4 * f)} />; });
  return <group>{bits}{puffs}</group>; };

/** RC 38.7-43.7: a thin grey smoke column still rising off the lime car's crushed nose, drifting up past the garage roof */
const SMOKE_COL = (() => { const r = rng(311); return Array.from({length: 18}, (_, i) => ({ph: i / 18, dx: (r() - 0.5) * 0.3, s: 0.6 + r() * 0.5, rot: r() * 6})); })();
const SmokeColumn: React.FC<{t: number; at: [number, number, number]}> = ({t, at}) => {
  const sp = useMemo(() => SMOKE_COL.map(() => new THREE.SpriteMaterial({map: smokeTex(), color: '#8a8ea0', transparent: true, depthWrite: false})), []);
  return <group>{SMOKE_COL.map((d, i) => { const f = (t / 3.2 + d.ph) % 1, m = sp[i]; m.opacity = 0.32 * Math.sin(f * Math.PI); m.rotation = d.rot + f;
    return <sprite key={i} material={m} position={[at[0] + d.dx + f * 0.5, at[1] + f * 3.6, at[2] - f * 0.3]} scale={d.s * (0.8 + 1.8 * f)} />; })}</group>; };
