// TEMPLATE light story: [start seconds, 'day' | 'golden' | 'workshop'] and an optional practical-lit interior.
import type {Tod} from '../../engine/look/look';
export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
/** night mood 0..1 (0 = none) */
export const MOOD = (_f: number) => 0;

// ---- PREMIUM layer controls (engine/look/premium.tsx) ----
import type {MoodName, Practical} from '../../engine/look/premium';
/** mood timeline: [seconds, 'clean'|'day'|'golden'|'sunset'|'night'|'candle'|'cold'|'tense'] — blends over 1 s */
import {BEAT} from './timeline';
export const GRADE: [number, MoodName][] = [[0, 'clean'], [BEAT.sunset + 0.4, 'sunset']];   // time of day changes only when the story says 'by sunset'
/** extra point lights per frame (lamps, candles, fire): {p:[x,y,z], col, I, dist?, flicker?} */
export const PRACTICALS = (_f: number): Practical[] => [];
/** switches: depth of field, bloom glow, floating dust, film grain */
export const PFX = {dof: true, bloom: true, dust: false, grain: false};
