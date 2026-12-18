// PATH: code/src/engine/camera/moves.ts   (NEW FILE - part 1b of the Longyearbyen video)
// RICKS CLIPS CAMERA LANGUAGE: named, reusable camera moves built on the key system (takes_api K). Each builder returns ready keys
// (Setup or Setup[]) you drop into a Take. Times are real seconds (use T('s3', 'word') / R.s3 + offset like 09_story).
// Sizes: prefer MS / MCU / FS on characters (RC keeps them big); WS / EWS only for 1-2 s reveals.
//   lowHero      camera near the ground looking UP (el -15..-35), slow push in - the character feels big
//   craneReveal  starts close on a detail, rises and pulls back to reveal the place (2 keys)
//   skyDrop      high in the sky on the aurora, tilts down and dives into the town, eases out on a character (2 keys: path + landing)
//   overhead     top-down god view that rotates slowly
//   dollyZoom    vertigo: fov widens / narrows while the solver keeps the subject the same size (distance compensates)
//   snapZoom     fast push on a word (4-6 frames) with an ease-out overshoot
//   whipTo       whip pan to a new subject with motion blur (in-take edit)
//   orbit        90-180 deg round a subject over the hold
//   dutch        roll for comedy / danger (rolls in over the hold)
//   impact       a short handheld shake on a hit (use with a KICK for the frame jolt)
//   follow       tracking shot beside a walking / sliding subject
//   fgPass       adds a foreground element (snow / post / sign) crossing close to the lens during a key
import {K, type Setup, type Size, type FgKind} from './takes_api';
import type {V3} from '../core/clock';

type Sub = string | string[];
type O = Partial<Setup>;
/** LOW-ANGLE HERO: camera low, looking up; slow push */
export const lowHero = (at: number, sub: Sub, size: Size = 'MS', az = 15, el = -24, o: O = {}): Setup =>
  K(at, sub, size, az, el, 34, {push: 1.08, crane: -3, arc: 4, ease: 'io', ...o});
/** CRANE UP + PULL BACK reveal: close on `detail` (a person / 'pos:') at `at`, then rises and pulls back to `wide` arriving at `at2` */
export const craneReveal = (at: number, detail: Sub, at2: number, wide: Sub, az = 20, o: O = {}): Setup[] => [
  K(at, detail, 'MCU', az, 6, 36, {push: 1.03, ...o}),
  K(at2, wide, 'WS', az + 25, 38, 48, {move: 'dolly', lead: Math.max(0.2, at2 - at - 0.2), dur: Math.max(0.5, at2 - at), push: 1.0, arc: 0, ...o}),
];
/** SKY DROP: [path key from the aurora down to the street, landing key on the subject]. from / look default to the Longyearbyen values */
export function skyDrop(at: number, land: number, sub: Sub, end: {p: V3; l: V3} = {p: [6, 6, 14], l: [0, 1.6, 0]}, size: Size = 'MS', o: O = {}): Setup[] {
  const start: V3 = [0, 140, 60], look0: V3 = [0, 160, -200];
  const mid: V3 = [end.p[0] * 0.4, 55, end.p[2] + 34], lookMid: V3 = [end.l[0], 8, end.l[2] - 40];
  return [
    K(at, sub, 'WS', 0, 0, 52, {path: {p: [start, mid, end.p], l: [look0, lookMid, end.l], ease: 'drop'}, safe: false, smooth: 3, ...o}),
    K(land, sub, size, 20, 6, 40, {move: 'dolly', lead: 0.05, dur: 0.5, push: 1.05}),
  ];
}
/** TOP-DOWN overhead that rotates slowly (spin deg over the hold) */
export const overhead = (at: number, sub: Sub, size: Size = 'FS', spin = 25, o: O = {}): Setup =>
  K(at, sub, size, 0, 84, 50, {spin, push: 1.03, arc: 0, ...o});
/** DOLLY ZOOM (vertigo) for shock beats: fov goes fov0 -> fov1 while the framing stays (camera distance compensates) */
export const dollyZoom = (at: number, sub: Sub, size: Size = 'MS', fov0 = 26, fov1 = 62, az = 10, o: O = {}): Setup =>
  K(at, sub, size, az, 4, fov0, {fov1, push: 1.0, arc: 0, ease: 'io', ...o});
/** SNAP ZOOM on a word: 5 frames, ease-out overshoot (snap 0.06 = 6 %); lands `size` tighter than the key before */
export const snapZoom = (at: number, sub: Sub, size: Size = 'CU', az = 10, el = 4, o: O = {}): Setup =>
  K(at, sub, size, az, el, 38, {move: 'snap', lead: 0.04, dur: 0.17, snap: 0.06, smooth: 0, settle: [0, 0.01], ...o});
/** WHIP PAN to another subject (hidden edit, motion blur) */
export const whipTo = (at: number, sub: Sub, size: Size, az: number, el = 4, o: O = {}): Setup =>
  K(at, sub, size, az, el, 40, {move: 'whip', lead: 0.14, dur: 0.28, blur: 10, arc: 6, push: 1.04, ...o});
/** ORBIT round the subject (deg over the hold) */
export const orbit = (at: number, sub: Sub, size: Size = 'MS', az = 0, deg = 120, el = 8, o: O = {}): Setup =>
  K(at, sub, size, az, el, 42, {orbit: deg, arc: 0, push: 1.02, ...o});
/** DUTCH tilt (deg) rolling in over the hold */
export const dutch = (at: number, sub: Sub, size: Size = 'MCU', az = 10, deg = 12, o: O = {}): Setup =>
  K(at, sub, size, az, 2, 38, {roll: deg * 0.3, roll1: deg, push: 1.05, ...o});
/** IMPACT: a handheld shake on this key (pair it with KICKS for the frame jolt) */
export const impact = (at: number, sub: Sub, size: Size = 'MS', az = 10, amt = 1, o: O = {}): Setup =>
  K(at, sub, size, az, 3, 40, {shake: amt, move: 'snap', lead: 0.03, dur: 0.13, snap: 0.04, smooth: 0, ...o});
/** FOLLOW / TRACKING: rides beside the subject's motion (side +1 = right of its heading) */
export const follow = (at: number, sub: Sub, size: Size = 'FS', side: 1 | -1 = 1, dist = 4.5, h = 1.4, o: O = {}): Setup =>
  K(at, sub, size, 0, 4, 42, {follow: {side, dist, h, ahead: 0.6}, arc: 0, ...o});
/** FOREGROUND PASS added to any key */
export const fgPass = (k: Setup, kind: FgKind = 'snow', side: 1 | -1 = 1, t?: [number, number]): Setup => ({...k, fg: {kind, side, t}});

