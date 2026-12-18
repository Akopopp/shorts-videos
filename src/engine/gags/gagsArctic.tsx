// PATH: code/src/engine/gags/gagsArctic.tsx   (REPLACES the file - v7)
// ARCTIC gags (pure functions of the global frame f):
//   breath    steam puffs from a character's mouth every `every` frames (rise, drift, grow, fade) - lit so they glow warm by windows
//   snowPuff  a burst of snow (thud of a falling ice block, a landing, a shovel throw, a foot plant)
//   sweat     v7: SWEAT DROPS flying off a character's head (panic): a drop every `every` frames from alternating sides of the head, thrown
//             up and out, falls with gravity, stays in the world (it is left behind when the character runs on), tail trails the motion
// SHIVER belongs to the character, but it needs no rig change - use the stage helpers:
//   p:    shiverP(basePos, f, amt)          -> fast small body shake (x / z jitter, ~12 Hz)
//   expr: shiverExpr(f)                     -> teeth chatter: alternates 'grit' / 'scared' every 3 frames
//   look / turn: shiverLook(f, amt)         -> tiny head jitter (spread into the PersonP: {...shiverLook(f, 1)})
//   + a 'breath' gag on the same person (every: 24 for fast, cold breathing). Ramp amt 0 -> 1 -> 0 around the freeze.
// v7: setArcticGagTint(c) tints the sweat drops with the scene light (call it next to setGagTint).
import React from 'react';
import * as THREE from 'three';
import * as RIG from '../chars/rig';
import type {PersonP} from '../chars/rig';
import type {V3} from '../core/clock';

export type ArcticGagSpec =
  /** breath puffs at a person's mouth (personIndex / who) or at a fixed point `at`; active f0..f1 (default always) */
  | {kind: 'breath'; personIndex?: number; who?: string; at?: V3; every?: number; f0?: number; f1?: number; size?: number; seed?: number}
  /** snow burst at p starting at f0 (22 frames) */
  | {kind: 'snowPuff'; p: V3; f0: number; size?: number; seed?: number}
  /** v7: sweat drops flying off a person's head from f0 (to f1), one every `every` frames (default 6) */
  | {kind: 'sweat'; personIndex?: number; who?: string; f0?: number; f1?: number; every?: number; size?: number; seed?: number};

