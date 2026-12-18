// 05_motion_test timeline (10 s, 300 frames at 30 fps, silent motion showcase)
export const FPS = 30;
export const OLD_TOTAL = 300;
export const WORDS: [string, number, number][] = [];
export const CAPS: [number, number][] = [];
export const SHOT_START: Record<string, number> = {main: 0};
export const SHOT_REAL: Record<string, number> = {main: 0};
export const WORDS_REAL = WORDS;
export const END_REAL = 10.0;
export const VOICE_END = 10.0;
export const WARP: [number, number][] = [[0, 0], [10, 10]];
export const warp = (t: number) => t;
