// PATH: code/src/videos/06_sun/layout.ts   (REPLACES v9 - WORLD v10)
// 06_sun WORLD LAYOUT (pure data). street.tsx / life.tsx draw it; stage.ts, takes.ts and solids.ts read the SAME numbers.
// Main street along x. z: near facade 3.0 | near sidewalk 3..10 | kerb 10 | parking 10..12.3 | lane W (-x) 14.1 | centre 16 |
// lane E (+x) 17.9 | parking 19.7..22 | kerb 22 | far sidewalk 22..28.5 | far facade 28.5. Side street (road) x 24..36.
// v9 van, sparrows, bag, steam, props.
// v10: three walkers (old man, phone reader, dog walker) now pass BEHIND Ray's bench, so the bench shots show people walking by
//      and their panic at the blackout; ext10 and the shopkeeper moved out of the camera's side zone (gates FGBLOCK park0 / dark0).
export type V3 = [number, number, number];
export type Box = [number, number, number, number, number, number, string];
export const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export const NEAR_F = 3.0, FAR_F = 28.5, CURB_N = 10.0, CURB_F = 22.0, ROAD_Y = -0.15;
export const LANE_W = 14.1, LANE_E = 17.9, PARK_N = 11.2, PARK_F = 20.8;
export const CROSS: [number, number] = [24, 36];
export const SIDE_W = 2.6;
export const GAP: [number, number] = [CROSS[0] - SIDE_W, CROSS[1] + SIDE_W];
export const WORLD_X = 170, ROW_END = 104, DEPTH = 12, GF_H = 4.4, FL_H = 3.2;

export const BENCH: V3 = [0, 0, 7.2];
export const BENCH2: V3 = [-22, 0, 7.2];
export const SEAT = {top: 0.52, th: 0.05, z0: -0.27, z1: 0.27, hw: 0.85, back: 0.82};
export const HIP_LOCAL = SEAT.z1 - 0.24;
export const RAY_P: V3 = [0, 0, BENCH[2] + HIP_LOCAL];
export const CAST_X = 80, CAST_Z = 16;
export const SPACE_P: V3 = [0, 300, 0];
/** v12 DAY SUN (offset from the subject, = direction to the Sun). Elevation 26 deg, azimuth 52.5 deg (+z -> +x): low enough that the
 *  Sun disc stands IN the sky of the street wide (it was 45 deg up = always above the frame), behind the bench cameras (faces front-lit),
 *  long realistic afternoon shadows. street.tsx (sky + Sun disc) and set.tsx (key light) both read this. */
export const SUN_OFF_DAY: V3 = [6.19, 6.3, 9.54]; // v13: el 29 az 57 - open blue sky between the towers, near the top centre of the street wide (v12 sat in the corner, half cut)

export type Bldg = {id: number; cx: number; cz: number; ry: number; w: number; floors: number; brick: boolean; col: string; trim: string; frame: string;
  fascia: string; shop: boolean; sign: number; awn: number; door: number; balcony: boolean; tank: boolean; sideWin: number; bill: number};
