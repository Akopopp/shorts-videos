// 06_sun light story: noon -> blackout (Sun off, no Moon) -> noon. Street lamps / windows / headlights live in street.tsx.
import type {Tod} from '../../engine/look/look';
import {SHOT_REAL, KIND} from './timeline';
// v14: one entry per segment of the real cut (dark / streetN = blackout, park / space / orbit = day)
export const TOD: [number, Tod][] = Object.entries(SHOT_REAL).sort((a, b) => a[1] - b[1]).map(([n, t]) => [t, (KIND[n] === 'dark' || KIND[n] === 'streetN' ? 'blackout' : 'day') as Tod]);
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 3, 0] as [number, number, number], lampPt: [0, 3, 0] as [number, number, number], cool: [0, 3, 0] as [number, number, number], warm: [0, 3, 0] as [number, number, number]};
export const MOOD = (_f: number) => 0;


