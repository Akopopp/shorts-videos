// 25_rcroad timeline = RC "Why Drivers Started Filming The Road" (62.26 s), shot cuts measured on the RC frames.
// No voice / captions yet (world + cars + camera only).
export const FPS = 30;
export const CAPTION_STYLE = 'rc2';
export const WORDS: [string, number, number][] = [];
export const CAPS: [number, number][] = [];
export const SHOTS: [string, number][] = [['cabin', 0], ['pullout', 1.17], ['hwy', 1.5], ['hit', 3.333], ['pov', 4.85], ['shoulder', 7.0], ['house', 10.4], ['yard', 13.0],
  ['money', 15.3], ['trees', 16.2], ['teal', 18.0], ['dusk', 18.6], ['dusk3', 23.0], ['vault', 27.7], ['drive', 29.5], ['office', 32.4], ['pool', 36.7], ['yard2', 38.7],
  ['wagon', 43.7], ['rainpov', 46.8], ['incar', 50.0], ['dashface', 55.3], ['dashcam', 56.45], ['dashin', 60.2]];
export const END_REAL = 62.26;
export const SHOT_REAL: Record<string, number> = Object.fromEntries(SHOTS);
export const SHOT_START: Record<string, number> = Object.fromEntries(SHOTS.map(([n, t]) => [n, Math.round(t * FPS)]));
export const OLD_TOTAL = Math.round(END_REAL * FPS);
export const WORDS_REAL = WORDS;
export const VOICE_END = END_REAL;
export const WARP: [number, number][] = [[0, 0], [END_REAL, END_REAL]];
export const warp = (t: number) => t;
