// PATH: code/src/engine/chars_full/cp_limbs.ts   (NEW FILE - part 8 of the RC character redesign v2)
// HANDS, FEET, PROPS: small simple MITTEN hands (skin / white / glove colour with an ink outline - not black balls), small dark shoes
// drawn per foot yaw (front oval -> side profile with the toe forward), the legacy limb / foot textures, the basket and sweat drop, and
// the Arctic props: the FROZEN ice block that wraps a character, and a hospital STRETCHER for the patient pose.
import {INK, LIMB, LIMB_INK, YAW_STEP, VIEW_YAW, LOOKS, INKST, mk, inkS, fillInk, ell, poly, raw, yawQ, celBand,
  type Who, type View, type Pt, type G, type PartTex} from './cp_core';

// ---------- primitive shapes: ink layer = the same shapes grown by the outline width ----------
type Prim = {c?: [number, number, number]; k?: [number, number, number, number, number]; e?: [number, number, number, number, number]; t?: [number, number, number, number, number, number]; p?: Pt[]};
function primsRaw(g: G, ps: Prim[], col: string, grow: number) {
  g.fillStyle = col; g.strokeStyle = col;
  for (const p of ps) {
    g.beginPath();
    if (p.c) { g.arc(p.c[0], p.c[1], p.c[2] + grow, 0, Math.PI * 2); g.fill(); }
    if (p.k) { g.moveTo(p.k[0], p.k[1]); g.lineTo(p.k[2], p.k[3]); g.lineWidth = p.k[4] + 2 * grow; g.stroke(); }
    if (p.e) { ell(g, p.e[0], p.e[1], p.e[2] + grow, p.e[3] + grow, p.e[4]); g.fill(); }
    if (p.t) { const [x0, y0, x1, y1, w0, w1] = p.t, d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / d, ny = (x1 - x0) / d, a = w0 / 2 + grow, b = w1 / 2 + grow;
      g.moveTo(x0 + nx * a, y0 + ny * a); g.lineTo(x1 + nx * b, y1 + ny * b); g.lineTo(x1 - nx * b, y1 - ny * b); g.lineTo(x0 - nx * a, y0 - ny * a); g.closePath(); g.fill();
      g.beginPath(); g.arc(x0, y0, a, 0, 7); g.fill(); g.beginPath(); g.arc(x1, y1, b, 0, 7); g.fill(); }
    if (p.p) { poly(g, p.p); g.fill(); if (grow > 0) { g.lineWidth = 2 * grow; g.lineJoin = 'round'; g.stroke(); } }
  }
}
const prims = (g: G, ps: Prim[], col: string, grow: number) => raw(() => primsRaw(g, ps, col, grow));
function primTex(key: string, ps: Prim[], col: string, inkW: number, box: [number, number, number, number], ppm = 900, drop = true, extra?: (g: G) => void) {
  const [x0, y0, x1, y1] = box, pad = inkW * 1.7 + 0.012, dx = INKST.flip * Math.cos(55 * Math.PI / 180), dy = Math.sin(55 * Math.PI / 180);
  return {
    ink: mk(key + ':ink' + (drop ? '' : ':u'), x1 - x0 + 2 * pad, y1 - y0 + 2 * pad, -x0 + pad, -y0 + pad, ppm, (g) => {
      prims(g, ps, INK, inkW * 0.45); if (drop) { g.save(); g.translate(inkW * 0.6 * dx, inkW * 0.6 * dy); prims(g, ps, INK, inkW * 0.5); g.restore(); } }),
    fill: mk(key + ':fill', x1 - x0 + 2 * pad, y1 - y0 + 2 * pad, -x0 + pad, -y0 + pad, ppm, (g) => { prims(g, ps, col, 0); if (extra) extra(g); }),
  };
}
export type InkFill = ReturnType<typeof primTex>;

/** legacy limb segment hanging DOWN from its pivot (length len) */
const LIMB_W: Record<string, [number, number]> = {leg: [0.032, 0.028], shin: [0.028, 0.023], arm: [0.027, 0.023], fore: [0.023, 0.019], bigU: [0.095, 0.08], bigF: [0.082, 0.062]};
export function limbTex(kind: 'arm' | 'fore' | 'leg' | 'shin' | 'bigU' | 'bigF', len: number, skin = '#f2d6bd'): InkFill {
  const [w, w1] = LIMB_W[kind], col = kind === 'bigU' || kind === 'bigF' ? skin : LIMB;
  return primTex(`limb:${kind}:${len.toFixed(3)}:${col}`, [{t: [0, 0, 0, len, w, w1]}], col, LIMB_INK, [-w, -w / 2, w + 0.06, len + w / 2], 900, false);
}

