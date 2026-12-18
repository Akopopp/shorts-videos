// PATH: code/src/engine/chars/cp_hats.ts   (REPLACES the file - STYLE KIT v1)  -> copy the SAME file to src/engine/chars_full/cp_hats.ts
// HATS per head yaw. Every hat is a small body of revolution (crown profile r(t), sitting low on the ball) + a flat brim ring + details
// placed on the crown surface (band, dent + pinch, badge, miner's lamp, flower, beanie ribbing + fold-up cuff, fur band, ear flaps,
// visor, goggles). Flat rings are seen slightly from above (HAT_TILT), so a brim is an ellipse whose front half is drawn over the crown
// base and whose back half sits behind it; a visor / flap swings round with the yaw and goes behind the crown when it faces away.
// Two layers: 'back' (hood shell, flaps / visor behind the head - drawn BEFORE the head ball) and 'front' (everything else).
// Shading: hat cards use faceLight's hat material (light side, shade side, highlight, rim).
// STYLE KIT v1 (new kinds only - every old hat is drawn exactly as before):
//  - 'ranger'  campaign hat: tapered crown with the four-dent "Montana peak", wide FLAT brim, leather band
//  - 'flatcap' newsboy / flat cap: low flat crown, short visor, panel stripes in Look.hatStripe, button on top
import {SK, LOOKS, INK, INK_IN, INKST, YAW_STEP, VIEW_YAW, mk, inkS, ell, yawQ, type Who, type View, type HatKind, type Look, type Pt, type G, type PartTex} from './cp_core';
import * as THREE from 'three';

/** brims / flat rings seen from slightly above: screen y = y + depth * HAT_TILT (depth = toward the viewer) */
export const HAT_TILT = 0.16;
export const HAT_PPM = 1100;
export type HatPart = 'brim' | 'crown' | 'front';
export type HatLayer = 'back' | 'front';
/** every hat kind incl. the STYLE KIT ones */
export type HK = HatKind | 'ranger' | 'flatcap';
const shade = (hex: string, k: number) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };
const visorHat = (k?: HK) => k === 'cap' || k === 'police' || k === 'flatcap';

type HatGeo = {by: number; h: number; rc: (t: number) => number; brim?: {R: number; curl: number; snap: number}; band?: [number, number];
  top: 'flat' | 'dome' | 'dent'; dent?: number; cuff?: number};
