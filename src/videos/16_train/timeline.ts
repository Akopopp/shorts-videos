// 16_train timeline: ONE 10 s shot, no cuts. No voice yet (captions off).
import {END} from './motion';
export const FPS = 30;
export const CAPTION_STYLE = 'rc2';
export const WORDS: [string, number, number][] = [];
export const CAPS: [number, number][] = [];
export const SHOT_REAL: Record<string, number> = {one: 0};
export const SHOT_START: Record<string, number> = {one: 0};
export const END_REAL = END;
export const OLD_TOTAL = Math.round(END * 30);
export const WORDS_REAL = WORDS;
export const VOICE_END = END;
export const WARP: [number, number][] = [[0, 0], [END, END]];
export const warp = (t: number) => t;
