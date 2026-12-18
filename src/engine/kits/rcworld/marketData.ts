// v29 MARKET kit - pure layout data (no three.js / React): where every cup, case and flying cup is. market.tsx draws them;
// node tools (camera / layout previews, gates) import this file directly, so a layout can be checked without a WebGL render.
export type V3 = [number, number, number];
export type Item = {p: V3; s: V3; c?: string; ry?: number; k?: number};
/** deterministic random (same seed = same layout on every machine) */
export const rnd = (seed: number) => { let s = (seed * 9301 + 49297) % 233280 || 1; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };

/** cup size (CylinderGeometry top r, bottom r, height) and the stacking pitch: a cup sits on the lid of the one below */
export const CUP_R = 0.046, CUP_H = 0.072, CUP_PITCH = 0.076, CUP_GAP = 0.098;

/** pudding cups: a shelf block or a pyramid */
export function cupPyramid(base: V3, nx: number, nz: number, layers: number, gap = CUP_GAP): Item[] {
  const out: Item[] = [];
  for (let l = 0; l < layers; l++) for (let i = 0; i < nx - l; i++) for (let k = 0; k < nz - l; k++)
    out.push({p: [base[0] + (i - (nx - l - 1) / 2) * gap, base[1] + 0.036 + l * 0.074, base[2] + (k - (nz - l - 1) / 2) * gap], s: [1, 1, 1]});
  return out;
}
/** a straight-up tower of cups (nx x nz columns, `layers` high), the cartoon "too much pudding" stack */
export function cupTower(base: V3, nx: number, nz: number, layers: number, gap = 0.096): Item[] {
  const out: Item[] = [];
  for (let l = 0; l < layers; l++) for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++)
    out.push({p: [base[0] + (i - (nx - 1) / 2) * gap, base[1] + 0.036 + l * 0.076, base[2] + (k - (nz - 1) / 2) * gap], s: [1, 1, 1], ry: (i * 7 + k * 3 + l) % 5});
  return out;
}
/** a free-standing promo stand's cups: three tiers, front bottom row = index 0..n-1 */
export const promoItems = (n = 10): Item[] => [...cupPyramid([0, 0.42, 0.06], n, 3, 1), ...cupPyramid([0, 0.62, -0.04], n, 2, 1), ...cupPyramid([0, 0.82, -0.12], n, 1, 1)]
  .sort((a, b) => b.p[2] - a.p[2] || a.p[1] - b.p[1] || a.p[0] - b.p[0]).map((it, i) => ({...it, ry: Math.PI / 2 + 0.22 * Math.sin(i * 2.3)}));

/** a believable cart load: cups packed in columns inside the tapered basket (the sloped floor, 4 across x 8 deep, up to the rim),
 *  then a stepped mound above the rim that narrows as it climbs; every cup a hair off-grid (hand-stacked, not CG).
 *  v29: every cup turned so its PUDDING word faces `face` (+-0.35 rad of hand-stacked jitter) - v28 turned them at random (label noise) */
export function cartHeap(seed = 3, above = 12, face = Math.PI / 2): Item[] {
  const r = rnd(seed), out: Item[] = [], j = (a: number) => (r() - 0.5) * 2 * a, fr = () => face + (r() - 0.5) * 0.7;
  const xs = (n: number) => Array.from({length: n}, (_, i) => (i - (n - 1) / 2) * 0.094);
  for (let l = 0; l < 6; l++) for (const x of xs(4)) for (let k = 0; k < 8; k++) {
    const z = -0.35 + k * 0.094, yb = 0.505 + 0.06 * (z + 0.4) / 0.74;
    out.push({p: [x + j(0.006), yb + 0.036 + l * 0.076, z + j(0.006)], s: [1, 1, 1], ry: fr()});
  }
  const foot: [number, number][] = [[4, 8], [4, 7], [3, 7], [3, 6], [3, 5], [2, 5], [2, 4], [2, 3], [1, 3], [1, 2], [1, 2], [1, 1], [1, 1], [1, 1]];
  for (let l = 0; l < above; l++) { const [nx, nz] = foot[Math.min(l, foot.length - 1)], zc = -0.05 + 0.03 * Math.sin(l * 0.9);
    for (const x of xs(nx)) for (let k = 0; k < nz; k++) out.push({p: [x + j(0.008) + 0.012 * Math.sin(l * 1.3), 0.99 + 0.036 + l * 0.076, zc + (k - (nz - 1) / 2) * 0.094 + j(0.008)], s: [1, 1, 1], ry: fr()}); }
  return out;
}
/** the top of a heap column at (x, z): the y a new cup lands on */
export const heapTop = (items: Item[], x: number, z: number) => Math.max(0.5, ...items.filter((it) => Math.hypot(it.p[0] - x, it.p[2] - z) < 0.06).map((it) => it.p[1] + 0.076));

