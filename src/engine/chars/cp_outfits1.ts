// PATH: code/src/engine/chars_full/cp_outfits1.ts   (REPLACES the file - v4 part A)
// OUTFITS 1: suit (+ shopkeeper apron), whitesuit (double-breasted, red flower), vest (sweater vest), overalls, dress, kid.
// Every detail is placed on the bean surface (longitude rad: 0 = front, +-PI = back; y = canvas height, down) and drawn through the
// OutfitCtx, so it shows correctly in front, 3/4, side and back views. Registers itself in OUTFITS (cp_body).
// v4 FIX (youngman BACK view): the knit vest is the SAME garment all the way round and the shirt under it reads from every side:
//  - cream shirt collar band right under the head line, all round (front: two collar points + bow tie; back: plain band + seam)
//  - mustard rib neckline: deep V in front, a shallow round rib at the back
//  - armholes at the sides show the cream shirt with a rib edge (front, 3/4 and back views agree)
//  - rib hem band all round (pointed at the front), the cream shirt tail peeks out under it all round, then the trousers
//  - knit ribbing and a centre-back seam on the back panel
import {INK, INK_IN} from './cp_core';
import {OUTFITS, shadeHex, type OutfitCtx} from './cp_body';

const PI = Math.PI;
const soft = (a: number) => `rgba(42,29,26,${a})`;
function collarTie(o: OutfitCtx, shirt: string, tie: string | null, lapelW = 0.32) {
  const n = o.neck;
  o.patch([[-lapelW, n - 0.03], [lapelW, n - 0.03], [0, n + 0.17]], shirt);
  if (tie) {
    o.patch([[-0.05, n + 0.005], [0.05, n + 0.005], [0.035, n + 0.035], [-0.035, n + 0.035]], tie);
    o.patch([[-0.035, n + 0.035], [0.035, n + 0.035], [0.07, n + 0.15], [0, n + 0.18], [-0.07, n + 0.15]], tie);
  }
  o.line([[-lapelW, n - 0.03], [-0.09, n + 0.17]]); o.line([[lapelW, n - 0.03], [0.09, n + 0.17]]);
}
function backSeam(o: OutfitCtx, y1 = 0.0) { o.line([[PI, o.neck + 0.02], [PI, y1]], INK_IN * 0.8, soft(0.55)); }

OUTFITS.suit = {inside: (o) => {
  const {L} = o, n = o.neck;
  o.band(0.0, o.bot + 0.02, L.pants ?? shadeHex(L.main, 0.75));
  backSeam(o);
  collarTie(o, L.second, L.accent);
  o.patch(o.rect(-0.62, -0.42, n + 0.08, n + 0.11), L.second, 0.004);
  o.line([[-0.75, n + 0.12], [-0.38, n + 0.12]], INK_IN * 0.8, soft(0.6));
  if (L.apron) {
    const ap = '#efe4cc';
    o.patch([[-0.9, -0.22], [0.9, -0.22], [0.95, o.bot - 0.005], [-0.95, o.bot - 0.005]], ap, INK_IN);
    o.patch(o.rect(-0.32, 0.32, -0.16, -0.08), ap, INK_IN * 0.7);
    o.line([[0, -0.16], [0, -0.08]], INK_IN * 0.6, soft(0.5));
    o.line([[-0.62, -0.22], [-0.45, n + 0.01]], 0.014, ap); o.line([[0.62, -0.22], [0.45, n + 0.01]], 0.014, ap);
    o.line([[0.9, -0.21], [PI - 0.2, -0.205]], 0.012, ap); o.line([[-0.9, -0.21], [-PI + 0.2, -0.205]], 0.012, ap);
    o.dot(PI - 0.12, -0.2, 0.03, ap, INK_IN * 0.7); o.dot(PI + 0.12, -0.2, 0.03, ap, INK_IN * 0.7); o.dot(PI, -0.205, 0.014, ap, INK_IN * 0.7);
  } else {
    o.line([[0.02, n + 0.17], [0.02, 0.0]], INK_IN * 0.8, soft(0.7));
    for (const y of [n + 0.24, n + 0.32]) o.dot(0.1, y, 0.011, '#d9c9a8');
  }
}};

