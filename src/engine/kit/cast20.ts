// CAST 20 (v24, 2026-12-13): twenty ORIGINAL characters made with the style kit (RC formula: white egg head, solid marker outline,
// pill body, stick limbs) - our own faces / clothes / hats, every RC rule from kit.ts applies automatically (kitAdd).
//
// BASE vs WARDROBE: a person = BASE (who they are: height, build, head shape, facial hair, glasses, hair colour) + WEAR (what they
// have on today: outfit + colours, hairstyle, hat). Change clothes / hair / hat later without touching the person:
//     const who = wear('zain', 'winter', {outfit: 'parka', main: '#2f6f73', hat: 'beanie', hatCol: '#e0b03a'});
// returns a new character id (same face + body, new wardrobe) to use in a stage.
import {kitAdd, kitOutfit} from './kit';
import {shadeHex, type OutfitCtx} from '../chars/cp_body';
import {INK, INK_IN} from '../chars/cp_core';

const PI = Math.PI;
const {ob, pocket, collar, Yf, chinY, soft} = kitOutfit;

// ---------------- new outfits (painted on the bean: lon 0 = front, +-PI = back; y = 0 top .. 1 bottom via Yf) ----------------
const ribRow = (o: OutfitCtx, t0: number, t1: number, col: string, step = 0.09) => { const Y = Yf(o);
  o.band(Y(t0), Y(t1), col); for (let lon = -PI + step / 2; lon < PI; lon += step) o.line([[lon, Y(t0) + 0.004], [lon, Y(t1) - 0.004]], 0.0028, soft(0.32)); };