/** a pyramid of pudding CASES (48 cups each): nx x nz cases on the floor, `layers` high, each layer one case narrower */
export function caseStack(p: V3, nx: number, nz: number, layers: number, seed = 5): Item[] {
  const r = rnd(seed), W = 0.4, H = 0.22, D = 0.3, out: Item[] = [];
  for (let l = 0; l < layers; l++) for (let i = 0; i < nx - l; i++) for (let k = 0; k < Math.max(1, nz - l); k++)
    out.push({p: [p[0] + (i - (nx - l - 1) / 2) * (W + 0.01) + (r() - 0.5) * 0.02, p[1] + H / 2 + l * H, p[2] + (k - (Math.max(1, nz - l) - 1) / 2) * (D + 0.01)],
      s: [W, H, D], ry: (r() - 0.5) * 0.08});
  return out;
}

// ---------------- v29 PROMO TABLE (shots f / g) ----------------
/** the promo table: a printed skirt box (W x H x D), on top a block of cups (lids up, the "every cup" sea) and, front centre, the
 *  TEN-CUP PYRAMID (4-3-2-1) whose barcodes face the lens (+z) - the count "ten barcodes" - with the HERO cup on top.
 *  All positions are table-local (the table's centre on the floor = [0, 0, 0]). */
export const TABLE = {W: 1.0, H: 0.72, D: 0.5};
/** the ten pyramid cups, counted the way the viewer counts: bottom row left -> right, then up; index 9 = the hero cup on top */
export function pyramid10(): Item[] {
  const out: Item[] = [], z = TABLE.D / 2 - CUP_R - 0.03;
  for (let row = 0; row < 4; row++) for (let i = 0; i < 4 - row; i++)
    out.push({p: [(i - (4 - row - 1) / 2) * CUP_GAP, TABLE.H + CUP_H / 2 + row * CUP_PITCH, z - row * 0.004], s: [1, 1, 1], ry: 0});
  return out;
}
/** the block of cups behind / beside the pyramid (lids up, words to the lens), hand-placed jitter */
export function tableGrid(seed = 9): Item[] {
  const r = rnd(seed), out: Item[] = [], zP = TABLE.D / 2 - CUP_R - 0.03;
  for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) {
    const x = (i - 4) * CUP_GAP, z = zP - (row + 1) * CUP_GAP + 0.004;
    if (row === 0 && Math.abs(x) < 0.2) continue;                     // keep the pyramid's back clear (row 0 sits right behind it)
    out.push({p: [x + (r() - 0.5) * 0.006, TABLE.H + CUP_H / 2, z + (r() - 0.5) * 0.006], s: [1, 1, 1], ry: -Math.PI / 2 + (r() - 0.5) * 0.5});
  }
  // the front row beside the pyramid (outside it), so the front edge is full
  for (const x of [-0.392, -0.294, 0.294, 0.392]) out.push({p: [x, TABLE.H + CUP_H / 2, zP], s: [1, 1, 1], ry: -Math.PI / 2 + (r() - 0.5) * 0.4});
  return out;
}

// ---------------- flying cups ----------------
/** a single cup in flight: still at `from` before t0, a tumbling arc (apex above the straight line) to `to` over `dur` frames,
 *  a landing squash, then at rest (slightly tilted, like a real dropped cup). Whole turns of spin that end on the rest angle. */
export type Fly = {from: V3; to: V3; t0: number; dur: number; spin?: [number, number]; apex?: number; rest?: [number, number]; hideBefore?: boolean; streak?: boolean};
export const flyAt = (fl: Fly, ff: number) => {
  const u = Math.min(1, Math.max(0, (ff - fl.t0) / fl.dur)), [sx, sz] = fl.spin ?? [3, 1.5], [rx, rz] = fl.rest ?? [0, 0], ap = fl.apex ?? 0.15;
  const nX = Math.round(sx), nZ = Math.round(sz), sp = 1 - (1 - u) * (1 - u);          // whole turns, decelerating -> lands on the rest angle
  const p: V3 = [fl.from[0] + (fl.to[0] - fl.from[0]) * u, fl.from[1] + (fl.to[1] - fl.from[1]) * u * u + ap * 4 * u * (1 - u), fl.from[2] + (fl.to[2] - fl.from[2]) * u];
  return {u, p, rot: [rx * u + 2 * Math.PI * nX * sp, 0, rz * u + 2 * Math.PI * nZ * sp] as V3};
};
