// PATH: code/src/engine/chars_full/cp_face.ts   (NEW FILE - part 3 of the RC character redesign v2)
// FACE LAYERS: expressions (EXPR) and every face card. Same RC face system as before (solid black oval eyes cut by one lid line, short
// thick brows, RC mouths, cheek bump), re-measured on the Ricks Clips references: eyes a little further apart and taller, brows shorter
// and closer to the eyes, mustache in 3 styles (brush / handlebar with curled ends / walrus), glasses = thin grey round rims.
// Every legacy face export is kept (the 3D renderer still uses the EYES v3 parts).
import {INK, INK_OUT, FACE, LOOKS, SHAPES, mk, inkS, fillInk, ell, brush, raw, clamp01, type Who, type G, type PartTex, type MustacheK} from './cp_core';
import {headFrame} from './cp_head';

export type Expr = 'neutral' | 'happy' | 'fake' | 'sad' | 'smirk' | 'worried' | 'surprised' | 'closed' | 'wink' | 'angry' | 'smug' | 'tired' | 'proud'
  | 'rage' | 'grin' | 'shock' | 'suspicious' | 'scared' | 'deadpan' | 'excited' | 'chew';
type EyeK = 'dot' | 'happy' | 'wide' | 'half' | 'closed' | 'wink' | 'tired' | 'blink' | 'lid';
type BrowK = 'flat' | 'up' | 'high' | 'worried' | 'angry' | 'smirk';
export type MouthK = 'line' | 'smile' | 'grin' | 'teeth' | 'frown' | 'smirk' | 'o' | 'wavy' | 'pant' | 'grit' | 'chew' | 'scream';
/** face spec (plain numbers the rig springs between). Pairs = [-x eye/brow, +x eye/brow]. es = eye size, ps = (legacy) pupil size,
 *  u / d = upper / lower lid 0..1 (u + d >= 1 = shut: lower-lid closed = ^ arc, upper-lid closed = sleepy line), t = lid tilt (rad,
 *  + = inner corner down), bh / ba = brow height (m) / angle (rad), bc = brow arch, mt / ms = mouth corner tilt / skew, lx / ly = gaze
 *  bias, nod = head nod (rad, + = chin up), ck = cheek bump (0..1, sign = side) */
export type FaceSpec = {es: number; ps: number; u: [number, number]; d: [number, number]; t: [number, number];
  bh: [number, number]; ba: [number, number]; bc: number; mt: number; ms: number; lx: number; ly: number; nod: number; ck: number};
type FzP = number | [number, number];
const fzP = (v: FzP): [number, number] => (typeof v === 'number' ? [v, v] : v);
const fzSpec = (es: number, ps: number, u: FzP, d: FzP, t: FzP, bh: FzP, ba: FzP, bc: number, mt: number, ms = 0, lx = 0, ly = 0, nod = 0, ck = 0): FaceSpec =>
  ({es, ps, u: fzP(u), d: fzP(d), t: fzP(t), bh: fzP(bh), ba: fzP(ba), bc, mt, ms, lx, ly, nod, ck});
