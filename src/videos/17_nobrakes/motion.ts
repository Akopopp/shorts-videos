// 17_nobrakes motion: the runaway train (where its front is at time t), the brake / spark state, the shot list and EVERY camera.
// 14 short, readable shots joined by hard cuts and whip cuts (RC: one subject per shot, eye-level faces, low hero angles, no dead frames).
import {CAB, coachFront} from '../../engine/kits/rcworld/train3d';
export type V3 = [number, number, number];
export const END = 28.6;
/** shot name -> start (s) */
export const SHOTS: [string, number][] = [['lever', 0], ['sparks', 2.4], ['hankwave', 4.4], ['crowd', 6.8], ['ball', 9.0], ['aisle', 11.2], ['doc', 13.6],
  ['coming', 15.4], ['pipsees', 17.0], ['crank', 19.0], ['scream', 20.8], ['save', 22.0], ['slide', 24.4], ['end', 26.6]];
export const shotOf = (t: number) => { let i = 0; while (i + 1 < SHOTS.length && SHOTS[i + 1][1] <= t + 1e-6) i++; const t0 = SHOTS[i][1], t1 = i + 1 < SHOTS.length ? SHOTS[i + 1][1] : END;
  return {name: SHOTS[i][0], t0, t1, lt: t - t0, u: (t - t0) / (t1 - t0)}; };

// ---------- the train ----------
/** close-up section (shots 1-3, out in the country): very fast; from the crowd shot on: 14 m/s until the handbrake bites, then a long screeching stop */
export const V_FAST = 20, V0 = 14, T_HB = 21.31, T_STOP = 26.31, X_STOP = 22, T_NEAR = 6.8;
const D_HB = V0 * (T_STOP - T_HB) / 2;
export const X_HB = X_STOP - D_HB;
export function frontX(t: number): number {
  if (t < T_NEAR) return -215 + V_FAST * t;
  if (t < T_HB) return X_HB - V0 * (T_HB - t);
  if (t < T_STOP) { const u = (t - T_HB) / (T_STOP - T_HB); return X_HB + D_HB * (1 - (1 - u) * (1 - u)); }
  return X_STOP;
}
export function speed(t: number): number { if (t < T_NEAR) return V_FAST; if (t < T_HB) return V0; if (t < T_STOP) return V0 * (1 - (t - T_HB) / (T_STOP - T_HB)); return 0; }
export const distOf = (t: number) => frontX(t) + 400;
/** the kid on the track (x) and when Leo lifts him off (the loco front passes x_PIP at ~22.93 s) */
export const X_PIP = 6, T_LIFT0 = 22.5, T_LIFT1 = 22.84;
/** loco brake (shoes glowing, sparks at the driving wheels): on the whole time - it just does not stop the train */
export const locoBrake = (t: number) => (t < T_STOP ? 1 : Math.max(0, 1 - (t - T_STOP) / 0.25));
/** coach handbrake (Omar cranks it on): sparks under the coaches from 20.2 s, full at T_HB */
export const coachBrake = (t: number) => (t < 20.2 ? 0 : t < T_HB ? 0.4 + 0.6 * (t - 20.2) / (T_HB - 20.2) : t < T_STOP ? 1 : Math.max(0, 1 - (t - T_STOP) / 0.25));
/** world point riding with the train: dx from the train front */
export const TR = (t: number, dx: number, y: number, z: number): V3 => [frontX(t) + dx, y, z];
export const C2 = coachFront(2);
/** world point in the last coach (local x from its front) */
export const CO = (t: number, lx: number, y: number, z: number): V3 => [frontX(t) + C2 + lx, y, z];

// ---------- the camera ----------
export type CamK = {p: V3; l: V3; fov: number};
const sm = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** handheld shake (smooth multi-sine noise), amplitude in metres */
const shake = (t: number, amp: number, s = 1): V3 => [amp * (Math.sin(t * 13.1 + s) * 0.6 + Math.sin(t * 29.3 + 2 * s) * 0.4), amp * (Math.sin(t * 17.7 + 3 * s) * 0.6 + Math.sin(t * 31.9 + s) * 0.4),
  amp * 0.5 * Math.sin(t * 11.3 + 5 * s)];
