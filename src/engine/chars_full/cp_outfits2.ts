// PATH: code/src/engine/chars_full/cp_outfits2.ts   (NEW FILE - part 6 of the RC character redesign v2)
// OUTFITS 2 (the reference clothes + the Arctic cast): sweater (knit ribbing, polo collar + placket, chest pocket, rib hem), plaid flannel
// shirt (+ suspenders that cross on the back), police (winter: fur collar, badge, belt), parka (quilted, zip, flap pockets, fur hood rim,
// hood lying on the back), labcoat (lapels, pockets, pens, back vent), pilot (leather jacket, fur collar, scarf, rib waistband).
// All details on the bean surface (longitude 0 = front, +-PI = back; y canvas-down) -> right in front, 3/4, side and back views.
import {INK, INK_IN, ell, inkS} from './cp_core';
import {OUTFITS, shadeHex, furRing, type OutfitCtx} from './cp_body';

const PI = Math.PI;
const soft = (a: number) => `rgba(42,29,26,${a})`;
/** vertical knit ribs all round */
function ribs(o: OutfitCtx, y0: number, y1: number, step: number, col: string, w = 0.004) {
  for (let lon = -PI + step / 2; lon < PI; lon += step) o.line([[lon, y0], [lon, y1]], w, col);
}
/** polo / shirt collar: two small flaps under the chin + placket with buttons */
function poloCollar(o: OutfitCtx, flap: string, placket: string | null, buttons = 2) {
  const n = o.neck;
  for (const s of [-1, 1]) o.patch([[s * 0.03, n - 0.012], [s * 0.36, n - 0.025], [s * 0.3, n + 0.05], [s * 0.06, n + 0.035]], flap, 0.0055);
  if (placket) { o.patch(o.rect(-0.05, 0.05, n + 0.02, n + 0.13), placket, 0.004); for (let i = 0; i < buttons; i++) o.dot(0, n + 0.05 + i * 0.045, 0.008, '#f6f2ea', 0.003); }
}
function suspenders(o: OutfitCtx, col: string, y1: number) {
  const n = o.neck, strap = (a: [number, number], b: [number, number]) => { o.line([a, b], 0.034, INK); o.line([a, b], 0.022, col); };
  for (const s of [-1, 1]) { strap([s * 0.38, n - 0.01], [s * 0.34, y1]); o.dot(s * 0.34, y1 - 0.01, 0.012, '#d8d0c0', 0.004); }
  strap([PI - 0.45, n], [PI + 0.32, y1]); strap([PI + 0.45, n], [PI - 0.32, y1]);
  o.dot(PI, (n + y1) / 2 - 0.02, 0.016, col, 0.004);
}

OUTFITS.sweater = {inside: (o) => {   // RC beanie guy: teal knit sweater
  const {L} = o, n = o.neck, rib = shadeHex(L.main, 0.86);
  ribs(o, n, o.bot, 0.17, soft(0.13));
  o.band(0.01, o.bot + 0.02, rib); ribs(o, 0.01, o.bot, 0.09, soft(0.22), 0.0035);               // rib hem
  poloCollar(o, L.main, shadeHex(L.main, 0.92));
  o.dot(0, n + 0.005, 0.012, L.accent, 0.004);                                                    // the little red stud at the neck (ref)
  o.patch(o.rect(-0.62, -0.28, -0.14, -0.03), shadeHex(L.main, 0.95), INK_IN * 0.9);              // pocket
  o.line([[-0.62, -0.12], [-0.28, -0.12]], INK_IN * 0.7, soft(0.45));
  o.patch(o.rect(PI - 0.55, PI + 0.55, n - 0.03, n + 0.03), rib, INK_IN * 0.8);                   // back collar rib
}};