/** ZAIN: bomber jacket open over a tee - rib collar / hem, slanted welt pockets, zip edges, back yoke */
ob.bomber = {inside: (o) => {
  const {L} = o, Y = Yf(o), c = chinY(o), dk = shadeHex(L.main, 0.72);
  o.band(Y(0.86), o.bot + 0.02, L.pants ?? '#33415c');
  o.patch([[-0.27, c + 0.01], [0.27, c + 0.01], [0.13, Y(0.8)], [-0.13, Y(0.8)]], L.second, INK_IN * 0.8);             // the tee
  o.line([[-0.06, c + 0.03], [0, c + 0.06], [0.06, c + 0.03]], INK_IN * 0.8, soft(0.6));                                // tee neckline
  ribRow(o, 0.8, 0.86, dk);
  for (const s of [-1, 1]) {
    o.line([[s * 0.27, c + 0.01], [s * 0.13, Y(0.8)]], INK_IN * 1.15, INK);                                               // open front edges
    o.line([[s * 0.31, c + 0.02], [s * 0.17, Y(0.8)]], 0.006, shadeHex(L.main, 1.2));                                    // zip tape
    o.line([[s * 0.5, Y(0.56)], [s * 0.66, Y(0.7)]], 0.012, dk); o.line([[s * 0.5, Y(0.56)], [s * 0.66, Y(0.7)]], INK_IN * 0.7, INK);   // welt pockets
  }
  o.patch(o.rect(-PI, PI, c - 0.012, c + 0.035), dk, 0); o.line([[-PI, c + 0.035], [PI, c + 0.035]], INK_IN * 0.8, soft(0.7));   // rib collar
  o.dot(0.17, Y(0.7), 0.011, L.accent, INK_IN * 0.7);                                                                    // zip pull
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const t0 = 0.08 + i * 0.13, t1 = t0 + 0.06;                     // v27 stitch dashes along the zip
    const ax = s * (0.35 - 0.16 * t0), ay = c + 0.03 + (Y(0.8) - c - 0.03) * t0, bx = s * (0.35 - 0.16 * t1), by = c + 0.03 + (Y(0.8) - c - 0.03) * t1;
    o.line([[ax, ay], [bx, by]], 0.0045, shadeHex(L.main, 0.6)); }
  for (const s of [-1, 1]) o.line([[s * 0.47, Y(0.5)], [s * 0.6, Y(0.63)]], 0.004, shadeHex(L.main, 1.25));            // v27 pocket welt highlight
  o.patch([[-0.46, Y(0.3)], [-0.34, Y(0.3)], [-0.34, Y(0.38)], [-0.46, Y(0.38)]], L.accent, INK_IN * 0.6);           // v27 chest patch on the jacket
  o.line([[PI - 0.6, c + 0.13], [PI + 0.6, c + 0.13]], INK_IN * 0.8, soft(0.5));                                         // back yoke
}};
/** DADA: knit cardigan over a shirt + bow tie - V opening, button column, two patch pockets, rib hem */
ob.cardigan = {inside: (o) => {
  const {L} = o, Y = Yf(o), c = chinY(o), dk = shadeHex(L.main, 0.8);
  for (let lon = -PI + 0.085; lon < PI; lon += 0.17) o.line([[lon, c], [lon, Y(0.86)]], 0.004, soft(0.12));             // knit ribs
  o.band(Y(0.9), o.bot + 0.02, L.pants ?? '#5a5550');
  o.patch([[-0.24, c + 0.005], [0.24, c + 0.005], [0.05, Y(0.42)], [-0.05, Y(0.42)]], L.second, INK_IN * 0.8);         // shirt V
  collar(o, c, L.second);
  o.patch([[-0.07, c + 0.01], [0.0, c + 0.035], [0.07, c + 0.01], [0.07, c + 0.06], [0.0, c + 0.035], [-0.07, c + 0.06]], L.accent, INK_IN * 0.8);   // bow tie
  o.line([[0.03, Y(0.42)], [0.04, Y(0.86)]], INK_IN, INK);
  for (const t of [0.48, 0.58, 0.68, 0.78]) o.dot(0.075, Y(t), 0.012, L.accent, INK_IN * 0.7);
  pocket(o, -0.6, 0.62, 0.78, L.main); pocket(o, 0.62, 0.62, 0.78, L.main);
  ribRow(o, 0.86, 0.92, dk, 0.08);
  o.patch(o.rect(PI - 0.55, PI + 0.55, c - 0.02, c + 0.03), dk, INK_IN * 0.8);
}};
/** ROCKY: track jacket - centre zip, stand collar, two white side stripes, dark track pants with a side stripe */
ob.track = {inside: (o) => {
  const {L} = o, Y = Yf(o), c = chinY(o), wh = L.second ?? '#f4f4f0', dk = shadeHex(L.main, 0.75);
  o.band(Y(0.82), o.bot + 0.02, L.pants ?? '#23262e');
  for (const s of [-1, 1]) { o.line([[s * 1.42, Y(0.82)], [s * 1.42, o.bot]], 0.012, wh);
    o.line([[s * 1.12, c + 0.02], [s * 1.12, Y(0.78)]], 0.016, wh); o.line([[s * 1.24, c + 0.02], [s * 1.24, Y(0.78)]], 0.016, wh); }
  o.line([[0, c + 0.02], [0, Y(0.8)]], 0.012, '#2a2a30'); o.line([[0, c + 0.02], [0, Y(0.8)]], 0.005, '#d8d4cc');        // zip
  o.dot(0.02, c + 0.07, 0.012, L.accent, INK_IN * 0.7);
  o.patch(o.rect(-PI, PI, c - 0.015, c + 0.04), dk, 0); o.line([[-PI, c + 0.04], [PI, c + 0.04]], INK_IN * 0.8, soft(0.7));   // stand collar
  ribRow(o, 0.77, 0.82, dk);
  o.dot(-0.45, Y(0.3), 0.026, wh, INK_IN * 0.8); o.dot(-0.45, Y(0.3), 0.012, L.accent, 0);                               // chest logo
}};
/** RAFAY: hoodie - kangaroo pocket, drawstrings, the hood lying on the back, rib cuffs at the hem */
ob.hoodie = {inside: (o) => {
  const {L} = o, Y = Yf(o), c = chinY(o), dk = shadeHex(L.main, 0.76);
  o.band(Y(0.86), o.bot + 0.02, L.pants ?? '#2f3542');
  o.patch([[-0.5, Y(0.56)], [0.5, Y(0.56)], [0.62, Y(0.8)], [-0.62, Y(0.8)]], shadeHex(L.main, 0.92), INK_IN);          // kangaroo pocket
  for (const s of [-1, 1]) { o.line([[s * 0.5, Y(0.56)], [s * 0.6, Y(0.74)]], INK_IN * 0.7, soft(0.5));
    o.line([[s * 0.09, c + 0.01], [s * 0.11, Y(0.4)]], 0.007, L.second ?? '#f4ead6'); o.dot(s * 0.11, Y(0.41), 0.009, L.second ?? '#f4ead6', INK_IN * 0.6); }
  o.patch(o.rect(PI - 0.95, PI + 0.95, c - 0.02, c + 0.16), dk, INK_IN);                                                // hood on the back
  o.line([[PI - 0.8, c + 0.12], [PI, c + 0.155], [PI + 0.8, c + 0.12]], INK_IN * 0.7, soft(0.5));
  o.patch([[-0.2, c - 0.01], [0.2, c - 0.01], [0.12, c + 0.045], [-0.12, c + 0.045]], dk, INK_IN * 0.8);               // hood opening at the neck
  ribRow(o, 0.8, 0.86, dk);
  o.dot(0.0, Y(0.33), 0.03, L.accent, INK_IN * 0.8);
}};
/** AYESHA: day dress with a round white collar, a thin belt and a buttoned bodice */
ob.dayDress = {inside: (o) => {
  ob.dress.inside(o);
  const {L} = o, Y = Yf(o), c = chinY(o);
  for (const s of [-1, 1]) o.patch([[s * 0.02, c - 0.005], [s * 0.3, c - 0.01], [s * 0.3, c + 0.05], [s * 0.08, c + 0.06]], L.second, INK_IN * 0.9);
  o.band(Y(0.47), Y(0.51), L.accent); o.dot(0, Y(0.49), 0.016, shadeHex(L.accent, 0.8), INK_IN * 0.7);
  for (const t of [0.24, 0.32, 0.4]) o.dot(0, Y(t), 0.009, L.second, INK_IN * 0.6);
}};

