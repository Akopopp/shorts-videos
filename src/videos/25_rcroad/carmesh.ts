// 25_rcroad car bodies modelled on the RC cars (no boxes): a smooth lofted lower body (superellipse sections, rounded nose and
// tail), a tapered glass cabin with painted / black roof and pillars, wheels sitting in dark arches, LED light bars, grille,
// mirrors, door seams and handles. Nose = +x, ground = y 0, centre z 0.
//   red   'sleek'  : long low modern saloon (RC hero car): LED bar across the nose, black lower intake, sloping fastback glass
//   white 'boxy'   : Range Rover style SUV: flat bonnet, upright nose, black grille, floating black roof, square lamps
import * as THREE from 'three';

export type Body = 'sleek' | 'boxy' | 'hatch' | 'pickup';
type Sp = {L: number; W: number; r: number; tw: number; wb: number; bot: number; n: number; nCab: number; endU: number;
  /** top of the lower body (bonnet / waist / boot line) along x */ top: (x: number) => number;
  cab: {xa: number; xb: number; xc: number; xd: number; roof: number; hwB: number; hwT: number}; roofBlack: boolean; xOff?: number};
const sm = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** piecewise-smooth profile through [x, y] knots (x descending or ascending) */
const prof = (k: [number, number][]) => (x: number) => { const s = [...k].sort((a, b) => a[0] - b[0]); if (x <= s[0][0]) return s[0][1]; if (x >= s[s.length - 1][0]) return s[s.length - 1][1];
  for (let i = 0; i < s.length - 1; i++) if (x <= s[i + 1][0]) { const t = sm(s[i][0], s[i + 1][0], x); return lerp(s[i][1], s[i + 1][1], t); } return s[0][1]; };
const SPEC: Record<Body, Sp> = {
  sleek: {L: 4.85, W: 1.88, r: 0.36, tw: 0.25, wb: 2.9, bot: 0.26, n: 4.2, nCab: 5, endU: 0.88,
    top: prof([[2.43, 0.66], [2.2, 0.78], [1.4, 0.9], [0.95, 0.94], [-1.5, 0.98], [-2.2, 0.96], [-2.43, 0.82]]),
    cab: {xa: 1.0, xb: 0.3, xc: -0.95, xd: -1.95, roof: 1.48, hwB: 0.87, hwT: 0.68}, roofBlack: false},
  hatch: {L: 4.15, W: 1.8, r: 0.32, tw: 0.23, wb: 2.6, bot: 0.24, n: 4.2, nCab: 5, endU: 0.86,
    top: prof([[2.08, 0.62], [1.85, 0.76], [1.0, 0.88], [-1.7, 0.98], [-2.08, 0.88]]),
    cab: {xa: 0.95, xb: 0.0, xc: -1.35, xd: -1.95, roof: 1.47, hwB: 0.83, hwT: 0.64}, roofBlack: false},
  boxy: {L: 4.95, W: 2.0, r: 0.41, tw: 0.28, wb: 2.95, bot: 0.4, n: 7, nCab: 8, endU: 0.95,
    top: prof([[2.48, 1.02], [2.2, 1.08], [1.4, 1.12], [-2.2, 1.17], [-2.48, 1.12]]),
    cab: {xa: 1.38, xb: 0.62, xc: -2.2, xd: -2.42, roof: 1.86, hwB: 0.95, hwT: 0.82}, roofBlack: true},
  pickup: {L: 5.6, W: 2.02, r: 0.42, tw: 0.28, wb: 3.5, bot: 0.45, n: 7, nCab: 8, endU: 0.95,
    top: prof([[2.8, 1.12], [2.5, 1.18], [1.6, 1.22], [-2.8, 1.25]]),
    cab: {xa: 1.55, xb: 0.85, xc: -0.6, xd: -0.75, roof: 1.92, hwB: 0.96, hwT: 0.84}, roofBlack: false, xOff: 0},
};
export const BODY_DIMS = (b: Body) => ({L: SPEC[b].L, W: SPEC[b].W, H: SPEC[b].cab.roof});