const WALLS = ['#e8dcc4', '#d9c3a6', '#c9d4cc', '#e9cdb9', '#cfc2b0', '#bccad6', '#f0e6d2', '#d6bca4', '#c4cfbe', '#e2d6e0'];
const BRICKS = ['#b0603f', '#94503a', '#bd7a56', '#86523f', '#a8684e'];
const TRIMS = ['#f4efe4', '#ebe4d4', '#f2ece0', '#dcd6ca'];
const FRAMES = ['#f4f1ea', '#2c3440', '#3d5a52', '#5a4636', '#f4f1ea'];
const FASCIA = ['#26323c', '#3a2e2a', '#1f3a34', '#2e2e3a', '#4a3a2a', '#24344a'];
let BID = 0;
function mk(cx: number, cz: number, ry: number, w: number, sideWin: number, seed: number, shopP = 0.92): Bldg {
  const h = (k: number) => hash(seed * 1.37 + k * 7.13), brick = h(2) < 0.38;
  return {id: BID++, cx, cz, ry, w, floors: 2 + Math.floor(h(1) * 4), brick, col: brick ? BRICKS[Math.floor(h(3) * 5)] : WALLS[Math.floor(h(3) * 10)],
    trim: TRIMS[Math.floor(h(4) * 4)], frame: FRAMES[Math.floor(h(5) * 5)], fascia: FASCIA[Math.floor(h(6) * 6)], shop: h(7) < shopP,
    sign: Math.floor(h(8) * 16), awn: h(9) < 0.62 ? Math.floor(h(10) * 8) : -1, door: h(11) < 0.5 ? -1 : 1, balcony: h(12) < 0.35,
    tank: h(13) < 0.3, sideWin, bill: h(14) < 0.14 ? Math.floor(h(15) * 8) : -1};
}
function fill(a: number, b: number, place: (u: number, w: number, i: number, n: number) => Bldg, out: Bldg[], seed: number) {
  const L = b - a, n = Math.max(1, Math.round(L / 8.4)), ws = Array.from({length: n}, (_, i) => 0.7 + 0.6 * hash(seed + i * 3.7)), sum = ws.reduce((s, v) => s + v, 0);
  let u = a; ws.forEach((wk, i) => { const w = (wk / sum) * L; out.push(place(u + w / 2, w, i, n)); u += w; });
}
export const BUILDINGS: Bldg[] = (() => {
  const o: Bldg[] = [];
  for (const side of [1, -1]) {
    const cz = side > 0 ? NEAR_F : FAR_F, ry = side > 0 ? 0 : Math.PI, sd = side > 0 ? 11 : 57;
    fill(-ROW_END, GAP[0], (u, w, i, n) => mk(u, cz, ry, w, i === n - 1 ? 1 : 0, sd + i * 5.1), o, sd);
    fill(GAP[1], ROW_END, (u, w, i) => mk(u, cz, ry, w, i === 0 ? -1 : 0, sd + 300 + i * 5.1), o, sd + 300);
  }
  for (const [z0, z1, sd] of [[-100, NEAR_F - DEPTH - 0.6, 701], [FAR_F + DEPTH + 0.6, 112, 801]]) {
    fill(z0, z1, (u, w, i) => mk(GAP[0], u, Math.PI / 2, w, 0, sd + i * 3.3, 0.45), o, sd);
    fill(z0, z1, (u, w, i) => mk(GAP[1], u, -Math.PI / 2, w, 0, sd + 50 + i * 3.3, 0.45), o, sd + 50);
  }
  return o;
})();
export const bH = (b: Bldg) => GF_H + (b.floors - 1) * FL_H + 0.7;

export type Tower = {cx: number; cz: number; w: number; d: number; h: number; col: string};
const TCOL = ['#e4ddd2', '#cfd6de', '#d9c8b8', '#c6cfc8', '#dedad2'];
export const TOWERS: Tower[] = (() => {
  const o: Tower[] = [];
  const add = (cx: number, cz: number, k: number, force = false) => {
    const w = 14 + 10 * hash(k * 3.1), d = 12 + 8 * hash(k * 5.3);
    if (!force && cx + w / 2 > GAP[0] - 2 && cx - w / 2 < GAP[1] + 2) return;
    o.push({cx, cz, w, d, h: 22 + 34 * hash(k * 7.7), col: TCOL[k % 5]});
  };
  for (let i = 0; i < 16; i++) {
    add(-150 + i * 20 + (hash(i) - 0.5) * 6, -34 - hash(i + 50) * 10, i);
    add(-140 + i * 20, -66 - hash(i + 70) * 14, i + 100);
    add(-150 + i * 20, 62 + hash(i + 30) * 10, i + 200);
    add(-140 + i * 20, 96 + hash(i + 90) * 14, i + 300);
  }
  for (const s of [-1, 1]) for (let j = 0; j < 3; j++) add(s * (128 + j * 6), -4 + j * 16, 400 + j + (s > 0 ? 10 : 0), true);
  add(30, -128, 501, true); add(30, 150, 502, true);
  return o;
})();

