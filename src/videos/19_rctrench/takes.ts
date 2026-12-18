// 19_rctrench camera, matched to RC 5.9-9.1: across the trench, eye level with the soldiers over the parapet, a near-still hold with a
// slow drift right (0-1.9 s), then a fast truck right + crane up over the bags to the dead tree (1.9-2.9 s, ease in-out), settle.
import {K, SAFE_DEFAULT, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import type {V3} from '../../engine/core/clock';
import {END_REAL} from './timeline';
SAFE_DEFAULT.on = false;
export const PROPS: Props = {scene: [[0, 2, 0], [2, 1, 2]]};
const io = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** the dead tree: placed so it already shows at frame right in the opening (RC), then the crane centres it */
export const TREE: V3 = [70, 0, -30];
export const CAM = (t: number): {p: V3; l: V3; fov: number} => {
  const d = Math.min(t, 1.85) / 1.85, k = io(1.85, 2.95, t), kl = io(1.85, 2.45, t), ku = io(2.3, 3.0, t);
  const p0: V3 = [-7.6 + 0.35 * d, 2.8, 5.7];
  // truck RIGHT along the trench first (the soldiers slide out of frame left), rising over the bags, then tilt to the tree
  const p: V3 = [p0[0] + (6.2 - p0[0]) * k, p0[1] + (3.0 - p0[1]) * io(2.0, 3.0, t), p0[2] + (4.4 - p0[2]) * k];
  const l0: V3 = [1.3 + 0.3 * d, 2.35, 0.0], lm: V3 = [12, 2.45, -3.0], l1: V3 = [TREE[0], 3.8, TREE[2]];   // near-level camera: horizon ~mid-frame like RC
  return {p, l: L3(L3(l0, lm, kl), l1, ku), fov: 42};
};
const N = Math.round(END_REAL * 30), P: V3[] = [], L: V3[] = [];
for (let i = 0; i <= N; i++) { const c = CAM((i / N) * END_REAL); P.push(c.p); L.push(c.l); }
export const TAKES: Take[] = [{name: 'trench', why: 'RC tree 5.9-9.1 shot-for-shot', keys: [K(0, 'prop:scene', 'MS', 0, 0, 42, {fov1: 42, path: {p: P, l: L, ease: 'lin'}, safe: false, smooth: 0, lead: 0, dur: 0.03, dof: 9})]}];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