OUTFITS.whitesuit = {inside: (o) => {
  const {L} = o, n = o.neck;
  o.band(0.02, o.bot + 0.02, L.pants ?? shadeHex(L.main, 0.82));
  backSeam(o, 0.02);
  o.patch([[-0.3, n - 0.03], [0.3, n - 0.03], [0, n + 0.12]], L.second);
  o.patch([[-0.08, n - 0.005], [0.08, n - 0.005], [0.0, n + 0.03]], INK, 0);
  o.patch([[-0.5, n - 0.03], [-0.3, n - 0.03], [-0.04, n + 0.14], [-0.28, n + 0.2]], shadeHex(L.main, 0.94));
  o.patch([[0.5, n - 0.03], [0.3, n - 0.03], [0.04, n + 0.14], [0.28, n + 0.2]], shadeHex(L.main, 0.94));
  for (const y of [n + 0.2, n + 0.27, n + 0.34, n + 0.41]) for (const lon of [-0.24, 0.24]) o.dot(lon, y, 0.012, '#2a2224', 0);
  o.line([[0.05, n + 0.15], [0.05, 0.02]], INK_IN * 0.8, soft(0.5));
  const fl = L.flower ?? L.accent;
  if (o.vis(0.48) > 0.1) {
    o.dot(0.62, n + 0.09, 0.016, '#4f8a3a', 0.003);
    o.dot(0.48, n + 0.07, 0.026, fl, 0.004); o.dot(0.48, n + 0.07, 0.011, shadeHex(fl, 0.7), 0);
  }
}};

OUTFITS.vest = {inside: (o) => {   // youngman: mustard knit SWEATER VEST over a cream shirt + bow tie - consistent front / side / back
  const {L} = o, n = o.neck, rib = shadeHex(L.main, 0.84), shirt = L.second, shirtSh = shadeHex(L.second, 0.86);
  // trousers, then the shirt tail peeking out under the vest all round
  o.band(-0.012, o.bot + 0.02, L.pants ?? '#384a6b');
  o.band(-0.03, -0.012, shirt, true);
  for (let lon = -PI + 0.15; lon < PI; lon += 0.3) o.line([[lon, -0.029], [lon + 0.03, -0.014]], 0.0025, soft(0.25));   // shirt-tail creases
  // knit body: ribbing on every side + centre-back seam
  for (let lon = -PI + 0.1; lon < PI; lon += 0.2) o.line([[lon, n + 0.03], [lon, -0.075]], 0.003, soft(0.13));
  o.line([[PI, n + 0.045], [PI, -0.075]], INK_IN * 0.7, soft(0.4));
  // armholes (sides): cream shirt sleeve with a rib edge - the same patch is seen from the front, 3/4 and back
  for (const s of [-1, 1]) {
    o.patch([[s * PI / 2 - 0.42, n - 0.04], [s * PI / 2 + 0.42, n - 0.04], [s * PI / 2 + 0.3, n + 0.08], [s * PI / 2, n + 0.15], [s * PI / 2 - 0.3, n + 0.08]], shirt, INK_IN * 0.8);
    o.line([[s * PI / 2 - 0.36, n + 0.02], [s * PI / 2 - 0.12, n + 0.07]], 0.0025, soft(0.3));
    o.line([[s * PI / 2 - 0.3, n + 0.08], [s * PI / 2, n + 0.15], [s * PI / 2 + 0.3, n + 0.08]], 0.011, rib);
  }
  // rib hem band all round; at the front it ends in the classic point
  o.band(-0.075, -0.03, rib, false);
  for (let lon = -PI + 0.05; lon < PI; lon += 0.1) o.line([[lon, -0.073], [lon, -0.032]], 0.0028, soft(0.24));
  o.patch([[-0.42, -0.03], [-0.05, -0.03], [0, 0.005], [0.05, -0.03], [0.42, -0.03], [0.42, -0.075], [-0.42, -0.075]], rib, INK_IN);
  o.line([[-PI, -0.075], [PI, -0.075]], INK_IN * 0.8, soft(0.6));
  // SHIRT COLLAR BAND all round, right under the head line (front, sides and back)
  o.patch(o.rect(-PI, PI, n - 0.01, n + 0.024), shirt, 0);
  o.line([[-PI, n + 0.024], [PI, n + 0.024]], INK_IN * 0.8, soft(0.55));
  o.patch(o.rect(PI - 0.9, PI + 0.9, n + 0.006, n + 0.024), shirtSh, 0);                                         // collar shade at the back
  // back neckline: a shallow round rib just under the collar band
  o.line([[PI - 1.1, n + 0.03], [PI - 0.5, n + 0.042], [PI, n + 0.046], [PI + 0.5, n + 0.042], [PI + 1.1, n + 0.03]], 0.012, rib);
  // front: shirt V, two collar points, rib V neckline, buttons, bow tie
  o.patch([[-0.42, n - 0.03], [0.42, n - 0.03], [0, n + 0.19]], shirt);
  for (const s of [-1, 1]) o.patch([[s * 0.03, n + 0.0], [s * 0.3, n - 0.008], [s * 0.24, n + 0.055], [s * 0.06, n + 0.045]], shirt, 0.0055);
  o.line([[-0.44, n - 0.03], [0, n + 0.2], [0.44, n - 0.03]], 0.012, rib);
  for (const y of [n + 0.24, n + 0.3, n + 0.36]) o.dot(0, y, 0.009, shirt);
  o.patch([[0, n + 0.012], [-0.14, n - 0.013], [-0.14, n + 0.042]], L.accent, 0.005); o.patch([[0, n + 0.012], [0.14, n - 0.013], [0.14, n + 0.042]], L.accent, 0.005);
  o.dot(0, n + 0.014, 0.012, L.accent);
}};