// ---------- mitten hands ----------
export type HandK = 'fist' | 'open' | 'point' | 'thumb';
/** RC mitten: rounded palm + a thumb on the `thumb` side (+1 = card +x); the hand frame has +y pointing away from the wrist.
 *  colour = glove colour or skin (RC hands are skin-coloured or white mittens with an ink outline) */
export function handTex(kind: HandK, big = false, skin = '#f2d6bd', thumb: 1 | -1 = 1): InkFill {
  const r = big ? 0.044 : 0.03, t = thumb, ps: Prim[] = [];
  if (kind === 'fist') ps.push({e: [0, r * 0.75, r * 0.95, r * 1.05, 0]}, {e: [t * r * 0.8, r * 0.35, r * 0.34, r * 0.5, -t * 0.5]});
  if (kind === 'open') ps.push({e: [0, r * 1.0, r * 0.92, r * 1.35, 0]}, {e: [t * r * 1.0, r * 0.45, r * 0.32, r * 0.58, -t * 0.9]});
  if (kind === 'point') ps.push({e: [0, r * 0.7, r * 0.92, r * 0.98, 0]}, {t: [-t * r * 0.2, r * 1.2, -t * r * 0.2, r * 2.6, r * 0.62, r * 0.55]}, {e: [t * r * 0.78, r * 0.4, r * 0.32, r * 0.48, -t * 0.5]});
  if (kind === 'thumb') ps.push({e: [0, r * 0.8, r * 0.95, r * 1.0, 0]}, {t: [t * r * 0.55, r * 0.5, t * r * 0.55, -r * 0.75, r * 0.58, r * 0.52]});
  const crease = (g: G) => raw(() => { g.beginPath(); g.moveTo(t * r * 0.4, r * 0.25); g.quadraticCurveTo(t * r * 0.2, r * 0.75, t * r * 0.45, r * 1.15); g.lineWidth = 0.004; g.strokeStyle = 'rgba(42,29,26,.45)'; g.stroke(); });
  return primTex(`mitt:${kind}:${big}:${skin}:${t}`, ps, skin, big ? 0.011 : LIMB_INK, [-r * 1.8, -r * 1.2, r * 1.8, r * 2.9], 1000, true, crease);
}

// ---------- shoes per foot yaw ----------
/** small dark shoe at the ankle, foot yaw q * YAW_STEP (0 = toe toward the camera, + = toe to screen right): a round front shape
 *  that lengthens into a side profile with the toe forward */
export function shoeTex(col: string, q: number, small = false): InkFill {
  const s = small ? 0.82 : 1, psi = q * YAW_STEP, sn = Math.sin(psi), cs = Math.cos(psi);
  const W = 0.042 * s, Lh = 0.066 * s, rx = Math.sqrt((W * cs) ** 2 + (Lh * sn) ** 2), x0 = 0.024 * s * sn;
  const ps: Prim[] = [{e: [x0, 0.016 * s, rx, 0.024 * s, 0]}, {t: [0, -0.012, 0, 0.008, 0.024, 0.024]}];
  if (Math.abs(sn) > 0.3) ps.push({e: [x0 + Math.sign(sn) * rx * 0.55, 0.012 * s, rx * 0.5, 0.02 * s, 0]});
  const shine = (g: G) => raw(() => { g.beginPath(); ell(g, x0 - rx * 0.3, 0.006 * s, rx * 0.35, 0.006 * s); g.fillStyle = 'rgba(255,255,255,.22)'; g.fill(); });
  return primTex(`shoe:${col}:${q}:${s}`, ps, col, LIMB_INK, [-0.11, -0.03, 0.11, 0.06], 900, true, shine);
}
/** legacy: shoe of a named view */
export function footTex(view: View, col: string, small = false): InkFill { return shoeTex(col, yawQ(VIEW_YAW[view] ?? 0), small); }

