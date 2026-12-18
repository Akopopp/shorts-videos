// 18_rcbench timeline: ONE shot = RC "How Mine Salting Worked" 35.7-38.6 s (t 0 here = 35.7 there). Caption words timed like the reference.
export const FPS = 30;
export const CAPTION_STYLE = 'rc2';
export const WORDS: [string, number, number][] = [['the', 0.0, 0.15], ['rich', 0.15, 0.3], ['guy', 0.3, 0.6], ['just', 0.6, 0.9], ['laughs.', 0.9, 1.5],
  ['Why', 1.5, 1.7], ['would', 1.7, 1.9], ['anyone', 1.9, 2.3], ['shoot', 2.3, 2.6], ['gold', 2.6, 2.9]];  // card times read off the RC frames at 10 fps
export const CAPS: [number, number][] = [[0, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 7], [8, 8], [9, 9]];
export const SHOT_REAL: Record<string, number> = {bench: 0};
export const SHOT_START: Record<string, number> = {bench: 0};
export const END_REAL = 2.9;
export const OLD_TOTAL = Math.round(END_REAL * 30);
export const WORDS_REAL = WORDS;
export const VOICE_END = END_REAL;
export const WARP: [number, number][] = [[0, 0], [END_REAL, END_REAL]];
export const warp = (t: number) => t;