OUTFITS.plaid = {inside: (o) => {   // RC prospector: red flannel check + suspenders, trousers
  const {L} = o, n = o.neck, ck = L.check ?? shadeHex(L.main, 0.5);
  for (let lon = -PI; lon < PI; lon += 0.24) { o.line([[lon, n], [lon, -0.02]], 0.014, ck + '99'); o.line([[lon + 0.08, n], [lon + 0.08, -0.02]], 0.004, ck + '88'); }
  for (let y = n + 0.03; y < -0.02; y += 0.065) { o.band(y, y + 0.014, ck + '88', false); o.band(y + 0.03, y + 0.034, ck + '66', false); }
  poloCollar(o, L.main, null);
  o.line([[0.02, n + 0.04], [0.02, -0.02]], INK_IN * 0.8, soft(0.6));
  for (const y of [n + 0.08, n + 0.16, n + 0.24]) o.dot(0.05, y, 0.008, '#f2e8d8', 0.003);
  for (const s of [-1, 1]) o.patch(o.rect(s * 0.62 - 0.14, s * 0.62 + 0.14, n + 0.09, n + 0.15), L.main, INK_IN * 0.8);   // chest pocket flaps
  o.band(-0.02, o.bot + 0.02, L.pants ?? '#4f6a8a');
  if (L.suspenders) suspenders(o, L.suspenders, -0.02);
}};

OUTFITS.police = {inside: (o) => {   // navy tunic, brass buttons, belt, badge; winter: fur collar (over)
  const {L} = o, n = o.neck, brass = L.accent;
  o.band(0.02, o.bot + 0.02, L.pants ?? shadeHex(L.main, 0.8));
  o.patch([[-0.3, n - 0.03], [0.3, n - 0.03], [0, n + 0.12]], L.second);
  o.patch([[-0.04, n + 0.0], [0.04, n + 0.0], [0.05, n + 0.12], [0, n + 0.14], [-0.05, n + 0.12]], '#1a2236', 0.004);
  o.line([[0.04, n + 0.12], [0.04, 0.02]], INK_IN * 0.8, soft(0.6));
  for (const y of [n + 0.18, n + 0.26, n + 0.34]) o.dot(0.1, y, 0.011, brass, 0.004);
  for (const s of [-1, 1]) o.patch(o.rect(s * 0.6 - 0.15, s * 0.6 + 0.15, n + 0.1, n + 0.16), shadeHex(L.main, 1.1), INK_IN * 0.8);
  o.band(-0.09, -0.055, '#1a1a22'); o.patch(o.rect(-0.1, 0.1, -0.098, -0.047), brass, 0.004);
  backSeamCoat(o);
  if (L.badge && o.vis(-0.6) > 0.15) {   // shield badge on the chest
    const [x, y] = o.px(-0.6, n + 0.05), c = Math.max(0.25, o.vis(-0.6)), g = o.g, w = 0.022 * c;
    g.beginPath(); g.moveTo(x - w, y - 0.02); g.lineTo(x + w, y - 0.02); g.lineTo(x + w, y + 0.006); g.quadraticCurveTo(x, y + 0.03, x - w, y + 0.006); g.closePath(); g.fillStyle = L.badge; g.fill(); inkS(g, 0.004);
  }
}, over: (o) => { if (o.L.fur) furRing(o, o.neck + 0.01, 0.034, o.L.fur); }};

OUTFITS.parka = {inside: (o) => {   // Arctic hero: puffy quilted parka, zip, flap pockets; the hood lies on the back
  const {L} = o, n = o.neck, dk = shadeHex(L.main, 0.82);
  for (let y = n + 0.08; y < o.bot - 0.02; y += 0.095) { o.band(y, y + 0.006, dk, false); o.band(y - 0.012, y, 'rgba(255,255,255,.12)', false); }
  o.line([[0, n], [0, o.bot]], 0.012, '#3a3030'); o.line([[0, n], [0, o.bot]], 0.006, '#c8c0b0');                 // zip
  o.patch(o.rect(-0.04, 0.04, n + 0.05, n + 0.1), '#c8c0b0', 0.004);
  for (const s of [-1, 1]) { o.patch(o.rect(s * 0.52 - 0.17, s * 0.52 + 0.17, -0.06, 0.04), dk, INK_IN); o.patch(o.rect(s * 0.52 - 0.18, s * 0.52 + 0.18, -0.07, -0.035), L.main, INK_IN); }
  o.band(0.035, o.bot + 0.02, dk);                                                                                   // hem cuff
  o.patch([[PI - 0.85, n - 0.06], [PI + 0.85, n - 0.06], [PI + 0.6, n + 0.17], [PI, n + 0.22], [PI - 0.6, n + 0.17]], shadeHex(L.main, 0.93), INK_IN);   // hood on the back
  o.patch([[PI - 0.55, n - 0.04], [PI + 0.55, n - 0.04], [PI + 0.35, n + 0.1], [PI - 0.35, n + 0.1]], L.fur ?? '#efe6d6', INK_IN * 0.8);
}, over: (o) => { furRing(o, o.neck + 0.005, 0.04, o.L.fur ?? '#efe6d6'); }};