// ---------- props ----------
/** wicker basket hanging from the hand (anchor = top of the handle) */
export function basketTex(): PartTex {
  return mk('basket', 0.4, 0.36, 0.2, 0.03, 900, (g) => {
    g.beginPath(); g.arc(0, 0.13, 0.12, Math.PI * 1.05, Math.PI * 1.95); g.lineWidth = 0.026; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.012; g.strokeStyle = '#a8703a'; g.stroke();
    for (const [x, y, r, c] of [[-0.07, 0.115, 0.045, '#e8483a'], [0.05, 0.1, 0.05, '#f2b234'], [-0.01, 0.1, 0.04, '#7aa04a'], [0.1, 0.12, 0.035, '#d0532f']] as [number, number, number, string][]) { g.beginPath(); g.arc(x, y, r, 0, 7); fillInk(g, c, 0.008); }
    const P = () => { g.moveTo(-0.16, 0.13); g.lineTo(0.16, 0.13); g.lineTo(0.13, 0.3); g.quadraticCurveTo(0, 0.315, -0.13, 0.3); g.closePath(); };
    g.beginPath(); P(); g.fillStyle = '#c8914a'; g.fill();
    g.save(); g.beginPath(); P(); g.clip(); g.lineWidth = 0.006; g.strokeStyle = 'rgba(36,23,38,.45)';
    for (let y = 0.15; y < 0.31; y += 0.03) { g.beginPath(); for (let x = -0.16; x <= 0.16; x += 0.02) g.lineTo(x, y + Math.sin(x * 160) * 0.006); g.stroke(); }
    for (let x = -0.15; x < 0.16; x += 0.04) { g.beginPath(); g.moveTo(x, 0.13); g.lineTo(x * 0.85, 0.31); g.stroke(); } g.restore();
    celBand(g, P, 0.03, -0.01);
    g.beginPath(); P(); inkS(g, 0.01);
    g.beginPath(); g.rect(-0.17, 0.12, 0.34, 0.03); fillInk(g, '#a8703a', 0.008);
  });
}
export function sweatTex(): PartTex {
  return mk('sweat', 0.07, 0.1, 0.035, 0.02, 900, (g) => {
    g.beginPath(); g.moveTo(0, -0.008); g.quadraticCurveTo(0.03, 0.035, 0.018, 0.055); g.quadraticCurveTo(0, 0.07, -0.018, 0.055); g.quadraticCurveTo(-0.03, 0.035, 0, -0.008); g.closePath(); fillInk(g, '#9fd8f0', 0.007);
    g.beginPath(); ell(g, -0.007, 0.042, 0.005, 0.009); g.fillStyle = '#fff'; g.fill();
  });
}
/** FROZEN: a block of ice around a standing character (anchor = floor centre; unscaled metres - the rig scales it with the character).
 *  Translucent pale cyan with bevelled highlights, a few cracks and a cool ink outline. The rig renders it with transparency. */
export function iceTex(who: Who): PartTex {
  const k = LOOKS[who].wide ?? 1, w = 0.62 + 0.28 * k, h = 1.86;
  return mk(`ice:${who}`, w + 0.12, h + 0.1, (w + 0.12) / 2, h + 0.04, 500, (g) => {
    const pts: Pt[] = [[-w / 2, 0], [-w / 2 - 0.02, -h * 0.35], [-w / 2 + 0.01, -h * 0.72], [-w / 2 + 0.05, -h], [w / 2 - 0.03, -h + 0.02], [w / 2 + 0.015, -h * 0.6], [w / 2 - 0.005, -h * 0.25], [w / 2, 0]];
    g.beginPath(); poly(g, pts); g.fillStyle = 'rgba(178,226,244,0.42)'; g.fill();
    g.save(); g.beginPath(); poly(g, pts); g.clip();
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(-w / 2, -h, w * 0.18, h); g.fillRect(w * 0.18, -h, w * 0.06, h);
    raw(() => { for (const [x0, y0, x1, y1] of [[-0.15, -1.3, 0.05, -1.05], [0.05, -1.05, 0.0, -0.8], [0.12, -0.5, 0.25, -0.3], [-0.2, -0.4, -0.08, -0.2]]) {
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineWidth = 0.006; g.strokeStyle = 'rgba(255,255,255,0.8)'; g.stroke(); } });
    g.restore();
    g.beginPath(); poly(g, pts); g.lineWidth = 0.014; g.strokeStyle = '#2f5568'; raw(() => g.stroke());
  });
}
/** STRETCHER for the patient pose (anchor = floor centre, side view, head end at +x): canvas bed on two poles, legs and small wheels */
export function stretcherTex(): PartTex {
  return mk('stretcher', 2.1, 0.75, 1.05, 0.72, 500, (g) => {
    raw(() => {
      for (const x of [-0.7, 0.7]) { g.beginPath(); g.moveTo(x, -0.5); g.lineTo(x, -0.06); g.lineWidth = 0.025; g.strokeStyle = '#5e6670'; g.stroke(); g.beginPath(); g.arc(x, -0.035, 0.035, 0, 7); g.fillStyle = '#2a2224'; g.fill(); }
      g.beginPath(); g.moveTo(-1.0, -0.52); g.lineTo(1.0, -0.52); g.lineWidth = 0.03; g.strokeStyle = '#8a929c'; g.stroke();
    });
    g.beginPath(); g.rect(-0.85, -0.6, 1.7, 0.1); g.fillStyle = '#eef0ea'; g.fill(); inkS(g, 0.01);
    g.beginPath(); ell(g, 0.68, -0.62, 0.17, 0.045); g.fillStyle = '#ffffff'; g.fill(); inkS(g, 0.008);   // pillow
  });
}

