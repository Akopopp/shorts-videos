// 15_world timeline: WORLD + LIGHT + CAMERA test of the RC world kit (corner store at night). No voice yet: 3 beats.
//   wide 0.0  slow low push from the door to the counter, the clerk talks      tv 2.8  whip pan to the jackpot TV
//   ticket 4.4  hard cut: macro insert on the lottery ticket on the counter (shallow focus)
export const FPS = 30;
export const CAPTION_STYLE = 'rc2';
export const WORDS: [string, number, number][] = [];
export const CAPS: [number, number][] = [];
export const SHOT_REAL: Record<string, number> = {wide: 0, tv: 2.8, ticket: 4.4};
export const SHOT_START: Record<string, number> = Object.fromEntries(Object.entries(SHOT_REAL).map(([k, v]) => [k, Math.round(v * 30)]));
export const END_REAL = 6.4;
export const OLD_TOTAL = Math.round(END_REAL * 30);
export const WORDS_REAL = WORDS;
export const VOICE_END = END_REAL;
export const WARP: [number, number][] = [[0, 0], [END_REAL, END_REAL]];
export const warp = (t: number) => t;