export const EXPR: Record<Expr, {e: EyeK; b: BrowK; m: MouthK; f: FaceSpec}> = {
  neutral: {e: 'lid', b: 'flat', m: 'line', f: fzSpec(1, 1, 0.22, 0, 0.04, 0, 0.06, 0, 0, 0.3)},
  happy: {e: 'happy', b: 'up', m: 'smile', f: fzSpec(1, 1, 0.3, 0.8, -0.04, 0.012, -0.12, 1, 1, 0.2)},
  fake: {e: 'wide', b: 'high', m: 'teeth', f: fzSpec(1.12, 0.85, 0, 0.22, 0, 0.022, -0.06, 1, 0.6)},
  sad: {e: 'dot', b: 'worried', m: 'frown', f: fzSpec(1, 1.05, 0.35, 0, -0.26, 0.006, -0.3, 0, -1, 0, 0, -0.45, -0.2)},
  smirk: {e: 'half', b: 'smirk', m: 'smirk', f: fzSpec(1, 1, [0.45, 0.32], [0.1, 0.15], 0.06, [0, 0.016], [0.1, -0.14], 0, 0.3, 0.8, 0.25, 0, 0, 0.6)},
  worried: {e: 'wide', b: 'worried', m: 'wavy', f: fzSpec(1.1, 0.8, 0.04, 0.05, -0.2, 0.012, -0.32, 1, -0.5)},
  surprised: {e: 'wide', b: 'high', m: 'o', f: fzSpec(1.22, 0.8, 0, 0, 0, 0.03, -0.08, 2, 0)},
  closed: {e: 'closed', b: 'flat', m: 'smile', f: fzSpec(1, 1, 0.3, 0.8, 0, 0.004, -0.04, 1, 0.6)},
  wink: {e: 'wink', b: 'smirk', m: 'smirk', f: fzSpec(1, 1, [0.4, 0.05], [0.7, 0.28], [0.1, -0.04], [-0.006, 0.014], [0.16, -0.12], 0, 0.5, 0.7, 0, 0, 0, 0.4)},
  angry: {e: 'lid', b: 'angry', m: 'frown', f: fzSpec(1, 1, 0.34, 0.06, 0.34, -0.006, 0.38, 0, -1)},
  smug: {e: 'half', b: 'smirk', m: 'smile', f: fzSpec(1, 1, 0.5, 0.2, 0.08, [0.003, 0.012], [0.06, -0.06], 0, 0.6, 0.6, 0, 0, 0, 0.35)},
  tired: {e: 'tired', b: 'worried', m: 'pant', f: fzSpec(0.98, 1, 0.58, 0.08, -0.14, -0.004, -0.15, 0, -0.4, 0, 0, -0.3, -0.08)},
  proud: {e: 'lid', b: 'up', m: 'smirk', f: fzSpec(1, 1, 0.36, 0.22, 0.02, 0.01, -0.08, 1, 0.5, 0.4, 0, 0.2, 0.06, 0.3)},
  rage: {e: 'dot', b: 'angry', m: 'grit', f: fzSpec(1.05, 0.6, 0.2, 0.1, 0.45, -0.01, 0.5, 0, -1)},
  grin: {e: 'wide', b: 'up', m: 'grin', f: fzSpec(1.05, 1, 0.04, 0.34, -0.04, 0.016, -0.1, 1, 1)},
  shock: {e: 'wide', b: 'high', m: 'teeth', f: fzSpec(1.28, 0.55, 0, 0, -0.06, 0.034, -0.15, 2, -0.3, 0, 0, 0, 0.04)},
  suspicious: {e: 'half', b: 'smirk', m: 'line', f: fzSpec(0.98, 1, [0.5, 0.56], [0.2, 0.22], 0.12, [0.02, -0.004], [-0.12, 0.26], 0, -0.3, -0.5, 0.65, 0, 0, -0.3)},
  scared: {e: 'wide', b: 'worried', m: 'wavy', f: fzSpec(1.18, 0.45, 0, 0, -0.15, 0.03, -0.3, 1, -0.6, 0, 0, 0, 0.04)},
  deadpan: {e: 'half', b: 'flat', m: 'line', f: fzSpec(0.96, 1, 0.5, 0.05, 0, -0.002, 0.03, 0, 0, 0.15)},
  excited: {e: 'wide', b: 'high', m: 'grin', f: fzSpec(1.15, 1.05, 0, 0.15, -0.04, 0.028, -0.1, 2, 1, 0, 0, 0.1, 0.05)},
  chew: {e: 'half', b: 'flat', m: 'chew', f: fzSpec(0.98, 1, 0.46, 0.08, 0.04, 0, 0.04, 0, 0, 0.7, 0.2, 0, 0, 1)},
};
export type Vis = 'M' | 'A' | 'E' | 'O';

// ---------- face layout (head units, y up, head centre = 0) - measured on the references ----------
/** eye half spacing / height, mouth height, mustache height, glasses rim radius, brow centre x / height / length / thickness */
export const EYE_X = 0.09;
export const EYE_Y = 0.008;
export const MOUTH_Y = -0.105;
export const MUSTACHE_Y = -0.062;
export const GLASS_R = 0.043;
export const BROW_X = 0.09;
export const BROW_Y = 0.07;
export const BROW_LEN = 0.085;
export const BROW_THICK = 1.7;
/** RC eye: small solid black oval (radii, m), upper-lid line weight, how far the lid line runs past the eye (x rx) */
export const RC_EYE_RX = 0.02;
export const RC_EYE_RY = 0.031;
export const RC_LID_W = 0.011;
export const RC_LID_RUN = 1.35;
// legacy EYES v3 sizes (3D renderer)
export const EYE_RX = 0.031;
export const EYE_RY = 0.038;
export const PUPIL_RX = 0.0115;
export const PUPIL_RY = 0.0145;
export const EYE_OUT = 0.0065;
export const LID_W = 0.0095;
export const LID_SAG = 0.003;
export const LID_STEPS = 8;
export const LID_TILT_STEP = 0.08;
export const lidQ = (x: number) => Math.round(clamp01(x) * LID_STEPS) / LID_STEPS;

