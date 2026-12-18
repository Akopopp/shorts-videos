// PATH: code/src/engine/chars/cp_core.ts   (REPLACES the file - STYLE KIT v2)  -> copy the SAME file to src/engine/chars_full/cp_core.ts
// CHARACTER CORE: skeleton, cast (LOOKS + SHAPES), the ink system, the texture cache and the TURNAROUND projection helpers.
// Every other character module imports ONLY from this file; charparts.ts re-exports all of them.
// v3 CRISP AT 1440p: every character / prop canvas texture is painted at TEX_RES x its design resolution. TEX_RES comes from the render's
// input props ({"texScale": 2.67} for a 1440x2560 render of the 540x960 comp at --scale=8/3; default 1.6). Ink widths are in metres, so
// lines scale with the texture and stay the same visual thickness - just sharper.
// STYLE KIT v2: INK / INK_OUT / INK_IN are now live `let` exports + setInkStyle(colour, widthK). Nobody calls it except the style kit,
// so every old story keeps the old ink exactly. (SK is a plain object: the kit may change its proportions at load time.)
import * as THREE from 'three';
import {getInputProps} from 'remotion';

// ============================================ STYLE TUNABLES ============================================
export let INK = '#2a1d1a';
export let INK_OUT = 0.017;
export let INK_IN = 0.007;
/** STYLE KIT: outline colour and width multiplier. Call at module load, BEFORE any character texture is painted. */
export function setInkStyle(col: string, k = 1) { INK = col; INK_OUT = 0.017 * k; INK_IN = 0.007 * k; }
export const FACE = '#fdf9f6';
export const LIMB = '#2f2326';
export const LIMB_INK = 0.0105;
export const YAW_STEP = Math.PI / 12;
export const HAIR_YAW_STEP = 0.1;
/** texture resolution multiplier (input prop texScale; 1 = design resolution) */
export const TEX_RES = (() => { try { const v = Number((getInputProps() as any)?.texScale); return Number.isFinite(v) && v > 0 ? Math.min(3, Math.max(0.5, v)) : 1.6; } catch { return 1.6; } })();
/** hard cap of one canvas side (px) so big cards stay within GPU limits */
export const TEX_MAX = 4096;
// ========================================================================================================

export const SK = {
  T: 0.468, S: 0.457, FH: 0.035, HX: 0.07, NECK: 0.43, HC: 0.205, SX: 0.17, SY: 0.31, UA: 0.24, FA: 0.23, RX: 0.258, RY: 0.252, TOP: 0.49, BOT: 0.075,
};
export const LEG_DROP = 0.23;
export const CART_K = 0.65;

export type Who = 'sam' | 'kai' | 'goldman' | 'woman' | 'man' | 'grandma' | 'youngman' | 'youngwoman' | 'shopper' | 'shopper2' | 'kid' | 'magee' | 'preacher' | 'rancher' | 'cop'
  | 'arctic' | 'cop2' | 'sci1' | 'sci2' | 'patient' | 'pilot';
