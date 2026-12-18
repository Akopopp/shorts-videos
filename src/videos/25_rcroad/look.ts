// 25_rcroad light: world A = hard high sun from behind the shot-3 camera (+x, +z), saturated blue sky, light asphalt.
import type {Tod} from '../../engine/look/look';
import type {MoodName, Practical} from '../../engine/look/premium';
/** 'day' is used as the RC DUSK slot (19.3-27.7 s): see set.tsx */
export const TOD: [number, Tod][] = [[0, 'golden'], [16.2, 'workshop'], [18.6, 'day'], [27.7, 'indoor'], [32.4, 'workshop'], [36.7, 'indoor'], [43.7, 'polarday']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
export const MOOD = (_f: number) => 0;
export const GRADE: [number, MoodName][] = [[0, 'golden']];
export const PRACTICALS = (_f: number): Practical[] => [];
export const PFX = {dof: true, bloom: true, dust: false, grain: false};
