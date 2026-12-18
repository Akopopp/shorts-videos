// 12_lottery light story (RC: light follows story time). Print room by day = late-afternoon GOLDEN (west windows key, warm hanging lamps,
// cool fill). s8-s10 + s18 = the QUIK STOP store (x = -100): golden day outside + cool fluorescent practicals. s6, s11, s12 = dusk street.
// s13-s16 = DRAW NIGHT in the print room: moonlit blue (polar rig = cool moon key) + one warm lamp + the TV glow. s17 = next morning, golden.
import type {Tod} from '../../engine/look/look';
import type {MoodName, Practical} from '../../engine/look/premium';
import {SHOT_REAL as R} from './timeline';
import {shotAt} from '../../engine/core/clock';

export const TOD: [number, Tod][] = [[0, 'day'], [R.s12, 'golden'], [R.s14, 'polar']];
export const NIGHT = ['s14', 's16', 's17'];
export const STORE = ['s8'];
export const INTERIOR = {shots: ['s2', 's5', 's14', 's16', 's17'] as string[], centre: [0, -1] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0.5, 3.3, 1.4] as [number, number, number], lampPt: [0.3, 2.95, 0.5] as [number, number, number], cool: [3.2, 2.6, 3.4] as [number, number, number],
  warm: [-4.2, 2.4, -0.5] as [number, number, number]};
export const MOOD = (_f: number) => 0;
export const GRADE: [number, MoodName][] = [[0, 'clean'], [R.s12, 'sunset'], [R.s14, 'night']];
/** hanging lamps over the print tables and the hero spot (same spots as set.tsx LAMPS) */
export const LAMP_SPOTS: [number, number, number][] = [[-2.4, 3.0, -3.6], [0.6, 3.0, -3.8], [3.4, 3.0, -3.4], [0.3, 3.0, 0.6], [4.2, 3.0, -1.2]];
/** store fluorescent panels (store origin x = -100) */
export const STORE_LIGHTS_P: [number, number, number][] = [[-101.6, 2.9, -0.6], [-98.4, 2.9, -0.6], [-100, 2.9, 1.6]];
export const PRACTICALS = (f: number): Practical[] => {
  const s = shotAt(f).name;
  if (STORE.includes(s)) return STORE_LIGHTS_P.map((p) => ({p, col: '#e6f0ff', I: 7, dist: 7}));
  if (NIGHT.includes(s)) return [{p: [0.3, 2.7, 0.6], col: '#ffc98a', I: 7, dist: 5.5}, {p: [0.6, 1.4, -3.2], col: '#6aa0ff', I: 6, dist: 4}];
  if (s === 's12') return [];
  return LAMP_SPOTS.map((p) => ({p: [p[0], p[1] - 0.25, p[2]], col: '#ffc98a', I: 5, dist: 6}));
};
export const PFX = {dof: true, bloom: true, dust: true, grain: false};
