// PATH: code/src/engine/chars/cp_head.ts   (REPLACES the file - STYLE KIT v2)  -> copy the SAME file to src/engine/chars_full/cp_head.ts
// HEAD: the bare head ball (one card for every view - the head silhouette always stays the same shape) and the HAIR cards, drawn per
// head yaw over the FULL circle: the 3D hairline (latitude per longitude) is projected onto the ball (x = R cos(lat) sin(lon + yaw)), so
// the front fringe slides and compresses, side hair + ear come round in profile and the back of the head fills the circle from behind.
// All head cards share one head-centred frame (headFrame) so faceLight shades them as one ball.
// STYLE KIT (opt-in, old characters unchanged):
//  - Look.faceCol: skin colour of the head ball and the ears (default FACE = the old near-white)
//  - Look.earBack (rad): the ear sits further back on the head (cartoon profile: ear near the back, not mid-face)
//  - hairStyle 'curly' (v2): ONE smooth hair shape with a few big scallops on the edge, 3 curl hooks on the fringe, 4 flick strands
//    and a soft shine band - no dot pattern
import {SK, LOOKS, SHAPES, FACE, INK, INK_IN, HAIR_YAW_STEP, mk, inkS, fillInk, ell, poly, brush, withSil, sst, wrapPi,
  type Who, type View, type Look, type Pt, type G, type PartTex} from './cp_core';

/** hair cap volume over the ball (outer radius / head radius), extra side volume of long hair (bob / wave), samples along the hairline */
export const HAIR_VOL = 1.045;
export const HAIR_LONG_VOL = 1.14;
const HAIR_N = 48;
/** curly hair: volume, scallop count round the cap, scallop depth, fringe bump count / depth */
export const CURLY_VOL = 1.07;
export const CURLY_SCALLOPS = 7;
export const CURLY_DEPTH = 0.05;
export const CURLY_FRINGE = 3.5;
export const CURLY_FRINGE_D = 0.06;
/** ear: size (m, x headK), latitude (rad), how far behind the limb it still shows (cos of its longitude) */
const EAR_R = 0.034, EAR_LAT = -0.06, EAR_SHOW = -0.32;
/** skin colour of the head ball / ears (STYLE KIT: Look.faceCol) */
export const faceColOf = (L: Look) => (L as Look & {faceCol?: string}).faceCol ?? FACE;
const earBackOf = (L: Look) => (L as Look & {earBack?: number}).earBack ?? 0;
const isCurly = (L: Look) => (L.hairStyle as string) === 'curly';

/** head card frame (shared by the ball, the hair cards and the cheek bump) */
export function headFrame(who: Who) {
  const k = LOOKS[who].headK ?? 1, rx = SK.RX * k, ry = SK.RY * k;
  return {k, rx, ry, w: rx * 2.8, h: ry * 3.0, ax: rx * 1.4, ay: ry * 1.6};
}
/** head silhouette: superellipse with jaw widening and shear (the same in every view: the turn happens INSIDE the outline) */
export function headPts(who: Who, _view: View, rx: number, ry: number): Pt[] {
  const S = SHAPES[who], out: Pt[] = [], n = S.sq, N = 144;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    let x = Math.sign(c) * Math.pow(Math.abs(c), 2 / n), y = Math.sign(s) * Math.pow(Math.abs(s), 2 / n);   // y down: +1 = chin
    x *= rx * S.w * (1 + S.jaw * y); y *= ry * S.h;
    if (S.prof || S.ptab) { const deg = (Math.atan2(y, x) * 180) / Math.PI; let m = 1; for (const [c, w, k] of S.prof ?? []) { const d = ((deg - c + 540) % 360) - 180; m += k * Math.exp(-((d / w) ** 2)); }
      const T = S.ptab; if (T && T.length > 1) { const a = ((deg % 360) + 360) % 360; if (a >= T[0][0] && a <= T[T.length - 1][0]) for (let j = 1; j < T.length; j++) if (a <= T[j][0]) { const u = (a - T[j - 1][0]) / (T[j][0] - T[j - 1][0]); m *= T[j - 1][1] + (T[j][1] - T[j - 1][1]) * u; break; } }
      x *= m; y *= m; }   // v15f RC: not a circle (v15i: + a measured table)
    out.push([x + S.sk * rx * (y / ry), y]);
  }
  return out;
}
/** the bare head ball (same card for every view and yaw) */
export function headTex(who: Who, _view: View = 'front'): PartTex {
  const fr = headFrame(who), col = faceColOf(LOOKS[who]);
  return mk(`head:${who}:ball`, fr.w, fr.h, fr.ax, fr.ay, 1150, (g) => {
    const hp = headPts(who, 'front', fr.rx, fr.ry), P = () => poly(g, hp);
    g.beginPath(); P(); g.fillStyle = col; g.fill();
    g.beginPath(); P(); inkS(g);
  });
}

