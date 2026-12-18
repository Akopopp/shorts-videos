// 24_pudding CAST v32 - the Pudding Guy people, redesigned (owner: "characters ka design bhi kuch khaas nahi").
// Same RC formula (white egg head, marker outline, bean body, stick limbs) but every outfit now has the details RC characters have:
// clear lapels / collars, buttons, pockets, a name tag, a pocket square, stripes - so each person reads in a wide shot by silhouette +
// colour, and up close by the details. Faces stay readable (caps sit ABOVE the brows).
// Bodies: a little wider than v31 (0.82 looked like a stick), still narrower than the head (RC).
import {wear} from '../../engine/kit/cast20';
import {kitOutfit} from '../../engine/kit/kit';
import {shadeHex, type OutfitCtx} from '../../engine/chars/cp_body';
import {INK, INK_IN, LOOKS} from '../../engine/chars/cp_core';
import {GLASS_STYLE} from '../../engine/chars/cp_face';
/** Zain's glasses: marker-ink rims (the thin grey rims vanished on screen) */
Object.assign(GLASS_STYLE, {col: '#1d1a2b', w: 0.0092, bridge: 0.0085});

const PI = Math.PI;
const {ob, pocket, Yf, chinY, soft} = kitOutfit;
type O = OutfitCtx;
const GOLD = '#e9c25a';

/** a shirt collar with two points + a tie (knot + blade + 2 stripes) */
function shirtTie(o: O, c: number, shirt: string, tie: string | null, len = 0.5, vw = 0.3) {
  const Y = Yf(o);
  o.patch([[-vw, c], [vw, c], [0.07, Y(len + 0.04)], [-0.07, Y(len + 0.04)]], shirt, INK_IN * 0.8);
  if (tie) {
    o.patch([[-0.05, c + 0.012], [0.05, c + 0.012], [0.036, c + 0.046], [-0.036, c + 0.046]], tie, INK_IN * 0.75);
    o.patch([[-0.036, c + 0.046], [0.036, c + 0.046], [0.068, Y(len - 0.03)], [0, Y(len + 0.01)], [-0.068, Y(len - 0.03)]], tie, INK_IN * 0.75);
    for (const t of [0.22, 0.34]) { const y = c + 0.046 + (Y(len - 0.03) - c - 0.046) * t; o.line([[-0.04, y + 0.012], [0.04, y - 0.012]], 0.0075, shadeHex(tie, 0.72)); }
  }
  for (const s of [-1, 1]) o.patch([[s * 0.02, c - 0.004], [s * 0.27, c - 0.012], [s * 0.21, c + 0.06], [s * 0.055, c + 0.046]], shirt, INK_IN * 0.8);
}