OUTFITS.overalls = {inside: (o) => {
  const {L} = o, n = o.neck, den = L.second;
  for (let lon = -PI; lon < PI; lon += 0.3) o.line([[lon, n], [lon, -0.05]], 0.006, 'rgba(208,83,47,.22)');
  for (let y = n + 0.02; y < -0.05; y += 0.06) o.band(y, y + 0.006, 'rgba(208,83,47,.22)', false);
  o.patch([[-0.12, n - 0.02], [-0.02, n + 0.06], [-0.1, n + 0.08]], '#f6eedc', 0.005); o.patch([[0.12, n - 0.02], [0.02, n + 0.06], [0.1, n + 0.08]], '#f6eedc', 0.005);
  o.band(-0.06, o.bot + 0.02, den);
  o.patch(o.rect(-0.55, 0.55, -0.27, -0.05), den, INK_IN);
  o.patch(o.rect(-0.28, 0.28, -0.22, -0.13), den, 0.004);
  for (const s of [-1, 1]) { o.line([[s * 0.45, -0.27], [s * 0.42, n - 0.01]], 0.04, INK); o.line([[s * 0.45, -0.27], [s * 0.42, n - 0.01]], 0.028, den); o.dot(s * 0.42, -0.25, 0.014, L.accent, 0.005); }
  o.line([[PI - 0.6, n], [PI + 0.35, -0.06]], 0.04, INK); o.line([[PI - 0.6, n], [PI + 0.35, -0.06]], 0.028, den);
  o.line([[PI + 0.6, n], [PI - 0.35, -0.06]], 0.04, INK); o.line([[PI + 0.6, n], [PI - 0.35, -0.06]], 0.028, den);
  o.patch(o.rect(PI - 0.5, PI - 0.15, -0.02, 0.05), den, 0.004); o.patch(o.rect(PI + 0.15, PI + 0.5, -0.02, 0.05), den, 0.004);
}};

OUTFITS.dress = {inside: (o) => {
  const {L} = o, n = o.neck;
  if (L.dots) { let row = 0; for (let y = n; y < o.bot; y += 0.055, row++) for (let lon = -PI + (row % 2) * 0.21; lon < PI; lon += 0.42) o.dot(lon, y, 0.0085, L.dots, 0); }
  for (const lon of [-0.9, -0.35, 0.35, 0.9, PI - 0.5, PI + 0.5]) o.line([[lon * 0.8, -0.16], [lon, o.bot - 0.01]], 0.004, soft(0.28));
  o.band(-0.215, -0.183, L.accent); o.band(-0.186, -0.18, INK, false);
  o.patch(o.rect(-0.12, 0.12, -0.222, -0.176), '#f2e3c0', 0.005);
  o.dot(PI - 0.12, -0.2, 0.028, L.accent, 0.005); o.dot(PI + 0.12, -0.2, 0.028, L.accent, 0.005);
  o.line([[PI, n + 0.01], [PI, -0.22]], INK_IN * 0.7, soft(0.5));
  for (const s of [-1, 1]) {
    o.patch([[0, n - 0.01], [s * 0.42, n - 0.03], [s * 0.5, n + 0.025], [s * 0.2, n + 0.07]], L.second, 0.0065);
    if (L.lace) for (let k = 0; k < 4; k++) o.dot(s * (0.1 + k * 0.11), n + 0.06 - k * 0.006, 0.009, L.second, 0.003);
  }
  if (L.lace) { o.dot(0, n + 0.1, 0.022, L.accent, 0.005); o.dot(0, n + 0.1, 0.01, '#fff6e0', 0); }
  else for (const y of [n + 0.12, n + 0.18]) o.dot(0, y, 0.009, L.second);
}};

OUTFITS.kid = {inside: (o) => {
  const {L} = o, n = o.neck;
  for (let y = n + 0.03; y < -0.12; y += 0.07) o.band(y, y + 0.025, 'rgba(255,255,255,.35)', false);
  o.band(-0.12, o.bot + 0.02, L.second);
  for (const s of [-1, 1]) { o.line([[s * 0.35, n - 0.01], [s * 0.3, -0.12]], 0.032, INK); o.line([[s * 0.35, n - 0.01], [s * 0.3, -0.12]], 0.02, L.accent); o.dot(s * 0.3, -0.12, 0.012, '#f2e3c0'); }
  o.line([[PI - 0.4, n], [PI + 0.3, -0.12]], 0.032, INK); o.line([[PI - 0.4, n], [PI + 0.3, -0.12]], 0.02, L.accent);
  o.line([[PI + 0.4, n], [PI - 0.3, -0.12]], 0.032, INK); o.line([[PI + 0.4, n], [PI - 0.3, -0.12]], 0.02, L.accent);
}};

export const OUTFITS_1 = ['suit', 'whitesuit', 'vest', 'overalls', 'dress', 'kid'] as const;

