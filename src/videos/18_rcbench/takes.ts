// 18_rcbench camera, matched to the RC frames: eye-level wide (tall man full figure, listener behind-left) -> a fast push in ON the
// laugh (0.55-1.3 s, ease-out) to head-to-knees -> a slow creep while he talks.
import {K, SAFE_DEFAULT, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import type {V3} from '../../engine/core/clock';
import {END_REAL} from './timeline';
SAFE_DEFAULT.on = false;
export const PROPS: Props = {room: [[0, 1.2, 0], [2, 1.2, 2]]};
const sm = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return 1 - Math.pow(1 - u, 2.2); };
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const CAM = (t: number): {p: V3; l: V3} => {
  const k = sm(0.85, 1.4, t), c = Math.max(0, t - 1.4) / (END_REAL - 1.4);
  const p = L3(L3([0.2, 1.5, 5.65], [0.3, 1.4, 4.75], k), [0.32, 1.4, 4.6], c * (k > 0.99 ? 1 : 0));
  const l = L3([0.3, 1.05, 0.55], [0.12, 1.18, 0.55], k);   // RC drifts LEFT slightly (subjects slide right)
  return {p, l};
};
const N = Math.round(END_REAL * 30), P: V3[] = [], L: V3[] = [];
for (let i = 0; i <= N; i++) { const c = CAM((i / N) * END_REAL); P.push(c.p); L.push(c.l); }
export const TAKES: Take[] = [{name: 'bench', why: 'RC 35.7-38.6 shot-for-shot', keys: [K(0, 'prop:room', 'MS', 0, 0, 40, {fov1: 40, path: {p: P, l: L, ease: 'lin'}, safe: false, smooth: 0, lead: 0, dur: 0.03, dof: 8})]}];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
