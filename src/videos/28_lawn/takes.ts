// 28_lawn camera (claude-animated-shorts grammar): 3 takes = 2 cuts (yard -> house via crossfade, night -> Sunday morning).
// Inside a take the camera never cuts: smootherstep glides (18-40 f), a slow constant push in the holds (0.1-0.3 %/f),
// a 0.6 %/f punch on the punch words, and the yard is one continuous move that follows Zain -> shovel -> detector -> dog -> pot.
import {K, SAFE_DEFAULT, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import type {V3} from '../../engine/core/clock';
import {END_REAL} from './timeline';
import {XV} from '../../engine/look/look';
SAFE_DEFAULT.on = false;
export const PROPS: Props = {scene: [[200, 0.5, 200], [0.2, 0.2, 0.2]]};
type E = 'io' | 'lin' | 'in' | 'out';
/** camera key: frame, position, look-at (= focus point), vertical fov, ease of the leg that ENDS at this key */
type CK = [number, V3, V3, number, E?];
const cl = (x: number) => Math.max(0, Math.min(1, x));
const ez = (e: E, u: number) => { u = cl(u); if (e === 'lin') return u; if (e === 'in') return u * u * (2 - u) * 0 + u * u; if (e === 'out') return 1 - (1 - u) * (1 - u);
  return u * u * u * (u * (u * 6 - 15) + 10); };
const A: CK[] = [
  // A1: low, just ahead of the mower, rising with him
  [0, [-5.8, 0.55, 8.6], [-6.0, 0.95, 4.6], 40],
  [48, [-5.7, 0.95, 9.8], [-6.0, 1.05, 6.4], 41, 'lin'],
  // A2: swing round to the street, the police car slides in with its lights
  [80, [-4.6, 1.55, 12.4], [-8.0, 1.0, 19.4], 46, 'io'],
  [104, [-4.7, 1.5, 12.7], [-7.8, 1.0, 19.2], 43, 'lin'],
  // A3: out to the driveway side: the officer walks in, the hand goes up, the mower keeps coming
  [134, [-2.4, 1.65, 15.6], [-5.9, 1.2, 12.7], 40, 'io'],
  [160, [-2.6, 1.6, 15.2], [-6.0, 1.2, 12.6], 38, 'lin'],
  [176, [-3.4, 1.5, 14.6], [-6.1, 1.3, 12.3], 32, 'io'],
  [214, [-3.55, 1.5, 14.45], [-6.1, 1.3, 12.2], 29, 'lin'],
  // A4: over the cop's shoulder, Franklin mows away from him
  [240, [-3.6, 1.5, 16.4], [-6.6, 1.2, 10.5], 38, 'io'],
  [262, [-3.65, 1.5, 16.5], [-6.6, 1.15, 10.0], 37, 'lin'],
  // A5: the coffee cop in his folding chair
  [290, [-3.0, 1.25, 17.4], [-3.7, 0.9, 14.75], 36, 'io'],
  [345, [-3.1, 1.22, 17.1], [-3.7, 0.92, 14.75], 31, 'lin'],
  [360, [-4.6, 3.4, 13.8], [-8.5, 1.1, 14.6], 46, 'io'],
  // A6: the petition down the row, ending on the dog
  [374, [-9.4, 1.6, 9.2], [-9.5, 1.05, 14.6], 50, 'io'],
  [406, [-9.5, 1.58, 9.4], [-9.6, 1.05, 14.6], 48, 'lin'],
  [432, [-10.6, 1.45, 10.6], [-11.1, 1.0, 14.7], 40, 'io'],
  [452, [-11.2, 1.0, 12.4], [-11.7, 0.6, 14.9], 32, 'io'],
  [480, [-11.25, 0.95, 12.5], [-11.75, 0.62, 14.9], 29, 'lin'],
  // A7: sweep over the lawn to the birdhouse, round to the front of the hidden lens and into it
  [508, [-9.6, 1.6, 3.2], [-12.0, 1.4, 0.2], 40, 'io'],
  [524, [-9.8, 1.7, -0.6], [-11.85, 1.6, -0.1], 38, 'io'],   // wide round the side of the birdhouse (was cutting through the fence)
  [540, [-12.7, 2.25, -1.9], [-11.78, 2.0, -0.37], 36, 'io'],   // on the lens axis, above Margaret's side fence (was behind it)
  [572, [-12.15, 1.98, -1.1], [-11.82, 2.02, -0.42], 26, 'in'],
];
// B: the hidden camera's own view (CCTV): high, fixed, a slow creep in + punches
const LENS: V3 = [-11.85, 2.0, -0.5], LOOKB: V3 = [-14.5, 1.45, -6.0];
const Bk: CK[] = [
  [573, LENS, LOOKB, 54],
  [930, [-11.9, 1.99, -0.6], LOOKB, 50, 'lin'],
  [960, [-11.9, 1.99, -0.6], [-14.6, 1.5, -6.4], 50, 'lin'],
  [1107, [-11.95, 1.98, -0.7], [-14.5, 1.5, -6.8], 47, 'lin'],
];
// C: morning. Margaret on her porch, the police by the car, the paper, the neighbours, Franklin
const Ck: CK[] = [
  [1108, [-16.6, 1.5, 4.6], [-18.2, 1.2, 0.6], 38],
  [1185, [-16.8, 1.5, 4.0], [-18.2, 1.25, 0.6], 34, 'lin'],
  [1212, [-10.6, 1.6, 11.2], [-9.2, 1.15, 17.3], 44, 'io'],
  [1240, [-10.5, 1.6, 11.5], [-9.1, 1.15, 17.3], 41, 'lin'],
  [1262, [-8.95, 1.55, 15.1], [-8.85, 1.66, 16.87], 26, 'io'],
  [1340, [-8.93, 1.58, 15.3], [-8.85, 1.66, 16.87], 21, 'lin'],
  [1366, [-13.8, 1.5, 10.8], [-13.65, 1.15, 14.6], 42, 'io'],
  [1440, [-13.8, 1.5, 11.2], [-13.65, 1.15, 14.6], 38, 'lin'],
  [1476, [-6.6, 1.45, 6.3], [-7.2, 1.3, 9.4], 36, 'io'],
  [1500, [-6.65, 1.45, 6.5], [-7.2, 1.35, 9.4], 30, 'lin'],
  [1531, [-6.7, 1.45, 6.7], [-7.2, 1.38, 9.4], 24, 'out'],
];
// F: forty years ago, the same porch
const Fk: CK[] = [
  [1532, [-18.0, 1.55, 5.0], [-18.2, 1.3, 1.1], 36],
  [1612, [-18.05, 1.55, 4.5], [-18.2, 1.3, 1.1], 32, 'lin'],
  [1637, [-17.3, 1.55, 5.0], [-17.6, 1.2, 2.6], 38, 'io'],
];
// D: tonight. Franklin in his lawn chair, her window, then up over both houses
const Dk: CK[] = [
  [1638, [-9.4, 1.25, 4.9], [-12.2, 0.85, 1.8], 42],
  [1676, [-9.6, 1.25, 4.7], [-12.2, 0.85, 1.8], 39, 'lin'],
  [1700, [-14.6, 1.6, 2.0], [-16.7, 1.45, -0.9], 30, 'io'],
  [1722, [-14.7, 1.6, 1.8], [-16.7, 1.45, -0.9], 27, 'lin'],
  [1790, [-7.0, 7.0, 15.5], [-13.5, 1.4, -1.0], 44, 'io'],
  [1812, [-6.8, 7.2, 15.9], [-13.5, 1.4, -1.0], 44, 'lin'],
];
function evalK(ks: CK[], f: number): {p: V3; l: V3; fov: number} {
  if (f <= ks[0][0]) return {p: ks[0][1], l: ks[0][2], fov: ks[0][3]};
  for (let i = 1; i < ks.length; i++) if (f <= ks[i][0]) { const a = ks[i - 1], b = ks[i], e = ez(b[4] ?? 'io', (f - a[0]) / (b[0] - a[0]));
    const L = (x: V3, y: V3): V3 => [x[0] + (y[0] - x[0]) * e, x[1] + (y[1] - x[1]) * e, x[2] + (y[2] - x[2]) * e];
    return {p: L(a[1], b[1]), l: L(a[2], b[2]), fov: a[3] + (b[3] - a[3]) * e}; }
  const k = ks[ks.length - 1]; return {p: k[1], l: k[2], fov: k[3]};
}
export const CUT_B = 573, CUT_C = 1108, CUT_F = 1532, CUT_D = 1638;
/** still-sheet test cameras (EXP=pcam=N): 1 = police car close 3/4 front, 2 = car side, 3 = house wide */
const PCAM: Record<number, {p: V3; l: V3; fov: number}> = {4: {p: [-9.6, 0.75, 4.6], l: [-10.55, 0.35, 3.3], fov: 42},1: {p: [-4.3, 1.05, 17.2], l: [-7.4, 0.75, 19.7], fov: 40}, 2: {p: [-7.0, 1.2, 15.4], l: [-7.6, 0.8, 19.6], fov: 44},
  3: {p: [-4.0, 1.7, 16.6], l: [-7.5, 2.2, 2.0], fov: 52}};
const camF0 = (f: number) => (f < CUT_B ? evalK(A, f) : f < CUT_C ? evalK(Bk, f) : f < CUT_F ? evalK(Ck, f) : f < CUT_D ? evalK(Fk, f) : evalK(Dk, f));
export const camF = (f: number) => { const k = XV('pcam', 0); return k && PCAM[k] ? PCAM[k] : camF0(f); };
const mk = (name: string, f0: number, f1: number, dof: number, minH = 0.35): Take => { const P: V3[] = [], Ls: V3[] = [], FV: number[] = [];
  for (let f = f0; f <= f1; f++) { const c = camF(f); P.push(c.p); Ls.push(c.l); FV.push(c.fov); }
  return {name, why: '28_lawn', keys: [K(f0 / 30, 'prop:scene', 'MS', 0, 0, FV[0], {path: {p: P, l: Ls, fov: FV, ease: 'lin'}, safe: false, smooth: 0, lead: 0, dur: 0.03, dof, minH} as never)]}; };
const END = Math.round(END_REAL * 30);
export const TAKES: Take[] = [mk('night', 0, CUT_B, 20), mk('cctv', CUT_B, CUT_C, 0, 0.12), mk('morning', CUT_C, CUT_F, 14), mk('flash', CUT_F, CUT_D, 14), mk('last', CUT_D, END + 1, 16)];
const kick = (f: number, a: number, z = 0.004): Kick => ({t: f / 30, a, z});
export const KICKS: Kick[] = [kick(38, 0.5), kick(86, 0.45), kick(173, 0.4), kick(319, 0.35), kick(466, 0.45), kick(934, 0.9, 0.008), kick(1010, 0.55), kick(1038, 0.5),
  kick(1066, 0.45), kick(1150, 0.3), kick(1333, 0.45), kick(1498, 0.4), kick(1595, 0.35), kick(1719, 0.3)];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [{t: CUT_B / 30, a: 0.55}, {t: 934 / 30, a: 0.45}, {t: CUT_C / 30, a: 0.5}, {t: CUT_F / 30, a: 0.9}, {t: CUT_D / 30, a: 0.7}];