export type View = 'front' | '3q' | 'side' | 'back';
export type HairStyle = 'part' | 'bob' | 'bun' | 'slick' | 'kid' | 'wave' | 'shag' | 'quiff' | 'bald' | 'long' | 'pigtails';
export type HatKind = 'fedora' | 'cloche' | 'cap' | 'boater' | 'beanie' | 'tophat' | 'bowler' | 'cowboy' | 'miner' | 'ushanka' | 'hood' | 'police' | 'pilot' | 'helmet';
export type Outfit = 'suit' | 'whitesuit' | 'vest' | 'overalls' | 'dress' | 'sweater' | 'plaid' | 'police' | 'parka' | 'labcoat' | 'pilot' | 'kid' | 'jacket';
export type MustacheK = 'brush' | 'handlebar' | 'walrus';
export type Look = {
  capBack?: boolean; emblem?: boolean; skin: string; hair: string; hairStyle: HairStyle; hat?: HatKind; hatCol?: string; hatBand?: string;
  outfit: Outfit; main: string; second: string; accent: string; pants?: string; apron?: boolean; dots?: string; lace?: boolean;
  glasses?: boolean; mustache?: boolean | MustacheK; bigArms?: boolean; scale?: number; headK?: number; wide?: number; shoe?: string;
  check?: string; suspenders?: string; flower?: string; fur?: string; goggles?: boolean; badge?: string; glove?: string; ears?: boolean;
  /** v24 cast: per-character body (bean) override - belly / shoulders of THIS person, whatever the outfit */ bean?: {ws?: number; wb?: number; pt?: number; pb?: number};
};
export const LOOKS: Record<Who, Look> = {
  // ---- OUR OWN cast (modern, new combinations) ----
  ray: {skin: '#d9a47c', hair: '#23150f', hairStyle: 'part', hat: 'cap', capBack: true, ears: false, hatCol: '#d6342a', hatBand: '#9e231c', outfit: 'jacket', main: '#2f6b66', second: '#f6f2ea', accent: '#d6342a', pants: '#b59d72', shoe: '#d6342a', headK: 1.08, wide: 1.05},
  sam: {skin: '#f3d3b8', hair: '#5a3a24', hairStyle: 'shag', outfit: 'sweater', main: '#e8a317', second: '#f4ead6', accent: '#2c4f86', pants: '#2c3a5a', glasses: true, shoe: '#f4f4f4'},
  kai: {skin: '#e7bd98', hair: '#1c1512', hairStyle: 'wave', outfit: 'plaid', main: '#2f8f6a', second: '#f4ead6', accent: '#e8553a', check: '#1d5a44', suspenders: '#e8553a', pants: '#c9b48a', shoe: '#e8553a'},
  goldman: {skin: '#f7e4d2', hair: '#3a2a22', hairStyle: 'part', hat: 'fedora', hatCol: '#6b5240', hatBand: '#2a1f1a', outfit: 'suit', main: '#3d4a66', second: '#f4ead6', accent: '#d0532f', pants: '#2c3449', apron: true, glasses: true, shoe: '#2a1d1a'},
  woman: {skin: '#f8e6d6', hair: '#7a3b22', hairStyle: 'bob', hat: 'cloche', hatCol: '#2f6f73', hatBand: '#f2e3c0', outfit: 'dress', main: '#d0532f', second: '#f4ead6', accent: '#7a2f1c', dots: '#f2e3c0', shoe: '#4a2418'},
  man: {skin: '#f2d6bd', hair: '#2a1f1a', hairStyle: 'part', hat: 'cap', hatCol: '#5a5866', outfit: 'plaid', main: '#c8452e', second: '#4f7fa0', accent: '#f2b234', check: '#5a1e16', suspenders: '#e0a830', pants: '#4f6a8a', bigArms: true, mustache: 'brush', wide: 1.12, shoe: '#3a2620'},
  grandma: {skin: '#f8e9dc', hair: '#dedbe4', hairStyle: 'bun', outfit: 'dress', main: '#8f6aa8', second: '#f7f0e2', accent: '#f2b234', lace: true, glasses: true, scale: 0.95, shoe: '#2a1d1a'},
  youngman: {skin: '#f0d2b6', hair: '#2a1f1a', hairStyle: 'slick', hat: 'boater', hatCol: '#e8c878', hatBand: '#d0532f', outfit: 'vest', main: '#f2b234', second: '#f4ead6', accent: '#2f6f73', pants: '#384a6b', shoe: '#3a2620'},
  youngwoman: {skin: '#fbeadb', hair: '#e0a040', hairStyle: 'wave', outfit: 'dress', main: '#3f9a8c', second: '#f4ead6', accent: '#2f6f73', dots: '#bfe3d8', scale: 0.97, shoe: '#7a3b22'},
  shopper: {skin: '#f7e4d2', hair: '#4a2a1e', hairStyle: 'bob', hat: 'cloche', hatCol: '#d0532f', hatBand: '#f2b234', outfit: 'dress', main: '#5b7fb5', second: '#f4ead6', accent: '#2c3449', dots: '#e9dcc0', shoe: '#2a1d1a'},
  shopper2: {skin: '#dcae8c', hair: '#1e1612', hairStyle: 'part', hat: 'fedora', hatCol: '#4a4a58', hatBand: '#d0532f', outfit: 'suit', main: '#a8443a', second: '#f4ead6', accent: '#2f6f73', pants: '#3a3a48', mustache: 'brush', shoe: '#2a1d1a'},
  kid: {skin: '#f8e6d6', hair: '#7a4a2a', hairStyle: 'kid', hat: 'cap', hatCol: '#2f6f73', outfit: 'kid', main: '#f2b234', second: '#4a6a9a', accent: '#7a3b22', scale: 0.64, headK: 1.12, shoe: '#3a2620'},
  magee: {skin: '#f4dcc6', hair: '#b8b4b0', hairStyle: 'part', hat: 'bowler', hatCol: '#2a2430', hatBand: '#1a1620', outfit: 'suit', main: '#6b2f3f', second: '#f4ead6', accent: '#e0b040', pants: '#3a2630', glasses: true, mustache: 'walrus', ears: true, shoe: '#2a1d1a'},
  preacher: {skin: '#f2d4b8', hair: '#2a2024', hairStyle: 'part', hat: 'fedora', hatCol: '#26242c', hatBand: '#4a4650', outfit: 'suit', main: '#2b2a33', second: '#f8f4ea', accent: '#f8f4ea', pants: '#24232a', shoe: '#1a1618'},
  rancher: {skin: '#e2b48e', hair: '#6a4a2a', hairStyle: 'part', hat: 'cowboy', hatCol: '#8a5a32', hatBand: '#3a2414', outfit: 'plaid', main: '#b8402c', second: '#e8d8b8', accent: '#e0b040', check: '#4a1a14', suspenders: '#e0b040', pants: '#4a5a7a', mustache: 'walrus', wide: 1.08, shoe: '#5a3a22'},
  cop: {skin: '#f0d0b2', hair: '#2a1f1a', hairStyle: 'part', hat: 'police', hatCol: '#26324e', hatBand: '#1a2236', outfit: 'police', main: '#2e3c62', second: '#e8eaf0', accent: '#d8b040', badge: '#e0b040', pants: '#26324e', mustache: 'brush', shoe: '#16161c'},
  arctic: {skin: '#f4dcc6', hair: '#231a18', hairStyle: 'shag', hat: 'beanie', hatCol: '#e0b03a', hatBand: '#c8962a', outfit: 'parka', main: '#d8643a', second: '#f2ece0', accent: '#2f6f73', fur: '#efe6d6', pants: '#3a4a6a', glove: '#33445e', shoe: '#2a1d1a'},
  cop2: {skin: '#f0d0b2', hair: '#2a1f1a', hairStyle: 'part', hat: 'police', hatCol: '#1f2a44', hatBand: '#141c30', outfit: 'police', main: '#26324e', second: '#dfe4ee', accent: '#e0b040', badge: '#e0b040', fur: '#5a4a3e', pants: '#1f2a44', mustache: 'brush', glove: '#1a1a22', shoe: '#16161c'},
  sci1: {skin: '#f4dcc6', hair: '#c8c4c0', hairStyle: 'part', outfit: 'labcoat', main: '#f4f2ec', second: '#9fc3d8', accent: '#2f6f73', pants: '#4a4f5a', glasses: true, goggles: true, ears: true, shoe: '#2a1d1a'},
  sci2: {skin: '#fbeadb', hair: '#b0442a', hairStyle: 'bob', outfit: 'labcoat', main: '#f4f2ec', second: '#e8b8a8', accent: '#d0532f', pants: '#4a4f5a', goggles: true, scale: 0.96, shoe: '#4a2418'},
  patient: {skin: '#f4dcc6', hair: '#3a2a22', hairStyle: 'shag', outfit: 'sweater', main: '#cfe0e8', second: '#eef4f6', accent: '#7aa0b8', pants: '#9fb8c8', shoe: '#5a5050'},
  pilot: {skin: '#f2d6bd', hair: '#4a2e1e', hairStyle: 'part', hat: 'pilot', hatCol: '#6a4028', hatBand: '#4a2a18', outfit: 'pilot', main: '#7a4a2a', second: '#f2ece0', accent: '#e8e2d4', fur: '#efe6d6', pants: '#5a5a4a', goggles: true, mustache: 'handlebar', glove: '#5a3a24', shoe: '#2a1d1a'},
};
type Shape = {w: number; h: number; jaw: number; sq: number; sk: number; lean: number; tilt: number; /** v15f RC: radial dents / bulges [angle deg (0 right, 90 chin), width deg, amount] */ prof?: [number, number, number][]; /** v15i: MEASURED radius multipliers [angle deg, mult], linear between, 1 outside */ ptab?: [number, number][]};
export const SHAPES: Record<Who, Shape> = {
  sam: {w: 1.02, h: 0.99, jaw: 0.0, sq: 2.1, sk: 0.02, lean: -0.01, tilt: -0.1}, kai: {w: 1.0, h: 1.0, jaw: 0.06, sq: 2.25, sk: -0.02, lean: 0.01, tilt: 0.05},
  ray: {w: 1.1, h: 0.95, jaw: 0.18, sq: 2.0, sk: 0.0, lean: -0.05, tilt: -0.12},
  goldman: {w: 1.03, h: 0.97, jaw: 0.1, sq: 2.2, sk: 0.03, lean: 0.018, tilt: 0.1}, woman: {w: 1.0, h: 0.98, jaw: -0.04, sq: 2.05, sk: -0.03, lean: -0.014, tilt: 0.18},
  man: {w: 1.05, h: 0.97, jaw: 0.12, sq: 2.45, sk: 0.02, lean: 0.0, tilt: -0.13}, grandma: {w: 1.02, h: 0.96, jaw: 0.14, sq: 2.05, sk: -0.02, lean: 0.022, tilt: 0.0},
  youngman: {w: 1.0, h: 1.0, jaw: -0.03, sq: 2.2, sk: 0.04, lean: -0.022, tilt: -0.2}, youngwoman: {w: 1.0, h: 0.99, jaw: -0.06, sq: 2.0, sk: -0.03, lean: 0.018, tilt: 0.0},
  shopper: {w: 1.02, h: 0.98, jaw: 0.03, sq: 2.1, sk: 0.025, lean: 0.014, tilt: -0.16}, shopper2: {w: 1.03, h: 0.98, jaw: 0.08, sq: 2.35, sk: -0.03, lean: -0.018, tilt: 0.14},
  kid: {w: 1.02, h: 0.97, jaw: 0.04, sq: 2.0, sk: 0.03, lean: 0.0, tilt: -0.22}, magee: {w: 0.99, h: 1.0, jaw: -0.03, sq: 2.2, sk: -0.04, lean: 0.022, tilt: -0.08},
  preacher: {w: 0.98, h: 1.0, jaw: -0.05, sq: 2.3, sk: 0.02, lean: -0.011, tilt: 0.0}, rancher: {w: 1.05, h: 0.97, jaw: 0.14, sq: 2.45, sk: 0.03, lean: 0.018, tilt: 0.16},
  cop: {w: 1.03, h: 0.98, jaw: 0.1, sq: 2.35, sk: 0.0, lean: 0.0, tilt: 0.0}, arctic: {w: 1.02, h: 0.98, jaw: 0.04, sq: 2.1, sk: 0.02, lean: 0.0, tilt: -0.06},
  cop2: {w: 1.04, h: 0.97, jaw: 0.1, sq: 2.35, sk: 0.0, lean: 0.0, tilt: 0.04}, sci1: {w: 1.0, h: 1.0, jaw: -0.02, sq: 2.15, sk: -0.03, lean: 0.01, tilt: 0.0},
  sci2: {w: 1.0, h: 0.99, jaw: -0.05, sq: 2.05, sk: 0.03, lean: -0.01, tilt: 0.0}, patient: {w: 1.01, h: 0.98, jaw: 0.02, sq: 2.1, sk: -0.02, lean: 0.0, tilt: 0.0},
  pilot: {w: 1.03, h: 0.98, jaw: 0.08, sq: 2.3, sk: 0.02, lean: 0.0, tilt: 0.05},
};
export const VIEW_YAW: Record<View, number> = {front: 0, '3q': Math.PI / 4, side: Math.PI / 2, back: Math.PI};

