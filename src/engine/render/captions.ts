// PATH: code/src/engine/render/captions.ts   (NEW FILE - v4 part B)
// TRENDING SHORTS CAPTIONS: pure layout + timing, shared by the renderer (Video.tsx) and the CAPTION_OVERLAP gate (gates.ts).
//  - Archivo Black, ALL CAPS, white fill, black outline ~8 % of the font size outside the glyph, soft drop shadow
//  - 1-3 words per chunk, ONE line, ONE size per chunk; the spoken word turns yellow and pops 1.0 -> 1.15 -> 1.0 in 120 ms
//  - every word is measured with a conservative Archivo Black advance table (never narrower than the real glyphs) and laid out
//    left-to-right with a fixed gap that ALSO absorbs the pop of both neighbours (a popping word grows 7.5 % per side)
//  - a chunk wider than 80 % of the frame is split into the next chunk (never squeezed); only a single word that is wider than 80 %
//    alone shrinks (that chunk only)
//  - centre at 62 % of the frame height, horizontally centred in the 9:16 safe width (right 12 % = Shorts buttons)
import {SAFE_AREA} from '../camera/takes_api';

export const CAP = {
  size: 96, minSize: 40, yFrac: 0.62, boxW: 0.8, gapEm: 0.26, pop: 1.15, popS: 0.12, outlineEm: 0.08,
  fill: '#ffffff', hi: '#ffe23d', ink: '#0b0a14', tail: 0.45, maxWords: 3,
  /** RC v5 options: upper = ALL CAPS (old default), punct = keep trailing . , ? !, cxFrac = line centre x as a fraction of the frame (null = safe-area centre) */
  upper: true, punct: false, cxFrac: null as number | null,
  /** font + weight of the caption text; whole = draw each card as ONE text line with natural word spacing (no per-word layout) */
  font: '"Archivo Black", Impact, sans-serif', weight: 400, whole: false,
  /** v29: real text width (px) of `txt` at `sizePx`, installed by the renderer once the caption font has loaded (canvas measureText).
   *  null (Node gates) = the conservative advance table below. v28 measured Montserrat with an Archivo Black table: cards came out
   *  ~15 % too wide and split ("of chocolate" / "pudding...") */
  measure: null as ((txt: string, sizePx: number) => number) | null,
};
/** RC (Rick Clips) caption look, measured on 4 RC videos: sentence case with punctuation, one phrase card (1-4 words, the story's
 *  CAPS ranges decide the cards), white Montserrat ExtraBold with a thin dark outline, glyph height ~2.8 % of the frame height,
 *  natural word spacing, no colour highlight, no pop, line centred on the frame at 70 % of its height */
export function setRcCaptions() { Object.assign(CAP, {size: 70, minSize: 36, yFrac: 0.70, hi: '#ffffff', pop: 1.0, outlineEm: 0.085, maxWords: 4, tail: 0.2, upper: false, punct: true, cxFrac: 0.5,
  font: 'RCCap, Montserrat, "Archivo Black", sans-serif', weight: 860, whole: true}); }
