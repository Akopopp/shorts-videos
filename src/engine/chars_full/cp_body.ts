// PATH: code/src/engine/chars_full/cp_body.ts   (NEW FILE - part 4 of the RC character redesign v2)
// BODY: the soft BEAN (pill) silhouette - rounded top that flows into the sides, a little wider at the belly, round bottom, about as wide
// as the head - and the per-yaw body cards. Clothes are painted by OUTFIT PAINTERS (cp_outfits1 / cp_outfits2 register themselves in
// OUTFITS) through an OutfitCtx: every patch / line / dot is given on the surface (longitude, height) and projected at the body yaw, so
// buttons, collars, pockets, patterns, suspenders, apron ties, hoods ... sit where they belong in front, 3/4, side and back views.
// Also the body SHAPE MAP for the per-frame painted shading (faceLight.bodyMaterial) and the old-API helpers (bodyDims, sackFor, bodyTex).
import {SK, LOOKS, INK, INK_OUT, INK_IN, YAW_STEP, VIEW_YAW, mk, inkS, ell, poly, projShape, pathPieces, yawQ, sst,
  type Who, type View, type Look, type Outfit, type Pt, type Pl, type G, type PartTex} from './cp_core';
import * as THREE from 'three';

/** legacy flags (kept for old imports): heads / hats / bodies are lit per frame in the shaders, nothing is baked */
export const FACE_SH = {dx: 0.10, dy: -0.045, col: '#d6cbdd', brim: 0.45};
export const FACE_DYN = true;
export const BODY_BAKED_BAND = false;
/** shape map resolution (px / m) and width (m) of its silhouette band */
export const BODY_SHAPE_PPM = 160;
export const BODY_EDGE_W = 0.05;

// ---------- the bean ----------
/** half widths (m) at the shoulders / belly and superellipse exponents of the top / bottom (2 = round, higher = flatter) */
type Bean = {ws: number; wb: number; pt: number; pb: number};
const BEAN_DEF: Bean = {ws: 0.195, wb: 0.222, pt: 2.3, pb: 2.7};
const BEAN_BY: Partial<Record<string, Partial<Bean>>> = {
  dress: {wb: 0.25, pb: 3.4}, parka: {ws: 0.215, wb: 0.245}, overalls: {ws: 0.205, wb: 0.232}, labcoat: {wb: 0.235, pb: 3.0},
  kid: {ws: 0.2, wb: 0.228}, police: {ws: 0.2, wb: 0.226}, pilot: {ws: 0.205, wb: 0.228},
  pjs: {ws: 0.235, wb: 0.24, pt: 3.0},   // v15e RC sleeper: a straight wide tube under the head (RC's body ~1.3 R across), round shoulders
};
export function beanOf(L: Look): Bean {
  const o = {...(BEAN_BY[L.outfit] ?? {}), ...(L.bean ?? {})}, k = L.wide ?? 1;
  return {ws: (o.ws ?? BEAN_DEF.ws) * k, wb: (o.wb ?? BEAN_DEF.wb) * k, pt: o.pt ?? BEAN_DEF.pt, pb: o.pb ?? BEAN_DEF.pb};
}
/** bean half width (m) at canvas height y (y down; top = -SK.TOP, bottom = SK.BOT); 0 outside */
export function beanR(who: Who, y: number): number {
  const B = beanOf(LOOKS[who]), top = -SK.TOP, bot = SK.BOT, yc = (top + bot) / 2, yn = (y - yc) / ((bot - top) / 2);
  if (Math.abs(yn) >= 1) return 0;
  const v = (yn + 1) / 2, a = B.ws + (B.wb - B.ws) * sst(0.1, 0.75, v), p = yn < 0 ? B.pt : B.pb;
  return a * Math.pow(1 - Math.pow(Math.abs(yn), p), 1 / p);
}
/** silhouette polygon of the bean (same for every yaw: a body of revolution) */
export function beanPts(who: Who, N = 44): Pt[] {
  const top = -SK.TOP, bot = SK.BOT, R: Pt[] = [], Lf: Pt[] = [];
  for (let i = 0; i <= N; i++) { const t = i / N, y = top + (bot - top) * (0.5 - 0.5 * Math.cos(Math.PI * t)), r = beanR(who, y); R.push([r, y]); Lf.push([-r, y]); }
  return [...R, ...Lf.reverse()];
}
/** body card frame (one frame for every yaw, so the shape map lines up with every body card) */
export function bodyFrame(who: Who) {
  const B = beanOf(LOOKS[who]), W = 2 * Math.max(B.ws, B.wb) * 1.28 + 0.12;
  return {w: W, h: SK.TOP + SK.BOT + 0.14, ax: W / 2, ay: SK.TOP + 0.07};
}
/** old API: body top / bottom widths of a look */
export function bodyDims(L: Look, _view: View = 'front') { const B = beanOf(L); return {wt: 2 * B.ws, wb: 2 * B.wb}; }
/** old API (3D renderer): the old sack parameters, fitted to the bean */
export function sackFor(who: Who, _view: View = 'front') {
  const B = beanOf(LOOKS[who]);
  return {t: B.ws * 0.92, m: B.wb, my: 0.7, b: B.wb * 0.86, us: 0.42, ub: 0.32, hem: 0, lean: 0, fr: 0, bk: 0};
}