export type Pt = [number, number];
export type G = CanvasRenderingContext2D;
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const sst = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const wrapPi = (a: number) => a - 2 * Math.PI * Math.floor((a + Math.PI) / (2 * Math.PI));
export const yawQ = (yaw: number, step = YAW_STEP) => Math.round(wrapPi(yaw) / step);
export const hash2 = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };

export type Pl = [number, number];
export function projPt(lon: number, y: number, beta: number, r: number): [number, number, number] { return [r * Math.sin(lon + beta), y, r * Math.cos(lon + beta)]; }
function densify(pts: Pl[], closed: boolean, step: number): Pl[] {
  const out: Pl[] = [], n = pts.length, m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) { const a = pts[i], b = pts[(i + 1) % n], k = Math.max(1, Math.ceil(Math.abs(b[0] - a[0]) / step)); for (let j = 0; j < k; j++) out.push([a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k]); }
  if (!closed && n) out.push(pts[n - 1]);
  return out;
}
const cutAt = (a: Pl, b: Pl, L: number): Pl => { const t = (L - a[0]) / (b[0] - a[0] || 1e-9); return [L, a[1] + (b[1] - a[1]) * t]; };
function clipClosed(poly: Pl[], lo: number, hi: number): Pl[] {
  const half = (src: Pl[], ins: (p: Pl) => boolean, L: number) => { const out: Pl[] = [];
    for (let i = 0; i < src.length; i++) { const cur = src[i], prev = src[(i + src.length - 1) % src.length]; if (ins(cur)) { if (!ins(prev)) out.push(cutAt(prev, cur, L)); out.push(cur); } else if (ins(prev)) out.push(cutAt(prev, cur, L)); }
    return out; };
  const a = half(poly, (p) => p[0] >= lo, lo);
  return a.length ? half(a, (p) => p[0] <= hi, hi) : a;
}
function clipOpen(line: Pl[], lo: number, hi: number): Pl[][] {
  const out: Pl[][] = []; let run: Pl[] = [];
  const ins = (p: Pl) => p[0] >= lo && p[0] <= hi;
  for (let i = 0; i < line.length; i++) {
    const p = line[i];
    if (i > 0) { const q = line[i - 1]; for (const L of [lo, hi]) if ((q[0] - L) * (p[0] - L) < 0) { const c = cutAt(q, p, L); if (ins(q)) { run.push(c); out.push(run); run = []; } else run.push(c); } }
    if (ins(p)) run.push(p);
  }
  if (run.length > 1) out.push(run);
  return out.filter((r) => r.length > 1);
}
export function projShape(pts: Pl[], beta: number, rOf: (y: number) => number, closed = true): Pt[][] {
  if (pts.length < 2) return [];
  const lon0 = pts.reduce((s, p) => s + p[0], 0) / pts.length, c = lon0 + wrapPi(-beta - lon0), lo = c - Math.PI / 2, hi = c + Math.PI / 2;
  const dn = densify(pts, closed, 0.06), pieces = closed ? [clipClosed(dn, lo, hi)] : clipOpen(dn, lo, hi);
  return pieces.filter((p) => p.length > (closed ? 2 : 1)).map((p) => p.map(([lon, y]) => [rOf(y) * Math.sin(lon + beta), y] as Pt));
}
export function pathPieces(g: G, pieces: Pt[][], closed = true) { for (const pc of pieces) { g.moveTo(...pc[0]); for (const p of pc.slice(1)) g.lineTo(...p); if (closed) g.closePath(); } }

