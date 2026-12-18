// 16_train camera: the whole Short is ONE take - a raw path sampled every 0.1 s from motion.camAtT (no solver, no cuts).
import {K, SAFE_DEFAULT, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {camAtT, END, type V3} from './motion';
SAFE_DEFAULT.on = false;
const N = Math.round(END * 10), P: V3[] = [], L: V3[] = [];
for (let i = 0; i <= N; i++) { const c = camAtT((i / N) * END); P.push(c.p); L.push(c.l); }
export const PROPS: Props = {scene: [[0, 2, 0], [10, 3, 4]]};
export const TAKES: Take[] = [{name: 'one', why: 'one continuous move: train arrives, driver waves, swing over the cab to the station, train stops, people step off',
  keys: [K(0, 'prop:scene', 'WS', 0, 0, 44, {fov1: 40, path: {p: P, l: L, ease: 'lin'}, safe: false, smooth: 0, lead: 0, dur: 0.03, dof: 6})]}];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
