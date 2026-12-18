// Zain v7, measured off RC panel 3 (short20 f180) and keeping what the owner liked in his engine Zain (small round glasses,
// a hair tuft, blue suit with red tie). RC numbers (head W = 1): head H 0.93, rounded-square (superellipse ~2.6, flatter top);
// hair a thick cap that bulges ~4 % past the face line, forehead edge ~0.27 down at the middle, sides down to ~0.62, part on
// screen right; face lit by the bulb above: centre ~#f7e1cd, edges ~#e0c1a7, lower rim ~#cfa898; eyes dark ovals 0.1 W wide,
// 0.28 W apart at 0.49 down with a thick flat lid line; brows 0.18 W long, 0.03 W thick, at 0.28; mouth small crescent at 0.68;
// outline dark brown ~2.4 % W; body a straight capsule 0.6 W wide, ~1.25 head heights, muted blue lit from top-left;
// limbs ~2.5 % W thick.
import {Pen} from './toon';
type P2 = [number, number];
export const INK = '#2a1c16';
const rad = (d: number) => (d * Math.PI) / 180;
export type RcExpr = 'smug' | 'flat' | 'worry' | 'shock' | 'stern';
export type RcArm = 'hang' | 'scratch' | 'up' | 'hips' | 'raise';
export type RcPose = {expr: RcExpr; blink: number; look: number; tilt: number; lArm: RcArm; rArm: RcArm; sweat?: boolean; bob?: number};
export const ZAIN_RC = {hair: '#261a15', hairLit: '#5e4638', jacket: '#4a6fa6', jacketLit: '#6d92c6', jacketDk: '#2c4675', shirt: '#f4efe6', tie: '#d8343f'};
export const V7 = {HW: 160, HB: 149, TW: 102, TH: 160, LEG: 230, OW: 8, LIMB: 9};

const sup = (cx: number, cy: number, a: number, b: number, nTop: number, nBot: number, n = 140): P2[] => {
  const out: P2[] = [];
  for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? nTop : nBot);
    out.push([cx + a * Math.sign(c) * Math.abs(c) ** e, cy + b * Math.sign(s) * Math.abs(s) ** e]); }
  return out;
};
const ring = (p: Pen, pts: P2[], w: number) => { const g = p.g; p.path(pts, true); g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); };
const radial = (p: Pen, pts: P2[], cx: number, cy: number, R: number, stops: [number, string][]) => {
  const g = p.g; const [x, y] = p.P(cx, cy); const gr = g.createRadialGradient(x, y, 0, x, y, R); for (const [o, c] of stops) gr.addColorStop(o, c);
  p.path(pts, true); g.fillStyle = gr; g.fill(); };
const linear = (p: Pen, pts: P2[], a: P2, b: P2, stops: [number, string][]) => {
  const g = p.g; const [x0, y0] = p.P(a[0], a[1]), [x1, y1] = p.P(b[0], b[1]); const gr = g.createLinearGradient(x0, y0, x1, y1); for (const [o, c] of stops) gr.addColorStop(o, c);
  p.path(pts, true); g.fillStyle = gr; g.fill(); };