OUTFITS.labcoat = {inside: (o) => {   // scientists: white coat, coloured shirt + tie, lapels, pockets with pens, back vent
  const {L} = o, n = o.neck;
  o.patch([[-0.3, n - 0.03], [0.3, n - 0.03], [0, n + 0.16]], L.second);
  o.patch([[-0.035, n + 0.0], [0.035, n + 0.0], [0.05, n + 0.13], [0, n + 0.16], [-0.05, n + 0.13]], L.accent, 0.004);
  for (const s of [-1, 1]) o.patch([[s * 0.3, n - 0.03], [s * 0.55, n - 0.01], [s * 0.2, n + 0.2], [s * 0.06, n + 0.17]], shadeHex(L.main, 0.95), INK_IN);
  o.line([[0.06, n + 0.17], [0.06, o.bot]], INK_IN, soft(0.7));
  for (const y of [n + 0.25, n + 0.35]) o.dot(0.12, y, 0.009, '#e8e4da', 0.003);
  for (const s of [-1, 1]) o.patch(o.rect(s * 0.6 - 0.17, s * 0.6 + 0.17, -0.05, 0.05), L.main, INK_IN);
  o.patch(o.rect(-0.62, -0.34, n + 0.13, n + 0.2), L.main, INK_IN * 0.8);                                         // chest pocket + pens
  if (o.vis(-0.5) > 0.1) for (const [lon, col] of [[-0.55, '#2a5f9a'], [-0.47, '#d0532f']] as [number, string][]) o.line([[lon, n + 0.1], [lon, n + 0.15]], 0.006, col);
  o.line([[PI, -0.05], [PI, o.bot]], INK_IN * 0.8, soft(0.6));                                                     // back vent
  o.patch(o.rect(PI - 0.4, PI + 0.4, -0.14, -0.1), L.main, INK_IN * 0.8); o.dot(PI - 0.3, -0.12, 0.008, '#e8e4da'); o.dot(PI + 0.3, -0.12, 0.008, '#e8e4da');
  backSeamCoat(o, -0.14);
}};

OUTFITS.pilot = {inside: (o) => {   // leather flight jacket, rib waistband, flap pockets, scarf
  const {L} = o, n = o.neck, dk = shadeHex(L.main, 0.78);
  for (let lon = -PI; lon < PI; lon += 0.5) o.line([[lon, n + 0.03], [lon + 0.06, -0.02]], 0.003, 'rgba(255,255,255,.12)');   // leather creases
  o.line([[0.08, n + 0.05], [0.08, 0.0]], 0.01, '#3a2418'); o.line([[0.08, n + 0.05], [0.08, 0.0]], 0.004, '#c8b080');
  for (const s of [-1, 1]) o.patch(o.rect(s * 0.5 - 0.15, s * 0.5 + 0.15, -0.22, -0.16), dk, INK_IN);
  o.band(-0.02, 0.04, dk); for (let lon = -PI; lon < PI; lon += 0.09) o.line([[lon, -0.02], [lon, 0.04]], 0.003, soft(0.25));
  o.band(0.04, o.bot + 0.02, L.pants ?? '#5a5a4a');
  const sc = L.accent;
  o.patch([[0.18, n + 0.02], [0.42, n + 0.02], [0.4, n + 0.2], [0.28, n + 0.22]], sc, INK_IN);                       // scarf tail
  o.line([[0.3, n + 0.21], [0.29, n + 0.25]], 0.004, soft(0.5)); o.line([[0.36, n + 0.2], [0.37, n + 0.24]], 0.004, soft(0.5));
  backSeamCoat(o, -0.02);
}, over: (o) => { furRing(o, o.neck + 0.008, 0.038, o.L.fur ?? '#efe6d6'); }};

function backSeamCoat(o: OutfitCtx, y1 = 0.0) { o.line([[PI, o.neck + 0.03], [PI, y1]], INK_IN * 0.8, soft(0.5)); }

