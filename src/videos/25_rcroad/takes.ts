// 25_rcroad camera, fitted on the full RC video (Dec 15): every key below is a camera solved from points read on one RC frame
// (car wheels, bumper/roof corners, lane lines, horizon), stored relative to the car it follows:
//   [t, x, y, z, yaw, pitch, fov]  x along the car (+ = ahead of its centre), z across (+ = outer lanes), y height;
//   yaw 0 looks back down the road (-x), yaw PI/2 looks across toward the yellow line (-z), yaw PI looks ahead (+x); fov vertical.
// Between keys the camera follows a cubic through the keys (Catmull-Rom on the key times), so moves ease like RC's.
// Keys outside a shot's time span only shape the speed at its edges (RC often cuts in while the camera is already moving).
import {K, SAFE_DEFAULT, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import type {V3} from '../../engine/core/clock';
import {SHOTS, END_REAL} from './timeline';
import {redX, redZ, red2X, red3X, red4X, redShove, wagonX, replayT} from './traffic';
import {ROAD} from './road';
SAFE_DEFAULT.on = false;
export const PROPS: Props = {scene: [[2, 1.2, 1.4], [2, 1, 2]]};
const io = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
type Cam = (t: number) => {p: V3; l: V3; fov: number; roll?: number};
type Key = [number, number, number, number, number, number, number];
const L = ROAD.lane;
/** cubic through keys (non-uniform Catmull-Rom tangents, flat at the first/last key) */
function keyAt(ks: Key[], t: number): number[] {
  if (t <= ks[0][0]) return ks[0].slice(1); const n = ks.length - 1; if (t >= ks[n][0]) return ks[n].slice(1);
  let i = 0; while (i < n - 1 && t > ks[i + 1][0]) i++;
  const a = ks[i], b = ks[i + 1], h = b[0] - a[0], u = (t - a[0]) / h, out: number[] = [];
  const tan = (j: number, c: number) => j <= 0 || j >= n ? 0 : (ks[j + 1][c] - ks[j - 1][c]) / (ks[j + 1][0] - ks[j - 1][0]);
  for (let c = 1; c < 7; c++) { const m0 = tan(i, c) * h, m1 = tan(i + 1, c) * h, u2 = u * u, u3 = u2 * u;
    out.push((2 * u3 - 3 * u2 + 1) * a[c] + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * b[c] + (u3 - u2) * m1); }
  return out;
}
/** camera following a reference car (x, z) through local keys */
const follow = (ks: Key[], ref: (t: number) => [number, number]): Cam => (t) => {
  const [x, y, z, yaw, pitch, fov] = keyAt(ks, t), [rx, rz] = ref(t), p: V3 = [rx + x, y, rz + z];
  const f: V3 = [-Math.cos(pitch) * Math.cos(yaw), Math.sin(pitch), -Math.cos(pitch) * Math.sin(yaw)];
  return {p, l: [p[0] + 10 * f[0], p[1] + 10 * f[1], p[2] + 10 * f[2]], fov};
};
const RED = (t: number): [number, number] => [redX(t) + redShove(t), redZ(t)];
// hold keys: a key repeated a frame later pins the camera (RC holds between moves)
const F = (fr: number) => fr / 30;
const POV = follow([[4.85, -13.22, 1.54, -0.9, 3.167, -0.183, 42]], RED);
const CAMS: Record<string, Cam> = {
  // 0-1.2 inside the red car from the passenger seat, looking across at the driver (tuned on renders, cabin geometry differs from RC)
  cabin: (t) => { const x = redX(t), k = io(0, 1.2, t); return {p: [x - 1.45 + 0.06 * k, 1.12, L(0) + 0.7], l: [x + 0.4, 0.72, L(0) - 0.25], fov: 80}; },
  // 1.17-1.5 RC flies out through the passenger window and away in front of the car (fits at 1.37, 1.47, 1.5)
  pullout: follow([[1.17, -0.04, 1.3, 0.6, 1.95, -0.25, 74], [1.27, 0.55, 1.28, 1.45, 1.25, -0.2, 74], [F(41), 3.34, 1.19, 0.99, 0.518, -0.14, 75], [F(44), 5.95, 1.37, 1.6, 0.434, -0.119, 72.2],
    [F(45), 6.8, 1.32, 2.1, 0.449, -0.107, 73], [F(48), 9.84, 1.6, 3.4, 0.457, -0.109, 70]], RED),
  // 1.5-3.33 the car runs past the slowing camera; camera ends beside its front-right looking back at the SUV (fits 45-99)
  hwy: follow([[F(44), 5.95, 1.37, 1.6, 0.434, -0.119, 72.2], [F(45), 6.8, 1.32, 2.1, 0.449, -0.107, 72], [F(48), 9.84, 1.6, 3.4, 0.457, -0.109, 70], [F(60), 6.66, 1.36, 3.39, 0.357, -0.061, 68.5],
    [F(75), 2.45, 1.25, 3.2, 0.427, -0.05, 68.5], [F(90), 3.18, 1.34, 3.45, 0.348, -0.069, 68], [F(99), 2.77, 1.39, 4.01, 0.461, -0.078, 66.5]], RED),
  // 3.33-4.85 the hit, long lens: high in front of the red car's right side, slides to its right rear (hold 117-120), then backs off
  // and zooms in on the SUV nose (fov 28 -> 12, RC background grows 117-140; fits at 117 rms 8 px, 140 rms 19 px)
  hit: follow([[F(95), 8.6, 1.82, 2.75, 0.24, -0.15, 22], [F(100), 6.35, 1.82, 2.57, 0.251, -0.157, 23.3], [F(117), 1.9, 1.46, 1.67, 0.188, -0.164, 28.3], [F(120), 1.9, 1.46, 1.67, 0.188, -0.164, 28.3],
    [F(140), 7.0, 2.52, 2.82, 0.203, -0.148, 12.2], [F(146), 7.1, 2.54, 2.84, 0.203, -0.148, 12.0]], RED),
  // 4.85-7.0 POV from the SUV driver seat, 13 m behind the red car (fit at 6.67, rms 5 px); the SUV creeps 1 m and stops by 6.2
  pov: (t) => { const c = POV(t), d = 1.0 * (1 - io(4.85, 6.2, t)); return {p: [c.p[0] - d, c.p[1], c.p[2]], l: [c.l[0] - d, c.l[1], c.l[2]], fov: c.fov}; },
  // 7.0-10.4 low long-lens on the stopped cars, looking back past the red car's rear at the SUV: hold, rise (214-256), hold, swing (272-293), hold
  shoulder: follow([[F(210), 3.3, 0.85, 3.95, 0.382, -0.021, 29.65], [F(213), 3.3, 0.85, 3.95, 0.382, -0.021, 29.65], [F(257), 3.79, 1.05, 2.64, 0.211, -0.025, 33.1],
    [F(271), 3.79, 1.05, 2.64, 0.211, -0.025, 33.1], [F(294), 5.13, 1.51, 2.24, 0.086, -0.073, 30], [F(320), 5.13, 1.51, 2.24, 0.086, -0.073, 30]], RED),
  /** RC 10.4-13.0 suburb: low on the lawn beside the parked red car, looking across its driver side (nose left toward the garage) */
  house: (t) => { const u = io(10.4, 13.0, t); return {p: [-9.2 + 0.25 * u, 0.68, 12.9], l: [-0.33 + 0.25 * u, 1.15, 8.3], fov: 42}; },
  /** RC 13.0-15.3: facing the house front over the lawn (wide lens), the bed in front of the garage, the car's side at right; slow push in */
  yard: (t) => { const u = io(13.0, 15.3, t); return {p: [0.14 + 0.45 * u, 1.62 - 0.3 * u, 15.18 - 1.4 * u], l: [0.09 + 0.45 * u, 0.32 + 0.15 * u, 7.29 - 1.4 * u], fov: 64.4}; },
  /** RC 15.3-16.2: closer on the bed as the money bursts */
  money: (t) => { const u = io(15.3, 16.2, t); return {p: [0.59, 1.32, 13.78 - 0.4 * u], l: [0.54, 0.47, 5.89 - 0.4 * u], fov: 64.4}; },
  // 16.2-18.7 side-on tracking shot from the driver's side: nose on the left, the camera drifts back to the rear wheel as the teal car closes from the right
  // RC 16.2-18.6 is ONE moving shot (no cut at 18.0): car-local keys fitted on RC f500 (front-left, high) and f540 (low by the rear wheel)
  trees: (t) => { const r = red2X(t), k = io(16.9, 18.0, t), e = Math.max(0, t - 18.0), A = [2.4, 1.8, -4.25], B = [2.21, 1.23, -4.88], LA = [-0.54, 1.15, -0.26], LB = [-1.75, 1.06, -1.84];
    const p = A.map((a, i) => a + (B[i] - a) * k), l = LA.map((a, i) => a + (LB[i] - a) * k);
    return {p: [r + p[0] - 0.6 * e, p[1], L(1) + p[2]], l: [r + l[0] - 0.6 * e, l[1], L(1) + l[2]], fov: 65 - 10 * k}; },
  // 18.7-19.3 close side view at the bump: the teal nose into the red car's left rear
  teal: (t) => CAMS.trees(t),
  /** RC 19.3-23.0 dusk: low in front of the red car, tracking back with it, slowly swinging to its left-front corner (RC 22.1) */
  // RC 18.6-23.0 dusk: car-local keys fitted on RC f570 (straight ahead of the car) and f663 (swung to its front-left), fov 50
  dusk: (t) => { const r = red3X(t), k = io(21.0, 22.2, t), A = [6.74, 1.76, 0.16], B = [7.63, 1.83, -1.89], LA = [0.77, 1.15, 0.29], LB = [1.85, 1.37, -0.35];
    const p = A.map((a, i) => a + (B[i] - a) * k), l = LA.map((a, i) => a + (LB[i] - a) * k); return {p: [r + p[0], p[1], L(1) + p[2]], l: [r + l[0], l[1], L(1) + l[2]], fov: 50}; },
  /** RC 23.0-27.7: ahead of the cars on the median side, looking back across red / teal / black toward the houses */
  dusk3: (t) => { const r = red4X(t), k = io(23, 27.7, t); return {p: [r + 2.6 - 0.3 * k, 2.3, 3.0], l: [r - 6.5, 0.55, 6.1], fov: 42}; },
  /** RC 27.7-29.5 vault: square on the garage door at standing height, fitted on RC f845 (door windows, door foot, vent; fov 50), slow push in */
  // 28.3-28.8: as the money pours out RC drops low and wide, looking up at the gable (fitted on RC f884 vent + rolled door edge; fov 60)
  vault: (t) => { const u = io(27.7, 28.3, t), z = 9.53 - 0.2 * u, w = io(28.22, 28.5, t), lerp = (a: number, b: number) => a + (b - a) * w;
    const A = [2.97, 0.94, z], LA = [2.98, 0.74, z - 10], B = [3.33, 0.6, 8.01 - 0.12 * io(28.8, 29.5, t)], LB = [3.02, 0.97, -1.97 - 0.12 * io(28.8, 29.5, t)];
    return {p: A.map((a, i) => lerp(a, B[i])) as V3, l: LA.map((a, i) => lerp(a, LB[i])) as V3, fov: lerp(50, 60)}; },
  /** RC 29.5-32.4 drive: from beside the garage's street corner, looking out over the spilled money to the street (night) */
  drive: (t) => { const w = io(30.45, 31.35, t), L = (a: number[], b: number[]) => a.map((v, i) => v + (b[i] - v) * w) as V3;
    // still on the yard till the car pulls away, then a pan right and a zoom onto the two crushed noses (RC 30.5-31.3)
    return {p: L([0.2, 1.5, 2.5], [1.0, 1.45, 2.9]), l: L([10.16, 0.06, 3.44], [9.2, 0.6, 5.0]), fov: 58 + (40 - 58) * w}; },
  /** RC 36.7-38.7 pool: low over the near deck, a slow zoom in on Zain and the duck (RC f1103 -> f1150) */
  pool: (t) => { const w = io(36.7, 38.7, t); return {p: [1.98, 1.15, 4.17], l: [-0.7, 0.85 - 0.08 * w, -1.87], fov: 46 - 11 * w}; },
  /** RC 38.7-43.7 yard2 (night): close by the lime car's open door (RC f1162), a pull back to the street (RC f1250), then a push back in on the ranger and the adjuster (RC f1300) */
  /** RC 43.7-46.3: high beside the wagon's driver door, looking down across the roof line into the cabin; it creeps forward to the driver */
  wagon: (t) => { const w = io(43.7, 46.8, t), x = wagonX(t), z = L(1); return {p: [x + 1.3 - 1.35 * w, 2.3 - 0.9 * w, z - 4.6 + 1.2 * w], l: [x + 0.45 - 0.7 * w, 0.95 + 0.2 * w, z], fov: 50 - 6 * w}; },
  /** RC 46.3-50: the driver's eye in the wagon, looking up the lane over the long cream hood */
  rainpov: (t) => { const x = wagonX(t), z = L(1) - 0.3; return {p: [x - 0.15, 1.18, z], l: [x + 12, 1.12, z + 0.05], fov: 58}; },
  /** RC 50-55.3: inside the stopped wagon, low beside the driver on the bench, looking forward-left and up past him at the windshield */
  incar: (t) => { const x = wagonX(50), z = L(1), w = io(50, 55.3, t); return {p: [x - 0.1 + 0.05 * w, 1.05, z + 0.85], l: [x + 0.5, 1.0, z - 1.5], fov: 88, roll: 0}; },
  /** RC 55.3-57.1: from the dashcam's place behind the glass, looking out at Zain at the windshield */
  dashface: (t) => { const x = wagonX(50), z = L(1); return {p: [x + 0.3, 1.14, z], l: [x + 3, 1.2, z], fov: 62}; },
  /** RC 57.1-60.2: the dashcam replay, high in the windshield centre over the long hood */
  dashcam: (t) => { const x = wagonX(replayT(t)), z = L(1); return {p: [x + 1.25, 1.22, z], l: [x + 12, 0.95, z], fov: 74}; },
  /** RC 60.2-62.26: outside on the hood, looking back in through the windshield past the dashcam at the driver */
  dashin: (t) => { const x = wagonX(50), z = L(1), w = io(60.2, 62.26, t); return {p: [x + 0.8 - 0.06 * w, 1.22, z + 0.35], l: [x + 0.15, 1.05, z - 0.45], fov: 74}; },
  yard2: (t) => { const K: [number, number[], number[], number][] = [[38.7, [7.65, 1.3, 9.57], [4.05, 1.6, 2.57], 50], [39.4, [7.65, 1.32, 9.87], [4.15, 1.55, 2.67], 50], [40.5, [2.6, 1.4, 9.8], [8.0, 1.3, 6.0], 62],
      [41.7, [1.5, 1.45, 12.5], [7.67, 1.35, 6.0], 62], [43.7, [2.6, 1.45, 11.2], [7.3, 1.3, 5.74], 62]];
    let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], w = io(a[0], b[0], t), L = (x: number[], y: number[]) => x.map((v, k) => v + (y[k] - v) * w) as V3;
    return {p: L(a[1], b[1]), l: L(a[2], b[2]), fov: a[3] + (b[3] - a[3]) * w}; },
  /** RC 32.4-36.7 office: a dolly in and down from high across the desk (f972 wide, fitted on the photo column, sign, phone and head) to a medium close-up on the agent (f1030 fit, held from 33.85) */
  office: (t) => { const w = io(32.4, 33.85, t), L = (a: number[], b: number[]) => a.map((v, i) => v + (b[i] - v) * w) as V3;
    return {p: L([-0.341, 2.087, 4.659], [0.4, 1.35, 2.0]), l: L([0.331, 1.299, -1.205], [0.443, 1.077, -1.148]), fov: 30.1 + (36 - 30.1) * w}; },
};
const DEF: Cam = (t) => ({p: [redX(t) + 10, 1.4, L(0) + 4], l: [redX(t), 0.9, L(0)], fov: 45});
const mk = (name: string, t0: number, t1: number): Take => { const cam = CAMS[name] ?? DEF, N = Math.max(2, Math.round((t1 - t0) * 30)), P: V3[] = [], Ls: V3[] = [], FV: number[] = [];
  for (let i = 0; i <= N; i++) { const c = cam(Math.min(t1 - 1e-3, t0 + ((t1 - t0) * i) / N)); P.push(c.p); Ls.push(c.l); FV.push(c.fov); }
  return {name, why: 'RC shot-for-shot', keys: [K(t0, 'prop:scene', 'MS', 0, 0, FV[0], {path: {p: P, l: Ls, fov: FV, ease: 'lin'}, safe: false, smooth: 0, lead: 0, dur: 0.03, dof: 14, roll: cam(t0).roll ?? 0})]}; };
export const TAKES: Take[] = SHOTS.map(([n, t], i) => mk(n, t, i + 1 < SHOTS.length ? SHOTS[i + 1][1] : END_REAL));
export const KICKS: Kick[] = [{t: 3.0, a: 1.3, z: 0.03}, {t: 18.45, a: 0.8, z: 0.02}]; // the two crashes jolt the frame
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
/** the SUV-driver POV camera (4.85-7.0), for the dashboard rig locked to it */
export const povCam = (t: number) => CAMS.pov(t);
export const camOf = (name: string, t: number) => CAMS[name](t);
