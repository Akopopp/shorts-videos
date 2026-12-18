// 26_zaintest acting (RC timing): hold dead still, change on a beat (2-3 f crouch, 1-frame thrust, ~6 f settle), face swaps <= 2 f,
// blinks 2 f, lean 3-8 deg, head tilt +-5 deg. No loops.
import type {Pose, Face} from './zain3d';
type V3 = [number, number, number];
const ARM_DOWN_L: [V3, V3] = [[0.2, 0.58, 0.02], [0.205, 0.43, 0.05]];
const ARM_DOWN_R: [V3, V3] = [[-0.2, 0.58, 0.02], [-0.205, 0.43, 0.05]];
// left hand up in front of the chest, palm toward his eyes (looking at the bare ring finger)
const ARM_UP_L: [V3, V3] = [[0.3, 0.55, 0.15], [0.27, 0.76, 0.3]];
const ARM_HIP_R: [V3, V3] = [[-0.27, 0.55, -0.02], [-0.19, 0.46, 0.02]];
type Key = {f: number; tr: number; ease?: 'io' | 'snap' | 'thrust'; p: Partial<Pose>};
const BASE: Pose = {yaw: -0.3, lean: 0, dip: 0.05, hYaw: -0.5, hPitch: 0.3, hRoll: 0.04, sink: 0, lArm: ARM_DOWN_L, rArm: ARM_DOWN_R};
const KEYS: Key[] = [
  {f: 0, tr: 0, p: {}},
  // f26-34: the hand comes up (crouch 3 f, thrust, settle) and the head swings onto it
  {f: 26, tr: 3, ease: 'io', p: {dip: 0.1, lArm: [[0.2, 0.56, 0.05], [0.17, 0.5, 0.1]]}},
  {f: 29, tr: 4, ease: 'thrust', p: {dip: 0.02, hYaw: 0.1, hPitch: 0.42, hRoll: -0.06, lArm: ARM_UP_L}},
  {f: 33, tr: 5, ease: 'io', p: {dip: 0.05, hPitch: 0.4}},
  // f60-63: the head turns to the lens (3 f, the face slides round), the body half follows
  {f: 60, tr: 3, ease: 'io', p: {hYaw: -0.1, hPitch: 0.05, hRoll: 0.0, yaw: -0.38}},
  {f: 63, tr: 5, ease: 'io', p: {hYaw: -0.12, hPitch: 0.07, lArm: [[0.3, 0.57, 0.12], [0.25, 0.74, 0.24]]}},
  // f112: the realisation - head sinks in 2 f, back up in ~12 f, a small lean back
  {f: 112, tr: 2, ease: 'snap', p: {sink: 0.035, lean: 0.05, dip: -0.02, hRoll: 0.06}},
  {f: 114, tr: 12, ease: 'io', p: {sink: 0.0, lean: 0.03, dip: 0.0}},
  // f132: the free hand goes to the hip, a beat of worry
  {f: 132, tr: 3, ease: 'thrust', p: {rArm: ARM_HIP_R, hRoll: -0.05}},
];
const ease = (e: Key['ease'], u: number) => e === 'snap' ? 1 - (1 - u) ** 3 : e === 'thrust' ? Math.min(1, 1.08 * Math.sin(u * Math.PI / 2) ** 0.7) : u * u * (3 - 2 * u);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const lv = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
function mix(a: Pose, b: Pose, u: number): Pose {
  return {yaw: lerp(a.yaw, b.yaw, u), lean: lerp(a.lean, b.lean, u), dip: lerp(a.dip, b.dip, u), hYaw: lerp(a.hYaw, b.hYaw, u), hPitch: lerp(a.hPitch, b.hPitch, u), hRoll: lerp(a.hRoll, b.hRoll, u), sink: lerp(a.sink, b.sink, u),
    lArm: [lv(a.lArm[0], b.lArm[0], u), lv(a.lArm[1], b.lArm[1], u)], rArm: [lv(a.rArm[0], b.rArm[0], u), lv(a.rArm[1], b.rArm[1], u)]};
}
export function poseAt(f: number): Pose {
  let cur: Pose = {...BASE};
  for (const k of KEYS) { if (f < k.f) break; const target: Pose = {...cur, ...k.p} as Pose; const u = k.tr <= 0 ? 1 : Math.min(1, (f - k.f) / k.tr); cur = u >= 1 ? target : mix(cur, target, ease(k.ease, u)); }
  return cur;
}
// face track: lidded deadpan looking down at the water -> worried at the hand -> to the lens -> ring-eyes on the realisation
const DOWN: Face = {lid: 0.5, lx: -0.6, ly: 0.7, brow: 0, browIn: 0.2, mouth: 'line'};
const HAND: Face = {lid: 0.4, lx: 0.15, ly: 1.0, brow: 0.3, browIn: 0.8, mouth: 'flat'};
const HAND2: Face = {...HAND, mouth: 'wavy'};
const LENS: Face = {lid: 0.45, lx: 0, ly: 0, brow: 0.2, browIn: 0.7, mouth: 'wavy'};
const SHOCK: Face = {lid: 0, lx: 0, ly: -0.1, wide: true, brow: 1.0, browIn: 0.4, mouth: 'o'};
const SHOCK2: Face = {lid: 0.15, lx: 0, ly: 0, brow: 0.7, browIn: 1.0, mouth: 'frown'};
const TRACK: [number, Face][] = [[0, DOWN], [22, {...DOWN, blink: true}], [24, DOWN], [30, HAND], [46, HAND2], [60, {...HAND2, blink: true}], [62, LENS],
  [92, {...LENS, blink: true}], [94, LENS], [112, SHOCK], [128, SHOCK2], [143, {...SHOCK2, blink: true}], [145, SHOCK2]];
export function faceAt(f: number): Face { let c = TRACK[0][1]; for (const [k, F] of TRACK) if (f >= k) c = F; return c; }
