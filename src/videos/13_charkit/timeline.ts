// 13_charkit timeline: no voice. Shots: 4 turnarounds (6 views x 8 f), 2 expression runs (10 faces x 10 f), the cast, a jiggle test.
export const FPS = 30;
export const WORDS: [string, number, number][] = [];
export const CAPS: [number, number][] = [];
export const SHOT_START: Record<string, number> = {nova: 0, bea: 48, otto: 96, remy: 144, exN: 192, exO: 292, cast: 392, jig: 422};
export const OLD_TOTAL = 482;
export const SHOT_REAL: Record<string, number> = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / 30]));
export const WORDS_REAL = WORDS;
export const END_REAL = OLD_TOTAL / 30;
export const VOICE_END = OLD_TOTAL / 30;
export const WARP: [number, number][] = [[0, 0], [VOICE_END, VOICE_END]];
export const warp = (t: number) => t;