/** LEGACY single-texture eyes / brows (old callers) */
export function eyesTex(k: EyeK, q = 0): PartTex {
  q = Math.max(-2, Math.min(2, Math.round(q))); const px = q * 0.0085;
  return mk(`eyes:${k}:${q}`, 0.32, 0.16, 0.16, 0.08, 1300, (g) => {
    for (const s of [-1, 1]) {
      const x = s * EYE_X, kk = k === 'wink' ? (s > 0 ? 'happy' : 'dot') : k; g.beginPath();
      if (kk === 'wide') { ell(g, x, 0, 0.034, 0.038); fillInk(g, '#fff', 0.008); g.beginPath(); g.arc(x + px, 0.004, 0.014, 0, 7); g.fillStyle = INK; g.fill(); }
      else if (kk === 'happy') brush(g, [x - 0.026, 0.0075], [x, -0.0315], [x + 0.026, 0.0075], 0.004, 0.013, 0.004);
      else if (kk === 'closed' || kk === 'blink') brush(g, [x - 0.0224, -0.003], [x, 0.027], [x + 0.0224, -0.003], 0.004, 0.012, 0.004);
      else { ell(g, x, 0, RC_EYE_RX, RC_EYE_RY); g.fillStyle = INK; g.fill(); }
    }
  });
}
export function browsTex(k: BrowK): PartTex {
  return mk(`brows3:${k}`, 0.36, 0.15, 0.18, 0.075, 1300, (g) => {
    for (const s of [-1, 1]) {
      const i = s * 0.03, o = s * 0.13, b = (y0: number, cy: number, y1: number) => brush(g, [i, y0], [(i + o) / 2, cy], [o, y1], 0.03, 0.028, 0.012);
      if (k === 'flat') b(0.01, -0.004, -0.004); else if (k === 'up') b(0.002, -0.026, -0.002); else if (k === 'high') b(-0.016, -0.044, -0.018);
      else if (k === 'worried') b(-0.024, -0.008, 0.012); else if (k === 'angry') b(0.022, 0.002, -0.014);
      else if (s > 0) b(-0.012, -0.042, -0.014); else b(0.012, 0.008, 0.004);
    }
  });
}
export function eyeWhiteTex(): PartTex {
  return mk('eyes-w:1', 0.07, 0.084, 0.035, 0.042, 1300, (g) => { g.beginPath(); g.ellipse(0, 0, EYE_RX, EYE_RY, 0, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill(); });
}
export function pupilTex(): PartTex {
  return mk('eyes-p:1', 0.03, 0.036, 0.015, 0.018, 1600, (g) => { g.beginPath(); g.ellipse(0, 0, PUPIL_RX, PUPIL_RY, 0, 0, Math.PI * 2); g.fillStyle = INK; g.fill(); });
}
/** lid curves of one eye: upper / lower lid edge y (canvas, y down) at x */
function lidCurves(rx: number, ry: number, U: number, D: number, k: number) {
  return {yU: (x: number) => -ry + 2 * ry * U + k * x + LID_SAG * (1 - (x / rx) * (x / rx)),
    yD: (x: number) => ry - 2 * ry * D + 0.5 * k * x - (0.004 + 0.01 * D) * (1 - (x / rx) * (x / rx))};
}
/** shut eye: one tapered arc - arched up (^) when the lower lid closed it, sagging when the upper lid did */
function shutArc(g: G, rx: number, ry: number, U: number, D: number, k: number, w0: number) {
  const w = D / Math.max(1e-6, U + D), ym = ry * (0.25 - 0.35 * w), sag = 0.012 - 0.03 * w, X = rx * 1.2;
  brush(g, [-X, ym - k * X], [0, ym + 2 * sag], [X, ym + k * X], 0.004, w0, 0.004);
}
export function eyeLidTex(u: number, d: number, t: number, s: 1 | -1): PartTex {
  const N = LID_STEPS, ui = Math.round(clamp01(u) * N), di = Math.round(clamp01(d) * N), ti = Math.max(-10, Math.min(10, Math.round(t / LID_TILT_STEP)));
  return mk(`eyes-l:${ui}:${di}:${ti}:${s}`, 0.1, 0.11, 0.05, 0.055, 1300, (g) => {
    const rx = EYE_RX, ry = EYE_RY, U = ui / N, D = di / N, k = -s * Math.tan(ti * LID_TILT_STEP), {yU, yD} = lidCurves(rx, ry, U, D, k);
    if (ui + di >= N) { shutArc(g, rx, ry, U, D, k, 0.0115); return; }
    g.save(); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); g.clip(); g.fillStyle = '#fff';
    if (ui > 0) { g.beginPath(); g.moveTo(rx * 1.3, -ry * 1.5); g.lineTo(-rx * 1.3, -ry * 1.5); for (let i = 0; i <= 16; i++) { const x = -rx * 1.3 + 2.6 * rx * i / 16; g.lineTo(x, yU(x)); } g.closePath(); g.fill(); }
    if (di > 0) { g.beginPath(); g.moveTo(rx * 1.3, ry * 1.5); g.lineTo(-rx * 1.3, ry * 1.5); for (let i = 0; i <= 16; i++) { const x = -rx * 1.3 + 2.6 * rx * i / 16; g.lineTo(x, yD(x)); } g.closePath(); g.fill(); }
    g.restore(); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); inkS(g, EYE_OUT);
  });
}
/** RC eye: ONE solid black oval; the upper lid is a dark line that CUTS it (the cut part is transparent), the lower lid pushes up from
 *  below; shut = one ^ / sleepy arc. u / d 0..1, t tilt (rad), s = which eye (the inner corner faces x = 0) */
