// 14_stylekit cameras: one still, straight-on framing per sheet page (9:16), computed from layout.FRAMES.
import {K, SAFE_DEFAULT, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import type {V3} from '../../engine/core/clock';
import {SHOT_REAL as R, PAGES} from './timeline';
import {FRAMES} from './layout';
export const ASPECT = 9 / 16;
SAFE_DEFAULT.on = false;
export const FOV = 30;
const TF = Math.tan((FOV * Math.PI) / 360);
/** camera position / look point of a page: the frame height fits both the figures' height and their width (9:16) + 6 % margin */
export function pageCam(name: string) {
  const F = FRAMES[name], H = Math.max(F.ytop - F.ybot, (2 * F.half) / ASPECT) * 1.06, cy = (F.ytop + F.ybot) / 2, d = H / 2 / TF;
  return {p: [0, cy, F.zc + d] as V3, l: [0, cy, F.zc] as V3, F};
}
export const PROPS: Props = Object.fromEntries(PAGES.map((n) => { const c = pageCam(n); return [n, [c.l, [c.F.half * 0.6, (c.F.ytop - c.F.ybot) * 0.3, 0.3] as V3]]; }));
export const TAKES: Take[] = PAGES.map((n) => { const c = pageCam(n);
  return {name: n, keys: [K(R[n], 'prop:' + n, 'FS', 0, 0, FOV, {path: {p: [c.p, [c.p[0], c.p[1], c.p[2] - 0.001]], l: [c.l, c.l], ease: 'lin'}, safe: false, smooth: 0, lead: 0, dur: 0.03})]}; });
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];


