// 21_rcstreet camera, matched to RC spike 28.0-30.6: (1) YELL - eye level two-shot on the pavement, the teal facade receding right,
// the street + far blocks left, a slow push; HARD CUT -> (2) WINDOW - low, slightly dutch, through the railing at the official in the
// open window, a slow push then a pull back + drop at the end.
import {K, SAFE_DEFAULT, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import type {V3} from '../../engine/core/clock';
import {STREET} from '../../engine/kits/rcworld/street';
SAFE_DEFAULT.on = false;
export const PROPS: Props = {scene: [[2, 1.2, 1.4], [2, 1, 2]]};
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const io = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const W = STREET.win;
export const CAM = (t: number): {p: V3; l: V3} => {
  if (t < 1.17) { const k = t / 1.17; return {p: L3([9.6, 1.1, 4.96], [9.33, 1.1, 4.8], k), l: L3([5.163, 1.55, 2.249], [5.163, 1.56, 2.249], k)}; }
  const k = (t - 1.17) / (2.6 - 1.17), b = io(2.2, 2.6, t);
  return {p: L3(L3([W.x + 1.4, 2.1, 4.0], [W.x + 1.25, 2.12, 3.75], k), [W.x + 2.6, 2.05, 4.7], b), l: L3(L3([W.x, 2.3, 0], [W.x - 0.05, 2.3, 0], k), [W.x + 0.25, 1.9, 0], b)};
};
/** vertical fov per take: the window shot is a wide lens close to the wall (strong perspective, RC 29.2 s) */
const FOV: Record<string, number> = {yell: 40, window: 52};
const mk = (name: string, t0: number, t1: number): Take => { const N = Math.round((t1 - t0) * 30), P: V3[] = [], L: V3[] = [];
  for (let i = 0; i <= N; i++) { const c = CAM(Math.min(t1 - 1e-3, t0 + ((t1 - t0) * i) / N)); P.push(c.p); L.push(c.l); }
  return {name, why: 'RC spike shot-for-shot', keys: [K(t0, 'prop:scene', 'MS', 0, 0, FOV[name], {fov1: FOV[name], path: {p: P, l: L, ease: 'lin'}, safe: false, smooth: 0, lead: 0, dur: 0.03, dof: 9, roll: name === 'window' ? -5 : 0})]}; };
export const TAKES: Take[] = [mk('yell', 0, 1.17), mk('window', 1.17, 2.6)];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
