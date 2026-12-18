// 12_lottery - "He bought every lottery ticket" (Stefan Mandel, Virginia 1992). Full 29.6 s script, placeholder word timings
// (about 3.2 words/s, RC pace) until the ElevenLabs voice arrives. Shots follow rickclips_study.md (hook cuts every 0.6-1 s, then 2-2.4 s).
//   s1 0.0 macro: printer spits slips at the lens        s2 0.8 hero beside the paper mountain       s3 1.8 OTS on the investors (shock)
//   s4 2.4 push-in on the smug hero ("We can't lose")    s5 3.2 the wall of combos + counter         s6 5.6 dusk street, jackpot billboard
//   s7 7.6 low angle: hero tucks the winning ticket away
//   s8 store wide: Ray carries stacks in, clerk laughs   s9 insert: a stack slams on the counter   s10 MCU clerk points "You're nuts"
//   s11 dusk street: a store pulls its shutter            s12 Ray CU, shock jump                   s13 night: TV live draw insert
//   s14 overhead: team digs through boxes (blue night)    s15 Ray lifts the winning slip into the lamp   s16 team jumps, slips rain
//   s17 morning: Ray hangs cheque #14 on a wall of 13    s18 back at the store: the clerk frozen over the newspaper (loop)
export const FPS = 30;
export const CAPTION_STYLE = 'rc2';
export const WORDS: [string, number, number][] = [
  ['He', 0.05, 0.22], ['printed', 0.22, 0.6], ['seven', 0.6, 0.88], ['million', 0.88, 1.2], ['lottery', 1.2, 1.55], ['tickets', 1.55, 1.85],
  ['and', 1.85, 1.95], ['told', 1.95, 2.1], ['his', 2.1, 2.2], ['investors,', 2.2, 2.6], ['"Relax.', 2.62, 2.95], ['We', 2.98, 3.06], ["can't", 3.06, 3.3], ['lose."', 3.3, 3.62],
  ['You', 3.75, 3.86], ['see,', 3.86, 4.1], ["Virginia's", 4.15, 4.6], ['lottery', 4.6, 4.92], ['had', 4.92, 5.06], ['seven', 5.06, 5.3], ['million', 5.3, 5.58],
  ['number', 5.58, 5.82], ['combos,', 5.82, 6.2], ['a', 6.25, 6.3], ['dollar', 6.3, 6.55], ['each,', 6.55, 6.85], ['and', 6.88, 6.98], ['a', 6.98, 7.03],
  ['27', 7.03, 7.35], ['million', 7.35, 7.6], ['dollar', 7.6, 7.85], ['jackpot.', 7.85, 8.3],
  ['Buy', 8.45, 8.62], ['them', 8.62, 8.75], ['all,', 8.75, 9.0], ['and', 9.05, 9.15], ['the', 9.15, 9.22], ['winner', 9.22, 9.45], ['has', 9.45, 9.55],
  ['to', 9.55, 9.62], ['be', 9.62, 9.72], ['yours.', 9.72, 10.0],
  ["Store", 10.2, 10.56],
  ["clerks", 10.58, 10.81],
  ["laughed", 10.83, 11.19],
  ["as", 11.21, 11.44],
  ["stacks", 11.46, 11.69],
  ["of", 11.71, 11.94],
  ["ten", 11.96, 12.19],
  ["thousand", 12.21, 12.57],
  ["tickets", 12.59, 12.95],
  ["hit", 12.97, 13.2],
  ["their", 13.22, 13.45],
  ["counters.", 13.47, 13.83],
  ["\"You're", 14.07, 14.43],
  ["nuts.\"", 14.45, 14.68],
  ["Then,", 14.92, 15.15],
  ["right", 15.27, 15.5],
  ["before", 15.52, 16.01],
  ["the", 16.03, 16.26],
  ["draw,", 16.28, 16.51],
  ["a", 16.63, 16.86],
  ["store", 16.88, 17.24],
  ["chain", 17.26, 17.49],
  ["quit.", 17.51, 17.74],
  ["Seven", 17.98, 18.34],
  ["hundred", 18.36, 18.72],
  ["thousand", 18.74, 19.1],
  ["numbers", 19.12, 19.48],
  ["never", 19.5, 19.86],
  ["got", 19.88, 20.11],
  ["bought.", 20.13, 20.36],
  ["Draw", 20.6, 20.83],
  ["night.", 20.85, 21.08],
  ["His", 21.32, 21.55],
  ["team", 21.57, 21.8],
  ["tears", 21.82, 22.05],
  ["through", 22.07, 22.3],
  ["box", 22.32, 22.55],
  ["after", 22.57, 22.93],
  ["box.", 22.95, 23.18],
  ["There", 23.42, 23.78],
  ["it", 23.8, 24.03],
  ["is.", 24.05, 24.28],
  ["Twenty-seven", 24.52, 25.14],
  ["million", 25.16, 25.52],
  ["dollars.", 25.54, 25.9],
  ["And", 26.14, 26.37],
  ["the", 26.39, 26.62],
  ["craziest", 26.64, 27],
  ["part?", 27.02, 27.25],
  ["It", 27.49, 27.72],
  ["was", 27.74, 27.97],
  ["his", 27.99, 28.22],
  ["fourteenth", 28.24, 28.6],
  ["jackpot.", 28.62, 28.98],
];
/** RC captions: ONE word at a time */
export const CAPS: [number, number][] = WORDS.map((_, i) => [i, i] as [number, number]);
export const SHOT_REAL: Record<string, number> = {s2: 0, s5: 3.0, s8: 8.4, s12: 14.85, s14: 20.5, s16: 23.35, s17: 26.05};
export const SHOT_START: Record<string, number> = Object.fromEntries(Object.entries(SHOT_REAL).map(([k, v]) => [k, Math.round(v * 30)]));
export const VOICE_END = 29.6;
export const OLD_TOTAL = Math.ceil(VOICE_END * 30);
export const WORDS_REAL = WORDS;
export const END_REAL = VOICE_END;
export const WARP: [number, number][] = [[0, 0], [VOICE_END, VOICE_END]];
export const warp = (t: number) => t;