/** ZAIN: bright blue blazer, notched lapels, white shirt, red tie, yellow pocket square, two gold buttons, flap pockets, back vent */
ob.heroBlazer = {inside: (o) => {
  const {L} = o, Y = Yf(o), c = chinY(o), dk = shadeHex(L.main, 0.74), lt = shadeHex(L.main, 1.22);
  o.band(Y(0.9), o.bot + 0.02, L.pants ?? '#2b2f3a');
  shirtTie(o, c, L.second, L.accent, 0.5);
  for (const s of [-1, 1]) {   // lapels: shoulder -> notch -> roll line down to the top button
    o.patch([[s * 0.3, c - 0.008], [s * 0.47, c + 0.03], [s * 0.4, c + 0.085], [s * 0.47, c + 0.11], [s * 0.1, Y(0.57)], [s * 0.065, Y(0.52)], [s * 0.25, c + 0.07]], dk, INK_IN);
    o.line([[s * 0.42, c + 0.04], [s * 0.16, Y(0.5)]], 0.004, lt);
  }
  o.line([[0.04, Y(0.56)], [0.03, Y(0.9)]], INK_IN, INK);                                         // front edge
  o.line([[0.03, Y(0.9)], [0.2, Y(0.92)]], INK_IN * 0.8, soft(0.6));
  for (const t of [0.62, 0.74]) o.dot(0.1, Y(t), 0.0125, GOLD, INK_IN * 0.7);
  o.patch(o.rect(0.4, 0.68, Y(0.37), Y(0.41)), dk, INK_IN * 0.7);                                  // chest pocket + square
  o.patch([[0.44, Y(0.37)], [0.49, Y(0.315)], [0.54, Y(0.35)], [0.6, Y(0.3)], [0.64, Y(0.37)]], '#f6cf4a', INK_IN * 0.6);
  for (const s of [-1, 1]) { o.patch(o.rect(s * 0.5 - 0.15, s * 0.5 + 0.15, Y(0.75), Y(0.79)), dk, INK_IN * 0.7); }
  for (const s of [-1, 1]) o.line([[s * 1.35, Y(0.18)], [s * 1.28, Y(0.9)]], 0.0035, soft(0.25));   // side seams
  o.line([[-PI, Y(0.9)], [PI, Y(0.9)]], INK_IN * 0.8, soft(0.55));
  o.patch(o.rect(PI - 0.62, PI + 0.62, c - 0.012, c + 0.04), dk, INK_IN * 0.7);                     // back collar
  o.line([[PI, c + 0.05], [PI, Y(0.9)]], INK_IN * 0.7, soft(0.5));
}};

/** the STORE CLERK: red store vest over a white shirt, black bow tie, name tag, store badge, 3 buttons, two pockets, dark hem */
ob.clerkVest = {inside: (o) => {
  const {L} = o, Y = Yf(o), c = chinY(o), dk = shadeHex(L.main, 0.72);
  o.band(Y(0.88), o.bot + 0.02, L.pants ?? '#2e3442');
  o.patch([[-0.34, c], [0.34, c], [0.05, Y(0.42)], [-0.05, Y(0.42)]], L.second, INK_IN * 0.8);
  for (const s of [-1, 1]) o.patch([[s * 0.02, c - 0.004], [s * 0.28, c - 0.01], [s * 0.22, c + 0.06], [s * 0.05, c + 0.045]], L.second, INK_IN * 0.8);
  o.patch([[0, c + 0.028], [-0.13, c + 0.004], [-0.13, c + 0.056]], '#1d1a2b', 0.004); o.patch([[0, c + 0.028], [0.13, c + 0.004], [0.13, c + 0.056]], '#1d1a2b', 0.004);
  o.dot(0, c + 0.028, 0.012, '#1d1a2b');
  o.line([[-0.36, c], [0, Y(0.43)], [0.36, c]], 0.012, dk);
  for (const t of [0.52, 0.64, 0.76]) o.dot(0.035, Y(t), 0.011, '#f7f4ee', INK_IN * 0.6);
  o.line([[0.0, Y(0.44)], [0.0, Y(0.88)]], INK_IN * 0.8, soft(0.55));
  o.patch(o.rect(-0.62, -0.3, Y(0.3), Y(0.38)), '#fbfaf5', INK_IN * 0.7);                           // name tag
  o.patch(o.rect(-0.62, -0.3, Y(0.3), Y(0.318)), L.main, 0);
  for (const t of [0.34, 0.36]) o.line([[-0.57, Y(t)], [-0.38 + (t > 0.35 ? -0.06 : 0), Y(t)]], 0.0035, '#3a3a48');
  o.dot(0.46, Y(0.34), 0.03, L.accent ?? GOLD, INK_IN * 0.7); o.dot(0.46, Y(0.34), 0.013, '#fbfaf5', 0);   // store badge
  pocket(o, -0.52, 0.66, 0.78, L.main); pocket(o, 0.52, 0.66, 0.78, L.main);
  o.band(Y(0.84), Y(0.88), dk); o.line([[-PI, Y(0.84)], [PI, Y(0.84)]], INK_IN * 0.7, soft(0.6));
  o.patch(o.rect(PI - 0.55, PI + 0.55, c - 0.012, c + 0.03), L.second, INK_IN * 0.6);
}};