export function rcEyeTex(u: number, d: number, t: number, s: 1 | -1): PartTex {
  const N = LID_STEPS, ui = Math.round(clamp01(u) * N), di = Math.round(clamp01(d) * N), ti = Math.max(-10, Math.min(10, Math.round(t / LID_TILT_STEP)));
  return mk(`rceye2:${ui}:${di}:${ti}:${s}`, 0.09, 0.1, 0.045, 0.05, 1500, (g) => {
    const rx = RC_EYE_RX, ry = RC_EYE_RY, U = ui / N, D = di / N, k = -s * Math.tan(ti * LID_TILT_STEP), {yU, yD} = lidCurves(rx, ry, U, D, k);
    if (ui + di >= N) { shutArc(g, rx, ry, U, D, k, 0.0125); return; }
    g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = INK; g.fill();
    const X = rx * RC_LID_RUN, xs: number[] = []; for (let i = 0; i <= 16; i++) xs.push(-X + (2 * X * i) / 16);
    g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
    if (ui > 0) { g.beginPath(); g.moveTo(X, -ry * 2); g.lineTo(-X, -ry * 2); xs.forEach((x) => g.lineTo(x, yU(x))); g.closePath(); g.fill(); }
    if (di > 0) { g.beginPath(); g.moveTo(X, ry * 2); g.lineTo(-X, ry * 2); xs.forEach((x) => g.lineTo(x, yD(x))); g.closePath(); g.fill(); }
    g.restore();
    if (ui > 0) brush(g, [-X, yU(-X)], [0, 2 * yU(0) - (yU(-X) + yU(X)) / 2], [X, yU(X)], RC_LID_W * 0.55, RC_LID_W, RC_LID_W * 0.5);
    if (di > 1) brush(g, [-rx * 1.05, yD(-rx * 1.05)], [0, 2 * yD(0) - (yD(-rx * 1.05) + yD(rx * 1.05)) / 2], [rx * 1.05, yD(rx * 1.05)], 0.002, 0.0065, 0.002);
  });
}
/** ONE brow: a short thick tapered slab (blunt inner end); the rig rotates / lifts it. arch = curvature steps, s = side */
export function browTex(arch: number, s: 1 | -1): PartTex {
  const a = Math.max(-2, Math.min(3, Math.round(arch)));
  return mk(`brows-c:${a}:${s}`, 0.17, 0.08, 0.085, 0.04, 1300, (g) => {
    const h = BROW_LEN / 2, W = BROW_THICK;
    brush(g, [-s * h, 0.003], [0, -0.004 - 0.007 * a], [s * h, 0.001], 0.021 * W, 0.0195 * W, 0.01 * W);
  });
}
/** talk mouths keep the emotion - corner lift per tilt step / per skew step (m) */
export const MOUTH_TILT = 0.011;
export const MOUTH_SKEW = 0.007;
/** m = base mouth, v = viseme. Open mouths are dark with a pink tongue, the closed grin is a white teeth row in a dark outline */
export function mouthTex(m: MouthK, v: Vis, tilt = 0, skew = 0, rc = 0): PartTex {
  const talkOpen = v !== 'M', bend = talkOpen && m !== 'teeth' && m !== 'grit';
  const tq = bend ? Math.max(-2, Math.min(2, Math.round(tilt * 2))) : 0, kq = bend ? Math.max(-2, Math.min(2, Math.round(skew * 2))) : 0;
  const kq2 = m === 'line' || m === 'smile' ? Math.max(-2, Math.min(2, Math.round(skew * 2))) : 0, tq2 = m === 'line' ? Math.max(-2, Math.min(2, Math.round(tilt * 2))) : 0;
  const rcm = rc && !talkOpen && (m === 'line' || m === 'smile' || m === 'o' || m === 'frown' || m === 'smirk') ? 1 : 0;
  return mk(`mouth7:${m}:${v}:${tq}:${kq}:${kq2}:${tq2}:${rcm}`, 0.28, 0.2, 0.14, 0.08, 1300, (g) => {
    const L = 0.0105; g.strokeStyle = INK; g.lineWidth = L;
    const cL = (-MOUTH_TILT * tq) / 2 + (MOUTH_SKEW * kq) / 4, cR = (-MOUTH_TILT * tq) / 2 - (MOUTH_SKEW * kq) / 2;
    const tongue = (P: () => void, cy: number, w: number, h: number) => { g.save(); g.beginPath(); P(); g.clip(); g.beginPath(); ell(g, 0, cy, w, h); g.fillStyle = '#e8737a'; g.fill(); g.restore(); };
    const openD = (w: number, h: number, teeth = true) => {
      const yl = -0.012 + cL, yr = -0.012 + cR, top = -0.022 + 0.3 * (cL + cR);
      const P = () => { g.moveTo(-w, yl); g.quadraticCurveTo(0, top, w, yr); g.quadraticCurveTo(w * 0.95, h, 0, h); g.quadraticCurveTo(-w * 0.95, h, -w, yl); g.closePath(); };
      g.beginPath(); P(); g.fillStyle = '#5a1822'; g.fill(); tongue(P, h, w * 0.65, h * 0.5);
      if (teeth) { g.save(); g.beginPath(); P(); g.clip(); g.fillStyle = '#fff'; g.fillRect(-w, -0.03 + Math.min(cL, cR), w * 2, 0.026); g.restore(); }
      g.beginPath(); P(); inkS(g, L);
    };
    const teethBox = (w: number, h: number, gap: number) => {
      const r = Math.min(h / 2, 0.02), P = () => { g.moveTo(-w + r, -h / 2); g.lineTo(w - r, -h / 2); g.quadraticCurveTo(w, -h / 2, w, -h / 2 + r); g.lineTo(w, h / 2 - r); g.quadraticCurveTo(w, h / 2, w - r, h / 2); g.lineTo(-w + r, h / 2); g.quadraticCurveTo(-w, h / 2, -w, h / 2 - r); g.lineTo(-w, -h / 2 + r); g.quadraticCurveTo(-w, -h / 2, -w + r, -h / 2); g.closePath(); };
      g.beginPath(); P(); g.fillStyle = gap > 0 ? '#5a1822' : '#fff'; g.fill();
      g.save(); g.beginPath(); P(); g.clip(); g.fillStyle = '#fff';
      if (gap > 0) { g.fillRect(-w, -h / 2, w * 2, (h - gap) / 2); g.fillRect(-w, gap / 2, w * 2, (h - gap) / 2); }
      g.lineWidth = 0.005; g.strokeStyle = INK; const n = Math.round(w / 0.017);
      for (let i = -n + 1; i < n; i++) { g.beginPath(); g.moveTo(i * (w / n), -h / 2); g.lineTo(i * (w / n), h / 2); g.stroke(); }
      g.beginPath(); g.moveTo(-w, gap > 0 ? -gap / 2 : 0); g.lineTo(w, gap > 0 ? -gap / 2 : 0); if (gap > 0) { g.moveTo(-w, gap / 2); g.lineTo(w, gap / 2); } g.stroke();
      g.restore(); g.beginPath(); P(); inkS(g, L);
    };
    if (m === 'scream') {   // v8 SCREAM: tall open mouth, top ARCHED UP with the corners pulled DOWN (never reads as a laugh), top teeth, tongue
      const w = v === 'O' ? 0.034 : 0.044, h = v === 'O' ? 0.07 : 0.078, yc = 0.016, top = -0.036;
      const P = () => { g.moveTo(-w, yc); g.bezierCurveTo(-w * 0.95, top - 0.004, w * 0.95, top - 0.004, w, yc); g.bezierCurveTo(w * 1.02, yc + h * 0.55, w * 0.6, yc + h * 0.62, 0, yc + h * 0.62); g.bezierCurveTo(-w * 0.6, yc + h * 0.62, -w * 1.02, yc + h * 0.55, -w, yc); g.closePath(); };
      g.beginPath(); P(); g.fillStyle = '#4a1219'; g.fill(); tongue(P, yc + h * 0.62, w * 0.62, h * 0.22);
      g.save(); g.beginPath(); P(); g.clip(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-w, yc); g.bezierCurveTo(-w * 0.95, top - 0.004, w * 0.95, top - 0.004, w, yc); g.lineTo(w, yc + 0.006); g.bezierCurveTo(w * 0.8, top + 0.012, -w * 0.8, top + 0.012, -w, yc + 0.006); g.closePath(); g.fill(); g.restore();
      g.beginPath(); P(); inkS(g, L); return;
    }
    if (m === 'teeth' || m === 'grit') {
      teethBox(m === 'teeth' ? 0.06 : 0.048, v === 'A' ? 0.06 : v === 'O' ? 0.055 : 0.042, v === 'A' ? 0.022 : v === 'O' ? 0.016 : v === 'E' ? 0.008 : 0);
      return;
    }
    if (talkOpen) {
      if (v === 'A') openD(m === 'grin' ? 0.058 : 0.036, m === 'grin' ? 0.065 : 0.045, m === 'grin');
      else if (v === 'E') openD(m === 'grin' ? 0.06 : 0.038, 0.026, m === 'grin');
      else { const P = () => ell(g, 0.003, 0.01 + 0.3 * (cL + cR), 0.019, 0.025); g.beginPath(); P(); g.fillStyle = '#5a1822'; g.fill(); tongue(P, 0.03, 0.014, 0.01); g.beginPath(); P(); inkS(g, L); }
      return;
    }
    if (rcm) {   // v15 RC closed mouths are FILLED shapes, thick in the middle with pointed ends (measured: leaf 0.24R x 0.065R, 'o' 0.09R x 0.07R, smile bowl 0.25R)
      const leaf = (x0: number, y0: number, x1: number, y1: number, bulge: number, sag: number) => {   // pointed both ends; bulge = half thickness, sag = curve of the centre line (+ = down)
        const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag, nx = -(y1 - y0), ny = x1 - x0, nn = Math.hypot(nx, ny) || 1;
        g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx + (nx / nn) * bulge * 2, my + (ny / nn) * bulge * 2, x1, y1); g.quadraticCurveTo(mx - (nx / nn) * bulge * 2, my - (ny / nn) * bulge * 2, x0, y0); g.closePath(); g.fillStyle = INK; g.fill();
      };
      const sl = 0.0075 * kq2, lf = 0.005 * tq2;
      if (m === 'o') { g.beginPath(); ell(g, 0.002, 0.006, 0.0118, 0.0092); g.fillStyle = INK; g.fill(); }
      else if (m === 'line') leaf(-0.03, 0.006 + sl - lf, 0.03, 0.0 - sl - lf, 0.0082, 0.003 + 0.002 * tq2);
      else if (m === 'smirk') leaf(-0.028, 0.008, 0.032, -0.008, 0.0082, 0.004);
      else if (m === 'frown') { g.beginPath(); g.moveTo(-0.03, 0.012); g.quadraticCurveTo(0, -0.012, 0.03, 0.012); g.quadraticCurveTo(0, -0.0, -0.03, 0.012); g.closePath(); g.fillStyle = INK; g.fill(); }
      else {   // smile: a filled bowl - flat-ish top edge, deep round bottom, the corners pointed and lifted (skew slants it)
        const yl = -0.006 + sl * 0.8, yr = -0.006 - sl * 0.8;
        g.beginPath(); g.moveTo(-0.034, yl); g.quadraticCurveTo(0, 0.006, 0.034, yr); g.quadraticCurveTo(0.004, 0.042, -0.034, yl); g.closePath(); g.fillStyle = INK; g.fill();
      }
      return;
    }
    // v14 RC closed mouths: a SHORT dash slanted by the skew (kq) and lifted at the corners by the tilt (tq)
    if (m === 'line') { const sl = 0.006 * kq2, lf = 0.004 * tq2; brush(g, [-0.019, 0.004 + sl - lf], [0.0, 0.006 + 0.002 * tq2], [0.02, 0.0 - sl - lf], 0.004, 0.0115, 0.005); }
    else if (m === 'smile') { const sl = 0.005 * kq2; brush(g, [-0.026, -0.002 + sl], [0.0, 0.02], [0.03, -0.014 - sl], 0.004, 0.0125, 0.005); }
    else if (m === 'grin') teethBox(0.058, 0.034, 0);
    else if (m === 'frown') brush(g, [-0.028, 0.01], [-0.004, -0.012], [0.026, 0.018], 0.005, 0.012, 0.004);
    else if (m === 'smirk') { brush(g, [-0.024, 0.008], [0.008, 0.014], [0.034, -0.012], 0.004, 0.0115, 0.006); g.beginPath(); g.moveTo(0.03, -0.02); g.quadraticCurveTo(0.041, -0.011, 0.036, -0.003); g.lineWidth = 0.0055; g.stroke(); }
    else if (m === 'o') { g.beginPath(); ell(g, 0.003, 0.008, 0.0125, 0.0155); g.fillStyle = INK; g.fill(); }   // v14 RC: a small solid dark 'o' (no lips / tongue at this size)
    else if (m === 'wavy') { g.beginPath(); g.moveTo(-0.03, 0.006); for (let i = 1; i <= 5; i++) g.lineTo(-0.03 + i * 0.0125, (i % 2 ? -0.005 : 0.005) - i * 0.0015); g.lineWidth = 0.0094; g.stroke(); }
    else if (m === 'pant') { const P = () => ell(g, 0, 0.012, 0.028, 0.024); g.beginPath(); P(); g.fillStyle = '#5a1822'; g.fill(); tongue(P, 0.032, 0.019, 0.013); g.beginPath(); P(); inkS(g, L); }
    else if (m === 'chew') { brush(g, [-0.006, 0.006], [0.018, -0.006], [0.04, 0.004], 0.004, 0.012, 0.005); g.beginPath(); g.moveTo(0.02, 0.008); g.quadraticCurveTo(0.03, 0.02, 0.042, 0.012); g.lineWidth = 0.006; g.stroke(); }
  });
}