export function drawRcZain(p: Pen, ps: RcPose, C = ZAIN_RC) {
  const g = p.g, sole = 975, bob = ps.bob ?? 0;
  const {HW, HB, TW, TH, LEG, OW, LIMB} = V7;
  const W = 2 * HW, H = 2 * HB;
  const hipY = sole - LEG + bob, tcx = 300, bodyBot = hipY + 14, bodyTop = bodyBot - 2 * TH, tcy = (bodyTop + bodyBot) / 2;
  const hcx = 300, hcy = bodyTop + 0.12 * H - HB;
  // legs
  for (const s of [-1, 1]) { const x0 = tcx + s * 0.34 * TW; p.stroke([[x0, hipY - 20], [x0 + s * 4, sole - 7]], LIMB, INK); p.ell(x0 + s * 11, sole - 5, 14, 7, INK, 0); }
  // arms come out of the body's sides
  const sh = (s: number): P2 => [tcx + s * 0.86 * TW, bodyTop + 0.34 * TH];
  const armPts = (s: number, k: RcArm): P2[] => { const S = sh(s);
    if (k === 'scratch') return [S, [S[0] + s * 90, S[1] - 40], [hcx + s * 0.88 * HW, hcy - 0.38 * HB]];
    if (k === 'up') return [S, [S[0] + s * 115, S[1] - 70], [S[0] + s * 165, S[1] - 215]];
    if (k === 'raise') return [S, [S[0] + s * 118, S[1] + 20], [S[0] + s * 145, S[1] - 150]];
    if (k === 'hips') return [S, [S[0] + s * 70, S[1] + 90], [S[0] + s * 8, S[1] + 168]];
    return [S, [S[0] + s * 28, S[1] + 140], [S[0] + s * 38, S[1] + 285]]; };
  const drawArm = (s: number, k: RcArm) => { const pts = armPts(s, k); p.stroke(pts, LIMB, INK); p.dot(pts[2][0], pts[2][1], 8.5, INK); };
  for (const s of [-1, 1]) { const k = s < 0 ? ps.lArm : ps.rArm; if (k !== 'scratch') drawArm(s, k); }
  // body: a straight-sided capsule, muted blue, lit from the top-left
  const body = sup(tcx, tcy, TW, TH, 2.6, 2.9);
  linear(p, body, [tcx - TW, bodyTop], [tcx + TW * 0.9, bodyBot], [[0, C.jacketLit], [0.45, C.jacket], [1, C.jacketDk]]);
  p.clip(body, () => {
    const top = bodyTop, vb = top + 0.5 * TH, vw = 0.26 * TW;
    p.poly([[tcx - vw, top - 10], [tcx + vw, top - 10], [tcx, vb]], C.shirt, 2.5);
    p.poly([[tcx - 7, top + 30], [tcx + 7, top + 30], [tcx + 10, top + 0.42 * TH], [tcx, top + 0.52 * TH], [tcx - 10, top + 0.42 * TH]], C.tie, 2.4);
    for (const s of [-1, 1]) p.stroke([[tcx + s * vw, top], [tcx + s * (vw + 22), top + 0.28 * TH], [tcx + s * 3, vb + 4]], 2.6, '#2a4270');
    p.dot(tcx, vb + 34, 4, '#1d2f55');
    p.stroke([[tcx - 0.62 * TW, top + 30], [tcx - 0.72 * TW, top + 0.9 * TH]], 10, 'rgba(255,255,255,0.10)'); // soft sheen like his old jacket
  });
  ring(p, body, OW);
  // head: rounded square, warm glow from the bulb above
  p.rot = ps.tilt ? [rad(ps.tilt), hcx, hcy + HB, 0, 0] : null;
  const head = sup(hcx, hcy, HW, HB, 2.7, 2.4);
  radial(p, head, hcx, hcy - 0.18 * HB, 1.18 * HW, [[0, '#fffaf0'], [0.4, '#fff0dc'], [0.72, '#f4d9bd'], [1, '#dcb59c']]);
  // hair: thick cap, a bit bigger than the face, sides down to ~0.62 of the head, part on screen right, a small tuft on top
  const cap = sup(hcx, hcy - 4, HW * 1.04, HB * 1.035, 2.7, 2.4, 160);
  const edge = (x: number) => { const r = Math.min(1, Math.abs(x - hcx) / (HW * 1.04)); return hcy - HB + H * (0.2 + 0.42 * r ** 3.2) + (x < hcx ? 5 : 0) * (1 - r); };
  const hair: P2[] = []; for (const q of cap) if (q[1] < edge(q[0])) hair.push(q);
  const ang = (q: P2) => { const a = Math.atan2(q[1] - hcy, q[0] - hcx); return a > Math.PI / 2 ? a - 2 * Math.PI : a; }; hair.sort((a, b) => ang(a) - ang(b));
  const xl = Math.min(...hair.map((q) => q[0])), xr = Math.max(...hair.map((q) => q[0]));
  const front: P2[] = []; for (let i = 0; i <= 40; i++) { const x = xr - ((xr - xl) * i) / 40; front.push([x, edge(x)]); }
  const hp = [...hair, ...front];
  linear(p, hp, [hcx - HW * 0.5, hcy - HB * 1.05], [hcx + HW * 0.6, hcy - 0.1 * HB], [[0, C.hairLit], [0.55, C.hair], [1, '#120c0b']]);
  p.clip(hp, () => { for (let i = 0; i < 9; i++) { const x = hcx - 0.85 * HW + i * 0.21 * HW, k = 0.75 + 0.25 * Math.sin(i * 2.3);
      p.stroke([[x, hcy - 1.02 * HB], [x + 14, hcy - 0.75 * HB], [x + 22, edge(x + 22) - 10 * k]], 2.6, 'rgba(120,96,86,0.35)'); } });
  const px = hcx + 0.34 * HW; p.stroke([[px - 6, hcy - 1.03 * HB], [px, hcy - 0.82 * HB], [px + 4, edge(px + 4)]], 3.4, INK);
  p.stroke(front, 4.5, INK);
  ring(p, hp, OW);
  // the tuft he had on his engine Zain
  { const g2 = p.g; p.path(head.filter((q) => q[1] >= edge(q[0]) - 1), false); g2.lineWidth = OW; g2.strokeStyle = INK; g2.lineCap = 'round'; g2.stroke(); }
  // face
  const lk = ps.look * 6, ex = 0.14 * W, ey = hcy - HB + 0.49 * H, my = hcy - HB + 0.68 * H, IR = '#2f1d14';
  for (const s of [-1, 1]) {
    const x = hcx + s * ex + lk;
    if (ps.blink >= 1) p.stroke([[x - 20, ey + 2], [x + 20, ey + 2]], 7, INK);
    else if (ps.expr === 'shock') { p.ell(x, ey, 18, 20, '#ffffff', 4.5); p.dot(x, ey + 2, 6, IR); }
    else if (ps.expr === 'worry') { p.ell(x, ey + 2, 11, 14, IR, 0); }
    else { const drop = ps.expr === 'stern' ? 5 : ps.blink > 0 ? 8 : 0, lid = ey - 8 + drop;
      p.clip([[x - 30, lid], [x + 30, lid], [x + 30, ey + 40], [x - 30, ey + 40]], () => p.ell(x, ey - 2 + drop * 0.5, 17, 19, IR, 0));
      p.stroke([[x - 27, lid + 1], [x + 27, lid - 1]], 7.5, INK); }
    const by = hcy - HB + 0.28 * H, rise = ps.expr === 'shock' ? -14 : ps.expr === 'worry' ? -6 : 0;
    const tiltB = ps.expr === 'worry' ? -s * 9 : ps.expr === 'stern' ? s * 11 : ps.expr === 'smug' ? (s > 0 ? 6 : -1) : 0;
    const bt: P2[] = [], bb: P2[] = [], th = 0.034 * W;
    for (let i = 0; i <= 14; i++) { const u = i / 14 - 0.5, yc = by + rise - 9 * (1 - 4 * u * u) + tiltB * u * 2 * s, w = th * (0.25 + 0.75 * Math.sin(Math.PI * (u + 0.5)) ** 0.7);
      bt.push([x + u * 0.19 * W, yc - w / 2]); bb.push([x + u * 0.19 * W, yc + w / 2]); }
    p.poly([...bt, ...bb.reverse()], INK, 0);
  }
  // small round glasses (his engine Zain), thin frames
  const gr = 25;
  for (const s of [-1, 1]) p.ell(hcx + s * ex + lk * 0.5, ey + 1, gr, gr * 0.92, null, 3.2);
  p.stroke([[hcx - ex + gr, ey - 2], [hcx + ex - gr, ey - 2]], 3.2, INK);
  for (const s of [-1, 1]) p.stroke([[hcx + s * (ex + gr), ey - 2], [hcx + s * 0.9 * HW, ey - 9]], 3, INK);
  // mouth
  const mx = hcx + 0.03 * W + lk * 0.4;
  if (ps.expr === 'smug') { const a: P2[] = [], b: P2[] = []; for (let i = 0; i <= 14; i++) { const u = i / 14, w = 7 * Math.sin(Math.PI * u) ** 0.8 + 1.2; a.push([mx - 28 + 56 * u, my + 10 * Math.sin(Math.PI * u) - 9 * u - w / 2]); b.push([mx - 28 + 56 * u, my + 10 * Math.sin(Math.PI * u) - 9 * u + w / 2]); } p.poly([...a, ...b.reverse()], INK, 0); }
  else if (ps.expr === 'worry') p.stroke(Array.from({length: 11}, (_, i) => [mx - 22 + i * 4.4, my + 3.5 * Math.sin(i * 1.5)] as P2), 5, INK);
  else if (ps.expr === 'shock') p.ell(mx, my + 4, 10, 14, '#5a1e28', 4);
  else p.stroke([[mx - 20, my + 2], [mx + 18, my]], 6, INK);
  if (ps.sweat) p.ell(hcx + 0.9 * HW, hcy - 0.3 * HB, 8, 13, '#9fd4ff', 3);
  for (const s of [-1, 1]) { const k = s < 0 ? ps.lArm : ps.rArm; if (k === 'scratch') { p.rot = null; drawArm(s, k); } }
  p.rot = null;
}