// ---------- outfit painting on the bean ----------
export type OutfitCtx = {
  g: G; L: Look; who: Who; beta: number;
  /** bean top / bottom (canvas y), collar line just under the chin, half width at y */
  top: number; bot: number; neck: number; r: (y: number) => number;
  /** facing of a longitude: cos(lon + beta) (> 0 = toward the viewer) */
  vis: (lon: number) => number;
  /** projected point */
  px: (lon: number, y: number) => Pt;
  /** closed surface patch: filled, then outlined with inkW (0 = no outline) */
  patch: (pts: Pl[], fill: string, inkW?: number) => void;
  /** open surface line (w > 0.0095 = solid strap, else a tapered ink line) */
  line: (pts: Pl[], w?: number, col?: string) => void;
  /** round detail (button, dot, badge) foreshortened by its facing */
  dot: (lon: number, y: number, rad: number, fill: string, inkW?: number) => void;
  /** horizontal band all around (y0..y1, clipped to the bean) with an optional seam line on top */
  band: (y0: number, y1: number, fill: string, seam?: boolean) => void;
  /** a surface rectangle in parameter space */
  rect: (lon0: number, lon1: number, y0: number, y1: number) => Pl[];
};
/** painters: `inside` runs clipped to the bean, `over` after the outline (fur collars, hoods that stick out) */
export type OutfitPainter = {inside: (o: OutfitCtx) => void; over?: (o: OutfitCtx) => void};
export const OUTFITS: Partial<Record<Outfit, OutfitPainter>> = {};

/** subdivide a parameter polyline along y too (so vertical seams follow the curved bean outline) */
function subY(pts: Pl[], closed: boolean): Pl[] {
  const out: Pl[] = [], n = pts.length, m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const a = pts[i], b = pts[(i + 1) % n], k = Math.max(1, Math.ceil(Math.abs(b[1] - a[1]) / 0.02));
    for (let j = 0; j < k; j++) out.push([a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k]);
  }
  if (!closed && n) out.push(pts[n - 1]);
  return out;
}
function mkCtx(g: G, L: Look, who: Who, beta: number): OutfitCtx {
  const r = (y: number) => beanR(who, Math.min(SK.BOT - 1e-4, Math.max(-SK.TOP + 1e-4, y)));
  const o: OutfitCtx = {
    g, L, who, beta, top: -SK.TOP, bot: SK.BOT, neck: -(SK.NECK + SK.HC - SK.RY * 1.02), r,
    vis: (lon) => Math.cos(lon + beta),
    px: (lon, y) => [r(y) * Math.sin(lon + beta), y],
    patch: (pts, fill, inkW = INK_IN) => {
      const pcs = projShape(subY(pts, true), beta, r, true); if (!pcs.length) return;
      g.beginPath(); pathPieces(g, pcs, true); g.fillStyle = fill; g.fill();
      if (inkW > 0) { g.beginPath(); pathPieces(g, pcs, true); inkS(g, inkW); }
    },
    line: (pts, w = INK_IN, col = INK) => {
      const pcs = projShape(subY(pts, false), beta, r, false); if (!pcs.length) return;
      g.beginPath(); pathPieces(g, pcs, false); g.lineWidth = w; g.strokeStyle = col; g.stroke();
    },
    dot: (lon, y, rad, fill, inkW = 0.004) => {
      const c = Math.cos(lon + beta); if (c < 0.08) return;
      const [x] = o.px(lon, y); g.beginPath(); ell(g, x, y, rad * Math.max(0.2, c), rad); g.fillStyle = fill; g.fill(); if (inkW > 0) inkS(g, inkW);
    },
    band: (y0, y1, fill, seam = true) => {
      g.fillStyle = fill; g.fillRect(-1, y0, 2, y1 - y0);
      if (seam) { const rr = r(y0); g.beginPath(); g.moveTo(-rr, y0); g.lineTo(rr, y0); g.lineWidth = INK_IN; g.strokeStyle = INK; g.stroke(); }
    },
    rect: (a, b, y0, y1) => [[a, y0], [b, y0], [b, y1], [a, y1]],
  };
  return o;
}
/** the body card of a character at body yaw q * YAW_STEP (0 = facing the camera, + = facing screen right, +-12 = back) */
export function bodyYawTex(who: Who, q: number): PartTex {
  const L = LOOKS[who], fr = bodyFrame(who), beta = q * YAW_STEP, pts = beanPts(who);
  return mk(`body:${who}:y${q}`, fr.w, fr.h, fr.ax, fr.ay, 900, (g) => {
    const P = () => poly(g, pts), paint = OUTFITS[L.outfit], ctx = mkCtx(g, L, who, beta);
    g.beginPath(); P(); g.fillStyle = L.main; g.fill();
    g.save(); g.beginPath(); P(); g.clip();
    if (paint) paint.inside(ctx);
    g.restore();
    g.beginPath(); P(); inkS(g, INK_OUT);
    if (paint?.over) paint.over(ctx);
  });
}
/** old API: body card of a named view */
export function bodyTex(who: Who, view: View): PartTex { return bodyYawTex(who, yawQ(VIEW_YAW[view] ?? 0)); }

