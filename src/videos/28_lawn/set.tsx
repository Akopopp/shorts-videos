// 28_lawn set: RC's white suburb house (Franklin's) + its lawn and street, Margaret's small blue cottage next door (front porch, a
// lit front room behind the window, a side/back door with a wall lamp), the picket fence between them, the wooden side gate and
// back fence the burglar climbs, the birdhouse with the hidden camera, the red mower, the police car, chairs and every hand prop.
// Hand props read the hand from the character solver (the same hand the rig draws). The dog is the 2D cut-out from 27_ring.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {LOOK_LIGHT, LOOK_FOG, LOOK_BG, LOOK_GRADE, LOOK_SKY, LOOK_CHAR_TINT, type Tod} from '../../engine/look/look';
import {applyKitLook, KIT} from '../../engine/kit/kit';
import {setRcCaptions} from '../../engine/render/captions';
import {solveCard, RIM, setCharShade, setCharShadow, type PersonP} from '../../engine/chars/rig';
import {MOTION} from '../../engine/chars/pose';
import {FIN} from '../../engine/look/fin';
import {X, LOOK_BLOOM, LOOK_DOF, LOOK_PREM} from '../../engine/look/look';
import {RoadSky, SKY_MIX, useRoadMats, type RoadMats} from './road';
import {Suburb, useSuburbMats, Roof, Win, WIN_MIX, type SubMats} from './suburb';
import {POLICE_K} from './policeCar';
import {Cruiser} from './cruiser';
import {Curtain, wallpaper, useRealMats, WB, WallLantern, Stoop, Bin, ACUnit, HoseReel, Gutter, Pot, Bed, DoorMat, CobraLight, Mailbox, Hydrant, StormDrain, BushModel, type RealMats} from './realkit';
import {REAL} from './suburb';
import {MowerReal} from './mower';
import {BackYard} from './yard';
import type {Stage} from './stage';
import {FRANK, MARG, BURG, COLE, COP2, N1, N2, N3, YM, BIRD, CAR_STOP, CAR_C, CHAIR_COP, LCHAIR, dogAt, FRANK_PATH} from './stage';
import {camF, CUT_B, CUT_C, CUT_F, CUT_D} from './takes';
import {pathXZ} from './anim';
// RC night (measured): violet dark band, warm practicals, deep blue sky
LOOK_LIGHT.indoor = {...LOOK_LIGHT.golden, shadowRadius: 10, sun: '#c9bff0', sunI: 0.06, sunOff: [-3, 9, 10], skyFill: '#5a48b0', groundFill: '#3e3476', hemiI: 0.05, amb: '#5a4c96', ambI: 0.035, rim: '#b0a8f0', rimI: 0.32, bounce: '#9a88c0', bounceI: 0.1} as typeof LOOK_LIGHT.indoor;
LOOK_CHAR_TINT.indoor = '#fff1e2';
KIT.cloth.marker[2] = 0.14;
LOOK_FOG.indoor = {color: '#5d55b8', near: 16, far: 90};
LOOK_BG.indoor = '#0e1a5c';
LOOK_GRADE.indoor = {...LOOK_GRADE.golden, ky: [0.0, 0.12, 0.28, 0.45, 0.63, 0.82, 1.0], sat: [1.12, 1.15, 1.08], tintS: [0, 0], tintM: [0, 0], tintH: [0, 0], vig: [0.3, 0.6]} as typeof LOOK_GRADE.indoor;
LOOK_SKY.indoor = LOOK_SKY.golden;
// mix style: deeper night shadows (the skill's darker world; the rim + practicals carry the subject)
if (!X('nomix')) { LOOK_PREM.ao.strength = 0.5; MOTION.bob = 0.15; LOOK_BLOOM.intensity *= 1.9; LOOK_BLOOM.threshold = 0.7; LOOK_DOF.cInfScale *= 2.6; }
if (!X('nomix')) LOOK_GRADE.indoor = {...LOOK_GRADE.indoor, ky: [0.0, 0.06, 0.19, 0.38, 0.6, 0.81, 1.0]} as typeof LOOK_GRADE.indoor;
setRcCaptions();
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const LAMP_GLOWS: [number, number, number][] = [];
export const SHAFTS: [number, number][] = [];
export const STORE_LIGHTS = false;
export const SHADOW_BOX: [number, number, number, number] = [-1000, 1000, -20, 30];
export const DOF_SCALE = 1;
export const useSetData = () => useRoadMats();
type P = {d: RoadMats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
type V3 = [number, number, number];
const SoftShadows: React.FC = () => { const {gl} = useThree(); if (gl.shadowMap.type !== THREE.VSMShadowMap) { gl.shadowMap.type = THREE.VSMShadowMap; gl.shadowMap.needsUpdate = true; } return null; };
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const s5 = (t: number) => { t = cl(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const sm = (a: number, b: number, x: number) => s5((x - a) / (b - a));
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------------------------------------------------------------- materials
const lit = new Map<string, THREE.MeshStandardMaterial>();
const lm = (c: string, rough = 0.75, em?: string, ei = 0, metal = 0) => { const k = c + rough + (em ?? '') + ei + metal; let m = lit.get(k); if (!m) { m = new THREE.MeshStandardMaterial({color: c, roughness: rough, metalness: metal, emissive: em ?? '#000000', emissiveIntensity: ei}); lit.set(k, m); } return m; };
const flat = new Map<string, THREE.MeshBasicMaterial>();
const fm = (c: string, op = 1) => { const k = c + op; let m = flat.get(k); if (!m) { m = new THREE.MeshBasicMaterial({color: c, side: THREE.DoubleSide, transparent: op < 1, opacity: op, depthWrite: op >= 1}); flat.set(k, m); } return m; };
const glows = new Map<string, THREE.MeshBasicMaterial>();
const glowM = (r: number, g: number, b: number) => { const k = `${r},${g},${b}`; let m = glows.get(k); if (!m) { m = new THREE.MeshBasicMaterial({color: new THREE.Color(r, g, b), toneMapped: false}); glows.set(k, m); } return m; };
const BOX = new THREE.BoxGeometry(1, 1, 1), SPH = new THREE.SphereGeometry(1, 16, 12), CYL = new THREE.CylinderGeometry(1, 1, 1, 18), CIRC = new THREE.CircleGeometry(1, 28), PLANE = new THREE.PlaneGeometry(1, 1);
const Bx: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean}> = ({p, s, m, r, cast = true}) => <mesh geometry={BOX} material={m} position={p} scale={s} rotation={r} castShadow={cast} receiveShadow />;
function glowTex(): THREE.CanvasTexture { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(0.25, 'rgba(255,210,140,.5)'); gr.addColorStop(1, 'rgba(255,190,100,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); }
function moonTex(): THREE.CanvasTexture { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')!;
  const halo = g.createRadialGradient(128, 128, 30, 128, 128, 128); halo.addColorStop(0, 'rgba(255,248,220,.55)'); halo.addColorStop(1, 'rgba(200,200,255,0)'); g.fillStyle = halo; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#fff6da'; g.beginPath(); g.arc(128, 128, 44, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(214,200,160,.55)'; for (const [x, y, r] of [[112, 116, 9], [140, 140, 7], [128, 102, 5], [146, 118, 4], [118, 146, 6]]) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
  return new THREE.CanvasTexture(c); }
/** Margaret's daily schedule (the paper in the burglar's pocket) */
function scheduleTex(): THREE.CanvasTexture { const c = document.createElement('canvas'); c.width = 512; c.height = 680; const g = c.getContext('2d')!;
  g.fillStyle = '#f7f2e2'; g.fillRect(0, 0, 512, 680); g.strokeStyle = 'rgba(120,150,200,.45)'; g.lineWidth = 2; for (let y = 120; y < 680; y += 64) { g.beginPath(); g.moveTo(20, y); g.lineTo(492, y); g.stroke(); }
  g.strokeStyle = 'rgba(160,60,60,.35)'; g.beginPath(); g.moveTo(70, 0); g.lineTo(70, 680); g.stroke();
  g.fillStyle = '#20232e'; g.font = 'bold 54px Arial'; g.fillText('MARGARET', 90, 82);
  g.font = 'bold 44px Arial'; const rows: [string, string][] = [['7 AM', 'walk'], ['9 AM', 'shop'], ['2 PM', 'nap'], ['6 PM', 'dinner'], ['10 PM', 'SLEEPS'], ['3 AM', 'back door']];
  rows.forEach(([a, b], i) => { g.fillStyle = i === 4 ? '#14161e' : '#2b3040'; g.fillText(a, 90, 168 + i * 64); g.fillText(b, 270, 168 + i * 64); });
  g.strokeStyle = '#2b3040'; g.lineWidth = 3; g.beginPath(); g.moveTo(90, 182 + 4 * 64); g.lineTo(450, 182 + 4 * 64); g.stroke();
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; }
function petitionTex(): THREE.CanvasTexture { const c = document.createElement('canvas'); c.width = 600; c.height = 820; const g = c.getContext('2d')!;
  g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, 600, 820);
  g.fillStyle = '#9c140c'; g.font = 'bold 104px Arial'; g.textAlign = 'center'; g.fillText('PETITION', 300, 112);
  g.fillStyle = '#16181e'; g.font = 'bold 58px Arial'; g.fillText('STOP THE', 300, 196); g.fillText('3 AM MOWING!', 300, 262);
  g.textAlign = 'left'; g.strokeStyle = 'rgba(60,70,90,.55)'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { const y = 340 + i * 54; g.beginPath(); g.moveTo(40, y); g.lineTo(560, y); g.stroke(); }
  g.strokeStyle = '#1e3a8a'; g.lineWidth = 4; g.lineCap = 'round'; for (let i = 0; i < 8; i++) { const y = 332 + i * 54; g.beginPath(); g.moveTo(52, y);
    for (let x = 52; x < 230 + hash(i) * 140; x += 10) g.quadraticCurveTo(x + 5, y - 14 * hash(i * 7 + x), x + 10, y + (hash(i * 9 + x) - 0.5) * 12); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function useMats() {
  return useMemo(() => ({
    glow: new THREE.SpriteMaterial({map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.75}),
    moon: new THREE.SpriteMaterial({map: moonTex(), transparent: true, depthWrite: false, fog: false}),
    sched: new THREE.MeshStandardMaterial({map: scheduleTex(), roughness: 0.9, side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0.12}),
    pet: new THREE.MeshStandardMaterial({map: petitionTex(), color: '#c2beb5', roughness: 0.95, side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0.0}),
    cot: new THREE.MeshStandardMaterial({color: '#9cc3e6', roughness: 0.8, emissive: '#9cc3e6', emissiveIntensity: 0.18, side: THREE.DoubleSide}),
    cotTrim: lm('#fbf8f0', 0.55, '#f0f2f4', 0.15),
    picket: lm('#f6f4ee', 0.6, '#eef0f2', 0.12),
    board: lm('#a8774a', 0.85), board2: lm('#94673e', 0.85),
    red: lm('#d8322a', 0.28, '#5a0a06', 0.15), redDk: lm('#9c2018', 0.35), black: lm('#1d1e22', 0.45), steel: lm('#b9c0c8', 0.25, undefined, 0, 0.7), rubber: lm('#18181b', 0.9),
    bag: lm('#2f6b3a', 0.9), bulb: glowM(2.4, 2.1, 1.5), head: glowM(2.6, 2.5, 2.2), led: glowM(3.5, 0.15, 0.1), win: glowM(2.0, 1.45, 0.75), clip: lm('#9a6b3c', 0.6),
  }), []);
}
type M = ReturnType<typeof useMats>;
const yawTo = (cam: THREE.Vector3, x: number, z: number) => Math.atan2(cam.x - x, cam.z - z);
// card-local -> world, with the engine's seated depth push (rig.tsx: hom = {pos:[0, cy(1-s), D(1-s)], s})
const toWorld = (c: PersonP, cam: THREE.Vector3, q: number[], fwd = 0.05, push = 0) => { const yaw = yawTo(cam, c.p[0], c.p[2]);
  let x = q[0], y = q[1], z = fwd;
  if (push > 1e-3) { const D = Math.hypot(cam.x - c.p[0], cam.z - c.p[2]), cy = cam.y - c.p[1], dist = Math.hypot(D, cy), s = 1 - push / Math.max(dist, push * 3); x *= s; y = cy * (1 - s) + s * y; z = D * (1 - s) + s * z; }
  return new THREE.Vector3(c.p[0] + x * Math.cos(yaw) + z * Math.sin(yaw), c.p[1] + y, c.p[2] - x * Math.sin(yaw) + z * Math.cos(yaw)); };
const Rod: React.FC<{a: THREE.Vector3; b: THREE.Vector3; r: number; m: THREE.Material}> = ({a, b, r, m}) => { const mid = a.clone().add(b).multiplyScalar(0.5), L = a.distanceTo(b) || 1e-3;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); return <mesh geometry={CYL} material={m} position={mid.toArray()} quaternion={q} scale={[r, L, r]} castShadow />; };
// a spotlight whose target object is really in the scene (a bare target prop never aims it); p/t in the parent's space
const SpotAt: React.FC<{p: V3; t: V3; angle: number; penumbra: number; color: string; intensity: number; distance: number; decay: number}> = ({p, t, ...r}) => {
  const T = useMemo(() => new THREE.Object3D(), []); T.position.set(t[0], t[1], t[2]);
  return <><primitive object={T} /><spotLight position={p} target={T} {...r} /></>; };
const night = (f: number) => f < CUT_C || f >= CUT_D;

// ---------------------------------------------------------------- Margaret's cottage (x -23..-15, front wall z = -0.5, back z = -7.5)
const CX0 = -23, CX1 = -15, CZF = -0.5, CZB = -7.5, CH = 3.0;
const Cottage: React.FC<{m: M; sm: SubMats; f: number; R: RealMats}> = ({m, sm: S, f, R}) => {
  const RL = REAL.on, W = RL ? R.siding('#9fc0df', night(f) ? 0.14 : 0.12) : m.cot, T = m.cotTrim, t = 0.14, nt = night(f), winOn = f >= CUT_D ? 1 - sm(1719, 1724, f) : 0;
  const gable = useMemo(() => { const s = new THREE.Shape([new THREE.Vector2(-3.5, 0), new THREE.Vector2(3.5, 0), new THREE.Vector2(0, 2.1)]); return new THREE.ShapeGeometry(s); }, []);
  // front wall pieces round the door (x -19.5..-18.5, h 2.15) and the front-room window (x -17.3..-15.9, y 0.95..2.15)
  const fz = CZF - t / 2;
  return <group>
    <WB p={[(CX0 + -19.5) / 2, CH / 2, fz]} s={[-19.5 - CX0, CH, t]} m={W} />
    <WB p={[-19, (2.15 + CH) / 2, fz]} s={[1.0, CH - 2.15, t]} m={W} />
    <WB p={[(-18.5 + -17.3) / 2, CH / 2, fz]} s={[1.2, CH, t]} m={W} />
    <WB p={[-16.6, 0.95 / 2, fz]} s={[1.4, 0.95, t]} m={W} /><WB p={[-16.6, (2.15 + CH) / 2, fz]} s={[1.4, CH - 2.15, t]} m={W} />
    <WB p={[(-15.9 + CX1) / 2, CH / 2, fz]} s={[0.9, CH, t]} m={W} />
    {/* side wall x = -15 with the back door (z -6.0..-5.0) */}
    <WB p={[CX1 - t / 2, CH / 2, (CZB + -6.0) / 2]} s={[t, CH, 1.5]} m={W} />
    <WB p={[CX1 - t / 2, (2.15 + CH) / 2, -5.5]} s={[t, CH - 2.15, 1.0]} m={W} />
    <WB p={[CX1 - t / 2, CH / 2, (-5.0 + CZF) / 2]} s={[t, CH, 4.5]} m={W} />
    <WB p={[CX0 + t / 2, CH / 2, (CZB + CZF) / 2]} s={[t, CH, CZB - CZF < 0 ? CZF - CZB : 7]} m={W} />
    <WB p={[(CX0 + CX1) / 2, CH / 2, CZB + t / 2]} s={[CX1 - CX0, CH, t]} m={W} />
    <mesh geometry={gable} material={W} position={[CX1, CH, -4]} rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow />
    <mesh geometry={gable} material={W} position={[CX0, CH, -4]} rotation={[0, -Math.PI / 2, 0]} castShadow receiveShadow />
    <Roof c={[-19, CH, -4]} span={7} len={8} rise={2.1} along="x" m={{...S, roof: lm('#c2553f', 0.7)} as SubMats} over={0.35} />
    {/* trim: corners, water table, eave frieze */}
    {[CX0, CX1].map((x) => <Bx key={x} p={[x, CH / 2, CZF + 0.02]} s={[0.16, CH, 0.12]} m={T} />)}
    <Bx p={[-19, 0.12, CZF + 0.02]} s={[8.1, 0.24, 0.1]} m={T} /><Bx p={[-19, CH - 0.1, CZF + 0.02]} s={[8.1, 0.2, 0.1]} m={T} />
    {/* front door (red) + frame + porch lamp */}
    <mesh geometry={PLANE} material={RL ? R.doorRed : lm('#c4473a', 0.45)} position={[-19, 1.075, CZF - 0.03]} scale={[1.0, 2.15, 1]} />
    <mesh geometry={SPH} material={lm('#e0b040', 0.3, undefined, 0, 0.6)} position={[-18.62, 1.05, CZF + 0.0]} scale={0.04} />
    <Bx p={[-19, 2.24, CZF + 0.02]} s={[1.3, 0.16, 0.1]} m={T} /><Bx p={[-19.57, 1.1, CZF + 0.02]} s={[0.14, 2.2, 0.1]} m={T} /><Bx p={[-18.43, 1.1, CZF + 0.02]} s={[0.14, 2.2, 0.1]} m={T} />
    {RL ? <WallLantern R={R} p={[-20.0, 1.8, CZF]} on={nt} glow={m.glow} /> : <Bx p={[-20.0, 1.95, CZF + 0.08]} s={[0.18, 0.28, 0.18]} m={nt ? m.bulb : lm('#f2e6c0', 0.3)} />}
    {nt && <>{!RL && <sprite material={m.glow} position={[-20.0, 1.95, CZF + 0.25]} scale={0.9} />}<pointLight position={[-20.0, 1.9, CZF + 0.7]} color="#ffc98a" intensity={2.2} distance={6} decay={1.5} /></>}
    {/* porch: low deck, 2 posts, small roof */}
    <Bx p={[-18.6, 0.05, 0.6]} s={[3.6, 0.1, 2.0]} m={lm('#e8e2d4', 0.7)} cast={false} />
    {[-20.25, -16.95].map((x) => <Bx key={x} p={[x, 1.25, 1.5]} s={[0.16, 2.5, 0.16]} m={T} />)}
    <Bx p={[-18.6, 2.55, 0.65]} s={[3.9, 0.14, 2.2]} m={T} />
    <mesh geometry={PLANE} material={lm('#c2553f', 0.7)} position={[-18.6, 2.72, 0.62]} rotation={[-Math.PI / 2 + 0.2, 0, 0]} scale={[4.0, 2.35, 1]} castShadow receiveShadow />
    {/* flower boxes + planters on the porch */}
    {RL ? <><Pot R={R} p={[-20.75, 0.1, 1.35]} s={1.1} /><Pot R={R} p={[-16.45, 0.1, 1.4]} s={1.1} /><DoorMat R={R} p={[-19, 0.11, 0.1]} /></> : [[-20.7, 0.1, 1.4, '#e2547a'], [-16.5, 0.1, 1.45, '#f2b63c']].map(([x, y, z, c], i) => <group key={i} position={[x as number, y as number, z as number]}>
      <mesh geometry={CYL} material={lm('#b85a34', 0.6)} position={[0, 0.2, 0]} scale={[0.22, 0.4, 0.22]} castShadow />
      {Array.from({length: 8}, (_, k) => <mesh key={k} geometry={SPH} material={lm(k % 3 ? '#3f9a46' : (c as string), 0.6)} position={[Math.cos(k * 0.8) * 0.13, 0.48 + (k % 3) * 0.06, Math.sin(k * 0.8) * 0.13]} scale={k % 3 ? 0.08 : 0.06} />)}</group>)}
    {/* front windows: the left one plain, the right one opens on the lit front room */}
    <Win p={[-21.4, 1.6, CZF - 0.06]} w={1.1} h={1.2} m={S} />
    <group position={[-16.6, 1.55, CZF]}>
      <Bx p={[0, 0.66, 0.02]} s={[1.6, 0.12, 0.1]} m={T} /><Bx p={[0, -0.63, 0.05]} s={[1.7, 0.1, 0.18]} m={T} />
      <Bx p={[-0.75, 0, 0.02]} s={[0.12, 1.3, 0.1]} m={T} /><Bx p={[0.75, 0, 0.02]} s={[0.12, 1.3, 0.1]} m={T} />
      <Bx p={[0, 0, -0.06]} s={[0.04, 1.2, 0.04]} m={T} /><Bx p={[0, 0.05, -0.06]} s={[1.4, 0.04, 0.04]} m={T} />
      <mesh geometry={PLANE} material={new THREE.MeshStandardMaterial({color: '#c8dcef', transparent: true, opacity: nt ? 0.12 : 0.35, roughness: 0.05, depthWrite: false})} position={[0, 0, -0.05]} scale={[1.4, 1.2, 1]} />
    </group>
    {/* the front room behind that window */}
    <group>
      <mesh material={lm('#c9a27a', 0.7)} position={[-16.6, 0.01, -2.3]} rotation={[-Math.PI / 2, 0, 0]} scale={[2.8, 3.4, 1]} receiveShadow><planeGeometry /></mesh>
      <Bx p={[-16.6, 1.5, -3.95]} s={[2.9, 3.0, 0.06]} m={RL ? wallpaper() : lm('#f0d9b0', 0.9)} /><Bx p={[-18.0, 1.5, -2.3]} s={[0.06, 3.0, 3.4]} m={RL ? wallpaper() : lm('#f0d9b0', 0.9)} />
      <Bx p={[-16.6, 2.95, -2.3]} s={[2.9, 0.05, 3.4]} m={lm('#f6ecd8', 0.9)} />
      {/* curtains, a picture, a side table + lamp */}
      {RL ? <><Curtain p={[-17.18, 2.38, -0.75]} w={0.42} h={1.65} col="#c95466" folds={5} /><Curtain p={[-16.02, 2.38, -0.75]} w={0.42} h={1.65} col="#c95466" folds={5} />
        <mesh material={lm('#b88a3a', 0.3, undefined, 0, 0.9)} position={[-16.6, 2.42, -0.72]} rotation={[0, 0, Math.PI / 2]} scale={[0.015, 1.9, 0.015]}><cylinderGeometry /></mesh></>
        : [-17.25, -15.95].map((x) => <Bx key={x} p={[x, 1.6, -0.75]} s={[0.22, 1.5, 0.05]} m={lm('#d9667a', 0.9)} />)}
      <Bx p={[-16.9, 1.9, -3.9]} s={[0.6, 0.45, 0.03]} m={lm('#3a2a1e', 0.5)} /><Bx p={[-16.9, 1.9, -3.88]} s={[0.5, 0.35, 0.01]} m={lm('#e0c58a', 0.8)} cast={false} />
      <Bx p={[-15.6, 0.35, -1.6]} s={[0.45, 0.7, 0.45]} m={lm('#8a5a32', 0.6)} />
      <mesh geometry={CYL} material={lm('#3a6fb0', 0.4)} position={[-15.6, 0.85, -1.6]} scale={[0.08, 0.3, 0.08]} />
      <mesh geometry={new THREE.CylinderGeometry(0.12, 0.18, 0.24, 18, 1, true)} material={winOn > 0.5 ? new THREE.MeshStandardMaterial({color: '#fff2d6', emissive: '#ffcf87', emissiveIntensity: 1.4, side: THREE.DoubleSide}) : lm('#efe4cc', 0.8)} position={[-15.6, 1.1, -1.6]} />
      {winOn > 0 && <><pointLight position={[-15.75, 1.25, -1.3]} color="#ffc27a" intensity={3.2 * winOn * (MIX_ON ? 0.45 : 1)} distance={6} decay={1.4} /><sprite material={m.glow} position={[-15.6, 1.1, -1.5]} scale={0.8 * winOn} /></>}
      {winOn > 0 && <pointLight position={[-16.6, 1.6, 0.4]} color="#ffb870" intensity={1.4 * winOn * (MIX_ON ? 0.3 : 1)} distance={5} decay={1.6} />}
    </group>
    {/* side door (faces +x) with its wall lamp + stoop; scratches build up night after night */}
    <mesh geometry={PLANE} material={RL ? R.doorGreen : lm('#4f7f5c', 0.5)} position={[CX1 + 0.012, 1.075, -5.5]} rotation={[0, Math.PI / 2, 0]} scale={[1.0, 2.15, 1]} />
    <mesh geometry={SPH} material={lm('#d8c070', 0.3, undefined, 0, 0.6)} position={[CX1 + 0.04, 1.05, -5.1]} scale={0.04} />
    {[[-5.0], [-6.0]].map(([z]) => <Bx key={z} p={[CX1 + 0.03, 1.1, z]} s={[0.1, 2.2, 0.14]} m={T} />)}<Bx p={[CX1 + 0.03, 2.24, -5.5]} s={[0.1, 0.16, 1.3]} m={T} />
    {RL ? <Stoop R={R} p={[CX1, 0, -5.5]} ry={Math.PI / 2} w={1.3} /> : <Bx p={[CX1 + 0.3, 0.08, -5.5]} s={[0.6, 0.16, 1.4]} m={lm('#b0aca4', 0.9)} />}
    {RL && nt && <pointLight position={[CX1 + 0.4, 2.35, -5.5]} color="#ffc27a" intensity={3.5} distance={4.5} decay={1.5} />}{RL ? <WallLantern R={R} p={[CX1, 2.45, -5.5]} ry={Math.PI / 2} on={nt} glow={m.glow} /> : <Bx p={[CX1 + 0.1, 2.55, -5.5]} s={[0.18, 0.26, 0.18]} m={nt ? m.bulb : lm('#f2e6c0', 0.3)} />}
    {nt && <>{!RL && <sprite material={m.glow} position={[CX1 + 0.3, 2.55, -5.5]} scale={0.9} />}
      <SpotAt p={[CX1 + 0.4, 2.6, -5.5]} t={[CX1 + 1.2, 0, -5.0]} angle={0.95} penumbra={0.7} color="#ffcf8f" intensity={12} distance={8} decay={1.2} /></>}
    {RL && <>
      <Gutter R={R} p={[-19, 2.79, CZF + 0.35]} L={8.7} spouts={[-4.2, 4.2]} h={2.79} back={0.4} />
      <Gutter R={R} p={[-19, 2.79, CZB - 0.35]} ry={Math.PI} L={8.7} spouts={[-4.2]} h={2.79} back={0.4} />
      <Bin R={R} p={[-12.9, 0, -6.75]} ry={-Math.PI / 2} m={R.binGreen} /><Bin R={R} p={[-12.92, 0, -7.45]} ry={-Math.PI / 2 + 0.08} m={R.binBlue} />
      <ACUnit R={R} p={[CX1 + 0.62, 0, -2.3]} ry={Math.PI / 2} />
      <HoseReel R={R} p={[CX1, 0, -3.7]} ry={Math.PI / 2} />
      <Bed R={R} x0={-22.85} x1={-20.75} z0={-0.4} z1={0.45} seed={5} n={2} />
      <Bed R={R} x0={CX1 + 0.05} x1={CX1 + 0.75} z0={-4.6} z1={-2.9} seed={8} n={1} />
      <BackYard R={R} nt={nt} cctv={f >= CUT_B && f < CUT_C} />
    </>}
    <Scratches f={f} />
  </group>;
};
/** pry marks on the side door frame (one more each night) */
const Scratches: React.FC<{f: number}> = ({f}) => { const n = f >= 1010 && f < CUT_F ? 11 : f >= 820 && f < CUT_C ? Math.min(10, 1 + Math.floor((f - 820) / 6)) : 0;
  return <>{Array.from({length: n}, (_, i) => <mesh key={i} geometry={PLANE} material={fm('#e9dcc0')} position={[CX1 + 0.02, 0.9 + hash(i) * 0.5, -5.02 - 0.03 * (i % 3)]} rotation={[0, Math.PI / 2, 0.4 + hash(i + 3) * 0.8]} scale={[0.18, 0.015, 1]} />)}</>; };

// ---------------------------------------------------------------- fences
const Pickets: React.FC<{m: M}> = ({m}) => { const n = 75; return <group>
  {Array.from({length: n}, (_, i) => { const z = 3.0 - i * 0.16; return <group key={i} position={[-12.4, 0, z]}>
    <Bx p={[0, 0.5, 0]} s={[0.035, 1.0, 0.09]} m={m.picket} /><mesh geometry={BOX} material={m.picket} position={[0, 1.02, 0]} rotation={[Math.PI / 4, 0, 0]} scale={[0.034, 0.064, 0.064]} /></group>; })}
  {[0.3, 0.78].map((y) => <Bx key={y} p={[-12.43, y, 3.0 - (n * 0.16) / 2]} s={[0.04, 0.07, n * 0.16]} m={m.picket} />)}
  {[3.0, -1.0, -5.0, -8.9].map((z) => <Bx key={z} p={[-12.42, 0.55, z]} s={[0.09, 1.1, 0.09]} m={m.picket} />)}</group>; };
/** a tall wooden board fence along x at z (x0..x1) */
const BoardFence: React.FC<{x0: number; x1: number; z: number; h: number; m: M}> = ({x0, x1, z, h, m}) => { const n = Math.round((x1 - x0) / 0.15);
  return <group>{Array.from({length: n}, (_, i) => <Bx key={i} p={[x0 + (i + 0.5) * ((x1 - x0) / n), h / 2 - (i % 2) * 0.03, z]} s={[(x1 - x0) / n - 0.012, h - (i % 2) * 0.06, 0.04]} m={i % 3 ? m.board : m.board2} />)}
    {[0.3, h - 0.3].map((y) => <Bx key={y} p={[(x0 + x1) / 2, y, z - 0.05]} s={[x1 - x0, 0.09, 0.05]} m={m.board2} />)}</group>; };

// ---------------------------------------------------------------- the birdhouse with the hidden camera
const BirdYaw = Math.atan2(-15 - BIRD[0], -5.5 - BIRD[2]);
/** painted cedar birdhouse (ref: a classic 6x6 in gable nest box on a 4x4 post): shiplap boards under worn yellow paint,
 *  gable ends, overhanging shingled roof with a ridge cap, dowel perch, post bracket. Canvas texture, no plain boxes. */
let BH_TEX: Record<string, THREE.MeshStandardMaterial> | null = null;
const bhMats = () => { if (BH_TEX) return BH_TEX;
  const mk = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rough: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!; draw(g);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.MeshStandardMaterial({map: t, roughness: rough}); };
  let sd = 7; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const boards = (g: CanvasRenderingContext2D) => { g.fillStyle = '#e3b443'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 6; i++) { const y = i * 256 / 6; g.fillStyle = `rgba(${150 + rnd() * 40},${110 + rnd() * 30},40,0.10)`; g.fillRect(0, y, 256, 256 / 6);
      g.fillStyle = 'rgba(70,45,15,0.55)'; g.fillRect(0, y, 256, 2.5); g.fillStyle = 'rgba(255,240,190,0.35)'; g.fillRect(0, y + 3, 256, 1.5); }
    for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(120,80,30,${0.05 + rnd() * 0.08})`; g.lineWidth = 0.6 + rnd(); const y = rnd() * 256; g.beginPath(); g.moveTo(rnd() * 256, y); g.lineTo(rnd() * 256, y + (rnd() - 0.5) * 3); g.stroke(); }
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(150,105,55,${0.25 + rnd() * 0.3})`; const x = rnd() * 256, y = rnd() * 256; g.fillRect(x, y, 2 + rnd() * 9, 1 + rnd() * 3); } };
  const shingles = (g: CanvasRenderingContext2D) => { g.fillStyle = '#9b2f24'; g.fillRect(0, 0, 256, 256);
    for (let r = 0; r < 5; r++) { const y = r * 256 / 5, off = (r % 2) * 20; for (let x = -off; x < 256; x += 40 + rnd() * 6) { g.fillStyle = `rgb(${130 + rnd() * 40},${35 + rnd() * 15},${28 + rnd() * 10})`; g.fillRect(x + 1.5, y + 1.5, 38, 256 / 5 - 3); }
      g.fillStyle = 'rgba(40,10,8,0.7)'; g.fillRect(0, y + 256 / 5 - 3, 256, 3); } };
  const wood = (g: CanvasRenderingContext2D) => { g.fillStyle = '#6e5034'; g.fillRect(0, 0, 64, 256); for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(40,25,12,${0.15 + rnd() * 0.2})`; g.lineWidth = 0.7; const x = rnd() * 64; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (rnd() - 0.5) * 6, 256); g.stroke(); } };
  BH_TEX = {boards: mk(256, 256, boards, 0.8), shingles: mk(256, 256, shingles, 0.85), wood: mk(64, 256, wood, 0.9)}; return BH_TEX; };
const GABLE = (() => { const sh = new THREE.Shape(); sh.moveTo(-0.15, 0); sh.lineTo(0.15, 0); sh.lineTo(0, 0.15); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, {depth: 0.3, bevelEnabled: false}); g.translate(0, 0, -0.15); return g; })();
const Birdhouse: React.FC<{m: M; f: number}> = ({m, f}) => { const camIn = f >= 532 && f < CUT_C, rec = camIn && Math.floor(f / 15) % 2 === 0;
  if (f >= CUT_B && f < CUT_C) return null;
  const T = bhMats(), trim = lm('#f1ead8', 0.7), metal = lm('#8a8f94', 0.45, undefined, 0, 0.7);
  return <group position={BIRD}><Bx p={[0, 0.95, 0]} s={[0.09, 1.9, 0.09]} m={T.wood} />
    <Bx p={[0, 1.83, 0]} s={[0.1, 0.06, 0.1]} m={metal} />{/* post bracket */}
    <group position={[0, 2.0, 0]} rotation={[0, BirdYaw, 0]}>
      <Bx p={[0, 0, 0]} s={[0.3, 0.34, 0.3]} m={T.boards} />
      <mesh geometry={GABLE} material={T.boards} position={[0, 0.17, 0]} />
      {[-1, 1].map((k) => <Bx key={k} p={[k * 0.105, 0.245, 0]} s={[0.25, 0.025, 0.4]} r={[0, 0, -k * 0.785]} m={T.shingles} />)}
      <Bx p={[0, 0.335, 0]} s={[0.05, 0.03, 0.41]} r={[0, 0, 0.785]} m={lm('#6a1f18', 0.8)} />{/* ridge cap */}
      <Bx p={[0, -0.185, 0]} s={[0.34, 0.03, 0.34]} m={trim} />{/* floor board, a little proud */}
      {[-1, 1].map((k) => <Bx key={'c' + k} p={[k * 0.152, 0, 0.152]} s={[0.012, 0.34, 0.012]} m={trim} />)}{/* corner trim */}
      <mesh geometry={CIRC} material={fm('#120c08')} position={[0, 0.03, 0.152]} scale={0.065} />
      <mesh geometry={CIRC} material={trim} position={[0, 0.03, 0.1505]} scale={0.074} />
      <mesh geometry={CYL} material={T.wood} position={[0, -0.08, 0.2]} rotation={[Math.PI / 2, 0, 0]} scale={[0.009, 0.1, 0.009]} />{/* dowel perch */}
      {camIn && <><mesh geometry={CYL} material={m.black} position={[0, 0.03, 0.14]} rotation={[Math.PI / 2, 0, 0]} scale={[0.045, 0.04, 0.045]} />
        <mesh geometry={CIRC} material={lm('#2a4a7a', 0.05, '#1a3a6a', 0.6, 0.5)} position={[0, 0.03, 0.162]} scale={0.03} />
        <mesh geometry={SPH} material={rec ? m.led : lm('#401010', 0.5)} position={[0.05, 0.075, 0.153]} scale={0.009} />{rec && <sprite material={m.glow} position={[0.05, 0.075, 0.17]} scale={0.08} />}</>}
    </group></group>; };

// ---------------------------------------------------------------- the mower (red, glossy, headlight)
const mowDir = (f: number): [number, number] => { for (let k = 0; k < 80; k++) { const a = pathXZ(FRANK_PATH, f - k - 3), b = pathXZ(FRANK_PATH, f - k + 3), dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
  if (L > 0.02) return [dx / L, dz / L]; } return [0, 1]; };
/** the mower's heading (radians, atan2(x, z)) through take A: it follows his lanes, but every turn is a smooth pivot (never a flip
 *  through him), and while he talks to the cop (156-216) he swings it to his left side, away from the cop, and lets go */
let MOW_H: number[] | null = null;
const mowHeading = (f: number) => { if (!MOW_H) { const raw: number[] = []; let prev = 0;
    for (let k = 0; k <= CUT_B; k++) { let a = k >= 156 && k < 216 ? -Math.PI / 2 : k >= 216 && k < 236 ? -Math.PI : (() => { const d = mowDir(k); return Math.atan2(d[0], d[1]); })();
      while (a - prev > Math.PI + 1e-6) a -= 2 * Math.PI; while (prev - a >= Math.PI - 1e-6) a += 2 * Math.PI; raw.push(a); prev = a; }
    MOW_H = raw.map((_, k) => { let t = 0, n = 0; for (let q = -9; q <= 9; q++) { const kk = Math.max(0, Math.min(CUT_B, k + q)); t += raw[kk]; n++; } return t / n; }); }
  return MOW_H[Math.max(0, Math.min(CUT_B, Math.round(f)))]; };
/** how firmly both hands are on the grip bar in A: lets go as he turns to the cop, takes it again for the lane back */
const mowGrip = (f: number) => 1 - sm(158, 168, f) * (1 - sm(214, 222, f));
const MowerBody: React.FC<{m: M; on: boolean; f: number; head: boolean}> = ({m, on, f, head}) => { const vib = on ? Math.sin(f * 2.7) * 0.006 : 0;
  if (REAL.on) return <MowerReal on={on} f={f} head={head} spin={on ? f * 0.16 : 0} glow={m.glow} headM={m.head} />;
  return <group position={[0, vib, 0]}>
    <Bx p={[0, 0.2, 0]} s={[0.56, 0.16, 0.62]} m={m.red} /><Bx p={[0, 0.29, 0.02]} s={[0.5, 0.04, 0.52]} m={m.red} />
    <Bx p={[0, 0.13, 0.31]} s={[0.58, 0.08, 0.04]} m={m.redDk} />
    <mesh geometry={CYL} material={m.black} position={[0, 0.39, 0.02]} scale={[0.15, 0.16, 0.15]} castShadow /><mesh geometry={CYL} material={m.steel} position={[0, 0.49, 0.02]} scale={[0.1, 0.05, 0.1]} castShadow />
    <Bx p={[0.13, 0.42, -0.08]} s={[0.08, 0.1, 0.1]} m={lm('#f2c21a', 0.4)} />
    {[[-0.3, 0.2], [0.3, 0.2], [-0.3, -0.22], [0.3, -0.22]].map(([x, z], i) => <group key={i} position={[x, 0.1, z]} rotation={[0, 0, Math.PI / 2]}>
      <mesh geometry={CYL} material={m.rubber} scale={[0.1, 0.05, 0.1]} castShadow /><mesh geometry={CYL} material={m.steel} scale={[0.05, 0.055, 0.05]} /></group>)}
    {/* grass bag behind */}
    <Bx p={[0, 0.27, -0.46]} s={[0.4, 0.3, 0.34]} m={m.bag} />
    {head && <><Bx p={[0, 0.24, 0.33]} s={[0.12, 0.06, 0.03]} m={m.head} /><sprite material={m.glow} position={[0, 0.24, 0.4]} scale={0.6} /></>}
  </group>; };
const Mower: React.FC<{m: M; st: Stage; f: number; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]}> = ({m, st, f, cam, vel}) => {
  const A = f < CUT_B, C = f >= CUT_C && f < CUT_F, D = f >= CUT_D, B = f >= CUT_B && f < CUT_C;
  if (B || (f >= CUT_F && f < CUT_D)) return null;
  const i = st.people.findIndex((p) => p.who === FRANK); const fr = i >= 0 ? st.people[i] : null;
  let pos: V3, dir: [number, number], handles: THREE.Vector3[] | null = null, held: HandInfo[] = [], gripK = 0, behind = false;
  if (A && fr) { const hd = mowHeading(f), g = mowGrip(f), R = 1.3 + 0.35 * (1 - g); dir = [Math.sin(hd), Math.cos(hd)]; pos = [fr.p[0] + dir[0] * R, 0, fr.p[2] + dir[1] * R];  // walk-behind gap; pushed a step off when he lets go
    // grip bar ends = his hand dots while he holds it. Mower beyond him (from the lens): the bar sits just BEHIND his card, so the
    // handle tubes hide behind his body and only his fists show on the bar; mower nearer the lens: bar just in front of the card.
    const j = solveCard(fr, f, cam, vel[i]), hL = handDot(fr, cam, j, 0), hR = handDot(fr, cam, j, 1);
    const dd = Math.hypot(cam.x - pos[0], cam.z - pos[2]) - Math.hypot(cam.x - fr.p[0], cam.z - fr.p[2]); behind = dd > 0.25;
    if (g > 0.001) { const d = 0.03 - 0.09 * sm(-0.25, 0.25, dd); handles = [onRay(hL.dot, cam, d), onRay(hR.dot, cam, d)]; gripK = g; if (g > 0.6) held = [hL, hR]; } }
  else if (C) { pos = [-6.2, 0, 10.05]; dir = [0.35, 0.94]; }  // parked clear of Franklin, its handle never through him
  else if (D) { pos = [-10.2, 0, 3.4]; dir = [0.2, 0.98]; } else return null;  // D: beside his chair, handle clear of him
  if (fr && !(A && fr)) behind = Math.hypot(cam.x - pos[0], cam.z - pos[2]) > Math.hypot(cam.x - fr.p[0], cam.z - fr.p[2]);
  const yaw = Math.atan2(dir[0], dir[1]), rear = new THREE.Vector3(pos[0] - dir[0] * 0.3, 0.3, pos[2] - dir[1] * 0.3), side = new THREE.Vector3(dir[1], 0, -dir[0]);
  const mowing = A && st.things.mowing && f < CUT_B, legs = [-1, 1].map((s) => rear.clone().addScaledVector(side, 0.22 * s));
  let tops: THREE.Vector3[];
  const free = legs.map((l) => l.clone().add(new THREE.Vector3(-dir[0] * 0.55, 0.72, -dir[1] * 0.55)));
  tops = handles ? free.map((t, k) => t.clone().lerp(handles![k], s5(gripK))) : free;
  const head = night(f) && A, beamT = useMemo(() => new THREE.Object3D(), []); beamT.position.set(pos[0] + dir[0] * 3, 0, pos[2] + dir[1] * 3);
  return <><group>{held.map((h, k) => <Fist key={'mf' + k} h={h} cam={cam} d={0.06} />)}</group>{/* his fists on the grip bar (not part of the mower) */}
  <group userData={{cover: FRANK, coverBehind: behind}}>
    <group position={pos} rotation={[0, yaw, 0]}><MowerBody m={m} on={mowing || D} f={f} head={head} /></group>
    <group userData={{auditSkip: !!handles}}>{legs.map((l, k) => <Rod key={k} a={l} b={tops[k]} r={0.016} m={m.black} />)}</group>  {/* held: the handle runs into his hands */}
    <group userData={{auditSkip: true}}><Rod a={tops[0]} b={tops[1]} r={0.02} m={m.black} /></group>  {/* grip bar in his hands: hand contact, skipped by the audit */}
    {REAL.on && (() => { const fw = new THREE.Vector3(dir[0], 0, dir[1]), b0 = tops[0].clone().addScaledVector(fw, 0.07).add(new THREE.Vector3(0, -0.05, 0)), b1 = tops[1].clone().addScaledVector(fw, 0.07).add(new THREE.Vector3(0, -0.05, 0)),
      l0 = tops[0].clone().lerp(legs[0], 0.5), l1 = tops[1].clone().lerp(legs[1], 0.5), ck = tops[0].clone().lerp(legs[0], 0.3).addScaledVector(side, -0.04);
      return <group userData={{auditSkip: !!handles}}><group userData={{auditSkip: true}}><Rod a={b0} b={b1} r={0.011} m={lm('#c9ced4', 0.3, undefined, 0, 0.8)} /><Rod a={tops[0]} b={b0} r={0.01} m={lm('#c9ced4', 0.3, undefined, 0, 0.8)} /><Rod a={tops[1]} b={b1} r={0.01} m={lm('#c9ced4', 0.3, undefined, 0, 0.8)} /></group>
        <Rod a={l0} b={l1} r={0.009} m={m.black} />
        <mesh geometry={BOX} material={m.black} position={ck.toArray()} scale={[0.09, 0.03, 0.03]} castShadow />
        <Rod a={ck} b={new THREE.Vector3(pos[0], 0.52, pos[2])} r={0.003} m={lm('#e6e2d6', 0.8)} /></group>; })()}
    {head && <><primitive object={beamT} /><spotLight position={[pos[0] + dir[0] * 0.4, 0.3, pos[2] + dir[1] * 0.4]} target={beamT} angle={0.5} penumbra={0.6} intensity={7} distance={8} decay={1.3} color="#fff4dc" /></>}
    {/* clippings spray out of the side chute while mowing */}
    {mowing && Array.from({length: 12}, (_, k) => { const t = ((f * 0.7 + k * 2.1) % 6) / 6, s2 = side.clone().multiplyScalar(-1);
      return <mesh key={k} geometry={SPH} material={lm(k % 2 ? '#6fc23a' : '#4c9a2a', 0.8)} position={[pos[0] + s2.x * (0.35 + 1.1 * t) + dir[0] * (hash(k) - 0.5) * 0.4, 0.12 + 0.7 * t * (1 - t), pos[2] + s2.z * (0.35 + 1.1 * t) + dir[1] * (hash(k) - 0.5) * 0.4]} scale={[0.03, 0.008, 0.012]} rotation={[k, k * 2, t * 6]} />; })}
  </group></>;
};
/** mowed stripes on Franklin's lawn: darker / lighter lanes along z */
const Stripes: React.FC = () => <group>{Array.from({length: 9}, (_, i) => <mesh key={i} material={fm(i % 2 ? '#ffffff' : '#0a2a08', i % 2 ? 0.035 : 0.06)} position={[-11.6 + i * 1.3, 0.017, 8.4]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.3, 10.6, 1]}><planeGeometry /></mesh>)}</group>;

// ---------------------------------------------------------------- chairs
const FoldChair: React.FC<{p: V3; yaw: number}> = ({p, yaw}) => { const al = lm('#c9ced6', 0.3, undefined, 0, 0.7), web = lm('#2f8f6a', 0.8), web2 = lm('#f2efe4', 0.8);
  return <group position={p} rotation={[0, yaw, 0]}>
    {[-0.26, 0.26].map((x) => <group key={x}><Bx p={[x, 0.22, 0.05]} s={[0.03, 0.46, 0.03]} r={[0.35, 0, 0]} m={al} /><Bx p={[x, 0.22, -0.12]} s={[0.03, 0.46, 0.03]} r={[-0.35, 0, 0]} m={al} />
      <Bx p={[x, 0.68, -0.25]} s={[0.03, 0.5, 0.03]} r={[-0.15, 0, 0]} m={al} /><Bx p={[x, 0.62, -0.02]} s={[0.03, 0.03, 0.42]} m={al} /></group>)}
    {Array.from({length: 4}, (_, i) => <Bx key={i} p={[0, 0.44, 0.12 - i * 0.1]} s={[0.52, 0.02, 0.08]} m={i % 2 ? web : web2} />)}
    {Array.from({length: 4}, (_, i) => <Bx key={'b' + i} p={[0, 0.55 + i * 0.12, -0.27 - i * 0.018]} s={[0.52, 0.09, 0.02]} r={[-0.15, 0, 0]} m={i % 2 ? web : web2} />)}</group>; };
const LawnChair: React.FC<{p: V3; yaw: number}> = ({p, yaw}) => { const w = lm('#f4f1ea', 0.6, '#ffffff', 0.05), w2 = lm('#e2ddd2', 0.6);
  return <group position={p} rotation={[0, yaw, 0]}>
    {Array.from({length: 5}, (_, i) => <Bx key={i} p={[0, 0.42, 0.18 - i * 0.1]} s={[0.74, 0.03, 0.085]} m={i % 2 ? w : w2} />)}
    {Array.from({length: 5}, (_, i) => <Bx key={'b' + i} p={[-0.3 + i * 0.15, 0.72, -0.36]} s={[0.1, 0.62, 0.03]} r={[-0.35, 0, 0]} m={w} />)}
    {[-0.46, 0.46].map((x) => <group key={x}><group userData={{auditSkip: true}}><Bx p={[x, 0.58, -0.02]} s={[0.1, 0.03, 0.62]} m={w} /></group><Bx p={[x, 0.29, 0.22]} s={[0.05, 0.58, 0.05]} m={w2} /><Bx p={[x, 0.21, -0.28]} s={[0.05, 0.42, 0.05]} m={w2} /></group>)}</group>; };

// ---------------------------------------------------------------- crowbars
const Crowbar: React.FC<{a: THREE.Vector3; b: THREE.Vector3}> = ({a, b}) => { const d = b.clone().sub(a).normalize(), hook = b.clone().add(new THREE.Vector3(0, 0, 0)).addScaledVector(d, 0.06).add(new THREE.Vector3(0, 0.07, 0));
  return <group><Rod a={a} b={b} r={0.014} m={lm('#c0392b', 0.35, undefined, 0, 0.3)} /><Rod a={b} b={hook} r={0.013} m={lm('#c0392b', 0.35, undefined, 0, 0.3)} />
    <Rod a={a} b={a.clone().addScaledVector(d, -0.05).add(new THREE.Vector3(0, -0.03, 0))} r={0.012} m={lm('#9aa3ad', 0.3, undefined, 0, 0.7)} /></group>; };
const BarPile: React.FC<{n: number}> = ({n}) => <>{Array.from({length: n}, (_, i) => { const a = hash(i * 3.7) * Math.PI, c = new THREE.Vector3(-14.2 + (hash(i) - 0.5) * 0.5, 0.02 + i * 0.022, -4.6 + (hash(i + 5) - 0.5) * 0.5);
  const d = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)).multiplyScalar(0.35); return <Crowbar key={i} a={c.clone().sub(d)} b={c.clone().add(d)} />; })}</>;

// ---------------------------------------------------------------- hand props (by who)
// Grip method (round 5): every prop is placed on the camera ray through the drawn hand dot, so on screen its grip point sits
// exactly on the hand at any distance; then the hand dot is drawn again in front of the prop (a fist over the handle), so the
// prop reads as held, never floating beside the hand or covering it. GRIPS records hand vs grip on screen for the audit.
export const GRIPS: {list: [number, number, number, number, number, number][]} = {list: []};
type HandInfo = {dot: THREE.Vector3; side: number; r: number};
const handDot = (c: PersonP, cam: THREE.Vector3, j: ReturnType<typeof solveCard>, k: number): HandInfo => { const a = j.arms[k], S = j.S;
  const dl = Math.hypot(a.dir[0], a.dir[1]) || 1, off = 0.55 * 0.03 * S;   // rig.tsx: the dot sits 0.55 dr back from the wrist, against dir
  const q = [a.wr[0] - (a.dir[0] / dl) * off, a.wr[1] - (a.dir[1] / dl) * off];
  return {dot: toWorld(c, cam, q, 0.0, j.push ?? 0), side: Math.sign(q[0]) || (k ? 1 : -1), r: (0.03 + 0.0045) * S}; };
const onRay = (p: THREE.Vector3, cam: THREE.Vector3, d: number) => p.clone().addScaledVector(cam.clone().sub(p).normalize(), d);
const Fist: React.FC<{h: HandInfo; cam: THREE.Vector3; d: number}> = ({h, cam, d}) => { const p = onRay(h.dot, cam, d), k = p.distanceTo(cam) / Math.max(1e-3, h.dot.distanceTo(cam));
  const o = new THREE.Object3D(); o.position.copy(p); o.lookAt(cam);
  return <mesh geometry={CIRC} material={fm('#121212')} position={p.toArray()} quaternion={o.quaternion} scale={h.r * k} renderOrder={2} userData={{auditSkip: true}} />; };
const HandProps: React.FC<{st: Stage; f: number; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; m: M}> = ({st, f, cam, vel, m}) => {
  const th = st.things, out: React.ReactNode[] = []; GRIPS.list = []; (globalThis as any).__GRIPS = GRIPS.list;
  const hands = (who: string) => { const i = st.people.findIndex((p) => p.who === who); if (i < 0) return null; const c = st.people[i], j = solveCard(c, f, cam, vel[i]);
    const yaw = yawTo(cam, c.p[0], c.p[2]), L = handDot(c, cam, j, 0), R = handDot(c, cam, j, 1);
    return {c, L, R, yaw, X: new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), toCam: new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw))}; };
  const Y = new THREE.Vector3(0, 1, 0);
  /** prop grip point G on the hand's camera ray at depth d; the prop's own grip feature goes there */
  const grip = (h: HandInfo, d: number) => { const g = onRay(h.dot, cam, d); GRIPS.list.push([h.dot.x, h.dot.y, h.dot.z, g.x, g.y, g.z]); return g; };
  const fist = (key: string, h: HandInfo, d: number) => out.push(<Fist key={'fist' + key} h={h} cam={cam} d={d} />);
  // Cole: the ticket pad (held at its lower edge) + pen, then the hidden camera in his hand
  const co = hands(COLE);
  if (co && th.ticket) { const g = grip(co.R, 0.06), pc = g.clone().addScaledVector(Y, 0.07);
    out.push(<group key="pad" position={pc.toArray()} rotation={[-0.35, co.yaw, 0]}>
      <Bx p={[0, 0, 0]} s={[0.12, 0.17, 0.012]} m={lm('#f7f4ea', 0.8)} /><Bx p={[0, 0.08, 0.006]} s={[0.12, 0.02, 0.01]} m={lm('#c0392b', 0.6)} /></group>); fist('pad', co.R, 0.1);
    const gp = grip(co.L, 0.07); out.push(<Rod key="pen" a={gp.clone().addScaledVector(Y, -0.02)} b={gp.clone().add(new THREE.Vector3(0.03, 0.1, 0))} r={0.006} m={m.black} />); fist('pen', co.L, 0.09); }
  if (co && th.camHand) { const g = grip(co.R, 0.06), pc = g.clone().addScaledVector(Y, 0.03);
    out.push(<group key="cam" position={pc.toArray()} rotation={[0, co.yaw, 0]}>
      <Bx p={[0, 0, 0]} s={[0.09, 0.06, 0.06]} m={m.black} /><mesh geometry={CYL} material={m.steel} position={[0, 0, 0.04]} rotation={[Math.PI / 2, 0, 0]} scale={[0.022, 0.03, 0.022]} />
      <mesh geometry={SPH} material={m.led} position={[0.03, 0.022, 0.032]} scale={0.006} /></group>); fist('cam', co.R, 0.11); }
  // Franklin: the cash, pinched at the near end
  const fr = hands(FRANK);
  if (fr && th.cash) { const g = grip(fr.R, 0.05), pc = g.clone().addScaledVector(fr.X, fr.R.side * 0.06).addScaledVector(Y, 0.01);
    out.push(<group key="cash" position={pc.toArray()} rotation={[0, fr.yaw, 0]}>
      {[0, 1, 2].map((k) => <mesh key={k} geometry={PLANE} material={lm(k % 2 ? '#8fc47a' : '#a8d48e', 0.8)} position={[k * 0.012, k * 0.004, k * 0.002]} rotation={[0, 0, 0.25 - k * 0.2]} scale={[0.15, 0.07, 1]} />)}</group>); fist('cash', fr.R, 0.07); }
  // Bhola: coffee mug by its handle (night), the schedule paper by its lower corner (morning)
  const bh = hands(COP2);
  if (bh && th.mug) { const g = grip(bh.R, 0.06), sd = bh.R.side, mp = g.clone().addScaledVector(bh.X, -sd * 0.05).addScaledVector(Y, 0.01);
    out.push(<group key="mug" position={mp.toArray()} rotation={[0, bh.yaw + (sd > 0 ? 0 : Math.PI), 0]}><mesh geometry={CYL} material={lm('#f2f0ea', 0.3)} scale={[0.045, 0.1, 0.045]} castShadow /><mesh geometry={CIRC} material={fm('#3a2210')} position={[0, 0.051, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={0.04} />
      <mesh geometry={new THREE.TorusGeometry(0.03, 0.008, 8, 16)} material={lm('#f2f0ea', 0.3)} position={[0.05, 0, 0]} />
      <Bx p={[0, 0, sd > 0 ? 0.046 : -0.046]} s={[0.05, 0.035, 0.002]} m={lm('#2a3a5e', 0.6)} />
      {[0, 1, 2].map((k) => { const t = ((f * 0.6 + k * 9) % 27) / 27; return <mesh key={k} geometry={SPH} material={fm('#ffffff', 0.18 * (1 - t))} position={[Math.sin(f * 0.1 + k) * 0.02, 0.08 + t * 0.22, 0]} scale={0.02 + t * 0.03} />; })}</group>); fist('mug', bh.R, 0.12); }
  if (bh && th.paperUp) { const lift = s5(cl((f - 1250) / 8)), sc = 0.6 + 0.4 * lift, g = grip(bh.R, 0.08), sd = bh.R.side;
    const pp = g.clone().addScaledVector(Y, 0.15 * sc);  // held up by the middle of its lower edge
    out.push(<group key="sch" position={pp.toArray()} rotation={[0, bh.yaw, 0]} scale={sc}>
      <mesh geometry={PLANE} material={m.sched} scale={[0.24, 0.32, 1]} />
      {th.circle > 0 && <mesh geometry={new THREE.RingGeometry(0.05, 0.058, 40, 1, 0, Math.PI * 2 * th.circle)} material={fm('#e02a2a')} position={[0.004, -0.051, 0.002]} scale={[1.55, 0.55, 1]} />}</group>); fist('sch', bh.R, 0.1); }
  // the petition clipboard moves down the row (held by its outer edge, pen in the other hand); Khala holds it in the morning and tears it
  const nw = [N1, N2, N3];
  if (f >= 340 && f < CUT_B && th.clip < 3) { const h = hands(nw[th.clip]); if (h) { const g = grip(h.R, 0.1), sd = h.R.side, K = REAL.on ? 1.6 : 1;
    const cp = g.clone().addScaledVector(h.X, -sd * 0.085 * K).addScaledVector(Y, 0.03 * K);
    out.push(<group key="clip" position={cp.toArray()} rotation={[REAL.on ? -0.2 : -0.6, h.yaw, 0]}><group scale={K}><Bx p={[0, 0, -0.005]} s={[0.2, 0.28, 0.01]} m={m.clip} /><mesh geometry={PLANE} material={m.pet} position={[0, -0.01, 0.002]} scale={[0.17, 0.23, 1]} />{REAL.on && <Bx p={[0, 0.125, 0.006]} s={[0.08, 0.035, 0.012]} m={m.steel} />}</group>
      {!REAL.on && <Bx p={[0, 0.13, 0.006]} s={[0.07, 0.03, 0.01]} m={m.steel} />}</group>); fist('clip', h.R, 0.15);
    const gp = grip(h.L, 0.12); out.push(<Rod key="cpen" a={gp.clone().addScaledVector(Y, -0.02)} b={gp.clone().add(new THREE.Vector3(-0.03, 0.11, 0))} r={0.006} m={lm('#2a4aa0', 0.4)} />); fist('cpen', h.L, 0.14); } }
  if (f >= CUT_C && f < CUT_F) { const h = hands(N1); if (h) {
    if (th.tear < 0) { const gR = grip(h.R, 0.08), gL = grip(h.L, 0.08), mid = gR.clone().add(gL).multiplyScalar(0.5), w = Math.max(0.2, gR.distanceTo(gL) + 0.03);
      out.push(<group key="pet" position={mid.addScaledVector(Y, 0.1).toArray()} rotation={[0, h.yaw, 0]}><mesh geometry={PLANE} material={m.pet} scale={[w, 0.27, 1]} /></group>); fist('petR', h.R, 0.1); fist('petL', h.L, 0.1); }
    else { const u = s5(cl(th.tear / 6));
      [h.R, h.L].forEach((hd, k) => { if (th.tear > 24) return; const g = grip(hd, 0.08).addScaledVector(h.X, -hd.side * 0.04).addScaledVector(Y, 0.1);
        out.push(<group key={'half' + k} position={g.toArray()} rotation={[0, h.yaw, (k ? -1 : 1) * 0.5 * u]}><mesh geometry={PLANE} material={m.pet} scale={[0.1, 0.27, 1]} /></group>); fist('half' + k, hd, 0.1); });
      if (th.tear > 18) Array.from({length: 10}, (_, k) => { const t = cl((th.tear - 18 - k * 0.8) / 30); if (t <= 0) return;
        const p0 = h.R.dot.clone().add(h.L.dot).multiplyScalar(0.5).addScaledVector(h.toCam, 0.1);
        out.push(<mesh key={'bit' + k} geometry={PLANE} material={m.pet} position={[p0.x + (hash(k) - 0.5) * 0.6 * t, Math.max(0.01, p0.y + 0.1 - 1.4 * t * t), p0.z + (hash(k + 3) - 0.5) * 0.5 * t]} rotation={[t * 8 * hash(k), t * 6, t * 5]} scale={[0.06, 0.08, 1]} />); }); } } }
  // the burglar's crowbar: the fist round the shaft, 15 cm from the heel
  const bu = hands(BURG);
  if (bu && th.barHand) { const a = grip(bu.R, 0.09), along = f < 788 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(-1, 0.1, 0.05);
    out.push(<group key="bar" userData={{auditSkip: true}}><Crowbar a={a.clone().addScaledVector(along, -0.15)} b={a.clone().addScaledVector(along, 0.55)} /></group>); fist('bar', bu.R, 0.115); }
  // Margaret: watering can by its top handle + water on the planter
  const ma = hands(MARG);
  if (ma && f >= CUT_C && f < 1200) { const g = grip(ma.R, 0.1), cp = g.clone().addScaledVector(Y, -0.17);
    out.push(<group key="can" position={cp.toArray()} rotation={[0, ma.yaw + Math.PI / 2, f < 1150 ? 0.35 : 0]}><mesh geometry={CYL} material={lm('#2f9a8a', 0.35)} scale={[0.1, 0.18, 0.1]} castShadow />
      <Rod a={new THREE.Vector3(0.08, -0.02, 0)} b={new THREE.Vector3(0.28, 0.1, 0)} r={0.012} m={lm('#2f9a8a', 0.35)} />
      <mesh geometry={new THREE.TorusGeometry(0.07, 0.01, 6, 12, Math.PI)} material={lm('#2f9a8a', 0.35)} position={[0, 0.1, 0]} /></group>); fist('can', ma.R, 0.13);
    if (f < 1148) Array.from({length: 8}, (_, k) => { const t = ((f + k * 1.7) % 8) / 8; const sp = cp.clone().addScaledVector(ma.toCam.clone().cross(new THREE.Vector3(0, 1, 0)), 0.25 + 0.15 * t);
      out.push(<mesh key={'w' + k} geometry={SPH} material={fm('#bfe6ff', 0.7)} position={[sp.x, sp.y - 0.4 * t, sp.z]} scale={0.012} />); }); }
  // young Margaret's suitcase by its handle
  const ym = hands(YM);
  if (ym && th.suitcase) { const g = grip(ym.L, 0.1), cp = g.clone().addScaledVector(Y, -0.21);
    out.push(<group key="case" position={cp.toArray()} rotation={[0, ym.yaw, 0]}><Bx p={[0, 0, 0]} s={[0.48, 0.34, 0.16]} m={lm('#8a4a2a', 0.55)} /><Bx p={[0, 0.19, 0]} s={[0.14, 0.04, 0.04]} m={lm('#3a2416', 0.5)} />
      {[-0.17, 0.17].map((x) => <Bx key={x} p={[x, 0, 0.082]} s={[0.04, 0.34, 0.01]} m={lm('#e0b040', 0.4)} />)}</group>); fist('case', ym.L, 0.13); }
  return <group userData={{auditSkip: true}}>{out}</group>;  // props in the hands: kept in front of the hand, skipped by the picture audit
};

// ---------------------------------------------------------------- the dog (2D cut-out, from 27_ring) + a pen in its mouth
const NOINK = 3, INK = '#241726';
const Shape: React.FC<{g?: THREE.BufferGeometry; col: string; p: [number, number]; s: [number, number]; r?: number; z?: number; ink?: number}> = ({g = CIRC, col, p, s, r = 0, z = 0, ink = 0.018}) => <>
  {ink > 0 && <mesh geometry={g} material={fm(INK)} position={[p[0], p[1], z - 0.002]} rotation={[0, 0, r]} scale={[s[0] + ink, s[1] + ink, 1]} layers={NOINK} />}
  <mesh geometry={g} material={fm(col)} position={[p[0], p[1], z]} rotation={[0, 0, r]} scale={[s[0], s[1], 1]} layers={NOINK} /></>;
const Limb: React.FC<{a: [number, number]; b: [number, number]; w?: number; col?: string; z?: number}> = ({a, b, w = 0.03, col = INK, z = 0}) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
  return <><mesh geometry={PLANE} material={fm(INK)} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z - 0.002]} rotation={[0, 0, Math.atan2(dy, dx)]} scale={[L + w + 0.016, w + 0.016, 1]} layers={NOINK} />
    <mesh geometry={PLANE} material={fm(col)} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z]} rotation={[0, 0, Math.atan2(dy, dx)]} scale={[L + w, w, 1]} layers={NOINK} /></>;
};
const AO = new THREE.MeshBasicMaterial({color: '#0c0e16', transparent: true, opacity: 0.45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5});
const Dog: React.FC<{f: number; cam: THREE.Vector3; m: M}> = ({f, cam, m}) => {
  const d = dogAt(f); if (!d.vis) return null;
  const yaw = yawTo(cam, d.x, d.z), camR = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), flip = -1;
  const sit = d.mode === 'sit', fur = '#c98a42', fur2 = '#b07434', belly = '#f2d3a0';
  const legs: [number, number, boolean][] = [[0.2, 0, true], [0.24, Math.PI, true], [-0.19, Math.PI * 0.5, false], [-0.23, Math.PI * 1.5, false]];
  const lean = sit ? -0.42 : 0, tail = d.tail;
  return <>
    <mesh geometry={CIRC} material={AO} rotation={[-Math.PI / 2, 0, 0]} position={[d.x, 0.016, d.z]} scale={[0.4, 0.16, 1]} />
    {/* the petition on the sidewalk in front of the dog */}
    {d.pen && <group position={[d.x - camR.x * 0.42, 0.02, d.z - camR.z * 0.42 + 0.15]}><Bx p={[0, 0, 0]} s={[0.2, 0.01, 0.28]} m={m.clip} /><mesh geometry={PLANE} material={m.pet} position={[0, 0.007, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.17, 0.23, 1]} /></group>}
    <group position={[d.x, 0, d.z]} rotation={[0, yaw, 0]}><group scale={[flip, 1, 1]} rotation={[0, 0, lean]}>
      {legs.map(([lx, , front], i) => { const hip: [number, number] = [lx, 0.32]; const foot: [number, number] = sit && !front ? [lx + 0.16, 0.06] : [lx, 0.03];
        const col = i % 2 ? fur2 : fur, zz = i % 2 ? -0.012 : 0.012, mx = (hip[0] + foot[0]) / 2, my = (hip[1] + foot[1]) / 2, knee: [number, number] = [mx + (front ? -0.035 : 0.045), my + 0.01];
        return <group key={i}>
          <Shape col={col} p={[hip[0] + (front ? 0.01 : -0.01), hip[1] - 0.02]} s={front ? [0.06, 0.09] : [0.085, 0.12]} z={zz + 0.001} ink={0.014} />
          <Limb a={hip} b={knee} w={front ? 0.07 : 0.085} col={col} z={zz} /><Limb a={knee} b={foot} w={0.06} col={col} z={zz} />
          <Shape col={col} p={knee} s={[0.034, 0.034]} z={zz + 0.0005} ink={0} /><Shape col={belly} p={[foot[0] + 0.022, foot[1] - 0.006]} s={[0.052, 0.03]} z={zz + 0.002} ink={0.014} />
        </group>; })}
      <Limb a={[-0.28, 0.42]} b={[-0.28 - 0.22 * Math.cos(tail), 0.42 + 0.22 * Math.sin(tail)]} w={0.045} col={fur} z={-0.004} />
      <Shape col={fur} p={[0, 0.41]} s={[0.35, 0.17]} /><Shape col={belly} p={[0.04, 0.33]} s={[0.22, 0.07]} z={0.003} ink={0} />
      <group position={[0.3, 0.55 - d.head, 0.004]} rotation={[0, 0, sit ? 0.42 : 0]}>
        <Shape col={fur} p={[0, 0]} s={[0.13, 0.12]} z={0.002} /><Shape col={belly} p={[0.11, -0.035]} s={[0.085, 0.06]} z={0.004} />
        <Shape col="#241726" p={[0.19, -0.02]} s={[0.025, 0.022]} z={0.006} ink={0} /><Shape col={fur2} p={[-0.05, 0.06]} s={[0.055, 0.1]} r={0.5} z={0.006} />
        <Shape col="#ffffff" p={[0.045, 0.035]} s={[0.026, 0.026]} z={0.007} ink={0.012} /><Shape col="#241726" p={[0.052, 0.035]} s={[0.012, 0.014]} z={0.008} ink={0} />
        {d.pen && <><Shape g={PLANE} col="#2a4aa0" p={[0.17, -0.07]} s={[0.2, 0.018]} r={-0.15} z={0.009} ink={0.008} /><Shape g={PLANE} col="#f2f2f2" p={[0.27, -0.085]} s={[0.025, 0.014]} r={-0.15} z={0.01} ink={0} /></>}
      </group>
      <mesh geometry={PLANE} material={fm('#2f6f73')} position={[0.22, 0.48, 0.006]} rotation={[0, 0, 1.2]} scale={[0.13, 0.035, 1]} layers={NOINK} />
    </group></group>
  </>;
};

// ---------------------------------------------------------------- street lamps
const StreetLamp: React.FC<{p: V3; on: boolean; m: M}> = ({p, on, m}) => <group position={p}>
  <Bx p={[0, 2.1, 0]} s={[0.1, 4.2, 0.1]} m={lm('#2a2c33', 0.5)} /><Bx p={[0, 4.2, -0.35]} s={[0.08, 0.08, 0.8]} m={lm('#2a2c33', 0.5)} />
  <Bx p={[0, 4.12, -0.7]} s={[0.3, 0.12, 0.42]} m={lm('#2a2c33', 0.5)} /><Bx p={[0, 4.05, -0.7]} s={[0.22, 0.03, 0.32]} m={on ? m.bulb : lm('#e8e2c8', 0.3)} />
  {on && <><sprite material={m.glow} position={[0, 3.95, -0.7]} scale={1.6} /><SpotAt p={[0, 4.0, -0.7]} t={[0, 0, -1.6]} angle={0.85} penumbra={0.6} color="#ffd29a" intensity={14} distance={11} decay={1.25} /></>}</group>;

// ---------------------------------------------------------------- the key light on whoever the camera is looking at
const KEY_T = new THREE.Object3D();
const KeySpot: React.FC<{st: Stage; f: number; cam: THREE.Vector3}> = ({st, f, cam}) => {
  if (f >= CUT_B && f < CUT_C) return null;
  const l = camF(f).l; let best: PersonP | null = null, bd = 1e9;
  for (const p of st.people) { const d = Math.hypot(p.p[0] - l[0], p.p[2] - l[2]); if (d < bd) { bd = d; best = p; } }
  if (!best || bd > 5) return null; const p = best.p, nt = night(f);
  const yaw = yawTo(cam, p[0], p[2]), r = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), tc = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
  KEY_T.position.set(p[0], 1.0, p[2]); const src = new THREE.Vector3(p[0], 2.6, p[2]).addScaledVector(r, -1.2).addScaledVector(tc, 1.0);
  return <><primitive object={KEY_T} /><spotLight position={src.toArray()} target={KEY_T} angle={0.6} penumbra={0.75} intensity={nt ? 11 : 5} distance={7} decay={1.4} color={nt ? '#ffd9a8' : '#fff4e2'} /></>; };

// ---------------------------------------------------------------- police light wash on the lawn
const PoliceWash: React.FC<{f: number; p: V3}> = ({f, p}) => { const ph = Math.floor(f / 6) % 2, k = f >= 58 ? 1 : 0; if (!k) return null;
  return <><pointLight position={[p[0] + 0.5, 1.9, p[2] - 2.2]} color="#ff3040" intensity={(ph ? 0.6 : 5) * POLICE_K.k} distance={14} decay={1.3} />
    <pointLight position={[p[0] - 0.5, 1.9, p[2] - 2.2]} color="#3a6aff" intensity={(ph ? 5 : 0.6) * POLICE_K.k} distance={14} decay={1.3} /></>; };

/** mix style ("Moonlit Marker"): the skill's rim light + final grade + small stars on the engine's characters and world. ?exp=nomix = old look */
export const MIXP = new THREE.Vector3(); let MIX_ON = false, MIX_PRAC = false;
const MIX_WARM = '#ffa35a';
/** the shot's warm PRACTICAL: just off frame, beside and a little behind whoever the camera looks at (porch / wall lamp / room lamp side) */
const mixLook = (f: number, nt: boolean, st: Stage, cam: THREE.Vector3) => { const on = !X('nomix'); MIX_ON = on && nt; MIX_PRAC = MIX_ON && !(f >= CUT_B && f < CUT_C);
  RIM.on = on; FIN.on = on; REAL.on = on; WIN_MIX.on = on; SKY_MIX.stars = on && nt; POLICE_K.k = on ? 0.42 : 1;
  if (nt) { RIM.k = 0.0095; RIM.col.set(1.5, 1.42, 2.5); FIN.lift = [0.022, 0.008, 0.06]; FIN.con = 1.22; FIN.sat = 1.14; FIN.vig = 0.32; FIN.exp = 0.95; }
  else { RIM.k = 0.006; RIM.col.set(1.6, 1.42, 1.15); FIN.lift = [0.012, 0.006, 0.03]; FIN.con = 1.1; FIN.sat = 1.08; FIN.vig = 0.18; FIN.exp = 1; }
  if (!MIX_ON) return;
  const cf = camF(f), l = cf.l; let best: PersonP | null = null, bd = 1e9;
  for (const p of st.people) { const d = Math.hypot(p.p[0] - l[0], p.p[2] - l[2]); if (d < bd) { bd = d; best = p; } }
  const sp = best && bd < 5 ? best.p : l, fx = sp[0] - cam.x, fz = sp[2] - cam.z, fn = Math.hypot(fx, fz) || 1, F = [fx / fn, fz / fn], R = [-F[1], F[0]];
  const side = f >= CUT_D ? -1 : 1, back = f >= CUT_D ? 1.0 : 2.6;
  MIXP.set(sp[0] + R[0] * side * 1.2 + F[0] * back, f >= CUT_D ? 1.7 : 1.1, sp[2] + R[1] * side * 1.2 + F[1] * back);
  // characters are LOCKED (Abdullah liked the mixed sheet): no change to their shade; only a soft violet contact shadow on the ground (moon side)
  setCharShadow(() => ({dx: 0.22, dz: 0.93, k: 0.45, op: 0.42}));
};
/** the practical's light: warm, lights the subject's side and pools on the ground and wall behind */
const MixPractical: React.FC = () => MIX_PRAC ? <pointLight position={MIXP.toArray()} color={MIX_WARM} intensity={6} distance={6.5} decay={1.4} /> : null;
export const SetBefore: React.FC<P> = ({d, st, tod, cam, f, vel}) => { applyKitLook(tod, {shadow: false}); mixLook(f, night(f), st, cam); const m = useMats(), S = useSuburbMats(), R = useRealMats(), th = st.things, nt = night(f);
  m.pet.emissiveIntensity = !X('nomix') && nt ? 0.6 : 0.08;
  const A = f < CUT_B, B = f >= CUT_B && f < CUT_C, C = f >= CUT_C && f < CUT_F, F = f >= CUT_F && f < CUT_D, D = f >= CUT_D;
  const pf = (who: string) => st.people.find((p) => p.who === who);
  const bh = pf(COP2), fr = pf(FRANK);
  return <><SoftShadows /><RoadSky cam={[cam.x, cam.y, cam.z]} m={d} night={nt} clouds={!nt} />
    <Suburb m={S} night={nt} />
    <Stripes />
    <Cottage m={m} sm={S} f={f} R={R} />
    <Pickets m={m} />
    {!B && <BoardFence x0={-15} x1={-12.45} z={-1.6} h={1.7} m={m} />}
    <BoardFence x0={-23} x1={-12.45} z={-8.5} h={1.8} m={m} />
    <Birdhouse m={m} f={f} />
    <Mower m={m} st={st} f={f} cam={cam} vel={vel} />
    {nt && <sprite material={m.moon} position={[-70, 60, -150]} scale={26} />}
    {REAL.on ? <>{[-1.0, -21.0, 9.0].map((x) => <CobraLight key={x} R={R} p={[x, 0, 14.2]} on={nt} glow={m.glow} />)}
      <Mailbox R={R} p={[0.35, 0, 14.0]} num="27" /><Mailbox R={R} p={[-15.6, 0, 14.0]} num="29" col="#3b4a6a" />
      <Hydrant R={R} p={[-11.4, 0.07, 14.4]} ry={0.3} /><StormDrain R={R} p={[-13.6, 0, 15.6]} />
      <Bed R={R} x0={-9.85} x1={-6.75} z0={0.1} z1={1.3} seed={11} /><Bed R={R} x0={-0.05} x1={0.38} z0={2.5} z1={3.0} seed={2} n={1} />
    </> : <><StreetLamp p={[-1.0, 0, 15.45]} on={nt} m={m} /><StreetLamp p={[-21.0, 0, 15.45]} on={nt} m={m} /><StreetLamp p={[9.0, 0, 15.45]} on={nt} m={m} /></>}
    {/* police car: arrives with its lights at night, parked in the morning */}
    {A && f >= 38 && <Cruiser spec={{p: CAR_STOP, ry: Math.PI, lights: true, arrive: {from: [18, 0, CAR_STOP[2]], f0: 40, f1: 84}, k: POLICE_K.k}} f={f} />}
    {A && <PoliceWash f={f} p={CAR_STOP} />}
    {C && <Cruiser spec={{p: CAR_C, ry: Math.PI, lights: true, headlights: false, k: POLICE_K.k}} f={f} />}
    {A && f >= 262 && bh && <FoldChair p={[CHAIR_COP[0], 0.072, CHAIR_COP[2]]} yaw={(bh as unknown as {face: number}).face} />}
    {D && fr && <LawnChair p={[LCHAIR[0], 0, LCHAIR[2]]} yaw={(fr as unknown as {face: number}).face} />}
    {/* crowbars: the one dropped at the roar, then the pile of eleven */}
    {B && f >= 955 && f < 1010 && <Crowbar a={new THREE.Vector3(-14.3, 0.36, -5.7)} b={new THREE.Vector3(-14.05, 0.36, -5.1)} />}
    {(B || C) && f >= 1010 && <BarPile n={11} />}
    {/* the mower roars in the dark behind the camera: a flood of light across her yard */}
    {B && th.mowerRoar > 0 && <><SpotAt p={[-11.0, 1.2, 0.6]} t={[-14.4, 0.8, -6.0]} angle={0.55} penumbra={0.4} color="#fff2d6" intensity={30 * th.mowerRoar * (0.9 + 0.1 * Math.sin(f * 3.1))} distance={16} decay={1.1} /></>}
    <KeySpot st={st} f={f} cam={cam} /><MixPractical />
    {F && <hemisphereLight args={['#ffe2b0', '#a07040', 0.35]} />}
    <HandProps st={st} f={f} cam={cam} vel={vel} m={m} />
    <Dog f={f} cam={cam} m={m} />
  </>; };
export const SetAfter: React.FC<P> = () => null;

// ---------------------------------------------------------------- 2D overlay: the CCTV picture (B) and the old-photo flashback (F)
const pad = (n: number) => String(Math.floor(n)).padStart(2, '0');
export const Overlay: React.FC<{f: number; width: number; height: number}> = ({f, width: w, height: h}) => {
  const u = w / 1080;
  if (f >= CUT_B && f < CUT_C) {
    const secs = 2 * 3600 + 59 * 60 + (f - 621) / 30, ts = `${pad(secs / 3600)}:${pad((secs % 3600) / 60)}:${pad(secs % 60)}`;
    const nightN = st_night(f), rec = Math.floor(f / 15) % 2 === 0, big = (a: number) => s5(cl((f - a) / 6));
    const glitch = f < CUT_B + 6 ? 1 - (f - CUT_B) / 6 : 0;
    const mono: React.CSSProperties = {position: 'absolute', fontFamily: '"Courier New", monospace', fontWeight: 700, color: '#f4f4f0', textShadow: `0 0 ${6 * u}px rgba(0,0,0,.9)`};
    return <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      <div style={{position: 'absolute', inset: 0, background: '#7a8a7a', mixBlendMode: 'saturation', opacity: 0.72}} />
      <div style={{position: 'absolute', inset: 0, background: 'rgba(90,140,110,.16)', mixBlendMode: 'multiply'}} />
      <div style={{position: 'absolute', inset: 0, background: `repeating-linear-gradient(0deg, rgba(0,0,0,.16) 0px, rgba(0,0,0,.16) ${2 * u}px, rgba(0,0,0,0) ${2 * u}px, rgba(0,0,0,0) ${5 * u}px)`}} />
      <div style={{position: 'absolute', inset: 0, boxShadow: `inset 0 0 ${220 * u}px rgba(0,0,0,.75)`}} />
      {glitch > 0 && <div style={{position: 'absolute', inset: 0, background: `rgba(255,255,255,${0.5 * glitch})`}} />}
      {/* corner brackets */}
      {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y], i) => <div key={i} style={{position: 'absolute', [x ? 'right' : 'left']: 60 * u, [y ? 'bottom' : 'top']: 250 * u, width: 70 * u, height: 70 * u,
        borderColor: 'rgba(255,255,255,.85)', borderStyle: 'solid', borderWidth: 0, [x ? 'borderRightWidth' : 'borderLeftWidth']: 5 * u, [y ? 'borderBottomWidth' : 'borderTopWidth']: 5 * u}} />)}
      <div style={{...mono, left: 92 * u, top: 280 * u, fontSize: 46 * u, display: 'flex', alignItems: 'center', gap: 14 * u}}>
        <span style={{width: 30 * u, height: 30 * u, borderRadius: '50%', background: rec ? '#ff2a2a' : 'transparent', boxShadow: rec ? `0 0 ${14 * u}px #ff2a2a` : 'none', display: 'inline-block'}} />REC</div>
      <div style={{...mono, right: 92 * u, top: 280 * u, fontSize: 40 * u, textAlign: 'right'}}>CAM 01<br />BACKYARD</div>
      <div style={{...mono, left: 92 * u, bottom: 290 * u, fontSize: 50 * u}}>{ts}</div>
      <div style={{...mono, right: 92 * u, bottom: 290 * u, fontSize: 44 * u, color: f >= 827 && f < 1010 ? '#ffe36a' : '#f4f4f0'}}>NIGHT {pad(nightN)}</div>
      {f >= 1010 && <div style={{...mono, left: 0, right: 0, top: 560 * u, textAlign: 'center', fontSize: 92 * u, transform: `scale(${0.6 + 0.4 * big(1010)})`, opacity: big(1010)}}>BREAK-INS: <span style={{color: '#ffe36a'}}>11</span></div>}
      {f >= 1038 && <div style={{...mono, left: 0, right: 0, top: 690 * u, textAlign: 'center', fontSize: 92 * u, transform: `scale(${0.6 + 0.4 * big(1038)})`, opacity: big(1038)}}>SUCCESS: <span style={{color: '#ff4a4a'}}>0</span></div>}
    </div>;
  }
  if (f >= CUT_F && f < CUT_D) {
    const k = 1 - s5(cl((f - (CUT_D - 8)) / 8));
    return <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', opacity: k}}>
      <div style={{position: 'absolute', inset: 0, background: '#a2773e', mixBlendMode: 'color', opacity: 0.55}} />
      <div style={{position: 'absolute', inset: 0, background: 'rgba(255,225,170,.12)'}} />
      <div style={{position: 'absolute', inset: 0, boxShadow: `inset 0 0 ${260 * u}px rgba(60,35,10,.7)`}} />
      {Array.from({length: 6}, (_, i) => { const x = hash(i * 7 + Math.floor(f / 3)) * w; return <div key={i} style={{position: 'absolute', left: x, top: 0, width: 1.5 * u, height: h, background: 'rgba(255,240,210,.18)'}} />; })}
    </div>;
  }
  return null;
};
const st_night = (f: number) => (f < 827 ? 1 : f < 1010 ? Math.min(10, 1 + Math.floor((f - 827) / 3.2)) : 11);
export const _unused = [N2, N3, MARG];