/** v23 PAKKA MARKER: the head outline alone, drawn ABOVE the soft face-shade overlay. The shade (a lavender wash on the side away from
 *  the light) used to sit on top of the ball card and washed the thin side of the outline to a grey band; ink now always stays solid. */
export function headInkTex(who: Who): PartTex {
  const fr = headFrame(who);
  return mk(`head:${who}:ink`, fr.w, fr.h, fr.ax, fr.ay, 1150, (g) => {
    const hp = headPts(who, 'front', fr.rx, fr.ry);
    g.beginPath(); poly(g, hp); inkS(g);
  });
}

/** v24 cast: LONG hair that hangs to the shoulders ('long' straight, 'wave' wavy). A card BEHIND the head: the convex hull of a 3D
 *  'hood' of hair around the back half of the head (sphere part over the top + a hanging curtain down to ~1.5 RY below the centre),
 *  projected at head yaw psi; the bottom edge gets locks / waves. null for every other style. */
export const HAIR_HANG = 1.52;
export function hairBackTex(who: Who, q: number): PartTex | null {
  const L = LOOKS[who], st = L.hairStyle as string; if (st !== 'long' && st !== 'wave') return null;
  const fr = headFrame(who), k = fr.k, S = SHAPES[who], RX = fr.rx * S.w, RY = fr.ry * S.h, psi = q * HAIR_YAW_STEP, wave = st === 'wave';
  const W = RX * 2.9, H = RY * (1.25 + HAIR_HANG + 0.12);
  return mk(`hair:${who}:b${q}`, W, H, W / 2, RY * 1.25, 1150, (g) => {   // 'hair:' tag -> lit like the hair cap
    const pts3: [number, number, number][] = [];
    for (let lon = Math.PI / 2 - 0.45; lon <= Math.PI * 1.5 + 0.45; lon += 0.06) {
      for (let lat = 1.25; lat >= 0; lat -= 0.12) { const c = Math.cos(lat); pts3.push([c * Math.sin(lon) * 1.1, -Math.sin(lat) * 1.1, c * Math.cos(lon)]); }
      for (let t = 0; t <= 1.0001; t += 0.1) { const fl = 1.12 + 0.06 * Math.sin(Math.PI * Math.min(1, t * 1.3)) - 0.05 * t; pts3.push([Math.sin(lon) * fl, t * HAIR_HANG, Math.cos(lon)]); }
    }
    const P = pts3.map(([x, y, z]): Pt => [(x * Math.cos(psi) + z * Math.sin(psi)) * RX, y * RY]);
    P.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo: Pt[] = [], up: Pt[] = [];
    for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    const hull = lo.slice(0, -1).concat(up.slice(0, -1));
    // the bottom edge (the hull edge between the two lowest corners): locks (straight hair) or waves; wavy sides for 'wave'
    const yB = HAIR_HANG * RY, xs = hull.map((p) => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), atB = (p: Pt) => p[1] > yB - 1e-6;
    const lock = (x: number) => { const u = (x - x0) / Math.max(1e-6, x1 - x0), n = Math.max(3, Math.round((x1 - x0) / (RX * (wave ? 0.34 : 0.28)))), ph = (u * n) % 1;
      return yB + ((wave ? 0.07 * Math.sin(Math.PI * ph) : 0.085 * (1 - Math.abs(2 * ph - 1)) ** 1.6) - 0.035) * RY; };
    const out: Pt[] = [];
    for (let i = 0; i < hull.length; i++) {
      const a = hull[i], b = hull[(i + 1) % hull.length];
      out.push(atB(a) ? [a[0], lock(a[0])] : a);
      if (atB(a) && atB(b)) for (let j = 1; j < 24; j++) { const x = a[0] + ((b[0] - a[0]) * j) / 24; out.push([x, lock(x)]); }
    }
    const sh = wave ? out.map(([x, y]): Pt => [x + Math.sign(x) * 0.025 * RX * Math.sin(y / RY * 7.5) * Math.min(1, Math.max(0, y / RY)), y]) : out;
    const path = () => poly(g, sh);
    g.beginPath(); path(); g.fillStyle = L.hair; g.fill(); g.beginPath(); path(); inkS(g);
    g.save(); g.beginPath(); path(); g.clip();
    const SC = 'rgba(36,23,38,.45)';
    for (const u of [0.18, 0.36, 0.64, 0.82]) { const x = x0 + (x1 - x0) * u;
      brush(g, [x, 0.35 * RY], [x + (wave ? 0.06 * RX : 0.01 * RX), 0.95 * RY], [x - (wave ? 0.03 * RX : 0), yB - 0.1 * RY], 0.001, 0.006 * k, 0.001, SC); }
    g.restore();
  });
}