const dome = (r0: number, e = 2) => (t: number) => r0 * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, t), e)), 1 / e);
/** crown base height (canvas y, negative = up from the head centre), crown height, profile, brim, band (crown t range), top shape */
function geo(kind: HK, rx: number, ry: number): HatGeo {
  switch (kind) {
    case 'fedora': return {by: -ry * 0.58, h: 0.17, rc: (t) => rx * (0.78 - 0.12 * t), brim: {R: rx * 1.42, curl: 0.02, snap: 0.025}, band: [0.04, 0.3], top: 'dent', dent: 0.035};
    case 'cowboy': return {by: -ry * 0.56, h: 0.21, rc: (t) => rx * (0.8 - 0.18 * t), brim: {R: rx * 1.62, curl: 0.075, snap: 0.01}, band: [0.04, 0.24], top: 'dent', dent: 0.05};
    case 'ranger': return {by: -ry * 0.55, h: 0.2, rc: (t) => rx * (0.78 - 0.24 * t), brim: {R: rx * 1.74, curl: 0.004, snap: 0}, band: [0.03, 0.2], top: 'dent', dent: 0.055};
    case 'tophat': return {by: -ry * 0.6, h: 0.33, rc: (t) => rx * (0.66 + 0.05 * t), brim: {R: rx * 1.16, curl: 0.014, snap: 0}, band: [0.04, 0.2], top: 'flat'};
    case 'bowler': return {by: -ry * 0.52, h: 0.2, rc: dome(rx * 0.84, 2.2), brim: {R: rx * 1.14, curl: 0.03, snap: 0}, band: [0.04, 0.22], top: 'dome'};
    case 'boater': return {by: -ry * 0.6, h: 0.12, rc: () => rx * 0.7, brim: {R: rx * 1.34, curl: 0.008, snap: 0}, band: [0.1, 0.5], top: 'flat'};
    case 'cloche': return {by: -ry * 0.3, h: 0.25, rc: dome(rx * 1.12, 2.3), brim: {R: rx * 1.2, curl: -0.012, snap: 0}, band: [0.08, 0.24], top: 'dome'};
    case 'cap': return {by: -ry * 0.5, h: 0.2, rc: dome(rx * 1.0, 2.2), top: 'dome'};
    case 'flatcap': return {by: -ry * 0.44, h: 0.13, rc: dome(rx * 1.13, 3.4), top: 'dome'};
    case 'police': return {by: -ry * 0.5, h: 0.15, rc: (t) => rx * (1.0 + 0.14 * t), band: [0.05, 0.4], top: 'flat'};
    case 'beanie': return {by: -ry * 0.36, h: 0.27, rc: dome(rx * 1.08, 2.0), top: 'dome', cuff: 0.075};
    case 'miner': return {by: -ry * 0.5, h: 0.21, rc: dome(rx * 0.96, 2.2), brim: {R: rx * 1.26, curl: 0.03, snap: 0}, band: [0.04, 0.16], top: 'dome'};
    case 'ushanka': return {by: -ry * 0.4, h: 0.22, rc: dome(rx * 1.05, 2.3), top: 'dome', cuff: 0.075};
    case 'pilot': return {by: -ry * 0.4, h: 0.24, rc: dome(rx * 1.07, 2.2), top: 'dome'};
    // v9 steel HELMET (our own shape): a deep round dome that sits low over the brow with a short flared, down-turned rim
    case 'helmet': return {by: -ry * 0.44, h: 0.25, rc: dome(rx * 1.1, 2.1), brim: {R: rx * 1.24, curl: 0.05, snap: 0}, band: [0.03, 0.12], top: 'dome'};
    default: return {by: -ry * 0.2, h: 0.3, rc: dome(rx * 1.25, 2), top: 'dome'};   // hood
  }
}
function hatFrame(who: Who) {
  const k = LOOKS[who].headK ?? 1, rx = SK.RX * k, ry = SK.RY * k;
  return {k, rx, ry, w: rx * 3.6, h: ry * 3.4, ax: rx * 1.8, ay: ry * 2.3};
}
/** top of the hat above the head centre (m, y up; 0 = no hat) - for camera framing */
export function hatTop(who: Who): number {
  const L = LOOKS[who]; if (!L.hat) return 0;
  const fr = hatFrame(who), G0 = geo(L.hat as HK, fr.rx, fr.ry);
  return -(G0.by - G0.h) + 0.015;
}

