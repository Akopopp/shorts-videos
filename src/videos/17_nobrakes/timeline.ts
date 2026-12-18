// 17_nobrakes timeline: 14 shots, no voice yet; hook captions (rc2 trending style).
import {END, SHOTS} from './motion';
export const FPS = 30;
export const CAPTION_STYLE = 'rc2';
export const WORDS: [string, number, number][] = [
  ['THIS', 0.12, 0.42], ['TRAIN', 0.42, 0.8], ['HAS', 0.8, 1.05], ['NO', 1.05, 1.4], ['BRAKES', 1.4, 2.3],
  ['AND', 9.35, 9.55], ['A', 9.55, 9.65], ['KID', 9.65, 10.0], ['IS', 10.0, 10.2], ['ON', 10.2, 10.4], ['THE', 10.4, 10.55], ['TRACK', 10.55, 11.1],
  ['HE', 17.35, 17.55], ["CAN'T", 17.55, 17.95], ['MOVE', 17.95, 18.8]];
/** ONE word on screen at a time */
export const CAPS: [number, number][] = WORDS.map((_, i) => [i, i] as [number, number]);
export const SHOT_REAL: Record<string, number> = Object.fromEntries(SHOTS.map(([n, t]) => [n, t]));
export const SHOT_START: Record<string, number> = Object.fromEntries(SHOTS.map(([n, t]) => [n, Math.round(t * 30)]));
export const END_REAL = END;
export const OLD_TOTAL = Math.round(END * 30);
export const WORDS_REAL = WORDS;
export const VOICE_END = END;
export const WARP: [number, number][] = [[0, 0], [END, END]];
export const warp = (t: number) => t;