/** the PUDDING CO. BOSS: navy pinstripe three-piece suit, grey waistcoat, gold watch chain, red tie, white pocket square, lapel pin */
ob.bossSuit = {inside: (o) => {
  const {L} = o, Y = Yf(o), c = chinY(o), dk = shadeHex(L.main, 0.7), wc = '#5d6680';
  for (let lon = -PI + 0.09; lon < PI; lon += 0.18) o.line([[lon, c + 0.02], [lon, Y(0.92)]], 0.0028, 'rgba(225,230,245,.3)');   // pinstripes
  o.band(Y(0.92), o.bot + 0.02, L.pants ?? L.main);
  o.patch([[-0.36, c], [0.36, c], [0.24, Y(0.82)], [-0.24, Y(0.82)]], wc, INK_IN * 0.8);              // waistcoat
  shirtTie(o, c, L.second, L.accent, 0.4, 0.22);
  for (const t of [0.5, 0.6, 0.7]) o.dot(0, Y(t), 0.011, '#2a2a36', INK_IN * 0.5);
  o.line([[-0.05, Y(0.62)], [-0.2, Y(0.67)], [-0.34, Y(0.64)]], 0.007, GOLD); o.dot(-0.36, Y(0.635), 0.016, GOLD, INK_IN * 0.6);   // watch chain
  for (const s of [-1, 1]) o.patch([[s * 0.34, c - 0.008], [s * 0.5, c + 0.03], [s * 0.43, c + 0.085], [s * 0.5, c + 0.11], [s * 0.27, Y(0.8)], [s * 0.22, Y(0.74)], [s * 0.28, c + 0.07]], dk, INK_IN);
  o.patch([[-0.6, Y(0.35)], [-0.55, Y(0.305)], [-0.5, Y(0.34)], [-0.45, Y(0.3)], [-0.41, Y(0.35)]], '#fbfaf5', INK_IN * 0.6);   // pocket square
  o.patch(o.rect(-0.66, -0.38, Y(0.35), Y(0.385)), dk, INK_IN * 0.6);
  o.dot(0.42, c + 0.13, 0.014, GOLD, INK_IN * 0.6);                                               // lapel pin
  for (const s of [-1, 1]) o.patch(o.rect(s * 0.55 - 0.15, s * 0.55 + 0.15, Y(0.8), Y(0.84)), dk, INK_IN * 0.7);
  o.line([[-PI, Y(0.92)], [PI, Y(0.92)]], INK_IN * 0.8, soft(0.55));
  o.patch(o.rect(PI - 0.62, PI + 0.62, c - 0.012, c + 0.04), dk, INK_IN * 0.7);
}};

/** the STORE MANAGER: pale blue short-sleeve shirt, navy tie, name tag, pens in the pocket, a belt */
ob.mgrShirt = {inside: (o) => {
  const {L} = o, Y = Yf(o), c = chinY(o);
  o.band(Y(0.86), o.bot + 0.02, L.pants ?? '#5a4a3a');
  o.band(Y(0.83), Y(0.87), '#3a2c22'); o.patch(o.rect(-0.08, 0.08, Y(0.83), Y(0.87)), GOLD, INK_IN * 0.6);
  shirtTie(o, c, shadeHex(L.main, 1.1), L.accent, 0.62, 0.0);
  o.line([[0.08, Y(0.3)], [0.08, Y(0.83)]], INK_IN * 0.7, soft(0.5));
  for (const t of [0.42, 0.56, 0.7]) o.dot(0.12, Y(t), 0.009, '#fbfaf5', INK_IN * 0.5);
  pocket(o, 0.5, 0.33, 0.44, L.main);
  o.line([[0.44, Y(0.27)], [0.44, Y(0.34)]], 0.012, '#2b4f9a'); o.line([[0.5, Y(0.28)], [0.5, Y(0.34)]], 0.012, '#c8342a');   // pens
  o.patch(o.rect(-0.66, -0.36, Y(0.32), Y(0.39)), '#fbfaf5', INK_IN * 0.7); o.patch(o.rect(-0.66, -0.36, Y(0.32), Y(0.338)), '#d63a32', 0);
  o.line([[-0.6, Y(0.36)], [-0.44, Y(0.36)]], 0.0035, '#3a3a48');
  o.patch(o.rect(PI - 0.55, PI + 0.55, c - 0.012, c + 0.03), shadeHex(L.main, 1.1), INK_IN * 0.6);
}};