export function brush(g: G, p0: Pt, c: Pt, p1: Pt, w0: number, wm: number, w1: number, col = INK) {
  const N = 18, L: Pt[] = [], R: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d = t * t;
    const x = a * p0[0] + b * c[0] + d * p1[0], y = a * p0[1] + b * c[1] + d * p1[1];
    const tx = 2 * (1 - t) * (c[0] - p0[0]) + 2 * t * (p1[0] - c[0]), ty = 2 * (1 - t) * (c[1] - p0[1]) + 2 * t * (p1[1] - c[1]), n = Math.hypot(tx, ty) || 1;
    const tp = t < 0.42 ? t / 0.42 * 0.5 : 0.5 + (t - 0.42) / 0.58 * 0.5;
    const w = (tp < 0.5 ? w0 + (wm - w0) * Math.sin(Math.PI * tp) : w1 + (wm - w1) * Math.sin(Math.PI * tp)) / 2;
    L.push([x - (ty / n) * w, y + (tx / n) * w]); R.push([x + (ty / n) * w, y - (tx / n) * w]);
  }
  g.beginPath(); g.moveTo(...L[0]); for (const p of L.slice(1)) g.lineTo(...p); for (const p of R.reverse()) g.lineTo(...p); g.closePath(); g.fillStyle = col; g.fill();
  if (w0 > 0.004) { g.beginPath(); g.arc(p0[0], p0[1], w0 / 2, 0, 7); g.fill(); }
  if (w1 > 0.004) { g.beginPath(); g.arc(p1[0], p1[1], w1 / 2, 0, 7); g.fill(); }
}