const ADV: Record<string, number> = {
  A: 0.8, B: 0.78, C: 0.76, D: 0.8, E: 0.68, F: 0.65, G: 0.8, H: 0.82, I: 0.4, J: 0.62, K: 0.82, L: 0.64, M: 0.98, N: 0.82, O: 0.82, P: 0.74,
  Q: 0.82, R: 0.8, S: 0.72, T: 0.7, U: 0.8, V: 0.8, W: 1.08, X: 0.8, Y: 0.78, Z: 0.7,
  '0': 0.74, '1': 0.56, '2': 0.74, '3': 0.74, '4': 0.76, '5': 0.74, '6': 0.74, '7': 0.7, '8': 0.74, '9': 0.74,
  a: 0.66, b: 0.7, c: 0.62, d: 0.7, e: 0.66, f: 0.44, g: 0.7, h: 0.7, i: 0.34, j: 0.36, k: 0.68, l: 0.34, m: 1.02, n: 0.7, o: 0.68, p: 0.7, q: 0.7,
  r: 0.48, s: 0.6, t: 0.46, u: 0.7, v: 0.64, w: 0.94, x: 0.66, y: 0.64, z: 0.58,
  "'": 0.3, '?': 0.66, '!': 0.42, '-': 0.44, ',': 0.32, '.': 0.32, ' ': 0.28, '&': 0.82, '%': 0.92,
};
const DEF_ADV = 0.84;
/** caption text of a voice word: caps, no quotes, no trailing , . ; : or ellipsis (keeps ' ? !) */
export const capText = (s: string) => { let t = (CAP.upper ? s.toUpperCase() : s).replace(/["“”]/g, '').replace(/…/g, ''); if (!CAP.punct) t = t.replace(/[.,;:]+$/g, '').replace(/\.{2,}/g, ''); return t.trim(); };
/** advance width of a word in em (+ 0.02 em tracking safety per letter pair) */
export function wordEm(t: string) { let w = 0; for (const ch of t) w += ADV[ch] ?? DEF_ADV; return w + 0.02 * Math.max(0, t.length - 1); }
export type CapWord = {txt: string; t0: number; t1: number; w: number; x: number};
export type CapChunk = {t0: number; t1: number; size: number; words: CapWord[]; width: number};
type W0 = {txt: string; t0: number; t1: number};
const boxPx = (txt: string, size: number) => (CAP.measure ? CAP.measure(txt, size) / size : wordEm(txt)) * size + 2 * CAP.outlineEm * size;
const gapPx = (a: number, b: number, size: number) => (CAP.measure ? CAP.measure(' ', size) : CAP.gapEm * size) + ((CAP.pop - 1) / 2) * (a + b) + 2;
function lay(ws: W0[], size: number): {words: CapWord[]; width: number; full: number} {
  const w = ws.map((q) => boxPx(q.txt, size));
  let tot = w.reduce((s, v) => s + v, 0); for (let i = 1; i < w.length; i++) tot += gapPx(w[i - 1], w[i], size);
  let x = -tot / 2;
  const words = ws.map((q, i) => { if (i) x += gapPx(w[i - 1], w[i], size); const c = x + w[i] / 2; x += w[i]; return {...q, w: w[i], x: c}; });
  const full = tot + ((CAP.pop - 1) / 2) * (w[0] + w[w.length - 1]);   // the end words may pop outside the line
  return {words, width: tot, full};
}
/** chunks of the whole video at frame width frameW (px); words x / w in px */
export function buildCaptions(WORDS: [string, number, number][], CAPS: [number, number][], frameW = 1080): CapChunk[] {
  const k = frameW / 1080, maxW = CAP.boxW * frameW, base = CAP.size * k, out: CapChunk[] = [];
  for (const [a, b] of CAPS) {
    const ws = WORDS.slice(a, b + 1).map((w) => ({txt: capText(w[0]), t0: w[1], t1: w[2]})).filter((w) => w.txt.length > 0);
    let cur: W0[] = [];
    const flush = () => {
      if (!cur.length) return;
      let size = base, L = lay(cur, size);
      while (L.full > maxW && size > CAP.minSize * k) { size *= 0.96; L = lay(cur, size); }
      out.push({t0: cur[0].t0, t1: cur[cur.length - 1].t1, size, words: L.words, width: L.width}); cur = [];
    };
    for (const w of ws) { if (cur.length && (cur.length >= CAP.maxWords || lay([...cur, w], base).full > maxW * 0.94)) flush(); cur.push(w); }
    flush();
  }
  for (let i = 0; i < out.length; i++) out[i].t1 = Math.min(out[i].t1 + CAP.tail, out[i + 1]?.t0 ?? Infinity);
  return out;
}
/** the chunk on screen at time t (s) and the index of the spoken word in it */
export function captionAt(chunks: CapChunk[], t: number): {chunk: CapChunk; active: number} | null {
  for (const c of chunks) if (t >= c.t0 && t < c.t1) { let a = 0; c.words.forEach((w, i) => { if (w.t0 <= t) a = i; }); return {chunk: c, active: a}; }
  return null;
}
/** pop of the spoken word: 1 -> 1.15 -> 1 over 120 ms */
export const popScale = (dt: number) => (dt < 0 || dt > CAP.popS ? 1 : 1 + (CAP.pop - 1) * Math.sin((Math.PI * dt) / CAP.popS));
/** caption line centre (px) */
export const capCentre = (W: number, H: number) => ({cx: CAP.cxFrac !== null ? W * CAP.cxFrac : (W * (1 - SAFE_AREA.right)) / 2, cy: H * CAP.yFrac});
/** CAPTION_OVERLAP gate: any two word boxes (at full pop) intersect, or a word (at full pop) leaves the 80 % line box */
export function checkCaptions(chunks: CapChunk[], frameW = 1080): {t: number; msg: string}[] {
  const half = (CAP.boxW * frameW) / 2, out: {t: number; msg: string}[] = [];
  for (const c of chunks) {
    const tag = c.words.map((w) => w.txt).join(' ');
    c.words.forEach((w, i) => {
      const x0 = w.x - (w.w * CAP.pop) / 2, x1 = w.x + (w.w * CAP.pop) / 2;
      if (x0 < -half - 0.5 || x1 > half + 0.5) out.push({t: c.t0, msg: `"${w.txt}" leaves the 80 % caption box (${x0.toFixed(0)}..${x1.toFixed(0)} px of +-${half.toFixed(0)}) in "${tag}"`});
      const n = c.words[i + 1]; if (!n) return;
      if (x1 > n.x - (n.w * CAP.pop) / 2 + 0.01) out.push({t: c.t0, msg: `"${w.txt}" overlaps "${n.txt}" in "${tag}"`});
    });
  }
  return out;
}

