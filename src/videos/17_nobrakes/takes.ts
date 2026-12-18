// 17_nobrakes camera: one TAKE per shot, each a raw path sampled every frame from motion.ts CAMS (cuts between takes, whips on 3 of them).
import {K, SAFE_DEFAULT, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {camAtT, SHOTS, END, type V3} from './motion';
SAFE_DEFAULT.on = false;
export const PROPS: Props = {scene: [[0, 2, 0], [10, 3, 4]]};
const DOF: Record<string, number> = {lever: 10, sparks: 14, hankwave: 8, crowd: 7, ball: 10, aisle: 8, doc: 12, coming: 9, pipsees: 11, crank: 9, scream: 8, save: 7, slide: 9, end: 12};
export const TAKES: Take[] = SHOTS.map(([name, t0], i) => {
  const t1 = i + 1 < SHOTS.length ? SHOTS[i + 1][1] : END, N = Math.max(2, Math.round((t1 - t0) * 30)), P: V3[] = [], L: V3[] = [];
  for (let j = 0; j <= N; j++) { const c = camAtT(Math.min(t1 - 1e-4, t0 + ((t1 - t0) * j) / N)); P.push(c.p); L.push(c.l); }
  const f0 = camAtT(t0).fov, f1 = camAtT(t1 - 1e-4).fov;
  return {name, why: 'raw path ' + name, keys: [K(t0, 'prop:scene', 'MS', 0, 0, f0, {fov1: f1, path: {p: P, l: L, ease: 'lin'}, safe: false, smooth: 0, lead: 0, dur: 0.03, dof: DOF[name]})]};
});
export const KICKS: Kick[] = [{t: 2.4, a: 1.0, z: 0.02}, {t: 4.4, a: 0.6, z: 0}, {t: 19.95, a: 1.1, z: 0.02}, {t: 22.88, a: 1.5, z: 0.04}, {t: 23.35, a: 1.0, z: 0}];
export const WHIPS: Whip[] = [{t: 6.8, s: 1}, {t: 15.4, s: -1}, {t: 20.8, s: 1}];
export const FLASHES: Flash[] = [];
