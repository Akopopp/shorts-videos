// 13_charkit cameras: still, straight-on studio framings (full figure for turnarounds, head-and-shoulders for faces).
import {K, SAFE_DEFAULT, type Take, type Kick, type Whip, type Flash, type Props, type Setup} from '../../engine/camera/takes_api';
import type {V3} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
export const ASPECT = 9 / 16;
SAFE_DEFAULT.on = false;
export const PROPS: Props = {};
const still = (t: number, sub: string[], p: V3, l: V3, fov: number): Setup =>
  K(t, sub, 'FS', 0, 0, fov, {path: {p: [p, [p[0], p[1], p[2] - 0.001]], l: [l, l], ease: 'lin'}, safe: false, smooth: 0, lead: 0, dur: 0.03});
export const FULL: [V3, V3, number] = [[0, 0.95, 3.5], [0, 0.9, 0], 38];
export const HEAD: [V3, V3, number] = [[0.04, 1.72, 2.3], [0, 1.56, 0], 30];
export const TAKES: Take[] = [
  ...['nova', 'bea', 'otto', 'remy'].map((w) => ({name: w, keys: [still(R[w], [w], ...FULL)]})),
  {name: 'exN', keys: [still(R.exN, ['nova'], ...HEAD)]},
  {name: 'exO', keys: [still(R.exO, ['otto'], ...HEAD)]},
  {name: 'cast', keys: [still(R.cast, ['nova', 'bea', 'otto', 'remy'], [0, 1.3, 9.6], [0, 1.05, 0], 30)]},
  {name: 'jig', keys: [still(R.jig, ['nova'], ...FULL)]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
