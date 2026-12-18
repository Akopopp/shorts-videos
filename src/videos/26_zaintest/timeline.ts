// 26_zaintest: 5 s test shot, Zain with a real 3D body by the pool at night (no voice).
export const FPS = 30;
export const CAPTION_STYLE = 'rc2';
export const WORDS: [string, number, number][] = [];
export const CAPS: [number, number][] = [];
export const SHOTS: [string, number][] = [['pool', 0]];
export const END_REAL = 5.0;
export const SHOT_REAL: Record<string, number> = Object.fromEntries(SHOTS);
export const SHOT_START: Record<string, number> = Object.fromEntries(SHOTS.map(([n, t]) => [n, Math.round(t * FPS)]));
export const OLD_TOTAL = Math.round(END_REAL * FPS);
export const WORDS_REAL = WORDS;
export const VOICE_END = END_REAL;
export const WARP: [number, number][] = [[0, 0], [END_REAL, END_REAL]];
export const warp = (t: number) => t;