/** a speed rumble that rides on every train-mounted camera */
const rumble = (t: number, k = 1) => shake(t * 1.7, 0.012 * k, 7);
const cab = (t: number) => frontX(t) + CAB.dx;
const sm2 = (a: number, b: number, t: number) => sm(a, b, t);
const CAMS: Record<string, (t: number, u: number) => CamK> = {
  // 1 HOOK: inside the cab by the firebox, low: Hank yanks the brake lever - nothing. Slow push in.
  lever: (t, u) => ({p: add([cab(t) + 1.1 - 0.12 * u, 2.45 + 0.05 * u, 0.92 - 0.12 * u], rumble(t, 1.4)), l: add([cab(t) - 0.42, 2.86, -0.36], rumble(t + 3, 0.6)), fov: 60 - 6 * u}),
  // 2 WHEEL MACRO: rail level, the glowing shoes and a shower of sparks streaming back past the lens
  sparks: (t, u) => ({p: add(TR(t, -2.4 - 1.4 * u, 0.42, 3.0), rumble(t, 2.2)), l: add(TR(t, -6.2 - 1.0 * u, 0.62, 1.05), rumble(t + 1, 1)), fov: 50}),
  // 3 the cab side: Hank half out of the window, flailing and screaming; the loco slowly gains on the lens
  hankwave: (t, u) => ({p: add(TR(t, -4.4 - 1.4 * u, 3.0, 4.6 - 0.5 * u), rumble(t, 1.2)), l: TR(t, -8.2, 2.95, 1.5), fov: 40 - 5 * u}),
  // 4 the platform: the happy crowd waves at the train (behind the lens), little Pip dribbles his ball in front
  crowd: (t, u) => ({p: [1.4 + 0.9 * u, 2.4, 3.0], l: [10.5, 2.0, 3.25], fov: 42 - 4 * u}),
  // 5 track level: the ball bounces off the edge onto the rails, Pip hops down after it (camera tilts down with him)
  ball: (t, u) => ({p: [10.6 - 0.4 * u, 0.6, 0.45], l: L3([6.0, 1.75, 2.2], [6.0, 0.62, 0.55], sm2(9.75, 10.7, t)), fov: 36 - 3 * u}),
  // 6 inside the last coach: Omar sprints down the aisle toward the lens (to the rear handbrake), passengers turn, lamps swing
  aisle: (t, u) => ({p: add(CO(t, -12.15 + 0.1 * u, 2.5, 0.05), rumble(t, 1.6)), l: add(CO(t, -2.0, 2.25, 0.0), rumble(t + 2, 0.8)), fov: 50}),
  // 7 station master Doc: waving happily, then the smile drops - over his shoulder the train comes in far too fast
  doc: (t, u) => ({p: [-15.8 - 0.5 * u, 2.35, 2.35], l: [-27.0, 2.3, 2.3], fov: 32 - 3 * u}),
  // 8 on the rail head: the rail shakes, the train charges at the lens in a storm of sparks
  coming: (t, u) => ({p: add([-36.0, 0.38, 1.2], shake(t, 0.006 + 0.02 * u, 3)), l: [-66.0, 1.6, 0.2], fov: 22 - 2 * u}),
  // 9 Pip stands with the ball, turns... and sees it. Long lens straight down the track: the loco looms right behind him
  pipsees: (t, u) => ({p: add([13.6 - 0.4 * u, 0.85, -0.3], shake(t, 0.004, 2)), l: [6.0, 1.02, 0.42], fov: 27 - 4 * u}),
  // 10 the rear platform: Omar throws himself on the handbrake wheel - sparks explode under the coach
  crank: (t, u) => ({p: add(CO(t, -18.2 + 0.6 * u, 2.3, 2.6 - 0.15 * u), rumble(t, 2)), l: add(CO(t, -13.0, 1.75, 0.75), rumble(t + 4, 0.8)), fov: 44 - 4 * u}),
  // 11 the crowd sees it now: they scream and run AT the lens; Leo runs the other way, for the edge; the loco grinds in behind
  scream: (t, u) => ({p: add([22.8 - 0.8 * u, 2.5, 4.0], shake(t, 0.01, 4)), l: [8.0, 2.0, 3.0], fov: 34 - 3 * u}),
  // 12 THE SAVE: low on the platform, Leo heaves Pip up as the loco slides through where he stood, then past the lens
  save: (t, u) => ({p: add(L3([10.9, 1.85, 3.2], [11.4, 2.0, 4.0], sm2(23.0, 23.8, t)), shake(t, t > 22.85 && t < 23.9 ? 0.03 : 0.008, 5)), l: L3([5.6, 1.95, 1.4], [6.9, 1.95, 3.1], sm2(23.0, 23.7, t)), fov: 48 - 6 * sm2(23.0, 24.3, t)}),
  // 13 safe, sitting on the boards: the coach wheels slide past behind them, sparks dying, the train groans to a stop
  slide: (t, u) => ({p: add([10.2 - 0.5 * u, 2.0, 5.6], shake(t, 0.012 * (1 - u), 6)), l: [6.9, 1.75, 2.6], fov: 40 - 3 * u}),
  // 14 the button: the ball slips out of Pip's hands... and bounces back toward the track. Pip looks at us.
  end: (t, u) => ({p: [6.15, 1.95, 5.42], l: [6.55, 1.62, 3.05], fov: 48 - 5 * u}),
};
export function camAtT(t: number): CamK { const s = shotOf(t); return CAMS[s.name](t, s.u); }