/** USTAD: mechanic jumpsuit - one colour top to toe, collar, zip, flap chest pockets, a belt, a white name patch */
ob.jumpsuit = {inside: (o) => {
  const {L} = o, Y = Yf(o), c = chinY(o), dk = shadeHex(L.main, 0.78);
  o.band(Y(0.9), o.bot + 0.02, L.main);
  collar(o, c, shadeHex(L.main, 0.9));
  o.line([[0.0, c + 0.03], [0.0, Y(0.9)]], 0.008, dk); o.line([[0.0, c + 0.03], [0.0, Y(0.9)]], INK_IN * 0.6, soft(0.6));
  pocket(o, -0.45, 0.3, 0.44, L.main, L.accent); pocket(o, 0.45, 0.3, 0.44, L.main, L.accent);
  o.patch(o.rect(-0.62, -0.28, Y(0.22), Y(0.27)), '#f4f2ea', INK_IN * 0.7);
  o.line([[-0.58, Y(0.245)], [-0.34, Y(0.245)]], INK_IN * 0.6, soft(0.55));
  o.band(Y(0.6), Y(0.65), L.accent); o.patch(o.rect(-0.09, 0.09, Y(0.595), Y(0.655)), '#c9c4b8', INK_IN * 0.7);
  for (const s of [-1, 1]) o.line([[s * 0.7, Y(0.68)], [s * 0.7, Y(0.88)]], INK_IN * 0.6, soft(0.4));
  o.line([[PI - 0.7, c + 0.13], [PI + 0.7, c + 0.13]], INK_IN * 0.8, soft(0.5));
}};
/** HAKEEM: the lab coat + a stethoscope round the neck */
ob.labcoatSteth = {inside: (o) => {
  ob.labcoat.inside(o);
  const Y = Yf(o), c = chinY(o), T = '#3a3d48';
  o.line([[-0.32, c + 0.01], [-0.34, Y(0.24)], [-0.22, Y(0.4)], [-0.12, Y(0.46)]], 0.011, T);
  o.line([[0.32, c + 0.01], [0.3, Y(0.2)], [0.22, Y(0.3)]], 0.011, T);
  o.dot(-0.12, Y(0.47), 0.026, '#c9ccd4', INK_IN); o.dot(-0.12, Y(0.47), 0.012, '#8e939e', 0);
}};
/** pearls under the collar (KHALA, NANI) */
const pearls = (base: string) => ({inside: (o: OutfitCtx) => { ob[base].inside(o); const c = chinY(o);
  for (let i = -6; i <= 6; i++) { const lon = i * 0.09; o.dot(lon, c + 0.05 + 0.035 * (1 - Math.cos(lon * 2.2)), 0.0125, '#f6f1e6', INK_IN * 0.55); } }});