/** superellipse point for angle a (0 = +z side, pi/2 = top) */
const se = (a: number, n: number) => { const c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.abs(c) ** (2 / n), Math.sign(s) * Math.abs(s) ** (2 / n)]; };
/** lower body: centre height, half height, half width at x (with the rounded nose / tail) */
function lowerAt(S: Sp, x: number) {
  const u = x / (S.L / 2), e = Math.max(0, (Math.abs(u) - S.endU) / (1 - S.endU)), k = Math.sqrt(Math.max(0.0001, 1 - e * e));
  const top = S.top(x), yc = (S.bot + top) / 2, hh = (top - S.bot) / 2;
  return {yc: yc + (1 - k) * hh * 0.25, hh: hh * (0.35 + 0.65 * k), hw: (S.W / 2) * (0.55 + 0.45 * k) * (1 - 0.04 * u * u)};
}
/** is (x,y,z) inside the lower body */
const insideLower = (S: Sp, x: number, y: number, z: number) => { if (Math.abs(x) > S.L / 2) return false; const b = lowerAt(S, x);
  return Math.abs((y - b.yc) / b.hh) ** S.n + Math.abs(z / b.hw) ** S.n <= 1; };
/** outer x of the body surface at height y, depth z (front if dir 1, rear if -1) */
const endX = (S: Sp, y: number, z: number, dir: 1 | -1) => { for (let x = dir * S.L / 2; Math.abs(x) > 0; x -= dir * 0.004) if (insideLower(S, x, y, z)) return x; return 0; };
/** outer z of the side at x, y */
const sideZ = (S: Sp, x: number, y: number) => { const b = lowerAt(S, x), t = Math.abs((y - b.yc) / b.hh); return t >= 1 ? 0 : b.hw * (1 - t ** S.n) ** (1 / S.n); };

