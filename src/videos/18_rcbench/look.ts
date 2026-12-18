// 18_rcbench light: RC mine side room - one warm overhead key behind-left of the cast (bright oval pool on the sand, long shadows
// toward the lens-right), a floor lantern, warm low fill. Measured on "How Mine Salting Worked" 35.7-38.6 s.
import type {Tod} from '../../engine/look/look';
import type {MoodName, Practical} from '../../engine/look/premium';
export const TOD: [number, Tod][] = [[0, 'golden']];
export const INTERIOR = {shots: ['bench'] as string[], centre: [0, 0] as [number, number], pool: [0.5, 0, 1.2] as [number, number, number],
  lamp: [-1.5, 3.6, -1.8] as [number, number, number], lampPt: [-1.5, 3.4, -1.8] as [number, number, number], cool: [2.0, 1.8, 2.5] as [number, number, number], warm: [0, 2.6, 0.5] as [number, number, number]};
export const MOOD = (_f: number) => 0;
export const GRADE: [number, MoodName][] = [[0, 'golden']];
export const PRACTICALS = (_f: number): Practical[] => [];
export const PFX = {dof: true, bloom: true, dust: true, grain: false};
