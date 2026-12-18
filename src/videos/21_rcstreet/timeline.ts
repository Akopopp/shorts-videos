// 21_rcstreet timeline: TWO shots = RC "The Spike Effect" 28.0-30.6 s (t 0 here = 28.0 there), hard cut at 1.17 s like the reference.
export const FPS = 30;
export const CAPTION_STYLE = 'rc2';
export const WORDS: [string, number, number][] = [['Are', 0.0, 0.35], ['you', 0.35, 0.6], ['insane?', 0.6, 1.0], ['And', 1.0, 1.17], ['he', 1.17, 1.3], ['just', 1.3, 1.47],
  ['says,', 1.47, 1.87], ['Give', 1.87, 2.02], ['it', 2.02, 2.12], ['a', 2.12, 2.2], ['month.', 2.2, 2.5], ['But', 2.5, 2.6]];
// card changes measured on the RC frames (caption-band diff): 1.00 And, 1.167 he just, 1.467 says, 1.867 Give it a month. 2.50 But
export const CAPS: [number, number][] = [[0, 2], [3, 3], [4, 5], [6, 6], [7, 10], [11, 11]];
export const SHOT_REAL: Record<string, number> = {yell: 0, window: 1.17};
export const SHOT_START: Record<string, number> = {yell: 0, window: 35};
export const END_REAL = 2.6;
export const OLD_TOTAL = Math.round(END_REAL * 30);
export const WORDS_REAL = WORDS;
export const VOICE_END = END_REAL;
export const WARP: [number, number][] = [[0, 0], [END_REAL, END_REAL]];
export const warp = (t: number) => t;
