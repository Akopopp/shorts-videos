// 16_train motion: where the train is at time t (s) and the ONE continuous camera of the whole Short (no cuts).
import {CAB, coachFront, COACH_DOORS} from '../../engine/kits/rcworld/train3d';
export type V3 = [number, number, number];
export const END = 10, V0 = 16, T_BRAKE = 5.0, T_STOP = 7.8, X_STOP = 24;
const D_BRAKE = V0 * (T_STOP - T_BRAKE) / 2;
export const X_START = X_STOP - D_BRAKE - V0 * T_BRAKE;
/** train front x: full speed, then a smooth brake (speed eases to 0, no jerk at the start of braking) */
export function frontX(t: number): number {
  if (t <= T_BRAKE) return X_START + V0 * t;
  if (t >= T_STOP) return X_STOP;
  const d = T_STOP - T_BRAKE, u = (t - T_BRAKE) / d;   // v = V0 (1 - u)^2 * 1.5 normalised -> distance = D * (1 - (1-u)^3) with D = V0 d / 3 ... keep exact stop
  const D = X_STOP - (X_START + V0 * T_BRAKE);
  return X_START + V0 * T_BRAKE + D * (1 - Math.pow(1 - u, 2));
}
export const cabX = (t: number) => frontX(t) + CAB.dx;
/** coach doors on the platform side (world x) once stopped */
export const DOOR_X = [coachFront(0) + COACH_DOORS[0] + X_STOP, coachFront(0) + COACH_DOORS[1] + X_STOP, coachFront(1) + COACH_DOORS[0] + X_STOP];
export const doorsOpen = (t: number) => Math.max(0, Math.min(1, (t - 8.0) / 0.5));

const sm = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const norm = (v: V3): V3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
type CamK = {p: V3; l: V3};
/** the camera beats, each a function of t (positions ride with the train where it makes sense) */
const head = (t: number): V3 => [cabX(t) + 0.15, 3.15, -1.0];
const A = (t: number): CamK => { const k = sm(0, 1.8, t);   // blend into the moving B position -> arrives WITH the train's speed (no jolt)
  return {p: lerp3([-34, 11, -24], B(t).p, k), l: lerp3([frontX(t) - 4, 2.4, 0], head(t), sm(0.5, 1.8, t))}; };
const B = (t: number): CamK => { const k = sm(1.8, 3.6, t); return {p: [cabX(t) + 4.2 - 0.8 * k, 3.7 - 0.1 * k, -8.2 + 1.6 * k], l: [head(t)[0] + 1.2 * (1 - k), head(t)[1] - 0.25, head(t)[2]]}; };
/** the crowd centre on the platform (what the camera looks for once the station is in sight) */
export const CROWD_C: V3 = [6.5, 2.0, 4.4];
const C = (t: number): CamK => {   // 180 deg swing up and over the cab: from the driver's window to looking down the track at the station
  const u = sm(3.6, 5.0, t), piv: V3 = [cabX(t) + 0.4, 3.7, -0.6];
  const d0 = norm([2.0, -0.2, -4.0]), d1 = norm([-0.85, 0.52, -0.05]);
  const ang = Math.acos(Math.max(-1, Math.min(1, d0[0] * d1[0] + d0[1] * d1[1] + d0[2] * d1[2])));
  const sa = Math.sin(ang) || 1, w0 = Math.sin((1 - u) * ang) / sa, w1 = Math.sin(u * ang) / sa;
  let d: V3 = [d0[0] * w0 + d1[0] * w1, d0[1] * w0 + d1[1] * w1 + 0.55 * Math.sin(Math.PI * u), d0[2] * w0 + d1[2] * w1]; d = norm(d);
  const R = 4.55 + 1.6 * Math.sin(Math.PI * u) - 0.2 * u, p: V3 = [piv[0] + d[0] * R, piv[1] + d[1] * R, piv[2] + d[2] * R];
  return {p, l: lerp3(head(t), lerp3([frontX(t) + 22, 2.4, 2.6], CROWD_C, sm(4.6, 5.0, t) * 0.0), sm(3.8, 4.9, t))};
};
/** swoop forward over the boiler and past the smoke to AHEAD of the train, then drop to eye level on the track side of the platform:
 *  the loco pulls in toward the lens, the cheering crowd fills the right of the frame (RC: big arrival, eye-level faces) */
const D = (t: number): CamK => { const c0 = C(5.0), o0: V3 = [c0.p[0] - cabX(5.0), c0.p[1], c0.p[2]];
  const a = sm(5.0, 6.4, t), b = sm(6.4, 7.8, t), p0: V3 = [cabX(t) + o0[0], o0[1], o0[2]], p1: V3 = [frontX(t) + 3 + 0 * a, 6.0, 0.3], p2: V3 = [30, 3.0, 0.9];
  const p = t < 6.4 ? lerp3(p0, p1, a) : lerp3(p1, p2, b);
  return {p, l: lerp3([frontX(t) + 34, 3.0, 3.0], [14, 2.4, 3.2], sm(5.6, 6.9, t))}; };
/** down the platform edge (between the stopped loco and the end lamp) to a medium wide on the doors and the crowd */
export const CAM_END: V3 = [19.0, 3.4, 4.4];
const E = (t: number): CamK => { const e = sm(7.8, 9.7, t), start = D(7.8).p, mid: V3 = [25.2, 3.2, 2.3];
  const p = e < 0.4 ? lerp3(start, mid, sm(0, 0.4, e)) : lerp3(mid, CAM_END, sm(0.4, 1, e));
  return {p, l: lerp3([14, 2.4, 3.2], [6.5, 2.0, 3.4], e)}; };
const SEG: [number, number, (t: number) => CamK][] = [[0, 1.8, A], [1.8, 3.6, B], [3.6, 5.0, C], [5.0, 7.8, D], [7.8, END, E]];
/** camera at time t: the beat functions, cross-blended over 0.3 s at each boundary so the move never stops or jumps */
export function camAtT(t: number): CamK {
  const i = SEG.findIndex(([a, b]) => t >= a && t < b), j = i < 0 ? SEG.length - 1 : i, [a, , f] = SEG[j];
  let c = f(t);
  if (j > 0 && t < a + 0.3) { const prev = SEG[j - 1][2](t), k = sm(a - 0.3, a + 0.3, t); c = {p: lerp3(prev.p, c.p, k), l: lerp3(prev.l, c.l, k)}; }
  return c;
}