/** the hat card of a character at head yaw q * YAW_STEP, layer 'back' (drawn before the head) or 'front'; null when empty */
export function hatYawTex(who: Who, q: number, layer: HatLayer): PartTex | null {
  const L = LOOKS[who], kind = L.hat as HK | undefined;
  if (!kind && !(L.goggles && layer === 'front')) return null;
  const psi = q * YAW_STEP, cps = Math.cos(L.capBack ? psi + Math.PI : psi);
  if (layer === 'back' && !(kind === 'hood' || kind === 'ushanka' || kind === 'pilot' || (visorHat(kind) && cps < -0.1))) return null;
  const fr = hatFrame(who);
  return mk(`hatv:${who}:${q}:${layer}`, fr.w, fr.h, fr.ax, fr.ay, HAT_PPM, (g) => drawHat(g, L, fr.rx, fr.ry, fr.k, psi, layer));
}
function drawHat(g: G, L: Look, rx: number, ry: number, k: number, psi: number, layer: HatLayer) {
  // v15 RC FLAT hat (Look.hatFlat): drawn like RC's caps - hugs the head circle (no bulge past the outline), the band's lower edge arcs
  // DOWN to the sides (seen from a touch below, RC), flat colours, no knit ribbing, bold ink on every edge
  const flat = !!(L as {hatFlat?: boolean}).hatFlat;
  const kind = L.hat as HK | undefined, col = L.hatCol ?? '#6b5240', band = L.hatBand ?? shade(col, 0.6), T = flat ? -0.1 : HAT_TILT, vpsi = L.capBack ? psi + Math.PI : psi, cps = Math.cos(vpsi);
  const vCol = kind === 'police' ? '#1a1a22' : col, vLen = kind === 'flatcap' ? 0.42 : 1;
  const fillPoly = (pts: Pt[], fill: string, w = INK_IN * 1.6) => { if (pts.length < 3) return; g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath(); g.fillStyle = fill; g.fill(); if (w > 0) inkS(g, w); };
  // ---- flaps on a cylinder round the head (ushanka fur flaps, pilot leather flaps): swing with the yaw, behind when facing away
  const flaps = (fill: string, by: number, len: number) => {
    for (const side of [-1, 1]) {
      const c0 = side * Math.PI / 2, R = rx * 1.06, pts: Pt[] = []; let dsum = 0;
      for (let i = 0; i <= 8; i++) { const lon = c0 - 0.42 + (0.84 * i) / 8; pts.push([R * Math.sin(lon + psi), by - 0.005]); dsum += Math.cos(lon + psi); }
      for (let i = 8; i >= 0; i--) { const lon = c0 - 0.42 + (0.84 * i) / 8, u = (i / 8) * 2 - 1; pts.push([R * Math.sin(lon + psi), by + len * (0.75 + 0.25 * Math.sqrt(Math.max(0, 1 - u * u)))]); dsum += Math.cos(lon + psi); }
      if ((dsum > 0 ? 'front' : 'back') === layer) fillPoly(pts, fill);
    }
  };
  if (kind === 'hood') {
    if (layer === 'back') {   // the hood shell behind the head + its dark lining
      g.beginPath(); ell(g, 0, -ry * 0.12, rx * 1.34, ry * 1.32); g.fillStyle = L.main; g.fill(); inkS(g);
      g.beginPath(); ell(g, rx * 0.12 * Math.sin(psi), -ry * 0.06, rx * 1.12, ry * 1.12); g.fillStyle = shade(L.main, 0.55); g.fill();
      return;
    }
    if (cps < -0.3) return;   // fur rim round the face opening
    const fur = L.fur ?? '#efe6d6';
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * Math.PI * 2, X = rx * 1.04 * Math.cos(a), Y = ry * 1.02 * Math.sin(a), Z = rx * 0.4;
      const x = X * cps + Z * Math.sin(psi), d = -X * Math.sin(psi) + Z * cps; if (d < -rx * 0.15) continue;
      g.beginPath(); ell(g, x, -Y - ry * 0.05, 0.042 * k, 0.034 * k); g.fillStyle = fur; g.fill(); inkS(g, INK_IN * 0.8);
    }
    return;
  }
  if (!kind) { if (L.goggles) goggles(g, L, rx, ry, k, psi, false); return; }
  // v15e RC cap: HUGS the head (its crown is the head circle grown 5 %, top ~1.05 R), band from 0.3 R to 0.52 R above the centre
  // RC's cap is a soft BAG: steep sides from the band (head width), a broad rounded top ~1.2 R above the head centre
  const CB = 0.38, CT = 1.2, CP = 2.6, capH = rx * CT - ry * CB, bag = (t: number) => rx * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, t), CP)), 1 / CP);
  const G0 = flat && kind === 'beanie' ? {...geo(kind, rx, ry), by: -ry * CB, h: capH, rc: bag, cuff: rx * 0.22} : geo(kind, rx, ry), rb = G0.rc(0), ytop = G0.by - G0.h;
  if (layer === 'back') {
    if (kind === 'ushanka') flaps(L.fur ?? '#e8dcc8', G0.by + 0.02, 0.22);
    if (kind === 'pilot') flaps(col, G0.by + 0.01, 0.2);
    if (visorHat(kind) && cps < -0.1) visor(g, vCol, rx, G0.by, vpsi, vLen);
    return;
  }
  // ---- brim (full ellipse behind the crown)
  const brimPt = (R: number, a: number, curl: number, snap: number): Pt => [R * Math.sin(a + psi), G0.by + T * R * Math.cos(a + psi) - curl * Math.pow(Math.abs(Math.sin(a)), 3) + snap * Math.pow(Math.max(0, Math.cos(a)), 3)];
  if (G0.brim) { const B = G0.brim, pts: Pt[] = []; for (let i = 0; i < 48; i++) pts.push(brimPt(B.R, (i / 48) * Math.PI * 2, B.curl, B.snap)); fillPoly(pts, col); }
  if (visorHat(kind) && cps < -0.1) { /* visor drawn in the back layer */ }
  else if (visorHat(kind) && cps >= -0.1 && cps < 0.25) visor(g, vCol, rx, G0.by, vpsi, vLen);
  // ---- crown silhouette
  const crown: Pt[] = [], N = 16;
  for (let i = 0; i <= N; i++) { const t = (i / N) * (G0.top === 'dome' ? 0.985 : 1); crown.push([G0.rc(t), G0.by - G0.h * t]); }
  if (G0.top !== 'dome') {
    const r1 = G0.rc(1), sp = Math.abs(r1 * Math.sin(psi)), D = (G0.dent ?? 0) * (0.6 + 0.4 * Math.abs(cps));
    for (let i = 1; i < 24; i++) { const a = -(i / 24) * Math.PI, x = r1 * Math.cos(a), ax = Math.abs(x), dip = G0.top === 'dent' ? D * (ax < sp ? 1 : Math.exp(-(((ax - sp) / (r1 * 0.28)) ** 2))) : 0; crown.push([x, ytop + T * r1 * Math.sin(a) + dip]); }
  }
  for (let i = N; i >= 0; i--) { const t = (i / N) * (G0.top === 'dome' ? 0.985 : 1); crown.push([-G0.rc(t), G0.by - G0.h * t]); }
  for (let i = 1; i < 24; i++) { const a = Math.PI - (i / 24) * Math.PI; crown.push([rb * Math.cos(a), G0.by + T * rb * Math.sin(a)]); }
  fillPoly(crown, col, INK_IN * (flat ? 2.0 : 2.2));
  g.save(); g.beginPath(); g.moveTo(...crown[0]); for (const p of crown.slice(1)) g.lineTo(...p); g.closePath(); g.clip();
  const cpt = (lon: number, t: number): [number, number, number] => { const r = G0.rc(t); return [r * Math.sin(lon + psi), G0.by - G0.h * t + T * r * Math.cos(lon + psi), Math.cos(lon + psi)]; };
  const ringBand = (t0: number, t1: number, fill: string, scale = 1, inkW = INK_IN) => {
    const pts: Pt[] = [];
    for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI, r = G0.rc(t0) * scale; pts.push([r * Math.cos(a), G0.by - G0.h * t0 + T * r * Math.sin(a) + 0.002]); }
    for (let i = 24; i >= 0; i--) { const a = (i / 24) * Math.PI, r = G0.rc(t1) * scale; pts.push([r * Math.cos(a), G0.by - G0.h * t1 + T * r * Math.sin(a)]); }
    fillPoly(pts, fill, inkW);
  };
  if (G0.top === 'flat') { const r1 = G0.rc(1); g.beginPath(); ell(g, 0, ytop, r1, r1 * T); g.fillStyle = shade(col, kind === 'tophat' ? 1.18 : 1.08); g.fill(); inkS(g, INK_IN); }
  if (G0.band) ringBand(G0.band[0], G0.band[1], band);
  if (kind === 'flatcap') {   // STYLE KIT: panel stripes radiating from the top button (only the panels that face the viewer)
    const sc = (L as Look & {hatStripe?: string}).hatStripe ?? shade(col, 1.35);
    for (let lon = -Math.PI; lon < Math.PI - 1e-3; lon += 0.4) {
      const pts: Pt[] = []; let vis = 0;
      for (let i = 0; i <= 10; i++) { const p = cpt(lon, (i / 10) * 0.97); pts.push([p[0], p[1]]); vis += p[2]; }
      for (let i = 10; i >= 0; i--) { const p = cpt(lon + 0.17, (i / 10) * 0.97); pts.push([p[0], p[1]]); vis += p[2]; }
      if (vis > 0.5) fillPoly(pts, sc, 0);
    }
    ringBand(0, 0.16, shade(col, 0.82));   // the band just above the visor
  }
  if (kind === 'beanie' && !flat) {   // ribbing over the crown + the fold-up cuff
    for (let lon = -Math.PI; lon < Math.PI; lon += 0.17) {
      if (Math.cos(lon + psi) < 0.02) continue;
      const pts: Pt[] = []; for (let i = 0; i <= 10; i++) { const p = cpt(lon, (i / 10) * 0.9); pts.push([p[0], p[1]]); }
      g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.lineWidth = 0.004; g.strokeStyle = 'rgba(60,36,10,.32)'; g.stroke();
    }
  }
  if (kind === 'fedora' || kind === 'cowboy' || kind === 'ranger') {   // front pinch (the ranger also has the two back pinches = Montana peak)
    const lons = kind === 'ranger' ? [0.42, -0.42, Math.PI - 0.42, 0.42 - Math.PI] : [0.42, -0.42];
    for (const l0 of lons) {
      const s = Math.sign(Math.sin(l0)) || 1, l1 = l0 + (Math.cos(l0) > 0 ? -1 : 1) * s * 0.12;
      const p0 = cpt(l0, 0.62), p1 = cpt(l1, 0.92); if (p0[2] < 0.15) continue;
      g.beginPath(); g.moveTo(p0[0], p0[1]); g.quadraticCurveTo((p0[0] + p1[0]) / 2 + s * 0.006, (p0[1] + p1[1]) / 2, p1[0], p1[1]); g.lineWidth = 0.005; g.strokeStyle = 'rgba(42,29,26,.45)'; g.stroke();
    }
  }
  if (kind === 'beanie' && flat) {   // v15c RC-level DETAIL, flat: diagonal two-tone stripes round the crown ('/' like RC's cap, our greens)
    const sc = (L as Look & {hatStripe?: string}).hatStripe ?? shade(col, 1.55), sw = 0.04, gap = 0.08, sl = 0.62;
    for (let x0 = -rx * 2.4; x0 < rx * 2.4; x0 += gap) {
      g.beginPath(); g.moveTo(x0, G0.by + 0.03); g.lineTo(x0 + sw, G0.by + 0.03); g.lineTo(x0 + sw + sl * 0.5, ytop - 0.08); g.lineTo(x0 + sl * 0.5, ytop - 0.08); g.closePath();
      g.fillStyle = sc; g.fill();
    }
    // a soft flat shadow just above the cuff (RC's cap darkens where it meets the band)
    g.beginPath(); for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI, r = rb * 1.02; const P_: Pt = [r * Math.cos(a), G0.by - G0.cuff - 0.012 + T * r * Math.sin(a)]; if (i) g.lineTo(...P_); else g.moveTo(...P_); }
    for (let i = 24; i >= 0; i--) { const a = (i / 24) * Math.PI, r = rb * 1.02; g.lineTo(r * Math.cos(a), G0.by - G0.cuff - 0.05 + T * r * Math.sin(a)); }
    g.closePath(); g.fillStyle = 'rgba(20,30,40,0.16)'; g.fill();
  }
  g.restore();
  if (G0.cuff) {   // fold-up cuff (beanie) / fur band (ushanka): slightly wider ring at the base
    const tc = G0.cuff / G0.h, fill = kind === 'ushanka' ? (L.fur ?? '#e8dcc8') : band;
    ringBand(0, tc, fill, flat ? 1.02 : 1.04, flat ? 0.011 : INK_IN);
    if (kind === 'beanie' && flat) {   // v15c cuff detail: a flat darker lower strip (the fold's shade, like RC's grey band) + two thin stripes
      const ringPts = (t: number, sc_ = 1.0): Pt[] => { const pts: Pt[] = []; for (let i = 0; i <= 28; i++) { const a = (i / 28) * Math.PI, r = G0.rc(t) * sc_; pts.push([r * Math.cos(a), G0.by - G0.h * t + T * r * Math.sin(a)]); } return pts; };
      const lo = ringPts(0.0), mid = ringPts(tc * 0.42);
      g.beginPath(); g.moveTo(...lo[0]); for (const q of lo.slice(1)) g.lineTo(...q); for (let i = mid.length - 1; i >= 0; i--) g.lineTo(...mid[i]); g.closePath();
      g.fillStyle = shade(fill, 0.86); g.fill();
      const stripe = (L as Look & {hatStripe2?: string}).hatStripe2 ?? col;
      for (const t of [tc * 0.62, tc * 0.8]) { const q = ringPts(t, 0.995); g.beginPath(); g.moveTo(...q[0]); for (const v of q.slice(1)) g.lineTo(...v); g.lineWidth = 0.0075; g.strokeStyle = stripe; INKST.raw++; g.stroke(); INKST.raw--; }
      ringBand(0, tc, 'rgba(0,0,0,0)', 1.02, 0.011);   // re-ink the cuff edges over the detail
    }
    if (kind === 'beanie' && !flat) for (let lon = -Math.PI; lon < Math.PI; lon += 0.09) { const c = Math.cos(lon + psi); if (c < 0.02) continue; const p0 = cpt(lon, 0.01), p1 = cpt(lon, tc * 0.97); g.beginPath(); g.moveTo(p0[0] * 1.04, p0[1]); g.lineTo(p1[0] * 1.04, p1[1]); g.lineWidth = 0.0035; g.strokeStyle = 'rgba(60,36,10,.35)'; g.stroke(); }
    if (kind === 'ushanka') for (let lon = -1.5; lon <= 1.5; lon += 0.25) { const p = cpt(lon - psi, tc * 0.5); g.beginPath(); ell(g, p[0] * 1.05, p[1], 0.026, 0.022); g.fillStyle = L.fur ?? '#e8dcc8'; g.fill(); }
  }
  if (kind === 'beanie' && flat) {   // v15c pompom on the crown, a little to the right, fuzzy flat cream ball
    const px_ = rx * 0.22 + rx * 0.1 * Math.sin(psi), py_ = G0.by - G0.h * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(px_) / rx, CP)), 1 / CP) + 0.014, pr = rx * 0.15;
    g.beginPath(); for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2, rr = pr * (1 + 0.07 * Math.sin(a * 9)); const q: Pt = [px_ + rr * Math.cos(a), py_ + rr * Math.sin(a)]; if (i) g.lineTo(...q); else g.moveTo(...q); }
    g.closePath(); g.fillStyle = band; g.fill(); inkS(g, 0.0105);
    for (let i = 0; i < 5; i++) { const a = -2.2 + i * 0.55, r0 = pr * 0.35, r1 = pr * 0.72; g.beginPath(); g.moveTo(px_ + r0 * Math.cos(a), py_ + r0 * Math.sin(a)); g.lineTo(px_ + r1 * Math.cos(a), py_ + r1 * Math.sin(a)); g.lineWidth = 0.004; g.strokeStyle = shade(band, 0.72); INKST.raw++; g.stroke(); INKST.raw--; }
  }
  if (G0.brim) {   // front half of the brim over the crown base
    const B = G0.brim, pts: Pt[] = [];
    for (let i = 0; i <= 24; i++) { const a = -Math.PI / 2 - psi + (Math.PI * i) / 24; pts.push(brimPt(B.R, a, B.curl, B.snap)); }
    for (let i = 24; i >= 0; i--) { const a = -Math.PI / 2 - psi + (Math.PI * i) / 24; pts.push([rb * Math.sin(a + psi), G0.by + T * rb * Math.cos(a + psi)]); }
    fillPoly(pts, col);
    g.beginPath(); const e0 = brimPt(B.R * 0.97, -psi - 0.9, B.curl, B.snap), e1 = brimPt(B.R * 0.97, -psi + 0.9, B.curl, B.snap);
    g.moveTo(...e0); g.quadraticCurveTo(0, G0.by + T * B.R * 1.05, ...e1); g.lineWidth = 0.004; g.strokeStyle = 'rgba(255,255,255,.28)'; g.stroke();   // rim highlight
  }
  if (visorHat(kind) && cps >= 0.25) visor(g, vCol, rx, G0.by, vpsi, vLen);
  // ---- front details
  if (kind === 'police') { const p = cpt(0, 0.22); if (p[2] > 0.1) { g.beginPath(); ell(g, p[0], p[1], 0.022 * Math.max(0.3, p[2]), 0.024); g.fillStyle = L.badge ?? '#e0b040'; g.fill(); inkS(g, 0.004); } }
  if (kind === 'miner') { const p = cpt(0, 0.4); if (p[2] > 0.05) {
    const s = Math.max(0.3, p[2]); g.beginPath(); ell(g, p[0], p[1], 0.05 * s, 0.05); g.fillStyle = '#4a4440'; g.fill(); inkS(g, INK_IN);
    g.beginPath(); ell(g, p[0], p[1], 0.034 * s, 0.034); g.fillStyle = '#f6e08a'; g.fill(); inkS(g, 0.004);
    g.beginPath(); ell(g, p[0] - 0.01 * s, p[1] - 0.01, 0.01 * s, 0.01); g.fillStyle = '#ffffff'; g.fill(); } }
  if (kind === 'cloche') { const p = cpt(0.6, 0.16); if (p[2] > 0.1) { const s = Math.max(0.3, p[2]);
    for (let i = 0; i < 5; i++) { const a = i * 1.2566; g.beginPath(); ell(g, p[0] + Math.cos(a) * 0.02 * s, p[1] + Math.sin(a) * 0.02, 0.017 * s, 0.017); g.fillStyle = '#f2e3c0'; g.fill(); inkS(g, 0.004); }
    g.beginPath(); ell(g, p[0], p[1], 0.012 * s, 0.012); g.fillStyle = '#f2b234'; g.fill(); } }
  if (kind === 'ranger') { const p = cpt(0, 0.12); if (p[2] > 0.2) { const s = Math.max(0.3, p[2]);   // small brass band buckle at the front
    g.beginPath(); g.rect(p[0] - 0.018 * s, p[1] - 0.012, 0.036 * s, 0.024); g.fillStyle = '#d8b040'; g.fill(); inkS(g, 0.004); } }
  if (visorHat(kind)) { const p = cpt(0, 0.99); g.beginPath(); ell(g, p[0], p[1] - 0.004, 0.014, 0.01); g.fillStyle = col; g.fill(); inkS(g, 0.004); }
  if (kind === 'ushanka') flaps(L.fur ?? '#e8dcc8', G0.by + 0.02, 0.22);
  if (kind === 'pilot') flaps(col, G0.by + 0.01, 0.2);
  if (L.goggles) goggles(g, L, rx, ry, k, psi, true);
}
/** cap / police / flat-cap visor: a flat half-disc in front of the crown base, swinging round with the yaw (len < 1 = shorter visor) */
function visor(g: G, fill: string, rx: number, by: number, psi: number, len = 1) {
  const pts: Pt[] = [];
  for (let i = 0; i <= 16; i++) { const u = (i / 16) * 2 - 1, X = rx * 0.72 * u, Z = rx * (0.86 + 0.5 * len * Math.sqrt(Math.max(0, 1 - u * u))); pts.push(vp(X, Z)); }
  for (let i = 16; i >= 0; i--) { const u = (i / 16) * 2 - 1, X = rx * 0.72 * u, Z = rx * 0.8 * Math.sqrt(Math.max(0, 1 - 0.6 * u * u)); pts.push(vp(X, Z)); }
  function vp(X: number, Z: number): Pt { const x = X * Math.cos(psi) + Z * Math.sin(psi), d = -X * Math.sin(psi) + Z * Math.cos(psi); return [x, by + 0.012 + HAT_TILT * d + 0.05 * Math.max(0, Z / rx - 0.85)]; }
  g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath(); g.fillStyle = fill; g.fill(); inkS(g, INK_IN * 1.6);
}
/** goggles on the forehead (scientists, pilot): strap round the head + two round lenses that slide with the yaw */
function goggles(g: G, L: Look, rx: number, ry: number, k: number, psi: number, onHat: boolean) {
  const lat = onHat ? 0.42 : 0.5, y = -Math.sin(lat) * ry * (onHat ? 1.02 : 1), R = Math.cos(lat) * rx * (onHat ? 1.1 : 1.04);
  const strap: Pt[] = []; for (let i = 0; i <= 24; i++) { const lon = -Math.PI / 2 - psi + (Math.PI * i) / 24; strap.push([R * Math.sin(lon + psi), y + 0.012 * Math.cos(lon + psi)]); }
  g.beginPath(); g.moveTo(...strap[0]); for (const p of strap.slice(1)) g.lineTo(...p); g.lineWidth = 0.024 * k; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.016 * k; g.strokeStyle = '#5a4a3e'; g.stroke();
  for (const s of [-1, 1]) {
    const lon = s * 0.32, c = Math.cos(lon + psi); if (c < 0.1) continue;
    const x = R * 1.04 * Math.sin(lon + psi), w = 0.042 * k * Math.max(0.25, c);
    g.beginPath(); ell(g, x, y, w * 1.18, 0.05 * k); g.fillStyle = '#c8a050'; g.fill(); inkS(g, INK_IN);
    g.beginPath(); ell(g, x, y, w, 0.04 * k); g.fillStyle = '#9fd8f0'; g.fill(); inkS(g, 0.004);
    g.beginPath(); ell(g, x - w * 0.35, y - 0.012 * k, w * 0.3, 0.01 * k); g.fillStyle = 'rgba(255,255,255,.8)'; g.fill();
  }
}
/** legacy: the whole hat of a named view (front layer) */
export function hatTex(who: Who, view: View): PartTex | null { return hatYawTex(who, yawQ(VIEW_YAW[view] ?? 0), 'front'); }
/** legacy: hat parts - everything now lives in one card ('crown'); 'brim' / 'front' are empty */
export function hatPartTex(who: Who, view: View, part: HatPart): PartTex | null { return part === 'crown' ? hatTex(who, view) : null; }
export const HAT_INK = INK;