/** hairline latitude (rad above the head equator) at longitude phi (rad; 0 = face centre, + = card +x side, +-PI = back) */
function hairLat(L: Look, phi: number): number {
  const a = Math.abs(phi), st = L.hairStyle as string, long = st === 'bob' || st === 'wave' || st === 'long';
  let front: number, side: number, back: number;
  if (long) { front = 0.52 - 0.22 * sst(0.1, -1.0, phi) + 0.16 * Math.exp(-(((phi - 0.35) / 0.1) ** 2)); side = -0.62; back = -0.7; }
  else if (st === 'bun') { front = 0.55 - 0.08 * (1 - Math.cos(phi)) + 0.1 * Math.exp(-((phi / 0.08) ** 2)); side = 0.05; back = -0.62; }   // v24: was -0.3 (bald nape from behind)
  else if (st === 'pigtails') { front = 0.5 - 0.12 * sst(-0.4, 1.0, phi) + 0.12 * Math.exp(-(((phi + 0.3) / 0.1) ** 2)); side = L.hat ? 0.2 : -0.18; back = -0.62; }
  else if (st === 'shag') {   // RC beanie guy: a low, messy, jagged dark fringe
    const saw = (phi * 3.6) - Math.floor(phi * 3.6);
    front = 0.36 + 0.09 * Math.abs(saw - 0.5) * 2 - 0.05 * sst(-0.2, 1.0, phi); side = L.hat ? 0.08 : -0.12; back = -0.5;
  } else if (st === 'curly') {   // STYLE KIT: smooth cap, a few big curls on the fringe, short sides, the back covered down to the nape
    front = 0.52 - 0.06 * sst(-0.4, 1.0, phi) - CURLY_FRINGE_D * Math.pow(Math.abs(Math.sin(phi * CURLY_FRINGE)), 0.8);
    side = L.hat ? 0.18 : -0.06; back = -0.48;
  } else {
    front = (st === 'kid' ? 0.5 : 0.58) - 0.2 * sst(-0.4, 1.0, phi) + (st === 'slick' ? 0.08 : 0.16) * Math.exp(-(((phi + 0.32) / 0.1) ** 2));
    side = L.hat ? 0.22 : st === 'slick' ? 0.06 : 0.0; back = -0.45;
    if (!L.hat) side -= 0.15 * Math.exp(-(((a - 1.3) / 0.12) ** 2));   // pointed sideburn
  }
  const l1 = front + (side - front) * sst(0.75, 1.45, a);
  return l1 + (back - l1) * sst(1.8, 2.7, a);
}
const longHair = (L: Look) => L.hairStyle === 'bob' || L.hairStyle === 'wave' || (L.hairStyle as string) === 'long';
const showEars = (L: Look) => L.ears ?? (!longHair(L) && L.hairStyle !== 'bun' && (L.hairStyle as string) !== 'pigtails' && !(L.hat === 'ushanka' || L.hat === 'hood' || L.hat === 'pilot' || L.hat === 'beanie'));