const xsStep = (start: number, step: number) => { const o: number[] = []; for (let x = start - step * 9; x <= ROW_END; x += step) if (x > -ROW_END && (x < GAP[0] - 0.8 || x > GAP[1] + 0.8)) o.push(x); return o; };
export const LAMP_HEAD_Y = 4.6;
export const KEY_LAMP: V3 = [-2.8, 0, 9.35];
export const LAMPS: V3[] = [...xsStep(-2.8, 14).map((x) => [x, 0, 9.35] as V3), ...xsStep(4.2, 14).map((x) => [x, 0, 22.65] as V3)];
export const TREES: V3[] = [...xsStep(9.5, 14).filter((x) => Math.abs(x) > 12).map((x) => [x, 0, 8.95] as V3), ...xsStep(-2.8, 14).map((x) => [x, 0, 23.05] as V3)];
export const SHELTER = {x0: 12.9, x1: 16.7, z0: 8.0, z1: 9.4};
export const BINS: V3[] = LAMPS.filter((_, i) => i % 2 === 0).map((l) => [l[0] + 0.8, 0, l[2] + (l[2] < 16 ? -0.1 : 0.1)] as V3);
export const HYDRANTS: V3[] = [[7.6, 0, 9.55], [-12.4, 0, 9.55], [19.6, 0, 22.45], [-20.4, 0, 22.45]];
export const BIKES = {x: -7.6, z: 9.0};
export const NEWS: V3[] = [[-5.3, 0, 9.35], [-4.75, 0, 9.35]];
export const BOLLARDS: V3[] = [[22.3, 0, 9.7], [37.7, 0, 9.7], [22.3, 0, 22.3], [37.7, 0, 22.3]];
export const TLIGHTS: V3[] = [[23.4, 0, 9.6], [36.6, 0, 9.6], [23.4, 0, 22.4], [36.6, 0, 22.4]];
export const CAFE: V3[] = [[-14.6, 0, 24.0], [-12.2, 0, 24.0]];
export const PLANTERS: V3[] = [[-9.4, 0, 3.55], [6.4, 0, 3.55], [-27, 0, 3.55], [-12.6, 0, 27.95], [8.6, 0, 27.95], [-40, 0, 27.95]];
export const CAR_COLS = ['#f2f2ee', '#c4c8ce', '#1c1d22', '#6b7078', '#22304a', '#8e1e1e', '#e8e8e4', '#8c9096', '#2d3e5a', '#b8bcc2'];
export const PARKED: {p: V3; ry: number; col: string}[] = [
  ...[-68, -61, -48, -41, -34, -20, -13, 47, 54, 61, 68].map((x, i) => ({p: [x, ROAD_Y, PARK_N] as V3, ry: Math.PI, col: CAR_COLS[i % 10]})),
  ...[-70, -63, -50, -43, -30, -23, -8, -1, 6, 13, 45, 52, 64].map((x, i) => ({p: [x, ROAD_Y, PARK_F] as V3, ry: 0, col: CAR_COLS[(i + 4) % 10]})),
];
export const VAN = {p: [-27, ROAD_Y, PARK_N] as V3, ry: Math.PI, col: '#f2f2ee'};
export const DELIVERY = {who: 'ext18', p: [-23.6, 0, 9.65] as V3, face: Math.PI};
export type Mover = {lane: 1 | -1; x0: number; v: number; col: string; taxi?: boolean; bus?: boolean};
export const MOVERS: Mover[] = [
  {lane: 1, x0: -60, v: 10.5, col: '#e8c23a', taxi: true}, {lane: 1, x0: 25, v: 10.5, col: '#c4c8ce'}, {lane: 1, x0: 95, v: 10.5, col: '#f2f2ee'},
  {lane: 1, x0: -140, v: 10.5, col: '#2f6f73', bus: true},
  {lane: -1, x0: -95, v: 9.5, col: '#22304a'}, {lane: -1, x0: -30, v: 9.5, col: '#1c1d22'},
];
export const moverX = (m: Mover, t: number) => { const span = 300, x = m.x0 + m.lane * m.v * t; return (((x + 150) % span) + span) % span - 150; };
export const brakeT = (t: number, tb: number | undefined, T = 1.8) => { if (tb === undefined || t <= tb) return t; const d = t - tb; return tb + (d < T ? d - (d * d) / (2 * T) : T / 2); };