// ---------- accessories ----------
const mustacheCol = (who: Who) => { const h = LOOKS[who].hair; return h === '#dedbe4' || h === '#c8c4c0' || h === '#b8b4b0' ? '#9e98a2' : h === '#e0a040' ? '#a8702a' : '#2a1f1a'; };
function mustachePath(g: G, k: MustacheK) {
  if (k === 'handlebar') {   // RC top-hat man: two plump lobes, ends curled up into little spirals
    g.moveTo(0, -0.012); g.bezierCurveTo(-0.025, -0.024, -0.06, -0.02, -0.075, -0.002); g.quadraticCurveTo(-0.082, 0.014, -0.068, 0.012);
    g.quadraticCurveTo(-0.04, 0.02, 0, 0.012); g.quadraticCurveTo(0.04, 0.02, 0.068, 0.012); g.quadraticCurveTo(0.082, 0.014, 0.075, -0.002);
    g.bezierCurveTo(0.06, -0.02, 0.025, -0.024, 0, -0.012); g.closePath();
  } else if (k === 'walrus') {   // bushy, droops over the mouth corners, scalloped lower edge
    g.moveTo(0, -0.02); g.bezierCurveTo(-0.04, -0.034, -0.08, -0.02, -0.084, 0.02);
    for (let i = 0; i <= 6; i++) { const x = -0.084 + (0.168 * i) / 6; g.quadraticCurveTo(x - 0.014, 0.034 - (i % 2) * 0.006, x, 0.022 + (i === 0 || i === 6 ? 0 : 0.004)); }
    g.bezierCurveTo(0.08, -0.02, 0.04, -0.034, 0, -0.02); g.closePath();
  } else {   // brush: the classic short bushy mustache
    g.moveTo(0, -0.012); g.bezierCurveTo(-0.02, -0.027, -0.065, -0.027, -0.07, 0.008); g.quadraticCurveTo(-0.035, 0.005, 0, 0.013);
    g.quadraticCurveTo(0.035, 0.005, 0.07, 0.008); g.bezierCurveTo(0.065, -0.027, 0.02, -0.027, 0, -0.012); g.closePath();
  }
}
/** mustache card (anchor = its centre, MUSTACHE_Y under the head centre), style from LOOKS[who].mustache */
export function mustacheTex(who: Who): PartTex {
  const m = LOOKS[who].mustache, k: MustacheK = m === true || m === undefined || m === false ? 'brush' : m, col = mustacheCol(who);
  return mk(`acc-must2:${who}`, 0.22, 0.1, 0.11, 0.05, 1300, (g) => {
    g.beginPath(); mustachePath(g, k); fillInk(g, col, 0.008);
    if (k === 'handlebar') for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 0.078, -0.012, 0.011, s > 0 ? Math.PI * 0.6 : Math.PI * 0.4, s > 0 ? Math.PI * 2.3 : -Math.PI * 1.3, s < 0); g.lineWidth = 0.0065; g.strokeStyle = col; raw(() => g.stroke()); }
    g.beginPath(); g.moveTo(-0.02, -0.004); g.quadraticCurveTo(0, -0.012, 0.02, -0.004); g.lineWidth = 0.003; g.strokeStyle = 'rgba(255,255,255,.25)'; raw(() => g.stroke());
  });
}
/** one glasses rim: thin grey round rim (RC) (anchor = rim centre) */
/** v32: a story may restyle the glasses (default = the thin grey RC rim) */
export const GLASS_STYLE = {col: '#5e5a5e', w: 0.0075, bridge: 0.0065};
export function rimTex(): PartTex {
  const G = GLASS_STYLE;
  return mk('acc-rim2' + (G.col === '#5e5a5e' && G.w === 0.0075 ? '' : ':' + G.col + ':' + G.w), 0.11, 0.11, 0.055, 0.055, 1300, (g) => raw(() => {
    g.beginPath(); g.arc(0, 0, GLASS_R, 0, 7); g.fillStyle = 'rgba(255,255,255,.14)'; g.fill(); g.lineWidth = G.w; g.strokeStyle = G.col; g.stroke();
    g.beginPath(); g.arc(0, 0, GLASS_R - 0.006, 3.6, 4.4); g.lineWidth = 0.003; g.strokeStyle = 'rgba(255,255,255,.6)'; g.stroke();
  }));
}
/** RC sunglasses lens: a black rounded lens with a thick dark rim and a white glint (covers the eye) */
export function shadesTex(): PartTex {
  return mk('acc-shades2', 0.16, 0.12, 0.08, 0.06, 1300, (g) => raw(() => {
    g.beginPath(); g.ellipse(0, 0.004, GLASS_R * 1.5, GLASS_R * 1.1, 0, 0, 7); g.fillStyle = '#17181c'; g.fill(); g.lineWidth = 0.008; g.strokeStyle = '#0b0b0d'; g.stroke();
    g.beginPath(); g.moveTo(-GLASS_R * 0.75, -GLASS_R * 0.2); g.lineTo(-GLASS_R * 0.2, -GLASS_R * 0.7); g.lineWidth = 0.007; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineCap = 'round'; g.stroke();
    g.beginPath(); g.moveTo(-GLASS_R * 0.55, GLASS_R * 0.15); g.lineTo(-GLASS_R * 0.05, -GLASS_R * 0.4); g.lineWidth = 0.004; g.stroke();
  }));
}
export function shadesBridgeTex(): PartTex {
  return mk('acc-sbridge1', 0.06, 0.03, 0.03, 0.015, 1300, (g) => raw(() => { g.beginPath(); g.moveTo(-0.02, 0.004); g.quadraticCurveTo(0, -0.004, 0.02, 0.004); g.lineWidth = 0.011; g.strokeStyle = '#0b0b0d'; g.stroke(); }));
}
/** glasses bridge between the rims (anchor = bridge centre) */
export function bridgeTex(): PartTex {
  const G = GLASS_STYLE;
  return mk('acc-bridge2' + (G.col === '#5e5a5e' && G.bridge === 0.0065 ? '' : ':' + G.col + ':' + G.bridge), 0.06, 0.03, 0.03, 0.015, 1300, (g) => raw(() => { g.beginPath(); g.moveTo(-0.016, 0.004); g.quadraticCurveTo(0, -0.006, 0.016, 0.004); g.lineWidth = G.bridge; g.strokeStyle = G.col; g.stroke(); }));
}
/** one cheek blush (anchor = its centre) */
export function blushTex(): PartTex {
  return mk('acc-blush', 0.08, 0.05, 0.04, 0.025, 900, (g) => { g.beginPath(); ell(g, 0, 0, 0.03, 0.018); g.fillStyle = 'rgba(232,110,100,.16)'; g.fill(); });
}
/** LEGACY: glasses + mustache + blush in one card (the 3D renderer still uses it) */
export function accTex(who: Who): PartTex {
  const L = LOOKS[who];
  return mk(`acc3:${who}`, 0.44, 0.32, 0.22, 0.16, 1200, (g) => {
    g.fillStyle = 'rgba(232,110,100,.14)'; for (const s of [-1, 1]) { g.beginPath(); ell(g, s * 0.128, 0.058, 0.03, 0.018); g.fill(); }
    if (L.mustache) { g.save(); g.translate(0, -MUSTACHE_Y); g.beginPath(); mustachePath(g, L.mustache === true ? 'brush' : L.mustache); fillInk(g, mustacheCol(who), 0.007); g.restore(); }
    if (L.glasses) raw(() => { for (const s of [-1, 1]) { g.beginPath(); g.arc(s * EYE_X, -EYE_Y, GLASS_R, 0, 7); g.lineWidth = 0.0075; g.strokeStyle = '#5e5a5e'; g.stroke(); } });
  });
}
/** cheek bump poking OUT of the head silhouette at mouth height on side s (chewing / smirking); head-centred card (shaded as the ball) */
export function cheekTex(who: Who, s: 1 | -1, k: 1 | 2 | 3): PartTex {
  const fr = headFrame(who), S = SHAPES[who], RX = fr.rx * S.w * (1 + S.jaw * 0.45), r = (0.022 + 0.008 * k) * fr.k, cx = s * (RX - r * 0.35), cy = -MOUTH_Y * fr.k * 0.95;
  return mk(`cheek:${who}:${s}:${k}`, fr.w, fr.h, fr.ax, fr.ay, 1150, (g) => {
    g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fillStyle = FACE; g.fill();
    g.beginPath(); g.arc(cx, cy, r, s > 0 ? -1.35 : Math.PI - 1.35 + 2.7, s > 0 ? 1.35 : Math.PI - 1.35, s < 0); inkS(g, INK_OUT * 0.8);
  });
}