ob.dressPearls = pearls('dress');
/** SETH: the suit + a gold watch chain across the belly */
ob.suitChain = {inside: (o) => {
  ob.suit.inside(o);
  const Y = Yf(o);
  for (let i = 0; i <= 10; i++) { const u = i / 10, lon = 0.06 + 0.5 * u; o.dot(lon, Y(0.53) + 0.045 * Math.sin(Math.PI * u), 0.007, '#e8c04a', 0); }
  o.dot(0.6, Y(0.55), 0.018, '#e8c04a', INK_IN * 0.7);
}};
/** KAPTAN: uniform + ribbon bars on the left chest */
ob.policeMedals = {inside: (o) => {
  ob.police.inside(o);
  const Y = Yf(o), cols = ['#b8362c', '#2f6fb5', '#e8c04a', '#2a8a4a', '#f4f0e6', '#b8362c'];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) {
    const l0 = -0.62 + i * 0.1, y0 = Y(0.27) + r * 0.024; o.patch(o.rect(l0, l0 + 0.095, y0, y0 + 0.02), cols[r * 3 + i], INK_IN * 0.5);
  }
}};

// ---------------- base / wardrobe ----------------
type Shape = {w?: number; h?: number; jaw?: number; sq?: number; sk?: number; lean?: number; tilt?: number};
export type Base = {name: string; role: string; hair: string; scale?: number; headK?: number; wide?: number; bean?: {ws?: number; wb?: number; pt?: number; pb?: number};
  mustache?: 'brush' | 'handlebar' | 'walrus'; glasses?: boolean; ears?: boolean; bigArms?: boolean; shape?: Shape};
export type Wear = {hairStyle: string; outfit: string; main: string; second: string; accent: string; pants?: string; hair?: string; hat?: string; hatCol?: string;
  hatBand?: string; capBack?: boolean; hatDy?: number; dots?: string; lace?: boolean; check?: string; suspenders?: string; badge?: string; mustache?: Base['mustache'] | false;
  glasses?: boolean; ears?: boolean};