/** small ink helper kept for future outfits (ellipse outline at a projected point) */
export function outfitEllipse(o: OutfitCtx, lon: number, y: number, rx: number, ry: number, fill: string) {
  const c = o.vis(lon); if (c < 0.08) return; const [x] = o.px(lon, y);
  o.g.beginPath(); ell(o.g, x, y, rx * c, ry); o.g.fillStyle = fill; o.g.fill(); o.g.lineWidth = INK_IN; o.g.strokeStyle = INK; o.g.stroke();
}
OUTFITS.jacket = {inside: (o) => {   // modern open jacket over a sun-print tee, belt + chinos
  const {L} = o, n = o.neck, dk = shadeHex(L.main, 0.74), tape = shadeHex(L.main, 1.25), A = L.accent, belt = '#3b2a1d';
  o.band(-0.02, o.bot + 0.02, L.pants ?? '#b59d72');
  o.band(-0.022, -0.006, belt); o.dot(0, -0.014, 0.011, '#d8b040', 0.004);                          // belt + buckle
  o.line([[0, -0.006], [0.01, 0.07]], INK_IN * 0.7, soft(0.5));                                    // fly
  for (const s of [-1, 1]) o.line([[s * 0.2, -0.004], [s * 0.34, 0.05], [s * 0.38, 0.1]], INK_IN * 0.7, soft(0.45));   // pants pockets
  o.patch([[-0.26, n + 0.015], [0.26, n + 0.015], [0.11, -0.03], [-0.11, -0.03]], L.second, INK_IN * 0.8);   // V of the tee
  o.dot(0, n + 0.12, 0.028, '#f7c62a', 0.004);                                                    // sun print on the tee
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a); o.line([[c * 0.04, n + 0.12 + s * 0.04], [c * 0.058, n + 0.12 + s * 0.058]], 0.007, '#f7c62a'); }
  for (const s of [-1, 1]) {
    o.line([[s * 0.26, n + 0.02], [s * 0.12, -0.03]], INK_IN * 1.1, INK);                          // jacket front edge
    o.line([[s * 0.3, n + 0.03], [s * 0.17, -0.03]], 0.007, tape);                                // zip tape
    for (let i = 0; i < 6; i++) { const t = i / 6, x = s * (0.3 - 0.13 * t), y = n + 0.03 + (-0.06 - n) * t; o.line([[x, y], [x + s * 0.012, y]], 0.004, soft(0.5)); }   // zip teeth
    o.patch([[s * 0.04, n - 0.012], [s * 0.42, n - 0.03], [s * 0.36, n + 0.075], [s * 0.22, n + 0.055]], dk, 0.0055);   // collar flaps
    o.patch(o.rect(s * 0.62 - 0.1, s * 0.62 + 0.1, -0.17, -0.1), dk, INK_IN * 0.8); o.dot(s * 0.62, -0.1, 0.009, '#e8dcc0', 0.003);   // pocket flaps + snap
    for (let i = 0; i < 4; i++) o.line([[s * (0.52 + i * 0.07), -0.185], [s * (0.55 + i * 0.07), -0.185]], 0.003, soft(0.4));   // stitch dashes
    o.line([[s * 0.3, -0.032], [s * 0.12, -0.032]], 0.005, soft(0.35));
  }
  o.dot(-0.2, -0.08, 0.012, A, 0.004); o.line([[-0.2, -0.08], [-0.2, -0.04]], 0.006, A);           // red zip pull
  o.band(-0.05, -0.02, dk); ribs(o, -0.05, -0.02, 0.09, soft(0.3), 0.003); o.band(-0.036, -0.03, A, false);   // ribbed hem + red stripe
  o.line([[PI - 0.55, n + 0.12], [PI + 0.55, n + 0.12]], INK_IN * 0.8, soft(0.5));                // back yoke seam
  o.dot(PI, n + 0.26, 0.075, '#f7c62a', 0.005); o.dot(PI, n + 0.26, 0.045, '#fff1a8', 0.003);     // big sun on the back
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, c = Math.cos(a), s = Math.sin(a); o.line([[PI + c * 0.1, n + 0.26 + s * 0.1], [PI + c * 0.135, n + 0.26 + s * 0.135]], 0.01, '#f7c62a'); }
  o.line([[PI, n + 0.03], [PI, -0.05]], INK_IN * 0.8, soft(0.5));
}};

export const OUTFITS_2 = ['jacket', 'sweater', 'plaid', 'police', 'parka', 'labcoat', 'pilot'] as const;