/** the hair card at head yaw q * HAIR_YAW_STEP (rad; + = the face turns toward card +x; +-PI = seen from behind). Ears are part of it. */
/** v27: kit stories switch on the marker hair detail (06_sun / old stories keep the old hair) */
export const HAIR27 = {on: false};
export function hairTex(who: Who, q: number): PartTex {
  const L = LOOKS[who], fr = headFrame(who), k = fr.k, S = SHAPES[who], RX = fr.rx * S.w, RY = fr.ry * S.h, psi = q * HAIR_YAW_STEP, long = longHair(L), curly = isCurly(L);
  const skin = faceColOf(L), eb = earBackOf(L);
  return mk(`hair:${who}:${q}`, fr.w, fr.h, fr.ax, fr.ay, 1150, (g) => {
    const P3 = (lam: number, phi: number): [number, number, number] => { const c = Math.cos(lam), a = phi + psi; return [c * Math.sin(a) * RX, -Math.sin(lam) * RY, c * Math.cos(a)]; };
    const ear = (side: 1 | -1, front: boolean) => {
      if (!showEars(L)) return;
      const lon = side * (Math.PI / 2 + eb), d = Math.cos(lon + psi); if (d < EAR_SHOW || (front ? d < 0 : d >= 0)) return;
      const p = P3(EAR_LAT, lon), out = Math.sign(p[0] || side) * EAR_R * 0.45 * k * (1 - Math.abs(d)), w = EAR_R * k * (0.55 + 0.45 * Math.abs(Math.sin(lon + psi)));
      g.beginPath(); ell(g, p[0] + out, p[1], w, EAR_R * 1.25 * k); fillInk(g, skin, INK_IN * 1.3);
      g.beginPath(); g.arc(p[0] + out, p[1], w * 0.5, -1.1, 1.1); g.lineWidth = INK_IN * 0.8; inkS(g, INK_IN * 0.8);
    };
    ear(-1, false); ear(1, false);
    if (L.hairStyle === 'bun') { const b = P3(1.15, Math.PI); g.beginPath(); g.arc(b[0], b[1] - 0.02 * k, 0.075 * k, 0, 7); fillInk(g, L.hair);
      g.beginPath(); g.arc(b[0], b[1] - 0.02 * k, 0.045 * k, 0.5, 2.6); g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.5)'; g.stroke(); }
    if (L.hairStyle !== 'bald') {
      // hairline across the visible hemisphere (left limb -> right limb) + outer cap arc back over the top
      const pts: Pt[] = [];
      for (let i = 0; i <= HAIR_N; i++) { const phi = -Math.PI / 2 - psi + (Math.PI * i) / HAIR_N, p = P3(hairLat(L, wrapPi(phi)), phi); pts.push([p[0], p[1]]); }
      const lR = hairLat(L, wrapPi(Math.PI / 2 - psi)), lL = hairLat(L, wrapPi(-Math.PI / 2 - psi)), a0 = lR, a1 = Math.PI - lL, M = curly ? 90 : 36;
      for (let i = 0; i <= M; i++) {
        const a = a0 + ((a1 - a0) * i) / M;
        let vx = long ? HAIR_VOL + (HAIR_LONG_VOL - HAIR_VOL) * sst(0.5, -0.3, Math.sin(a)) : HAIR_VOL, vy = HAIR_VOL;
        if (curly) { const b = CURLY_VOL + CURLY_DEPTH * Math.pow(Math.abs(Math.sin((a + psi * 0.3) * CURLY_SCALLOPS * 0.5)), 0.55); vx = b; vy = b; }
        pts.push([Math.cos(a) * RX * vx, -Math.sin(a) * RY * vy]);
      }
      const P = () => poly(g, pts);
      if (L.hairStyle === 'quiff') {   // tall swept-up front quiff: silhouette from every side
        const b1 = P3(0.95, -0.7), b2 = P3(0.85, 0.75), t = P3(1.15, -0.1), fw = 0.10 * RX;
        { const mid = (b1[0] + b2[0]) / 2, half = Math.max(Math.abs(b2[0] - b1[0]) / 2, 0.2 * RX), sg = b2[0] >= b1[0] ? 1 : -1; b1[0] = mid - sg * half; b2[0] = mid + sg * half; }   // v24: no 'horn'
        const up = 0.30 * RY * (0.55 + 0.45 * Math.abs(Math.cos(psi)));
        const qp = () => { g.beginPath(); g.moveTo(b1[0], b1[1]); g.quadraticCurveTo(t[0] - fw * 0.2, t[1] - up * 1.2, t[0] + fw, t[1] - up * 0.95); g.quadraticCurveTo(t[0] + fw * 1.6, t[1] - up * 0.2, b2[0], b2[1]); g.closePath(); };
        qp(); g.fillStyle = L.hair; g.fill(); qp(); inkS(g);
      }
      withSil((x, y) => Math.min(L.hat ? 0.3 : 1, Math.max(0, (Math.hypot(x / RX, y / RY) - 0.95) / 0.08)), () => {
        g.beginPath(); P(); g.fillStyle = L.hair; g.fill(); g.beginPath(); P(); inkS(g);
      });
      // strands (tapered brush strokes following the swoop), slick shine, wave curls, back whorl - only where they face the viewer
      const SC = 'rgba(36,23,38,.55)', strand = (s: [number, number][], w: number, col = SC) => {
        const q3 = s.map(([la, lo]) => P3(la, lo)); if (q3[1][2] < 0.05) return;
        brush(g, [q3[0][0], q3[0][1]], [q3[1][0], q3[1][1]], [q3[2][0], q3[2][1]], 0.002, w, 0.001, col);
      };
      g.save(); g.beginPath(); P(); g.clip();
      if (curly) {   // STYLE KIT v2: soft shine band, 4 flick strands, 3 curl hooks along the fringe (all placed on the sphere)
        strand([[1.0, -0.9], [1.2, 0.0], [1.0, 0.9]], 0.034 * k, 'rgba(255,240,220,.2)');
        strand([[1.1, -0.55], [0.95, -0.25], [0.72, -0.12]], 0.01 * k);
        strand([[1.15, 0.25], [0.98, 0.5], [0.75, 0.62]], 0.01 * k);
        strand([[1.0, -1.25], [0.78, -1.15], [0.55, -1.3]], 0.009 * k);
        strand([[1.0, 1.3], [0.8, 1.45], [0.58, 1.35]], 0.009 * k);
        strand([[0.95, 2.7], [0.7, 3.0], [0.5, 3.25]], 0.009 * k, 'rgba(255,240,220,.18)');   // seen from behind
        for (const lo of [-0.55, 0.05, 0.6]) {
          const c3 = P3(0.62, lo); if (c3[2] < 0.25) continue;
          g.beginPath(); g.arc(c3[0], c3[1], 0.026 * k, 0.3, 3.9); g.lineWidth = 0.0075 * k; g.strokeStyle = 'rgba(36,23,38,.6)'; g.stroke();
        }
      } else if (long || L.hairStyle === 'bun') { strand([[0.85, 0.35], [0.8, -0.4], [0.3, -0.95]], 0.008); strand([[0.85, 0.45], [0.7, 0.9], [0.25, 1.15]], 0.007); }
      else if (L.hairStyle === 'shag') { strand([[1.0, -0.6], [0.75, -0.3], [0.45, -0.15]], 0.008); strand([[1.05, 0.2], [0.8, 0.4], [0.45, 0.55]], 0.008); }
      else { strand([[0.95, -0.25], [0.85, 0.35], [0.55, 0.8]], 0.009); strand([[1.05, 0.0], [0.95, 0.55], [0.65, 1.0]], 0.007); }
      if (HAIR27.on && !curly) {   // v27 marker hair (kit only): a soft sheen band + more strand lines so hair reads drawn, not a flat cap
        strand([[1.05, -0.85], [1.24, -0.05], [1.05, 0.75]], 0.032 * k, 'rgba(255,246,232,.17)');
        strand([[1.12, -0.62], [0.98, -0.34], [0.78, -0.22]], 0.0065 * k); strand([[1.16, 0.28], [1.0, 0.6], [0.8, 0.76]], 0.0065 * k);
        strand([[0.98, -1.12], [0.8, -1.02], [0.62, -1.14]], 0.006 * k); strand([[1.0, 1.08], [0.82, 1.2], [0.64, 1.1]], 0.006 * k);
      }
      if (L.hairStyle === 'slick') strand([[0.88, -0.55], [1.0, 0.0], [0.9, 0.55]], 0.012, 'rgba(255,255,255,.35)');
      if (L.hairStyle === 'wave') for (const s of [-1, 1]) strand([[0.05, s * 1.35], [-0.2, s * 1.45], [-0.45, s * 1.35]], 0.007);
      if (!curly) strand([[0.95, 2.9], [0.7, 3.1], [0.45, 3.3]], 0.008, 'rgba(255,255,255,.2)');   // crown whorl, seen from behind
      g.restore();
      if (L.hairStyle === 'kid') for (const lo of [-0.35, 0, 0.35]) {   // spiky tufts on top
        const b = P3(1.28, lo); g.beginPath(); g.moveTo(b[0] - 0.025, b[1] + 0.012); g.lineTo(b[0] + lo * 0.04, b[1] - 0.05); g.lineTo(b[0] + 0.025, b[1] + 0.012); g.closePath(); fillInk(g, L.hair, 0.009);
      }
    }
    if ((L.hairStyle as string) === 'pigtails') for (const side of [-1, 1]) {   // v24 cast: two bunches at the sides (+ a coloured tie), drawn over the cap so they read from the front
      const lon = side * (Math.PI / 2 + 0.12), d = Math.cos(lon + psi), p = P3(0.18, lon); if (d < -0.35) continue;
      const out = Math.sign(p[0] || side) * (0.09 + 0.06 * (1 - Math.abs(d))) * k, cx = p[0] + out, cy = p[1] + 0.035 * k, w = (0.07 + 0.03 * Math.abs(Math.sin(lon + psi))) * k;
      g.save(); g.translate(cx, cy); g.rotate(Math.sign(out) * 0.35);
      g.beginPath(); ell(g, 0, 0.03 * k, w, 0.115 * k); fillInk(g, L.hair, INK_IN * 1.2);
      g.beginPath(); g.moveTo(-w * 0.4, 0.0); g.quadraticCurveTo(0, 0.06 * k, w * 0.25, 0.12 * k); g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.45)'; g.stroke();
      g.restore();
      g.beginPath(); ell(g, p[0] + out * 0.35, p[1] - 0.01 * k, 0.03 * k, 0.026 * k); fillInk(g, L.accent ?? '#e0b040', INK_IN);
    }
    ear(-1, true); ear(1, true);
    // v15e RC: the band of SHADE under a flat cap (Look.hatShade): from under the cuff down to a curved ink line round the forehead (a
    // latitude on the ball, lowest mid-face, so it turns with the head), pale pink-grey on the lit side -> lavender on the shade side.
    // It lives on this card, so the brows + eyes sit ON it (RC draws the brows inside it) and the cap's cuff covers its top edge.
    const hs = (L as Look & {hatShade?: {c: number; s: number; top: number; colL: string; colR: string; w: number}}).hatShade;
    if (hs && L.hat) {
      const lc = Math.asin(hs.c), ls = Math.asin(hs.s), lat = (phi: number) => lc + (ls - lc) * Math.min(1, Math.sin(phi) ** 2) ** 0.85;
      const line: Pt[] = [];
      for (let i = 0; i <= 64; i++) { const phi = -Math.PI / 2 - psi + (Math.PI * i) / 64, p = P3(lat(phi), phi); if (p[2] >= -0.02) line.push([p[0], p[1]]); }
      if (line.length > 2) {
        g.save(); g.beginPath(); poly(g, headPts(who, 'front', fr.rx, fr.ry)); g.clip();
        const yT = -hs.top * RY, gr = g.createLinearGradient(-RX, 0, RX, 0); gr.addColorStop(0, hs.colL); gr.addColorStop(0.42, hs.colL); gr.addColorStop(1, hs.colR);
        g.beginPath(); g.moveTo(line[0][0] - RX * 0.3, line[0][1]); for (const q of line) g.lineTo(...q); g.lineTo(line[line.length - 1][0] + RX * 0.3, line[line.length - 1][1]);
        g.lineTo(RX * 1.3, yT); g.lineTo(-RX * 1.3, yT); g.closePath(); g.fillStyle = gr; g.fill();
        g.beginPath(); g.moveTo(line[0][0] - RX * 0.3, line[0][1]); for (const q of line) g.lineTo(...q); g.lineTo(line[line.length - 1][0] + RX * 0.3, line[line.length - 1][1]);
        g.lineWidth = hs.w * k; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke();
        g.restore();
      }
    }
  });
}
// (G kept in the import list for editors that type-check callbacks)
export type HeadG = G;
