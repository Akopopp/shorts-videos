// 26_zaintest camera (RC grammar): still 10 f, a ~23 f lateral glide, hold, a 35 f push (+22 %), a 0.6 %/f punch on the shock, hold.
import {K, SAFE_DEFAULT, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import type {V3} from '../../engine/core/clock';
import {END_REAL} from './timeline';
SAFE_DEFAULT.on = false;
export const PROPS: Props = {scene: [[1.5, 0.8, 0.0], [1, 1, 1]]};
const io = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const L3 = (a: V3, b: V3, w: number): V3 => [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w];
export const camAtF = (f: number) => {
  const g = io(10, 33, f), push = io(75, 110, f), punch = Math.max(0, Math.min(10, f - 113));
  const p = L3([1.78, 1.25, 3.2], [1.9, 1.25, 3.1], g), l = L3([1.95, 1.2, 0.0], [1.98, 1.2, 0.0], g); l[1] += 0.1 * push;
  const fov = 38 / (1 + 0.12 * push) / Math.pow(1.004, punch);
  return {p, l, fov};
};
const mk = (name: string, t0: number, t1: number): Take => { const N = Math.round((t1 - t0) * 30), P: V3[] = [], Ls: V3[] = [], FV: number[] = [];
  for (let i = 0; i <= N; i++) { const c = camAtF(Math.min(N - 1, i)); P.push(c.p); Ls.push(c.l); FV.push(c.fov); }
  return {name, why: 'Zain3D test', keys: [K(t0, 'prop:scene', 'MS', 0, 0, FV[0], {path: {p: P, l: Ls, fov: FV, ease: 'lin'}, safe: false, smooth: 0, lead: 0, dur: 0.03, dof: 24})]}; };
export const TAKES: Take[] = [mk('pool', 0, END_REAL)];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
