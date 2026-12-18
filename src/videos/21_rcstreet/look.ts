// 21_rcstreet light: hard midday sun from the left-front, saturated blue sky, bright pale pavement (RC "Spike Effect" street).
import type {Tod} from '../../engine/look/look';
import type {MoodName, Practical} from '../../engine/look/premium';
export const TOD: [number, Tod][] = [[0, 'golden'], [1.17, 'day']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
export const MOOD = (_f: number) => 0;
export const GRADE: [number, MoodName][] = [[0, 'golden']];
export const PRACTICALS = (_f: number): Practical[] => [];
export const PFX = {dof: true, bloom: true, dust: false, grain: false};
