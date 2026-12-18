// 20_rcbell light: attic at night - the candle on the nightstand is the key (warm, flickering), a cool blue night fill through the
// window side, deep blue-violet shadows (RC night grade), warm highlights.
import type {Tod} from '../../engine/look/look';
import type {MoodName, Practical} from '../../engine/look/premium';
export const TOD: [number, Tod][] = [[0, 'golden']];
export const INTERIOR = {shots: ['bed'] as string[], centre: [0, -0.5] as [number, number], pool: [0.2, 0.6, -0.4] as [number, number, number],
  lamp: [-1.4, 2.6, 0.6] as [number, number, number], lampPt: [-0.95, 1.1, -0.9] as [number, number, number], cool: [1.6, 2.2, 1.8] as [number, number, number], warm: [-0.95, 1.1, -0.9] as [number, number, number]};
export const MOOD = (_f: number) => 0;
export const GRADE: [number, MoodName][] = [[0, 'golden']];
export const PRACTICALS = (_f: number): Practical[] => [];
export const PFX = {dof: true, bloom: true, dust: false, grain: false};