const BASES: Record<string, Base> = {}, WEARS: Record<string, Wear> = {}, VARIANTS: Record<string, string> = {};
const lookOf = (b: Base, w: Wear) => {
  const {name: _n, role: _r, shape: _s, ...base} = b;
  return {...base, ...w, hair: w.hair ?? b.hair, mustache: w.mustache === false ? undefined : (w.mustache ?? b.mustache), glasses: w.glasses ?? b.glasses};
};
/** register a person: base (identity) + default wardrobe */
export function person(id: string, base: Base, w: Wear) { BASES[id] = base; WEARS[id] = w; kitAdd(id, lookOf(base, w), base.shape ?? {}); }
/** the same person in other clothes / hair / hat: returns the id of that version (ids stay [a-z0-9] - the card keys need it) */
export function wear(id: string, name: string, w: Partial<Wear>): string {
  const key = id + ':' + name; if (VARIANTS[key]) return VARIANTS[key];
  const nid = id + 'v' + (Object.keys(VARIANTS).filter((k) => k.startsWith(id + ':')).length + 1);
  const b = BASES[id]; if (!b) throw new Error('wear(): unknown person ' + id);
  kitAdd(nid, lookOf(b, {...WEARS[id], ...w} as Wear), b.shape ?? {}); VARIANTS[key] = nid; return nid;
}
export const baseOf = (id: string) => BASES[id];

// ---------------- the 20 ----------------
// MEN
person('zain',   {name: 'Zain', role: 'hero', hair: '#2b1d16', scale: 1.0, wide: 1.1, shape: {w: 1.0, h: 1.0, jaw: 0.02}},
  {hairStyle: 'quiff', outfit: 'bomber', main: '#d99a2b', second: '#2a7d78', accent: '#c0392b', pants: '#33415c'});
person('bilal',  {name: 'Bilal', role: 'tall', hair: '#1d1715', scale: 1.2, headK: 0.9, wide: 0.88, glasses: true, shape: {w: 0.97, h: 1.06, jaw: -0.02}},
  {hairStyle: 'slick', outfit: 'suit', main: '#3e4658', second: '#f4ead6', accent: '#b8362c', pants: '#2e3442'});
person('bhola',  {name: 'Bhola', role: 'big', hair: '#3a2a20', scale: 1.06, wide: 1.42, bean: {wb: 0.245, pb: 2.6}, mustache: 'walrus', ears: true, shape: {w: 1.08, h: 0.96, jaw: 0.12}},
  {hairStyle: 'bald', outfit: 'sweater', main: '#c0392b', second: '#f4ead6', accent: '#f2c94c', pants: '#3b3f52'});
person('chotu',  {name: 'Chotu', role: 'short', hair: '#c8682e', scale: 0.8, headK: 1.12, wide: 1.1, glasses: true, shape: {w: 1.03, h: 0.98}},
  {hairStyle: 'part', outfit: 'vest', main: '#5a8f5c', second: '#f4ead6', accent: '#c0392b', pants: '#3b3f52'});
person('dada',   {name: 'Dada', role: 'grandpa', hair: '#e9e6e0', scale: 0.92, wide: 1.1, glasses: true, mustache: 'brush', ears: true, shape: {w: 1.02, h: 0.97, jaw: 0.06}},
  {hairStyle: 'slick', outfit: 'cardigan', main: '#b08d5f', second: '#f4ead6', accent: '#7a2e3a', pants: '#5a5550'});
person('rocky',  {name: 'Rocky', role: 'athlete', hair: '#2a1f1a', scale: 1.06, wide: 1.35, bigArms: true, shape: {w: 1.02, h: 0.98, jaw: 0.1}},
  {hairStyle: 'kid', hat: 'cap', capBack: true, hatCol: '#c0392b', hatBand: '#8e241b', outfit: 'track', main: '#2d6cb5', second: '#f4f4f0', accent: '#f2c94c', pants: '#23262e'});
person('kisan',  {name: 'Kisan', role: 'farmer', hair: '#3a2a1e', scale: 1.0, wide: 1.15, mustache: 'brush', ears: true, shape: {w: 1.03, h: 0.98, jaw: 0.08}},
  {hairStyle: 'part', hat: 'cowboy', hatCol: '#d9b56b', hatBand: '#7a4e2d', outfit: 'plaid', main: '#4f8a3c', check: '#24461c', suspenders: '#c98a2e', second: '#e8d8b8', accent: '#e0b040', pants: '#6b5a44'});
