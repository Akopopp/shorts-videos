// 19_rctrench timeline: ONE shot = RC "The Strangest Tree of World War I" 5.9-9.1 s (t 0 here = 5.9 there); caption words timed from it.
export const FPS = 30;
export const CAPTION_STYLE = 'rc2';
export const WORDS: [string, number, number][] = [["there's", 0.0, 0.1], ['a', 0.1, 0.3], ['strip', 0.3, 0.5], ['of', 0.5, 0.7], ['mud', 0.7, 1.0], ['where', 1.0, 1.2],
  ["nothing's", 1.2, 1.7], ['alive', 1.7, 2.1], ['except', 2.1, 2.4], ['one', 2.4, 2.8], ['dead', 2.8, 3.1], ['tree.', 3.1, 3.2]];  // card times read off the RC frames at 10 fps
export const CAPS: [number, number][] = [[0, 0], [1, 2], [3, 4], [5, 5], [6, 6], [7, 7], [8, 8], [9, 9], [10, 10], [11, 11]];
export const SHOT_REAL: Record<string, number> = {trench: 0};
export const SHOT_START: Record<string, number> = {trench: 0};
export const END_REAL = 3.2;
export const OLD_TOTAL = Math.round(END_REAL * 30);
export const WORDS_REAL = WORDS;
export const VOICE_END = END_REAL;
export const WARP: [number, number][] = [[0, 0], [END_REAL, END_REAL]];
export const warp = (t: number) => t;
