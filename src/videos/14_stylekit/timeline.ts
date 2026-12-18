// 14_stylekit timeline: no voice. 7 sheet PAGES of 30 frames; the still of each page = page start + 20 (STILL).
export const FPS = 30;
export const PAGES = ['turnMax', 'turnGus', 'turnMae', 'turnReed', 'faces', 'poses', 'cast'];
export const PAGE_F = 30;
export const WORDS: [string, number, number][] = [];
export const CAPS: [number, number][] = [];
export const SHOT_START: Record<string, number> = Object.fromEntries(PAGES.map((p, i) => [p, i * PAGE_F]));
export const OLD_TOTAL = PAGES.length * PAGE_F;
export const SHOT_REAL: Record<string, number> = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / 30]));
export const WORDS_REAL = WORDS;
export const END_REAL = OLD_TOTAL / 30;
export const VOICE_END = OLD_TOTAL / 30;
export const WARP: [number, number][] = [[0, 0], [VOICE_END, VOICE_END]];
export const warp = (t: number) => t;
/** the frame to render as the still of a page */
export const STILL = (page: string) => SHOT_START[page] + 20;


