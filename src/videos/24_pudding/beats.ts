// 24_pudding v29: WORD-ANCHORED beats. Every acting key (perf.ts), camera beat (cams.ts) and prop event (set.tsx) is placed on a
// WORD of timeline.ts, so when the real voice arrives (tools/voice/make_timeline.py --words words.json --wav voice.wav) everything
// moves with the words - no frame numbers to fix by hand. A word that is no longer in the script throws at load time (gates fail loudly).
import {WORDS, SHOT_START} from './timeline';
const norm = (s: string) => s.toLowerCase().replace(/’/g, "'").replace(/[^a-z0-9']/g, '');
const find = (w: string, nth: number): [string, number, number] => {
  let n = 0;
  for (const x of WORDS) if (norm(x[0]) === norm(w) && ++n === nth) return x;
  throw new Error(`24_pudding beats: word "${w}" #${nth} is not in timeline.ts`);
};
/** frame where word `w` (its nth time) starts, + `off` frames */
export const at = (w: string, nth = 1, off = 0) => Math.round(find(w, nth)[1] * 30) + off;
/** frame where word `w` ends, + `off` frames */
export const endOf = (w: string, nth = 1, off = 0) => Math.round(find(w, nth)[2] * 30) + off;
/** seconds where word `w` starts, + `off` seconds */
export const sAt = (w: string, nth = 1, off = 0) => find(w, nth)[1] + off;
/** first frame of a shot */
export const shot = (name: string) => SHOT_START[name];