person('hakeem', {name: 'Hakeem', role: 'doctor', hair: '#9e9a96', scale: 1.02, wide: 1.1, bean: {wb: 0.235, pb: 3.0}, glasses: true, mustache: 'brush', ears: true, shape: {w: 1.0, h: 1.01}},
  {hairStyle: 'part', outfit: 'labcoatSteth', main: '#f4f2ec', second: '#8fb6d6', accent: '#2f6f73', pants: '#4a4f5a'});
person('seth',   {name: 'Seth', role: 'rich man', hair: '#1d1715', scale: 0.98, wide: 1.3, bean: {wb: 0.238}, mustache: 'handlebar', shape: {w: 1.05, h: 0.97, jaw: 0.1}},
  {hairStyle: 'slick', hat: 'tophat', hatCol: '#1f1a22', hatBand: '#7a2a3a', outfit: 'suitChain', main: '#5b2a4e', second: '#f4ead6', accent: '#e0b040', pants: '#3a2033'});
person('kaptan', {name: 'Kaptan', role: 'army officer', hair: '#2a1f1a', scale: 1.08, wide: 1.15, bean: {ws: 0.2, wb: 0.226}, ears: true, shape: {w: 1.02, h: 1.03, jaw: 0.06}},
  {hairStyle: 'part', hat: 'police', hatCol: '#4f5a3a', hatBand: '#2f3a22', hatDy: 0.05, outfit: 'policeMedals', main: '#5b6b40', second: '#e8e2d0', accent: '#d8b040', badge: '#d8b040', pants: '#4a5634'});
person('ustad',  {name: 'Ustad', role: 'mechanic', hair: '#2a1f1a', scale: 1.0, wide: 1.25, bean: {ws: 0.205, wb: 0.232}, mustache: 'brush', ears: true, shape: {w: 1.04, h: 0.97, jaw: 0.1}},
  {hairStyle: 'part', hat: 'cap', hatCol: '#3d3d44', hatBand: '#26262c', outfit: 'jumpsuit', main: '#e07a2e', second: '#f4ead6', accent: '#3d3d44', pants: '#e07a2e'});
person('rafay',  {name: 'Rafay', role: 'teen', hair: '#3b2a1e', scale: 0.88, headK: 1.06, wide: 1.0, shape: {w: 1.0, h: 1.0, jaw: -0.02}},
  {hairStyle: 'shag', outfit: 'hoodie', main: '#6b4fa0', second: '#f4ead6', accent: '#f2c94c', pants: '#2f3542'});
person('bablu',  {name: 'Bablu', role: 'boy', hair: '#5a3a24', scale: 0.64, headK: 1.18, wide: 1.1, shape: {w: 1.02, h: 0.97}},
  {hairStyle: 'kid', hat: 'cap', hatCol: '#2a7d78', hatBand: '#1d5a56', outfit: 'kid', main: '#f2b234', second: '#4a6a9a', accent: '#c0392b'});
// WOMEN
person('gudiya', {name: 'Gudiya', role: 'girl', hair: '#4a2a1e', scale: 0.62, headK: 1.2, wide: 1.05, shape: {w: 1.0, h: 1.0, jaw: -0.06}},
  {hairStyle: 'pigtails', outfit: 'dress', main: '#e86a92', second: '#f6efe2', accent: '#f2c94c', dots: '#fbd3e0', lace: true});
person('ayesha', {name: 'Ayesha', role: 'heroine', hair: '#3b2418', scale: 0.96, wide: 1.05, shape: {w: 0.99, h: 1.02, jaw: -0.06}},
  {hairStyle: 'long', outfit: 'dayDress', main: '#2a8a86', second: '#f6efe2', accent: '#e0b040'});