export type Prop = 'phone' | 'coffee' | 'stick' | 'pram' | 'box' | 'sandwich';
export type Walker = {who: string; z: number; a: number; b: number; x0: number; dir: 1 | -1; v: number; expr: string; kind?: 'phone' | 'dog' | 'jog' | 'old' | 'shop' | 'mum' | 'kid'; prop?: Prop};
export const WALKERS: Walker[] = [
  {who: 'ext1', z: 4.25, a: -70, b: -14, x0: -30, dir: 1, v: 1.25, expr: 'neutral', prop: 'coffee'},
  // these three pass BEHIND the bench (x -3 .. -6 at the blackout, t = 10 s)
  {who: 'ext12', z: 4.75, a: -32, b: 6, x0: 4.5, dir: -1, v: 0.75, expr: 'tired', kind: 'old', prop: 'stick'},
  {who: 'ext8', z: 5.25, a: -40, b: -3, x0: -15.5, dir: 1, v: 1.05, expr: 'neutral', kind: 'phone', prop: 'phone'},
  {who: 'ext11', z: 5.75, a: -62, b: -8, x0: -50, dir: 1, v: 2.3, expr: 'happy', kind: 'jog'},
  {who: 'ext9', z: 6.25, a: -45, b: 8, x0: -18, dir: 1, v: 1.2, expr: 'happy', kind: 'dog'},
  {who: 'ext10', z: 4.25, a: 4, b: 40, x0: 20, dir: 1, v: 1.3, expr: 'smirk', kind: 'shop'},
  {who: 'ext2', z: 5.7, a: 16, b: 70, x0: 51.5, dir: -1, v: 1.15, expr: 'happy', kind: 'mum', prop: 'pram'},
  {who: 'ext6', z: 5.0, a: 16, b: 70, x0: 51.5, dir: -1, v: 1.15, expr: 'excited', kind: 'kid'},
  {who: 'ext3', z: 24.8, a: -70, b: 70, x0: -40, dir: 1, v: 1.3, expr: 'smirk', prop: 'coffee'},
  {who: 'ext13', z: 25.4, a: -50, b: 40, x0: 0, dir: 1, v: 1.1, expr: 'neutral', kind: 'shop'},
  {who: 'ext4', z: 26.0, a: -20, b: 70, x0: 22, dir: -1, v: 1.2, expr: 'neutral'},
  {who: 'ext14', z: 26.6, a: -40, b: 50, x0: 30, dir: -1, v: 1.35, expr: 'happy', kind: 'phone', prop: 'phone'},
  {who: 'ext5', z: 27.25, a: -70, b: -20, x0: -36, dir: -1, v: 1.2, expr: 'tired', prop: 'stick'},
];
export const walkerX = (w: Walker, t: number) => {
  const L = w.b - w.a, s = (w.x0 - w.a) + w.dir * w.v * t, u = ((s % (2 * L)) + 2 * L) % (2 * L);
  return w.a + (u < L ? u : 2 * L - u);
};
export const walkerDir = (w: Walker, t: number): 1 | -1 => { const L = w.b - w.a, s = (w.x0 - w.a) + w.dir * w.v * t, u = ((s % (2 * L)) + 2 * L) % (2 * L); return ((u < L ? 1 : -1) * w.dir) as 1 | -1; };
export const WAITER = {who: 'ext7', p: [14.6, 0, 8.75] as V3};
export const CHAT: {who: string; p: V3; face: number}[] = [{who: 'ext15', p: [-16.6, 0, 3.75], face: Math.PI / 2}, {who: 'ext16', p: [-15.9, 0, 3.75], face: -Math.PI / 2}];
export const SHOPKEEPER = {who: 'ext17', p: [18.0, 0, 3.6] as V3, out: [18.0, 0, 4.9] as V3};
export const DOG_OFF = {side: 0.42, ahead: 0.55};
export const CYCLE = {z: 12.75, x0: -60, v: 5.2, span: 130};
export const cycleX = (t: number) => (((CYCLE.x0 + CYCLE.v * t + 65) % CYCLE.span) + CYCLE.span) % CYCLE.span - 65;
export const PIGEONS: V3[] = [[-7.2, 0, 6.7], [-6.4, 0, 6.9], [-5.6, 0, 6.6], [-6.9, 0, 7.3], [3.6, 0, 6.6], [4.3, 0, 6.9], [5.1, 0, 6.5], [4.8, 0, 7.4]];
export const SPARROW_LAMPS: V3[] = [[-16.8, 0, 9.35], [11.2, 0, 9.35]];
export const BAG = {z: 9.6, x0: -22, v: 2.2};
export const STEAM: V3 = [-6, ROAD_Y, 13.6];

