// PATH: code/src/videos/10_longyearbyen/timeline.ts   (REPLACES the file - v4 part C)
// 10_longyearbyen - "You can't die in this town" - v4: 41.0 s, 9 staging shots, 101 words (placeholder timings - replace WORDS with the
// real voice; every beat is tied to a word with W() / T()). Scene map (SCENE_SPEC_v4):
//   s0  0.0-4.6   scene 1 HOOK 0.0-3.5 (shiver, freeze, THUD, police car, facepalm) + scene 2a drone crane-up 3.5-4.6
//   s1  4.6-8.6   scene 2b/2c: cloud wipe -> aurora sky -> dive down to the narrator at the town sign
//   s2  8.6-12.2  scene 3a: on the surface -> the camera goes down through the ground line into the cut-away
//   s3 12.2-17.4  scene 3b: coffin in the permafrost, slow push-in
//   s4 17.4-24.6  scene 4: dig site, virus BOO, panic run
//   s5 24.6-27.8  scene 5: 1950 gate
//   s6 27.8-33.4  scene 6: stretcher -> pilot zoom -> CUT take-off -> wide over the mountains
//   s7 33.4-38.0  scene 7: rifle walk, polar bear
//   s8 38.0-41.0  scene 8: ending (loops into the hook)
export const FPS = 30;
export const OLD_TOTAL = 1230;
/** v4: trending captions (engine/render/captions.ts) + CAPTION_OVERLAP gate */
export const CAPTION_STYLE = 'rc2';

export const WORDS: [string, number, number][] = [
  // s0 hook
  ['You', 0.15, 0.32], ["can't", 0.32, 0.58], ['die', 0.58, 0.9], ['in', 0.98, 1.08], ['this', 1.08, 1.28], ['town.', 1.28, 1.7],
  // drone crane-up + s1
  ['Seriously.', 3.65, 4.25], ['This', 5.0, 5.15], ['is', 5.15, 5.25], ['Longyearbyen,', 5.25, 6.0], ['Norway...', 6.05, 6.55],
  ['one', 6.85, 7.0], ['of', 7.0, 7.08], ['the', 7.08, 7.16], ['coldest', 7.16, 7.6], ['towns', 7.6, 7.88], ['on', 7.88, 7.98], ['Earth.', 7.98, 8.35],
  // s2
  ["It's", 8.75, 8.93], ['so', 8.93, 9.1], ['cold,', 9.1, 9.5], ['the', 9.65, 9.73], ['ground', 9.73, 10.05], ['here', 10.05, 10.25], ['stays', 10.25, 10.52],
  ['frozen', 10.52, 10.95], ['all', 10.95, 11.13], ['year.', 11.13, 11.55],
  // s3
  ['So', 12.35, 12.45], ['when', 12.45, 12.6], ['people', 12.6, 12.87], ['got', 12.87, 13.03], ['buried...', 13.03, 13.55], ['their', 13.9, 14.07],
  ['bodies', 14.07, 14.4], ['never', 14.4, 14.68], ['rotted.', 14.68, 15.15], ['Not', 15.45, 15.6], ['even', 15.6, 15.78], ['after', 15.78, 16.0], ['decades.', 16.0, 16.6],
  // s4
  ['Then', 17.55, 17.67], ['scientists', 17.67, 18.15], ['dug', 18.15, 18.38], ['up', 18.38, 18.5], ['people', 18.5, 18.78], ['who', 18.78, 18.88], ['died', 18.88, 19.13],
  ['of', 19.13, 19.21], ['the', 19.21, 19.28], ['1918', 19.28, 20.1], ['flu...', 20.1, 20.55], ['and', 21.1, 21.2], ['found', 21.2, 21.5], ['the', 21.5, 21.58],
  ['virus', 21.58, 22.0], ['still', 22.0, 22.28], ['inside', 22.28, 22.6], ['them.', 22.6, 23.0],
  // s5
  ['So', 24.75, 24.85], ['in', 24.85, 24.95], ['1950,', 24.95, 25.7], ['the', 25.75, 25.83], ['town', 25.83, 26.08], ['banned', 26.08, 26.4], ['burials.', 26.4, 26.95],
  // s6
  ['Now', 27.95, 28.1], ['if', 28.1, 28.2], ['you', 28.2, 28.3], ['get', 28.3, 28.45], ['really', 28.45, 28.7], ['sick...', 28.7, 29.15], ['they', 30.2, 30.32],
  ['fly', 30.32, 30.55], ['you', 30.55, 30.65], ['out', 30.65, 30.85], ['to', 31.4, 31.48], ['mainland', 31.48, 31.95], ['Norway.', 31.95, 32.45],
  // s7
  ['Oh,', 33.55, 33.8], ['and', 33.9, 34.0], ['you', 34.0, 34.1], ["can't", 34.1, 34.35], ['leave', 34.35, 34.57], ['town', 34.57, 34.8], ['without', 34.8, 35.1],
  ['a', 35.1, 35.15], ['rifle...', 35.15, 35.6], ['because', 36.0, 36.35], ['polar', 36.35, 36.65], ['bears.', 36.65, 37.1],
  // s8
  ['So', 38.15, 38.27], ['yeah...', 38.27, 38.65], ['in', 38.85, 38.93], ['this', 38.93, 39.07], ['town,', 39.07, 39.35], ["you're", 39.4, 39.57], ['not', 39.57, 39.75],
  ['allowed', 39.75, 40.05], ['to', 40.05, 40.13], ['die.', 40.13, 40.5],
];
/** 1-3 word caption groups ([first word idx, last word idx]); the caption layout may split a group further (never squeezes) */
export const CAPS: [number, number][] = [
  [0, 1], [2, 2], [3, 5],
  [6, 6], [7, 8], [9, 9], [10, 10], [11, 13], [14, 15], [16, 17],
  [18, 20], [21, 23], [24, 25], [26, 27],
  [28, 30], [31, 32], [33, 34], [35, 36], [37, 38], [39, 40],
  [41, 42], [43, 44], [45, 47], [48, 50], [51, 51], [52, 53], [54, 55], [56, 58],
  [59, 60], [61, 61], [62, 63], [64, 65],
  [66, 68], [69, 71], [72, 74], [75, 76], [77, 78],
  [79, 79], [80, 82], [83, 84], [85, 87], [88, 88], [89, 90],
  [91, 92], [93, 95], [96, 97], [98, 100],
];
/** staging shot starts (frames) */
export const SHOT_START: Record<string, number> = {s0: 0, s1: 138, s2: 258, s3: 366, s4: 522, s5: 738, s6: 834, s7: 1002, s8: 1140};
export const SHOT_REAL: Record<string, number> = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / FPS]));
export const OLD_SHOT_LEN: Record<string, number> = {s0: 138, s1: 120, s2: 108, s3: 156, s4: 216, s5: 96, s6: 168, s7: 138, s8: 90};
export const WORDS_REAL = WORDS;
export const END_REAL = OLD_TOTAL / FPS;
export const VOICE_END = 41.0;
export const WARP: [number, number][] = [[0, 0], [END_REAL, END_REAL]];
export const warp = (t: number) => t;