/** a red VOLUNTEER apron (no logo) over any outfit: bib, neck strap, ties, big front pocket */
const apron = (o: O, col: string) => {
  const Y = Yf(o), c = chinY(o), dk = shadeHex(col, 0.72);
  o.patch([[-0.42, Y(0.3)], [0.42, Y(0.3)], [0.46, Y(0.56)], [0.86, Y(0.6)], [0.9, o.bot - 0.004], [-0.9, o.bot - 0.004], [-0.86, Y(0.6)], [-0.46, Y(0.56)]], col, INK_IN);
  for (const s of [-1, 1]) o.line([[s * 0.4, Y(0.3)], [s * 0.3, c + 0.02]], 0.014, col);
  o.patch(o.rect(-0.4, 0.4, Y(0.7), Y(0.84)), dk, INK_IN * 0.8); o.line([[0, Y(0.7)], [0, Y(0.84)]], INK_IN * 0.6, soft(0.5));
  o.dot(0, Y(0.42), 0.04, '#fbfaf5', INK_IN * 0.7);   // a plain white badge with a small heart (no real logo)
  o.dot(-0.012, Y(0.415), 0.012, col, 0); o.dot(0.012, Y(0.415), 0.012, col, 0); o.patch([[-0.024, Y(0.418)], [0.024, Y(0.418)], [0, Y(0.442)]], col, 0);
  for (const s of [-1, 1]) o.line([[s * 0.9, Y(0.6)], [s * (PI - 0.25), Y(0.6)]], 0.011, col);
};
for (const base of ['dressPearls', 'cardigan', 'sweater', 'hoodie', 'dayDress']) {
  const b = ob[base]; if (!b) continue;
  ob['vol_' + base] = {inside: (o) => { b.inside(o); apron(o, '#d23c34'); }, over: b.over};
}