person('sana',   {name: 'Sana', role: 'office', hair: '#1d1715', scale: 1.0, wide: 1.0, glasses: true, shape: {w: 0.99, h: 1.01, jaw: -0.05}},
  {hairStyle: 'bob', outfit: 'suit', main: '#2f4a7a', second: '#f4ead6', accent: '#e0b040', pants: '#2a3550'});
person('mahi',   {name: 'Mahi', role: 'teen girl', hair: '#b5562a', scale: 0.88, headK: 1.06, wide: 1.0, shape: {w: 0.99, h: 1.0, jaw: -0.06}},
  {hairStyle: 'wave', outfit: 'sweater', main: '#f2a7b8', second: '#f4ead6', accent: '#7a4e9a', pants: '#3a4a7a'});
person('khala',  {name: 'Khala', role: 'auntie', hair: '#2a1f1a', scale: 0.94, wide: 1.32, bean: {wb: 0.25, pb: 3.0}, shape: {w: 1.06, h: 0.97, jaw: 0.04}},
  {hairStyle: 'bun', outfit: 'dressPearls', main: '#8e2b45', second: '#f6efe2', accent: '#e0b040', dots: '#e0b040'});
person('zara',   {name: 'Zara', role: 'police', hair: '#3b2418', scale: 1.08, headK: 0.95, wide: 0.98, shape: {w: 0.99, h: 1.02, jaw: -0.05}},
  {hairStyle: 'bun', hat: 'police', hatCol: '#1f2c4a', hatBand: '#111a2e', hatDy: 0.05, outfit: 'police', main: '#2a3a5e', second: '#f0ece0', accent: '#e8c040', badge: '#e8c040', pants: '#1f2c4a'});
person('nani',   {name: 'Nani', role: 'grandma', hair: '#e6e2e8', scale: 0.86, wide: 1.2, bean: {wb: 0.25, pb: 3.4}, glasses: true, shape: {w: 1.02, h: 0.97, jaw: 0.04}},
  {hairStyle: 'bun', outfit: 'dressPearls', main: '#7a5a9a', second: '#f6efe2', accent: '#f2b234', lace: true});

// ---------------- wardrobe examples (same person, other clothes / hair / hat) ----------------
export const WARDROBE: Record<string, string> = {
  'zain': 'zain',
  'zain:winter': wear('zain', 'winter', {outfit: 'parka', main: '#2f6f73', second: '#f4ead6', accent: '#e0b03a', hat: 'beanie', hatCol: '#e0b03a', hatBand: '#b8862a', pants: '#33415c'}),
  'zain:wedding': wear('zain', 'wedding', {outfit: 'suit', main: '#1f1f2a', second: '#f4ead6', accent: '#b8362c', hairStyle: 'slick', pants: '#1f1f2a'}),
  // v27c MAIN-CHARACTER look for the Pudding Guy: round glasses, bright blue blazer, white shirt, red tie (a clear hero silhouette)
  'zain:engineer': wear('zain', 'engineer', {outfit: 'suit', main: '#2160c4', second: '#f7f4ee', accent: '#e63946', pants: '#2b2f3a', glasses: true}),
  'zain:sport': wear('zain', 'sport', {outfit: 'track', main: '#2a8a4a', second: '#f4f4f0', accent: '#f2c94c', hairStyle: 'kid', hat: 'cap', capBack: true, hatCol: '#f2c94c', hatBand: '#c9a12e', pants: '#23262e'}),
  'ayesha': 'ayesha',
  'ayesha:office': wear('ayesha', 'office', {hairStyle: 'bun', outfit: 'suit', main: '#7a2e3a', second: '#f4ead6', accent: '#e0b040', pants: '#2a2a33', glasses: true}),
  'ayesha:party': wear('ayesha', 'party', {hairStyle: 'wave', outfit: 'dress', main: '#c0392b', second: '#f6efe2', accent: '#f2c94c', dots: '#f2c94c'}),
};
export {CAST20, CAST20_ROWS, CAST20_META} from './cast20_ids';
