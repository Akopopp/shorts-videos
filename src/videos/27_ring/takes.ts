// 27_ring camera (claude-animated-shorts grammar): 3 takes = 2 cuts (yard -> house via crossfade, night -> Sunday morning).
// Inside a take the camera never cuts: smootherstep glides (18-40 f), a slow constant push in the holds (0.1-0.3 %/f),
// a 0.6 %/f punch on the punch words, and the yard is one continuous move that follows Zain -> shovel -> detector -> dog -> pot.
import {K, SAFE_DEFAULT, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import type {V3} from '../../engine/core/clock';
import {END_REAL} from './timeline';
SAFE_DEFAULT.on = false;
export const PROPS: Props = {scene: [[200, 0.5, 200], [0.2, 0.2, 0.2]]};
type E = 'io' | 'lin' | 'in' | 'out';
/** camera key: frame, position, look-at (= focus point), vertical fov, ease of the leg that ENDS at this key */
type CK = [number, V3, V3, number, E?];
const cl = (x: number) => Math.max(0, Math.min(1, x));
const ez = (e: E, u: number) => { u = cl(u); if (e === 'lin') return u; if (e === 'in') return u * u * (2 - u) * 0 + u * u; if (e === 'out') return 1 - (1 - u) * (1 - u);
  return u * u * u * (u * (u * 6 - 15) + 10); };
const A: CK[] = [
  [0, [2.62, 1.5, 1.5], [1.95, 1.32, 0.05], 44],
  [10, [2.62, 1.5, 1.47], [1.95, 1.32, 0.05], 43.4],
  [33, [3.15, 1.5, 2.55], [1.9, 1.28, 0.0], 38, 'io'],
  [150, [3.1, 1.5, 2.45], [1.88, 1.3, 0.0], 34.5, 'lin'],
  [164, [3.25, 1.52, 2.35], [1.55, 1.3, -0.2], 36, 'io'],
  [194, [3.25, 1.52, 2.33], [1.55, 1.3, -0.2], 41, 'lin'],
  [204, [3.1, 1.5, 2.4], [1.9, 1.32, 0.0], 33.0, 'io'],
  [213, [3.1, 1.5, 2.4], [1.9, 1.32, 0.0], 32.8, 'lin'],
  [223, [3.1, 1.5, 2.4], [1.9, 1.36, 0.0], 31.0, 'out'],
  [244, [3.1, 1.5, 2.4], [1.9, 1.36, 0.0], 30.6, 'lin'],
];
const Bk: CK[] = [
  // the room: a wide from just inside the door, slow push
  [233, [2.0, 1.4, -3.1], [2.95, 1.2, -5.9], 60],
  [250, [2.0, 1.4, -3.12], [2.9, 1.2, -5.9], 59, 'lin'],
  [272, [2.0, 1.4, -3.15], [2.3, 1.15, -6.1], 58, 'io'],
  [292, [2.0, 1.4, -3.17], [2.35, 1.15, -6.1], 57.5, 'lin'],
  [304, [2.05, 1.4, -3.2], [2.9, 1.2, -5.8], 57, 'io'],
  [320, [1.9, 1.4, -3.2], [2.7, 1.15, -5.6], 55, 'lin'],
  // he runs at the lens: the camera backs out through the door ahead of him and swings to the filter
  [327, [0.66, 1.62, -3.25], [2.2, 1.2, -4.7], 54, 'io'],
  [336, [0.6, 1.55, -1.2], [1.4, 1.15, -4.0], 55, 'in'],
  [342, [0.5, 1.5, 0.2], [0.62, 1.0, -3.3], 52, 'lin'],
  [354, [0.25, 1.68, 0.1], [1.4, 0.95, -2.1], 46, 'out'],
  [372, [0.4, 1.55, -0.3], [1.5, 1.3, -2.1], 46, 'io'],
  [376, [0.4, 1.55, -0.3], [1.5, 1.33, -2.1], 45.5, 'lin'],
  [386, [0.4, 1.55, -0.3], [1.48, 1.36, -2.08], 43.5, 'out'],
  [404, [0.42, 1.55, -0.3], [1.7, 1.3, -2.1], 48, 'lin'],
  // pan with him to the shovel, then crane up over the lawn
  [422, [1.05, 1.5, -0.1], [2.7, 1.0, -2.2], 46, 'io'],
  [458, [1.5, 2.15, 1.8], [4.5, 0.5, 0.1], 54, 'io'],
  [478, [1.8, 2.15, 2.7], [4.8, 0.5, 1.0], 54, 'lin'],
  [498, [2.8, 2.15, 2.8], [5.8, 0.5, 1.1], 53.5, 'lin'],
  [512, [2.4, 2.15, 3.0], [5.4, 0.55, 1.8], 53, 'lin'],
  [522, [1.9, 2.15, 2.9], [4.9, 0.55, 1.2], 52.5, 'lin'],
  [544, [2.7, 1.95, 2.5], [5.25, 0.95, 0.95], 42, 'io'],
  [560, [2.75, 1.93, 2.45], [5.25, 0.98, 0.95], 41, 'lin'],
  // down to him and over to the detector
  [600, [5.75, 1.95, 2.55], [7.0, 0.95, -1.2], 42, 'io'],
  [616, [5.75, 1.9, 2.5], [6.95, 0.85, -1.1], 41.2, 'lin'],
  [700, [5.0, 1.75, 3.15], [6.05, 0.75, 0.05], 41, 'io'],
  [730, [5.15, 1.6, 2.65], [5.98, 1.2, 0.1], 36.5, 'io'],
  [740, [5.15, 1.6, 2.65], [5.98, 1.22, 0.1], 36.0, 'lin'],
  // the bench, 2 AM
  [772, [5.45, 1.22, 2.55], [6.0, 0.86, -0.4], 40, 'io'],
  [836, [5.45, 1.22, 2.5], [6.0, 0.84, -0.4], 37.2, 'lin'],
  [852, [5.2, 1.25, 2.6], [5.6, 0.75, -0.9], 40.5, 'io'],
  [884, [5.55, 1.24, 2.5], [6.3, 0.75, -1.0], 40, 'lin'],
  [896, [5.55, 1.24, 2.45], [6.05, 0.9, -0.5], 36.5, 'io'],
  [906, [5.55, 1.3, 2.45], [6.05, 1.0, -0.5], 40, 'io'],
  [924, [6.3, 1.3, 2.2], [6.6, 0.95, -0.7], 44, 'io'],
  // follow him to the shed and swing low round him, under the shed floor (behind the stash)
  [940, [7.1, 1.25, 1.85], [7.2, 0.85, -0.9], 46, 'io'],
  [968, [9.35, 0.55, -0.3], [7.5, 0.7, -0.95], 44, 'io'],
  [990, [9.8, 0.8, 1.6], [7.65, 0.72, -1.2], 47, 'io'],
  [1088, [9.7, 0.78, 1.45], [7.65, 0.72, -1.2], 44, 'lin'],
  [1118, [9.45, 0.8, 1.15], [7.5, 0.82, -1.0], 40, 'io'],
  [1127, [9.45, 0.8, 1.15], [7.5, 0.84, -1.0], 39.6, 'lin'],
  [1137, [9.45, 0.8, 1.15], [7.5, 0.86, -1.0], 37.4, 'out'],
  [1160, [9.43, 0.8, 1.13], [7.5, 0.88, -1.0], 37, 'lin'],
  // out from under the shed and up: 4 AM
  [1180, [9.0, 1.0, 1.2], [7.45, 1.05, -0.92], 44, 'io'],
  [1205, [8.15, 1.35, 1.45], [7.4, 1.2, -0.9], 40, 'io'],
  [1262, [8.12, 1.35, 1.35], [7.4, 1.2, -0.9], 37.5, 'lin'],
  [1272, [8.12, 1.35, 1.35], [7.4, 1.22, -0.9], 36.4, 'out'],
  [1300, [8.5, 1.45, 1.75], [7.25, 1.1, -0.9], 44, 'io'],
  [1360, [8.5, 1.5, 1.8], [7.2, 1.2, -0.9], 45, 'io'],
  // the dog runs for the flower pot: follow, pan left and pull back, arrive on the pot
  [1380, [7.6, 1.5, 2.9], [6.6, 0.7, -0.5], 48, 'io'],
  [1404, [4.2, 1.6, 4.4], [2.6, 0.5, 0.8], 46, 'lin'],
  [1430, [1.9, 1.4, 3.2], [-0.05, 0.35, 1.7], 42, 'out'],
  [1470, [1.6, 1.2, 2.9], [0.0, 0.3, 1.8], 39, 'lin'],
  // "And there it was": dive to the ring in the dug soil
  [1494, [0.45, 0.62, 2.5], [0.3, 0.085, 2.12], 34, 'io'],
  [1519, [0.44, 0.6, 2.46], [0.3, 0.085, 2.12], 31, 'lin'],
];
const Ck: CK[] = [
  [1519, [1.3, 1.45, 3.7], [1.7, 1.1, -0.6], 44],
  [1572, [1.32, 1.45, 3.6], [1.7, 1.1, -0.6], 41.5, 'lin'],
  [1600, [0.9, 1.5, 2.6], [1.9, 1.45, 0.3], 30, 'io'],
  [1622, [0.92, 1.5, 2.55], [1.9, 1.45, 0.3], 29.2, 'lin'],
  [1640, [0.35, 1.42, 4.3], [1.62, 1.1, -0.25], 40, 'io'],
  [1680, [0.37, 1.42, 4.2], [1.62, 1.1, -0.25], 38.5, 'lin'],
];
function evalK(ks: CK[], f: number): {p: V3; l: V3; fov: number} {
  if (f <= ks[0][0]) return {p: ks[0][1], l: ks[0][2], fov: ks[0][3]};
  for (let i = 1; i < ks.length; i++) if (f <= ks[i][0]) { const a = ks[i - 1], b = ks[i], e = ez(b[4] ?? 'io', (f - a[0]) / (b[0] - a[0]));
    const L = (x: V3, y: V3): V3 => [x[0] + (y[0] - x[0]) * e, x[1] + (y[1] - x[1]) * e, x[2] + (y[2] - x[2]) * e];
    return {p: L(a[1], b[1]), l: L(a[2], b[2]), fov: a[3] + (b[3] - a[3]) * e}; }
  const k = ks[ks.length - 1]; return {p: k[1], l: k[2], fov: k[3]};
}
export const CUT1 = 233, CUT2 = 1519;
/** EXP 'A_EXT': segment A keeps running past the cut (for the crossfade tail rendered separately) */
const AEXT = typeof process !== 'undefined' && (process.env?.EXP ?? '').includes('A_EXT');
export const camF = (f: number) => (f < CUT1 || (AEXT && f < CUT1 + 12) ? evalK(A, f) : f < CUT2 ? evalK(Bk, f) : evalK(Ck, f));
const mk = (name: string, f0: number, f1: number, dof: number, minH = 0.35): Take => { const P: V3[] = [], Ls: V3[] = [], FV: number[] = [];
  for (let f = f0; f <= f1; f++) { const c = camF(f); P.push(c.p); Ls.push(c.l); FV.push(c.fov); }
  return {name, why: '27_ring', keys: [K(f0 / 30, 'prop:scene', 'MS', 0, 0, FV[0], {path: {p: P, l: Ls, fov: FV, ease: 'lin'}, safe: false, smooth: 0, lead: 0, dur: 0.03, dof, minH} as never)]}; };
const END = Math.round(END_REAL * 30);
export const TAKES: Take[] = [mk('night', 0, CUT1, 22), mk('house', CUT1, CUT2, 16, 0.12), mk('morning', CUT2, END + 1, 12)];
const kick = (f: number, a: number, z = 0.004): Kick => ({t: f / 30, a, z});
export const KICKS: Kick[] = [kick(9, 0.55), kick(241, 0.4), kick(282, 0.6), kick(306, 0.45), kick(359, 0.5),
  ...[444, 452, 460, 468, 476, 492, 500, 508, 516].map((f) => kick(f, 0.45, 0.002)), kick(1267, 0.3), kick(1484, 0.35)];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