const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const TEXS = new Map<string, THREE.CanvasTexture>();
const puffTex = () => { let t = TEXS.get('puff'); if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!;
  for (const [x, y, r] of [[64, 68, 36], [40, 74, 24], [88, 72, 26], [58, 46, 24], [82, 50, 22]] as [number, number, number][]) { const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; TEXS.set('puff', t); return t; };
/** RC sweat drop: light blue teardrop (point at the top) with an ink outline and a white shine */
const dropTex = () => { let t = TEXS.get('drop'); if (t) return t; const c = document.createElement('canvas'); c.width = 64; c.height = 96; const g = c.getContext('2d')!;
  g.lineJoin = 'round';
  g.beginPath(); g.moveTo(32, 6); g.quadraticCurveTo(58, 52, 50, 70); g.quadraticCurveTo(32, 94, 14, 70); g.quadraticCurveTo(6, 52, 32, 6); g.closePath();
  g.fillStyle = '#9fd8f0'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#241726'; g.stroke();
  g.beginPath(); g.ellipse(24, 62, 6, 10, 0.3, 0, 7); g.fillStyle = 'rgba(255,255,255,.9)'; g.fill();
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; TEXS.set('drop', t); return t; };
const UNIT = new THREE.PlaneGeometry(1, 1), MATS = new Map<number, THREE.MeshLambertMaterial>();
const mat = (o: number) => { const q = Math.max(0, Math.min(10, Math.round(o * 10))); let m = MATS.get(q);
  if (!m) { m = new THREE.MeshLambertMaterial({map: puffTex(), transparent: true, opacity: q / 10, depthWrite: false, color: '#f4f6ff', emissive: '#2a3050'}); MATS.set(q, m); } return m; };
const DROP_TINT = new THREE.Color('#ffffff');
const dropMat = (() => { let m: THREE.MeshBasicMaterial | null = null; return () => {
  if (!m) { m = new THREE.MeshBasicMaterial({map: dropTex(), transparent: true, alphaTest: 0.35, depthWrite: false, side: THREE.DoubleSide}); m.color.copy(DROP_TINT); }
  return m; }; })();
/** v7: light tint of the sweat drops (call next to setGagTint) */
export function setArcticGagTint(c: THREE.Color) { DROP_TINT.copy(c); if (typeof document !== 'undefined') dropMat().color.copy(c); }
const Sprite: React.FC<{p: V3; cam: THREE.Vector3; s: number; o: number; spin?: number}> = ({p, cam, s, o, spin = 0}) => {
  if (o <= 0.02) return null;
  const yaw = Math.atan2(cam.x - p[0], cam.z - p[2]), pitch = Math.atan2(cam.y - p[1], Math.hypot(cam.x - p[0], cam.z - p[2]));
  return <group position={p} rotation={[0, yaw, 0]}><mesh geometry={UNIT} material={mat(o)} rotation={[-pitch, 0, spin]} scale={s} renderOrder={4} /></group>;
};
type Pts = {head: THREE.Vector3; top: THREE.Vector3; mouth: THREE.Vector3; rx: number};
const ptsOf = (c: PersonP, f: number, cam: THREE.Vector3, vel?: THREE.Vector3 | null): Pts | null => {
  const fn = (RIG as any).charPts3d as undefined | ((c: PersonP, f: number, cam: THREE.Vector3, vel?: THREE.Vector3 | null) => Pts);
  return fn ? fn(c, f, cam, vel) : null;
};
const mouthOf = (c: PersonP, f: number, cam: THREE.Vector3, vel?: THREE.Vector3 | null): V3 => {
  const q = ptsOf(c, f, cam, vel);
  if (q) return [q.mouth.x, q.mouth.y, q.mouth.z];
  return [c.p[0], c.p[1] + 1.25, c.p[2]];
};
function Breath({g, f, cam, people, vel}: {g: Extract<ArcticGagSpec, {kind: 'breath'}>; f: number; cam: THREE.Vector3; people: PersonP[]; vel?: (THREE.Vector3 | null)[]}) {
  if ((g.f0 !== undefined && f < g.f0) || (g.f1 !== undefined && f > g.f1 + 40)) return null;
  const pi = g.personIndex ?? people.findIndex((p) => p.who === g.who), src: V3 | null = g.at ?? (pi >= 0 && people[pi] ? mouthOf(people[pi], f, cam, vel?.[pi]) : null);
  if (!src) return null;
  const every = g.every ?? 50, life = 34, sd = g.seed ?? pi, size = g.size ?? 1, out: React.ReactElement[] = [];
  const yaw = Math.atan2(cam.x - src[0], cam.z - src[2]), rx = Math.cos(yaw), rz = -Math.sin(yaw), side = hash(sd) > 0.5 ? 1 : -1;
  for (let k = 0; k < 3; k++) {
    const start = Math.floor((f - k * every) / every) * every + Math.floor(hash(sd + Math.floor(f / every) - k) * 6); const t = f - start;
    if (t < 0 || t > life || (g.f1 !== undefined && start > g.f1)) continue;
    const u = t / life;
    for (let j = 0; j < 3; j++) { const v = Math.max(0, u - j * 0.08); if (v <= 0) continue;
      const p: V3 = [src[0] + rx * side * (0.06 + v * 0.3) + Math.sin(f * 0.1 + j) * 0.02, src[1] + v * 0.22 + j * 0.02, src[2] + rz * side * (0.06 + v * 0.3)];
      out.push(<Sprite key={k + '_' + j} p={p} cam={cam} s={(0.07 + v * 0.26) * size} o={0.6 * (1 - v) * Math.min(1, v * 8)} spin={v * 2 + j} />); }
  }
  return <>{out}</>;
}
function SnowPuff({g, f, cam}: {g: Extract<ArcticGagSpec, {kind: 'snowPuff'}>; f: number; cam: THREE.Vector3}) {
  const t = f - g.f0; if (t < 0 || t > 22) return null;
  const u = t / 22, sz = g.size ?? 0.5, sd = g.seed ?? 3, out: React.ReactElement[] = [];
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + hash(sd + i), r = sz * (0.4 + 1.4 * (1 - Math.pow(1 - u, 3))) * (0.7 + 0.5 * hash(sd * 3 + i));
    const p: V3 = [g.p[0] + Math.cos(a) * r, g.p[1] + 0.1 + sz * 0.8 * Math.sin(Math.PI * Math.min(1, u * 1.4)) * hash(sd * 7 + i), g.p[2] + Math.sin(a) * r * 0.7];
    out.push(<Sprite key={i} p={p} cam={cam} s={sz * (0.6 + u)} o={0.9 * (1 - u)} spin={a} />); }
  return <>{out}</>;
}
const DROP_LIFE = 14;
/** v7: sweat drops flying off the head; born at the head of that moment (current head minus the person's velocity x age) */
function Sweat({g, f, cam, people, vel}: {g: Extract<ArcticGagSpec, {kind: 'sweat'}>; f: number; cam: THREE.Vector3; people: PersonP[]; vel?: (THREE.Vector3 | null)[]}) {
  const f0 = g.f0 ?? 0;
  if (f < f0 || (g.f1 !== undefined && f > g.f1 + DROP_LIFE)) return null;
  const pi = g.personIndex ?? people.findIndex((p) => p.who === g.who), c = pi >= 0 ? people[pi] : undefined; if (!c) return null;
  const v = vel?.[pi] ?? null, q = ptsOf(c, f, cam, v); if (!q) return null;
  const every = Math.max(2, g.every ?? 6), sd = g.seed ?? pi, size = g.size ?? 1, out: React.ReactElement[] = [];
  const yaw = Math.atan2(cam.x - q.head.x, cam.z - q.head.z), rx = Math.cos(yaw), rz = -Math.sin(yaw), R = q.rx, hy = q.top.y - q.head.y;
  const n1 = Math.floor((f - f0) / every);
  for (let n = Math.max(0, n1 - Math.ceil(DROP_LIFE / every) - 1); n <= n1; n++) {
    const born = f0 + n * every + Math.floor(hash(sd * 7.7 + n) * 3), a = f - born;
    if (a < 0 || a > DROP_LIFE || (g.f1 !== undefined && born > g.f1)) continue;
    const side = (n % 2 ? 1 : -1) * (hash(sd + n * 3.1) > 0.15 ? 1 : -1), t = a / 30;
    const vh = 1.1 + 0.7 * hash(sd * 3.3 + n), vu = 1.5 + 0.8 * hash(sd * 5.1 + n);
    const bx = q.head.x + rx * side * R * 0.85 - (v ? v.x * a : 0), bz = q.head.z + rz * side * R * 0.85 - (v ? v.z * a : 0), by = q.head.y + hy * 0.45;
    const lat = side * vh * t, up = vu * t - 4.9 * t * t, p: V3 = [bx + rx * lat, by + up, bz + rz * lat];
    const dx = side * vh, dy = vu - 9.8 * t, ang = Math.atan2(dx, -dy);
    const s = 0.075 * size * (a < 2 ? 0.5 + 0.25 * a : 1) * Math.max(0, 1 - Math.max(0, a - DROP_LIFE + 4) / 5);
    if (s < 0.004) continue;
    out.push(<group key={n} position={p} rotation={[0, yaw, 0]}><mesh geometry={UNIT} material={dropMat()} rotation={[0, 0, ang]} scale={[s * 0.67, s, 1]} layers={3} renderOrder={5} /></group>);
  }
  return <>{out}</>;
}
/** render the Arctic gags (SetBefore or SetAfter; pass people + vel for breath / sweat on characters) */
export const ArcticGagsLayer: React.FC<{gags?: ArcticGagSpec[]; f: number; cam: THREE.Vector3; people?: PersonP[]; vel?: (THREE.Vector3 | null)[]}> = ({gags, f, cam, people = [], vel}) => {
  if (!gags || !gags.length) return null;
  return <>{gags.map((g, i) => g.kind === 'breath' ? <Breath key={i} g={g} f={f} cam={cam} people={people} vel={vel} />
    : g.kind === 'sweat' ? <Sweat key={i} g={g} f={f} cam={cam} people={people} vel={vel} />
    : <SnowPuff key={i} g={g} f={f} cam={cam} />)}</>;
};

// ---------- shiver helpers (stage side) ----------
/** fast small body shake (m), amt 0..1 */
export const shiverP = (p: V3, f: number, amt = 1): V3 => [p[0] + amt * 0.014 * (Math.sin(f * 2.3) + 0.6 * Math.sin(f * 3.7 + 1)), p[1], p[2] + amt * 0.008 * Math.sin(f * 2.9 + 2)];
/** teeth chatter: 'grit' / 'scared' every 3 frames */
export const shiverExpr = (f: number): 'rage' | 'scared' => (Math.floor(f / 3) % 2 ? 'rage' : 'scared');
/** tiny head jitter for a shivering person */
export const shiverLook = (f: number, amt = 1) => ({turn: amt * 0.08 * Math.sin(f * 2.1), look: amt * 0.2 * Math.sin(f * 1.7 + 1)});