export const INK_W = {ang: 55, min: 0.66, max: 3.0, c0: -0.1, p: 0.8, inner: 0.35, under: 0.2, strLo: 0.006, strHi: 0.0135, inward: 0, out: 0.5,
  /** v15g: hand wobble along the stroke (1 = brush-like); 0 = a solid felt marker */ wob: 1, /** v15g: smoothing window (samples) of width + normals: clean marker edges */ smooth: 0};
// v15c RC MARKER (inward = 1, set by the style kit): the outer silhouette stays put and the heavy side of the stroke eats INTO the fill
// (RC's inner white is not a circle - it is flattened where the marker is heavy); 'out' = share of the thin width outside the edge
export const INKST: {raw: number; flip: number; sil: ((x: number, y: number) => number) | null} = {raw: 0, flip: 1, sil: null};
export function setInkFlip(d: number) { INKST.flip = d < 0 ? -1 : 1; }
type SubP = {pts: Pt[]; closed: boolean};
function resample(pts: Pt[], closed: boolean, step: number): Pt[] {
  const out: Pt[] = [], n = pts.length, m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) { const a = pts[i], b = pts[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(L / step)); for (let j = 0; j < k; j++) out.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]); }
  if (!closed) out.push(pts[n - 1]);
  return out;
}
function inkRibbon(g: G, sp: SubP, lw: number) {
  let pts = sp.pts.filter((p, i, a) => i === 0 || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-6);
  const closed = sp.closed && pts.length > 2; if (pts.length < 2) return;
  pts = resample(pts, closed, 0.0022 / Math.max(1, TEX_RES * 0.75)); const n = pts.length; if (n < 3) return;
  const s: number[] = [0]; for (let i = 1; i < n; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = s[n - 1] + (closed ? Math.hypot(pts[0][0] - pts[n - 1][0], pts[0][1] - pts[n - 1][1]) : 0);
  const idx = (i: number) => closed ? (i + n * 4) % n : Math.min(n - 1, Math.max(0, i));
  let area = 0; if (closed) for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  const sgn = closed ? (area > 0 ? 1 : -1) : 1, ph = hash2(pts[0][0], pts[0][1]) * 6.283, W = INK_W;
  const Lh: Pt[] = [], Rh: Pt[] = [], NX: number[] = [], NY: number[] = [], WW: number[] = [], OF: number[] = [], tw = 2 + Math.round((closed ? W.smooth : 0) / 2);
  for (let i = 0; i < n; i++) {
    const a = pts[idx(i - tw)], b = pts[idx(i + tw)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
    const nx = ty * sgn, ny = -tx * sgn;
    let w: number, off = 0;
    if (closed) {
      const hx = INKST.flip * Math.cos(W.ang * Math.PI / 180), hy = Math.sin(W.ang * Math.PI / 180);
      const sh = Math.pow(clamp01((nx * hx + ny * hy - W.c0) / (1 - W.c0)), W.p), st = clamp01((lw - W.strLo) / (W.strHi - W.strLo));
      const sil = INKST.sil ? INKST.sil(pts[i][0], pts[i][1]) : 1;
      let f = 1 + (W.min + (W.max - W.min) * sh * sil - 1) * st;
      f *= 1 + W.wob * (0.07 * Math.sin(6.283 * s[i] / 0.31 + ph) + 0.04 * Math.sin(6.283 * s[i] / 0.117 + 2 * ph));
      const a2 = pts[idx(i - 5)], b2 = pts[idx(i + 5)], c1x = pts[i][0] - a2[0], c1y = pts[i][1] - a2[1], c2x = b2[0] - pts[i][0], c2y = b2[1] - pts[i][1];
      f *= 1 - 0.14 * Math.min(1, Math.abs(Math.atan2(c1x * c2y - c1y * c2x, c1x * c2x + c1y * c2y)) / 1.2);
      const wmin = lw * (1 + (W.min - 1) * st);
      w = lw * Math.max(0.45, f); off = W.inward ? W.out * wmin - w / 2 : w / 2 - W.inner * Math.min(w, wmin * 1.3);
    } else {
      const u = s[i] / (tot || 1), up = u < 0.4 ? u / 0.4 * 0.5 : 0.5 + (u - 0.4) / 0.6 * 0.5;
      w = lw * (0.22 + 1.0 * Math.pow(Math.sin(Math.PI * up), 0.75));
    }
    NX.push(nx); NY.push(ny); WW.push(w); OF.push(off);
  }
  if (closed && W.smooth > 0) {   // v15g solid marker: a running mean over the closed loop -> both edges are clean curves, no brush bumps
    const k = Math.max(1, Math.round(W.smooth)), avg = (A: number[]) => { const o: number[] = []; let acc = 0; for (let j = -k; j <= k; j++) acc += A[idx(j)];
      for (let i = 0; i < n; i++) { o.push(acc / (2 * k + 1)); acc += A[idx(i + k + 1)] - A[idx(i - k)]; } return o; };
    const w2 = avg(WW), o2 = avg(OF); for (let i = 0; i < n; i++) { WW[i] = w2[i]; OF[i] = o2[i]; }
  }
  for (let i = 0; i < n; i++) { const nx = NX[i], ny = NY[i], w = WW[i], off = OF[i];
    Lh.push([pts[i][0] + nx * (off + w / 2), pts[i][1] + ny * (off + w / 2)]); Rh.push([pts[i][0] + nx * (off - w / 2), pts[i][1] + ny * (off - w / 2)]); }
  g.beginPath();
  if (closed) { g.moveTo(...Lh[0]); for (const p of Lh) g.lineTo(...p); g.closePath(); g.moveTo(...Rh[n - 1]); for (let i = n - 1; i >= 0; i--) g.lineTo(...Rh[i]); g.closePath(); }
  else { g.moveTo(...Lh[0]); for (const p of Lh) g.lineTo(...p); for (let i = n - 1; i >= 0; i--) g.lineTo(...Rh[i]); g.closePath(); }
  g.fillStyle = g.strokeStyle as string; g.fill('nonzero');
}
function installInk(g: any) {
  let subs: SubP[] = [], cur: SubP | null = null;
  const wrap = (name: string, fn: (...a: any[]) => void) => { const o = g[name].bind(g); g[name] = (...a: any[]) => { if (!INKST.raw) fn(...a); return o(...a); }; };
  const last = (): Pt => cur && cur.pts.length ? cur.pts[cur.pts.length - 1] : [0, 0];
  const add = (x: number, y: number) => { if (!cur) { cur = {pts: [], closed: false}; subs.push(cur); } cur.pts.push([x, y]); };
  wrap('beginPath', () => { subs = []; cur = null; });
  wrap('moveTo', (x, y) => { cur = {pts: [[x, y]], closed: false}; subs.push(cur); });
  wrap('lineTo', (x, y) => add(x, y));
  wrap('quadraticCurveTo', (cx, cy, x, y) => { const p = last(); for (let i = 1; i <= 14; i++) { const t = i / 14, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d = t * t; add(a * p[0] + b * cx + d * x, a * p[1] + b * cy + d * y); } });
  wrap('bezierCurveTo', (c1x, c1y, c2x, c2y, x, y) => { const p = last(); for (let i = 1; i <= 18; i++) { const t = i / 18, u = 1 - t; add(u * u * u * p[0] + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * x, u * u * u * p[1] + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * y); } });
  const arcs = (x: number, y: number, rx: number, ry: number, rot: number, a0: number, a1: number, ccw: boolean) => {
    let d = a1 - a0; if (!ccw && d < 0) d = d % (2 * Math.PI) + 2 * Math.PI; if (ccw && d > 0) d = d % (2 * Math.PI) - 2 * Math.PI; if (Math.abs(d) > 2 * Math.PI) d = Math.sign(d) * 2 * Math.PI;
    const N = Math.max(8, Math.ceil(Math.abs(d) * 14)), cr = Math.cos(rot), sr = Math.sin(rot), full = Math.abs(Math.abs(d) - 2 * Math.PI) < 1e-3;
    for (let i = 0; i <= N - (full ? 1 : 0); i++) { const a = a0 + d * i / N, px = Math.cos(a) * rx, py = Math.sin(a) * ry; add(x + px * cr - py * sr, y + px * sr + py * cr); }
    if (full && cur) cur.closed = true;
  };
  wrap('arc', (x, y, r, a0, a1, ccw) => arcs(x, y, r, r, 0, a0, a1, !!ccw));
  wrap('ellipse', (x, y, rx, ry, rot, a0, a1, ccw) => arcs(x, y, rx, ry, rot, a0, a1, !!ccw));
  wrap('rect', (x, y, w, h) => { cur = {pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], closed: true}; subs.push(cur); cur = null; });
  wrap('closePath', () => { if (cur) { cur.closed = true; cur = null; } });
  const orig = g.stroke.bind(g);
  g.stroke = () => {
    if (INKST.raw || !subs.length || g.getLineDash().length) return orig();
    const lw = g.lineWidth as number, keep = g.fillStyle;
    const open = subs.filter((q) => !q.closed && q.pts.length > 1), thick = lw > 0.0095;
    if (open.length && thick && open.length === subs.length) return orig();
    const snap = subs.slice(); INKST.raw++;
    for (const q of snap) { if (q.pts.length < 2) continue; if (!q.closed && thick) { g.beginPath(); g.moveTo(...q.pts[0]); for (const p of q.pts.slice(1)) g.lineTo(...p); g.lineWidth = lw; orig(); } else inkRibbon(g, q, lw); }
    INKST.raw--; g.fillStyle = keep; g.lineWidth = lw; subs = snap;
  };
}

export type PartTex = {key: string; tex: THREE.Texture; w: number; h: number; ax: number; ay: number};
const cache = new Map<string, PartTex>();
/** paint a part ONCE into its own canvas texture (cached by key); frame in metres, y down, origin = pivot (ax, ay from the top-left);
 *  ppm = design pixels per metre (x TEX_RES, capped at TEX_MAX px per side); mipmapped + anisotropic so it stays crisp when small too */
export function mk(key: string, w: number, h: number, ax: number, ay: number, ppm: number, draw: (g: G) => void): PartTex {
  if (INKST.flip < 0) key += '|inkM';
  const hit = cache.get(key); if (hit) return hit;
  const P = Math.min(ppm * TEX_RES, TEX_MAX / Math.max(w, h));
  const c = document.createElement('canvas'); c.width = Math.ceil(w * P); c.height = Math.ceil(h * P);
  const g = c.getContext('2d')!; g.lineJoin = 'round'; g.lineCap = 'round'; installInk(g);
  g.translate(ax * P, ay * P); g.scale(P, P); draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  const p = {key, tex: t, w, h, ax, ay}; cache.set(key, p); return p;
}
export const inkS = (g: G, w = INK_OUT, col = INK) => { g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
export const fillInk = (g: G, col: string, w = INK_OUT) => { g.fillStyle = col; g.fill(); inkS(g, w); };
export const ell = (g: G, x: number, y: number, rx: number, ry: number, rot = 0) => g.ellipse(x, y, Math.max(rx, 1e-4), Math.max(ry, 1e-4), rot, 0, Math.PI * 2);
export function poly(g: G, pts: Pt[]) { g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath(); }
export function raw<T>(fn: () => T): T { INKST.raw++; try { return fn(); } finally { INKST.raw--; } }
export function withSil<T>(sil: (x: number, y: number) => number, fn: () => T): T { const o = INKST.sil; INKST.sil = sil; try { return fn(); } finally { INKST.sil = o; } }
export function celBand(g: G, path: () => void, dx: number, dy: number, col = '#cfc3d6') {
  g.save(); g.beginPath(); path(); g.clip();
  g.globalCompositeOperation = 'multiply'; g.beginPath(); path(); g.translate(dx, dy); path(); g.translate(-dx, -dy);
  g.fillStyle = col; g.fill('evenodd'); g.restore();
}
export function softSpot(g: G, x: number, y: number, r: number, col: string, a: number) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r), c = new THREE.Color(col), rgb = `${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)}`;
  gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
}