export function worldSolids(): Box[] {
  const o: Box[] = [];
  const rb = (cx: number, cz: number, ry: number, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, n: string) => {
    const c = Math.cos(ry), s = Math.sin(ry); let ax = 1e9, bx = -1e9, az = 1e9, bz = -1e9;
    for (const x of [x0, x1]) for (const z of [z0, z1]) { const wx = cx + x * c + z * s, wz = cz - x * s + z * c; ax = Math.min(ax, wx); bx = Math.max(bx, wx); az = Math.min(az, wz); bz = Math.max(bz, wz); }
    o.push([ax, bx, y0, y1, az, bz, n]);
  };
  const sq = (p: V3, r: number, h: number, n: string) => o.push([p[0] - r, p[0] + r, 0, h, p[2] - r, p[2] + r, n]);
  for (const b of BUILDINGS) rb(b.cx, b.cz, b.ry, -b.w / 2, b.w / 2, -DEPTH, 0, 0, bH(b), 'building');
  for (const t of TOWERS) o.push([t.cx - t.w / 2, t.cx + t.w / 2, 0, t.h, t.cz - t.d / 2, t.cz + t.d / 2, 'tower']);
  for (const l of LAMPS) sq(l, 0.17, LAMP_HEAD_Y + 0.5, 'lamp');
  for (const t of TREES) { sq(t, 0.65, 0.3, 'tree planter'); sq(t, 0.22, 3.2, 'tree trunk'); }
  for (const [b, n] of [[BENCH, 'bench'], [BENCH2, 'bench2']] as [V3, string][]) {
    o.push([b[0] - SEAT.hw - 0.04, b[0] + SEAT.hw + 0.04, 0, SEAT.top, b[2] + SEAT.z0, b[2] + SEAT.z1, n]);
    o.push([b[0] - SEAT.hw - 0.04, b[0] + SEAT.hw + 0.04, SEAT.top, SEAT.back, b[2] + SEAT.z0 - 0.09, b[2] + SEAT.z0 - 0.01, n + ' back']);
  }
  const S = SHELTER;
  for (const [x, z] of [[S.x0, S.z0], [S.x1, S.z0], [S.x0, S.z1], [S.x1, S.z1]]) o.push([x - 0.06, x + 0.06, 0, 2.6, z - 0.06, z + 0.06, 'shelter post']);
  o.push([S.x0, S.x1, 0.1, 2.4, S.z0 - 0.02, S.z0 + 0.06, 'shelter glass'], [S.x1 - 0.1, S.x1 + 0.1, 0.3, 2.25, S.z0, S.z1, 'shelter ad'], [S.x0 + 0.2, S.x1 - 0.2, 0, 0.5, S.z0 + 0.08, S.z0 + 0.48, 'shelter seat']);
  for (const c of PARKED) rb(c.p[0], c.p[2], c.ry, -2.3, 2.3, -0.93, 0.93, ROAD_Y, 1.7, 'parked car');
  rb(VAN.p[0], VAN.p[2], VAN.ry, -3.0, 3.0, -1.02, 1.02, ROAD_Y, 2.6, 'delivery van');
  for (const p of BINS) sq(p, 0.26, 0.95, 'bin');
  for (const p of HYDRANTS) sq(p, 0.16, 0.75, 'hydrant');
  o.push([BIKES.x - 0.7, BIKES.x + 0.7, 0, 1.0, BIKES.z - 0.4, BIKES.z + 0.4, 'bike rack']);
  for (const p of NEWS) sq(p, 0.26, 1.1, 'news box');
  for (const p of CAFE) o.push([p[0] - 0.9, p[0] + 0.9, 0, 0.95, p[2] - 0.6, p[2] + 0.5, 'cafe table']);
  for (const p of BOLLARDS) sq(p, 0.11, 0.9, 'bollard');
  for (const p of TLIGHTS) sq(p, 0.2, 3.6, 'traffic light');
  for (const p of PLANTERS) sq(p, 0.45, 0.55, 'planter');
  return o;
}
export const GROUND_AT = (x: number, z: number) => ((z > CURB_N && z < CURB_F) || (x > CROSS[0] && x < CROSS[1] && (z < NEAR_F || z > FAR_F)) ? ROAD_Y : 0);

