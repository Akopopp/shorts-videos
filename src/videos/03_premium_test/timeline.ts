// premium test timeline (5 s)
export const FPS = 30;
export const OLD_TOTAL = 150;
export const WORDS: [string, number, number][] = [['Every', 0.1, 0.39], ['dollar', 0.39, 0.73], ['on', 0.73, 0.84], ['Earth', 0.84, 1.13], ['just', 1.28, 1.46], ['vanished...', 1.46, 1.96], ['and', 2.45, 2.66], ['this', 2.66, 2.93], ['grocer', 2.93, 3.34], ['got', 3.34, 3.55], ['rich.', 3.55, 3.89]];
export const CAPS: [number, number][] = [[0, 1], [2, 3], [4, 5], [6, 7], [8, 10]];
export const SHOT_START: Record<string, number> = {intro: 0};
export const SHOT_REAL: Record<string, number> = {intro: 0};
export const WORDS_REAL = WORDS;
export const END_REAL = 5.0;
export const VOICE_END = 4.0;
export const WARP: [number, number][] = [[0, 0], [5, 5]];
export const warp = (t: number) => t;
