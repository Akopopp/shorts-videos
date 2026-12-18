// 10_longyearbyen - Light story: polar night with the aurora for the whole short (switch a shot to 'polarday' for an overcast daytime beat).
import type {Tod} from '../../engine/look/look';

export const TOD: [number, Tod][] = [
  [0, 'polar'],
  // [24.0, 'polarday'],   // e.g. the scientists' shot in daylight (change on a cut)
];
/** no practical-lit interior in this video */
export const INTERIOR = {
  shots: [] as string[],
  centre: [0, 0] as [number, number],
  pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 3, 0] as [number, number, number],
  lampPt: [0, 3, 0] as [number, number, number],
  cool: [0, 3, 0] as [number, number, number],
  warm: [0, 3, 0] as [number, number, number],
};
/** the old grocery night-mood mix is off (Arctic presets are already night / overcast) */
export const MOOD = (_f: number) => 0;