// ---------------- v14 ORBIT diagram (P03 gravity / P08-P09 the string is cut) ----------------
/** orbit set far above the city: Sun (gone) at ORBIT_P, Earth on a circle of ORB_R in the xz plane */
export const ORBIT_P: V3 = [0, 700, 0], ORB_R = 30, ORB_W = 0.01, ORB_V = 0.3, EARTH_R_ORB = 1.4;
/** Earth on the orbit at time t (s); after `snap` (s) it leaves on the tangent at ORB_V units/s (straight line) */
export const orbEarth = (t: number, snap?: number): V3 => {
  const a = (tt: number) => 1.1 + ORB_W * tt, P = (tt: number): V3 => [ORBIT_P[0] + ORB_R * Math.cos(a(tt)), ORBIT_P[1], ORBIT_P[2] - ORB_R * Math.sin(a(tt))];
  if (snap === undefined || t <= snap) return P(t);
  const p = P(snap), th = a(snap), d = ORB_V * (t - snap);
  return [p[0] - Math.sin(th) * d, p[1], p[2] - Math.cos(th) * d];
};

// ---------------- v14 SPACE geometry as plain numbers (set.tsx draws it; takes.ts aims the camera with the same values) -------------
const n3 = (v: V3): V3 => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
const cr3 = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const SP_CAMDIR: V3 = [0.339, 0.139, 0.93], SP_RIGHT: V3 = [0.94, 0, -0.342];
export const SP_UP: V3 = n3(cr3(SP_CAMDIR, SP_RIGHT)).map((x) => -x) as V3;
const spDir = (right: number, up: number): V3 => n3([0, 1, 2].map((i) => -SP_CAMDIR[i] + SP_RIGHT[i] * Math.tan(right) + SP_UP[i] * Math.tan(up)) as V3);
export const SP_SUN: V3 = spDir(0.314, 0.157), SP_SUN_DIST = 95;
/** world position helpers: SPACE_P + a*SP_SUN + b*SP_RIGHT + c*SP_UP */
export const spAt = (a: number, b = 0, c = 0): V3 => [0, 1, 2].map((i) => SPACE_P[i] + a * SP_SUN[i] + b * SP_RIGHT[i] + c * SP_UP[i]) as V3;
export const SP_SUN_W: V3 = spAt(SP_SUN_DIST);
const md = spDir(-0.367, 0.175);
export const SP_MOON: V3 = [0, 1, 2].map((i) => SP_CAMDIR[i] * 3.3 + md[i] * 11) as V3;
export const SP_MOON_W: V3 = [0, 1, 2].map((i) => SPACE_P[i] + SP_MOON[i]) as V3;