/** AIRLINE AGENT: navy blazer, gold buttons, yellow neck scarf, wing pin */
ob.agentBlazer = {inside: (o) => {
  const {L} = o, Y = Yf(o), c = chinY(o), dk = shadeHex(L.main, 0.7);
  o.band(Y(0.9), o.bot + 0.02, L.pants ?? L.main);
  o.patch([[-0.28, c], [0.28, c], [0.05, Y(0.48)], [-0.05, Y(0.48)]], L.second, INK_IN * 0.8);
  o.patch([[-0.2, c + 0.01], [0.2, c + 0.01], [0.1, c + 0.06], [0.16, Y(0.42)], [0.04, Y(0.4)], [0, c + 0.07], [-0.1, c + 0.05]], L.accent, INK_IN * 0.7);   // scarf knot
  for (const s of [-1, 1]) o.patch([[s * 0.28, c - 0.008], [s * 0.44, c + 0.03], [s * 0.1, Y(0.55)], [s * 0.06, Y(0.5)], [s * 0.22, c + 0.07]], dk, INK_IN);
  for (const t of [0.6, 0.72]) for (const s of [-1, 1]) o.dot(s * 0.12, Y(t), 0.011, GOLD, INK_IN * 0.6);
  o.patch([[0.4, Y(0.36)], [0.62, Y(0.36)], [0.66, Y(0.33)], [0.51, Y(0.345)], [0.36, Y(0.33)]], GOLD, INK_IN * 0.5);   // wing pin
  o.line([[-PI, Y(0.9)], [PI, Y(0.9)]], INK_IN * 0.8, soft(0.55));
}};
/** FLIGHT ATTENDANT: navy dress-uniform, red neck scarf, gold buttons, white collar, belt */
ob.attendant = {inside: (o) => {
  const {L} = o, Y = Yf(o), c = chinY(o), dk = shadeHex(L.main, 0.72);
  for (const s of [-1, 1]) o.patch([[s * 0.03, c - 0.004], [s * 0.32, c - 0.01], [s * 0.26, c + 0.065], [s * 0.06, c + 0.05]], L.second, INK_IN * 0.8);
  o.patch([[-0.16, c + 0.02], [0.16, c + 0.02], [0.24, c + 0.1], [0.1, c + 0.07], [0.02, Y(0.4)], [-0.06, c + 0.07]], L.accent, INK_IN * 0.7);
  o.band(Y(0.6), Y(0.64), dk); o.patch(o.rect(-0.07, 0.07, Y(0.6), Y(0.64)), GOLD, INK_IN * 0.6);
  for (const t of [0.42, 0.52]) for (const s of [-1, 1]) o.dot(s * 0.12, Y(t), 0.011, GOLD, INK_IN * 0.6);
  for (const lon of [-0.8, -0.3, 0.3, 0.8]) o.line([[lon * 0.85, Y(0.66)], [lon, o.bot - 0.01]], 0.0035, soft(0.25));
  o.patch([[0.42, Y(0.33)], [0.62, Y(0.33)], [0.66, Y(0.305)], [0.52, Y(0.318)], [0.38, Y(0.305)]], GOLD, INK_IN * 0.5);
}};

// ---------------- the people ----------------
export const HERO = wear('zain', 'pudhero', {outfit: 'heroBlazer', main: '#2a5fc0', second: '#f8f5ef', accent: '#e23b3b', pants: '#2b2f3a', glasses: true});
/** the clerk: no cap any more (the big red dome hid his brows) - his hair, bow tie, red vest and name tag say 'store clerk' */
export const CLERK = wear('rafay', 'pudclerk', {outfit: 'clerkVest', main: '#d8362f', second: '#f8f5ef', accent: '#f3c437', pants: '#2e3442', hat: undefined, hairStyle: 'shag'});
export const BOSS = wear('bhola', 'pudboss', {outfit: 'bossSuit', main: '#243058', second: '#f8f5ef', accent: '#d8362f', pants: '#243058'});
export const MANAGER = wear('ustad', 'pudmgr', {outfit: 'mgrShirt', main: '#a9cdea', second: '#f8f5ef', accent: '#243058', pants: '#6a5640', hat: undefined});
export const VOL1 = wear('khala', 'pudvol', {outfit: 'vol_dressPearls'});
export const VOL2 = wear('dada', 'pudvol', {outfit: 'vol_cardigan'});
export const VOL3 = wear('mahi', 'pudvol', {outfit: 'vol_sweater'});
export const AGENT = wear('sana', 'pudagent', {outfit: 'agentBlazer', main: '#243058', second: '#f8f5ef', accent: '#f3c437', pants: '#243058', hairStyle: 'bun'});
export const ATTENDANT = wear('ayesha', 'pudatt', {outfit: 'attendant', main: '#243058', second: '#f8f5ef', accent: '#d8362f', hairStyle: 'bun'});
/** body widths (x the cast width): a little slimmer than the cast default, never the v31 sticks */
const WIDE: [string, number][] = [[HERO, 0.95], [CLERK, 0.95], [BOSS, 1.2], [MANAGER, 1.05], [AGENT, 0.95], [ATTENDANT, 0.95]];
for (const [id, w] of WIDE) { const L = (LOOKS as Record<string, {wide?: number}>)[id]; if (L) L.wide = w; }
export const CAST = {HERO, CLERK, BOSS, MANAGER, VOL1, VOL2, VOL3, AGENT, ATTENDANT};