function loft(nx: number, na: number, f: (i: number, j: number) => [number, number, number], closeA = true): THREE.BufferGeometry {
  const pos: number[] = [], idx: number[] = [], NA = closeA ? na : na + 1;
  for (let i = 0; i <= nx; i++) for (let j = 0; j < NA; j++) pos.push(...f(i, j));
  for (let i = 0; i < nx; i++) for (let j = 0; j < na; j++) { const j1 = closeA ? (j + 1) % na : j + 1, a = i * NA + j, b = i * NA + j1, c = (i + 1) * NA + j, d = (i + 1) * NA + j1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function lowerGeo(S: Sp) {
  const NX = 90, NA = 48;
  return loft(NX, NA, (i, j) => { const x = -S.L / 2 + (S.L * i) / NX, b = lowerAt(S, x), [cz, cy] = se((j / NA) * Math.PI * 2, S.n);
    const end = i === 0 || i === NX ? 0.02 : 1; return [x, b.yc + cy * b.hh * end, cz * b.hw * end]; });
}
/** cabin height profile above the waist along x: 0 at the windscreen base xa and rear base xd */
const cabTop = (S: Sp, x: number) => { const c = S.cab, w = S.top(x);
  if (x >= c.xb) return lerp(c.roof, w, sm(c.xb, c.xa, x) ** 0.9); if (x <= c.xc) return lerp(c.roof, w, sm(c.xc, c.xd, x) ** 0.9); return c.roof - 0.02 * Math.sin(((x - c.xc) / (c.xb - c.xc)) * Math.PI) * -1; };
/** cabin loft: band of angles a0..a1 (0..pi = upper half) between x0..x1, grown by g */
function cabGeo(S: Sp, x0: number, x1: number, a0: number, a1: number, g = 0) {
  const NX = 60, NA = 28, c = S.cab;
  return loft(NX, NA, (i, j) => { const x = lerp(x1, x0, i / NX), base = S.top(x) - 0.06, h = Math.max(0.003, cabTop(S, x) - base), a = lerp(a0, a1, j / NA), [cz, cy] = se(a, S.nCab);
    const t = Math.max(0, cy), hw = lerp(c.hwB, c.hwT, t) * (1 - 0.06 * ((x - (c.xa + c.xd) / 2) / ((c.xa - c.xd) / 2)) ** 2);
    return [x, base + t * h + g, cz * (hw + g)]; }, false);
}
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const cyl = (r: number, h: number, s = 32) => new THREE.CylinderGeometry(r, r, h, s);

export type CarMats = {paint: THREE.Material; glass: THREE.Material; black: THREE.Material; trim: THREE.Material; chrome: THREE.Material; tyre: THREE.Material;
  rim: THREE.Material; seat: THREE.Material; head: THREE.Material; tail: THREE.Material; plate: THREE.Material; grille: THREE.Material};
export function carMesh(body: Body, M: CarMats): THREE.Group {
  const S = SPEC[body], G = new THREE.Group(), add = (g: THREE.BufferGeometry, m: THREE.Material, p: [number, number, number] = [0, 0, 0], r: [number, number, number] = [0, 0, 0], cast = true) => {
    const o = new THREE.Mesh(g, m); o.position.set(...p); o.rotation.set(...r); o.castShadow = cast; o.receiveShadow = true; G.add(o); return o; };
  const c = S.cab, boxy = body === 'boxy' || body === 'pickup';
  add(lowerGeo(S), M.paint);
  // glass cabin, roof and pillars
  add(cabGeo(S, c.xd, c.xa, 0, Math.PI), M.glass);
  add(cabGeo(S, c.xc - 0.04, c.xb + 0.04, Math.PI * 0.3, Math.PI * 0.7, 0.012), S.roofBlack ? M.black : M.paint);
  const bx = (c.xb + c.xc) / 2 + (boxy ? 0.15 : 0.05);
  add(cabGeo(S, bx - 0.07, bx + 0.07, 0, Math.PI, 0.01), S.roofBlack ? M.black : M.paint);   // B pillar
  if (boxy) add(cabGeo(S, c.xd + 0.02, c.xd + 0.2, 0, Math.PI, 0.01), M.black);              // D pillar
  // interior seen through the glass: dashboard, two rows of seats, steering wheel
  { const yb = S.top(0) - 0.04, xdash = c.xa - 0.25, hw = c.hwB - 0.1;
    add(box(0.35, 0.16, hw * 2), M.black, [xdash, yb + 0.06, 0], [0, 0, 0], false);
    for (const [xs, k] of [[c.xb - 0.25, 1], [(c.xc + c.xd) / 2 + 0.1, 0.9]] as [number, number][]) for (const zs of [-1, 1]) {
      add(box(0.45, 0.12, 0.5 * k), M.seat, [xs, yb - 0.05, zs * 0.38], [0, 0, 0], false); add(box(0.12, 0.6, 0.48 * k), M.seat, [xs - 0.25, yb + 0.22, zs * 0.38], [0, 0, -0.18], false); }
    add(new THREE.TorusGeometry(0.17, 0.025, 6, 20), M.black, [xdash - 0.22, yb + 0.12, 0.38], [0, Math.PI / 2, 0.45], false); }
  // wheels in dark arches
  const yA = S.r;
  for (const xw of [S.wb / 2, -S.wb / 2]) for (const zs of [-1, 1]) {
    const zf = Math.max(sideZ(S, xw, S.r + 0.05), sideZ(S, xw, S.bot + 0.12)) + 0.012, R = S.r + 0.075;
    const arch = new THREE.Shape(); arch.moveTo(-R, S.bot - yA - 0.02); arch.lineTo(-R, 0); arch.absarc(0, 0, R, Math.PI, 0, true); arch.lineTo(R, S.bot - yA - 0.02); arch.lineTo(-R, S.bot - yA - 0.02);
    add(new THREE.ShapeGeometry(arch, 24), M.black, [xw, yA, zs * (zf - 0.004)], [0, zs > 0 ? 0 : Math.PI, 0], false);
    add(new THREE.TorusGeometry(R - 0.01, 0.028, 6, 24, Math.PI), boxy ? M.black : M.trim, [xw, yA, zs * zf], [0, 0, 0]);   // arch lip
    add(cyl(S.r, S.tw, 36), M.tyre, [xw, yA, zs * (zf - S.tw / 2 + 0.03)], [Math.PI / 2, 0, 0]);
    add(cyl(S.r * 0.66, 0.02, 32), M.rim, [xw, yA, zs * (zf + 0.035)], [Math.PI / 2, 0, 0]);
    add(cyl(S.r * 0.5, 0.022, 32), M.black, [xw, yA, zs * (zf + 0.037)], [Math.PI / 2, 0, 0]);
    for (let s = 0; s < (boxy ? 6 : 5); s++) { const a = (s / (boxy ? 6 : 5)) * Math.PI * 2;
      add(box(S.r * 0.62, S.r * (boxy ? 0.16 : 0.12), 0.024), M.rim, [xw + Math.cos(a) * S.r * 0.28, yA + Math.sin(a) * S.r * 0.28, zs * (zf + 0.04)], [0, 0, a]); }
    add(cyl(S.r * 0.12, 0.03, 16), M.chrome, [xw, yA, zs * (zf + 0.045)], [Math.PI / 2, 0, 0]);
  }
  // front: lamps, grille, intake
  const fy = (y: number, z = 0) => endX(S, y, z, 1), ry = (y: number, z = 0) => endX(S, y, z, -1);
  if (body === 'sleek' || body === 'hatch') {
    const yL = S.top(S.L / 2 - 0.25) - 0.08; add(box(0.03, 0.035, S.W * 0.86), M.head, [fy(yL, 0.6) + 0.004, yL, 0], [0, 0, 0], false);       // LED bar
    for (const zs of [-1, 1]) add(box(0.05, 0.07, 0.34), M.head, [fy(yL - 0.03, 0.66) + 0.005, yL - 0.03, zs * 0.66], [0, 0, 0], false);
    add(box(0.06, 0.16, S.W * 0.62), M.grille, [fy(0.38, 0.4) - 0.01, 0.38, 0]);                                                                       // lower intake
    const yT = S.top(-S.L / 2 + 0.25) - 0.05; add(box(0.03, 0.05, S.W * 0.84), M.tail, [ry(yT, 0.6) - 0.004, yT, 0], [0, 0, 0], false);
  } else {
    const yH = S.top(S.L / 2 - 0.2) - 0.14, xf = fy(yH, 0.5);
    add(box(0.06, 0.26, S.W * 0.5), M.grille, [xf, yH - 0.06, 0]);                                                                                     // big black grille
    for (const zs of [-1, 1]) { add(box(0.06, 0.12, 0.42), M.black, [fy(yH, 0.72) + 0.005, yH, zs * 0.72]); add(box(0.065, 0.06, 0.36), M.head, [fy(yH, 0.72) + 0.012, yH + 0.01, zs * 0.72], [0, 0, 0], false);
      add(box(0.06, 0.03, 0.2), M.head, [fy(yH - 0.42, 0.75) + 0.01, yH - 0.42, zs * 0.75], [0, 0, 0], false);                                         // fog lamps
      add(box(0.06, 0.24, 0.12), M.tail, [ry(S.top(-S.L / 2) - 0.25, 0.86) - 0.01, S.top(-S.L / 2) - 0.25, zs * 0.86], [0, 0, 0], false); }
    add(box(0.08, 0.2, S.W * 0.9), M.black, [fy(S.bot + 0.15, 0.3) - 0.02, S.bot + 0.15, 0]);                                                         // black bumper
    add(box(0.08, 0.2, S.W * 0.9), M.black, [ry(S.bot + 0.15, 0.3) + 0.02, S.bot + 0.15, 0]);
  }
  add(box(0.012, 0.11, 0.48), M.plate, [fy(0.45, 0) + 0.006, 0.45, 0], [0, 0, 0], false); add(box(0.012, 0.11, 0.48), M.plate, [ry(0.62, 0) - 0.006, 0.62, 0], [0, 0, 0], false);
  // sides: mirrors, door seams, handles, black sill
  for (const zs of [-1, 1]) {
    const xm = c.xa - 0.12, ym = S.top(xm) + 0.06, zm = sideZ(S, xm, S.top(xm) - 0.05);
    add(box(0.17, 0.1, 0.15), boxy ? M.black : M.paint, [xm, ym + 0.02, zs * (zm + 0.08)]); add(box(0.03, 0.03, 0.16), M.black, [xm, ym - 0.02, zs * (zm + 0.03)]);
    const doors = boxy ? [c.xa - 0.06, bx, c.xc + 0.45] : [c.xa - 0.05, bx, c.xc - 0.35];
    for (const x of doors) for (let k = 0; k < 10; k++) { const y = lerp(S.bot + 0.18, S.top(x) - 0.02, k / 9); add(box(0.012, (S.top(x) - S.bot) / 9.5, 0.006), M.black, [x, y, zs * (sideZ(S, x, y) + 0.002)], [0, 0, 0], false); }
    for (const x of [bx + 0.35, doors[0] - 0.4]) { const y = S.top(x) - 0.14; add(box(0.18, 0.03, 0.02), boxy ? M.black : M.trim, [x, y, zs * (sideZ(S, x, y) + 0.008)], [0, 0, 0], false); }
    for (let k = 0; k < 8; k++) { const x = lerp(-S.wb / 2 + S.r + 0.12, S.wb / 2 - S.r - 0.12, (k + 0.5) / 8); add(box((S.wb - 2 * S.r - 0.24) / 8 + 0.01, 0.08, 0.02), M.black, [x, S.bot + 0.06, zs * (sideZ(S, x, S.bot + 0.06) + 0.003)], [0, 0, 0], false); }
  }
  if (body === 'boxy') for (const zs of [-1, 1]) add(box(2.2, 0.04, 0.04), M.chrome, [(c.xb + c.xc) / 2, c.roof + 0.06, zs * (c.hwT - 0.08)]);       // roof rails
  if (body === 'pickup') add(box(2.4, 0.05, S.W * 0.9), M.black, [-1.6, S.top(-1.6) + 0.01, 0]);                                                        // bed cover
  return G;
}