const shapeCache = new Map<string, PartTex>();
/** SHAPE MAP of the bean for the per-frame shading (faceLight.bodyMaterial), same card frame as every body card: r = lateral position
 *  across the row (-1..1 -> 0..1, a cylinder normal), g = height (0 = hem .. 1 = top), b = closeness to the silhouette, a = inside */
export function bodyShapeTex(who: Who, _view: View = 'front'): PartTex {
  const key = `bshape2:${who}`, hit = shapeCache.get(key); if (hit) return hit;
  const fr = bodyFrame(who), top = -SK.TOP, bot = SK.BOT, h = bot - top;
  const W = Math.ceil(fr.w * BODY_SHAPE_PPM), H = Math.ceil(fr.h * BODY_SHAPE_PPM);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d')!, img = g.createImageData(W, H), d = img.data;
  for (let j = 0; j < H; j++) {
    const y = (j + 0.5) / BODY_SHAPE_PPM - fr.ay, u = (y - top) / h, half = beanR(who, y);
    if (u < 0 || u > 1 || half <= 1e-4) continue;
    for (let i = 0; i < W; i++) {
      const x = (i + 0.5) / BODY_SHAPE_PPM - fr.ax; if (Math.abs(x) > half) continue;
      const dist = Math.min(half - Math.abs(x), (bot - y) * 1.2, (y - top) * 1.4), k = (j * W + i) * 4;
      d[k] = Math.round(255 * (0.5 + 0.5 * Math.max(-1, Math.min(1, x / half))));
      d[k + 1] = Math.round(255 * (1 - u));
      d[k + 2] = Math.round(255 * (1 - Math.min(1, dist / BODY_EDGE_W)));
      d[k + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.premultiplyAlpha = false;
  const p = {key, tex: t, w: fr.w, h: fr.h, ax: fr.ax, ay: fr.ay}; shapeCache.set(key, p); return p;
}
/** shared outfit helpers */
export const shadeHex = (hex: string, k: number) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };
/** a set of fur tufts along a ring at height y (lon a0..a1), drawn as overlapping round scallops (used by collars, hoods, hats) */
export function furRing(o: OutfitCtx, y: number, thick: number, col: string, a0 = -Math.PI, a1 = Math.PI, n = 26) {
  for (let i = 0; i <= n; i++) {
    const lon = a0 + ((a1 - a0) * i) / n, c = o.vis(lon); if (c < -0.05) continue;
    const [x] = o.px(lon, y), rr = (o.r(y) + thick * 0.4) / Math.max(1e-3, o.r(y)), w = thick * (0.55 + 0.45 * Math.max(0, c));
    o.g.beginPath(); ell(o.g, x * rr, y + (i % 2 ? 0.006 : -0.004), w, thick * 0.75); o.g.fillStyle = col; o.g.fill(); inkS(o.g, INK_IN * 0.9);
  }
}

