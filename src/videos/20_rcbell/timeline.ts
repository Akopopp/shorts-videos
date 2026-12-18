// 20_rcbell timeline: ONE shot = RC "What the Grave Bell Really Meant" 13.4-15.2 s (t 0 here = 13.4 there); caption words timed from it.
export const FPS = 30;
export const CAPTION_STYLE = 'rc2';
export const WORDS: [string, number, number][] = [['door', 0.0, 0.2], ['decides', 0.2, 0.67], ["it's", 0.67, 0.83], ['probably', 0.83, 1.33], ['the', 1.33, 1.45], ['wind.', 1.45, 1.8]];
export const CAPS: [number, number][] = [[0, 0], [1, 1], [2, 2], [3, 3], [4, 5]];
export const SHOT_REAL: Record<string, number> = {bed: 0};
export const SHOT_START: Record<string, number> = {bed: 0};
export const END_REAL = 1.8;
export const OLD_TOTAL = Math.round(END_REAL * 30);
export const WORDS_REAL = WORDS;
export const VOICE_END = END_REAL;
export const WARP: [number, number][] = [[0, 0], [END_REAL, END_REAL]];
export const warp = (t: number) => t;
