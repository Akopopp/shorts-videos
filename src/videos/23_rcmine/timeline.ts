// 23_rcmine timeline: a 10 s RC SCENE COPY = "How Mine Salting Worked" 35.67-45.33 s (t 0 here = 35.67 there), OUR cast.
//   shot a 0-7.5 s : the rich guy laughs (push-in on the laugh), the little listener, a PAN right to the two miners nodding.
//   shot b 7.5-9.66: hard cut (RC 43.167 s) to a wider 3-shot: the rich guy pays out of a briefcase, the miners grab the money and run.
// Caption words + cards read off the RC frames at 10 fps.
export const FPS = 30;
export const CAPTION_STYLE = 'rc2';
export const WORDS: [string, number, number][] = [
  ['but', 0.0, 0.1], ['the', 0.1, 0.25], ['rich', 0.25, 0.45], ['guy', 0.45, 0.7], ['just', 0.7, 0.9], ['laughs.', 0.9, 1.5],
  ['Why', 1.5, 1.7], ['would', 1.7, 1.9], ['anyone', 1.9, 2.3], ['shoot', 2.3, 2.6], ['gold', 2.6, 2.95],
  ['into', 2.95, 3.1], ['a', 3.1, 3.3], ['wall?', 3.3, 3.8], ["That's", 3.8, 4.0], ['insane.', 4.0, 4.7],
  ['And', 4.7, 4.85], ['his', 4.85, 5.0], ['buddy', 5.0, 5.3], ['nods.', 5.3, 5.8], ['Completely', 5.8, 6.4], ['insane.', 6.4, 7.2],
  ['So', 7.2, 7.6], ['the', 7.6, 7.8], ['rich', 7.8, 8.0], ['guy', 8.0, 8.2], ['pays', 8.2, 8.5], ['up.', 8.5, 8.8],
  ['And', 8.8, 8.9], ['while', 8.9, 9.1], ['those', 9.1, 9.3], ['two', 9.3, 9.5], ['bottles,', 9.5, 9.66]];
/** caption cards [first word, last word] as RC shows them */
export const CAPS: [number, number][] = [[0,0], [1,3], [4,4], [5,5], [6,6], [7,7], [8,8], [9,9], [10,10], [11,12], [13,13], [14,14], [15,15], [16,17], [18,18], [19,19], [20,21], [22,22], [23,24], [25,25], [26,26], [27,27], [28,28], [29,29], [30,30], [31,31], [32,32]];
export const CUT_B = 226 / 30;   // v26: RC cuts between our frames 225 and 226 (tracked: frame 225 is still the miners shot)
export const SHOT_REAL: Record<string, number> = {a: 0, b: CUT_B};
export const SHOT_START: Record<string, number> = {a: 0, b: Math.round(CUT_B * 30)};
export const END_REAL = 9.66;
export const OLD_TOTAL = Math.round(END_REAL * 30);
export const WORDS_REAL = WORDS;
export const VOICE_END = END_REAL;
export const WARP: [number, number][] = [[0, 0], [END_REAL, END_REAL]];
export const warp = (t: number) => t;
