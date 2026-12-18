// PATH: code/src/engine/kits/arctic/arcticData.ts   (REPLACES the file - camera fix v3)
// Longyearbyen layout (pure data, no three / React) -> used by the kit (render), stage.ts (placing people / props) and the checkers.
// Valley runs along x. Main street: z -4.5..4.5 (tyre tracks), x -110..130. House rows on stilts face the street: north row centre z -10.5,
// second row z -22; south row z 10.5, second row z 22. Church on the north slope (x 38, z -27). Cemetery on the edge of town (x -58, z -28).
// Airstrip south-east (x 70..150, z 34). Mountains rise from |z| ~ 38 and close the valley at |x| ~ 170 (groundH).
// Snow drifts (snowBump) only outside the town floor, so everybody in town stands on y = 0.
// v3: the cut-away cross-section block stands at the west end of the street [-80,0,-1] (cut face toward +z at z 0.2): west of both
// house rows (south row starts at x -74, north row at x -68), so nothing stands between the block and a camera in front of its face.
export type V3 = [number, number, number];
export type House = {x: number; z: number; w: number; d: number; h: number; col: string; trim: string; roof: string; face: 1 | -1; stilt: number; seed: number; chim: boolean};
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const STREET = {x0: -110, x1: 130, z0: -4.5, z1: 4.5};
export const HOUSE_COLS = ['#b8342a', '#e0a83a', '#2f8a86', '#3a6ab0', '#d86a2a', '#7a9a3a', '#c84a5a', '#3a8ab0'];
export const ROOF_COLS = ['#2e3440', '#3a2e34', '#5a2a24', '#2e3a44'];
const ROWS: {z: number; face: 1 | -1; x0: number; x1: number; step: number}[] = [
  {z: -10.5, face: 1, x0: -64, x1: 72, step: 11}, {z: 10.5, face: -1, x0: -70, x1: 66, step: 11},
  {z: -22.5, face: 1, x0: -44, x1: 30, step: 12.5}, {z: 22.5, face: -1, x0: -60, x1: 60, step: 12},
];
export const HOUSES: House[] = (() => {
  const out: House[] = []; let n = 0;
  for (const r of ROWS) for (let x = r.x0; x <= r.x1; x += r.step) {
    n++; const h1 = hash(n * 3.1), h2 = hash(n * 5.7), h3 = hash(n * 7.9);
    if (r.z < -20 && x > 26 && x < 50) continue;
    out.push({x: x + (h1 - 0.5) * 2.2, z: r.z + (h2 - 0.5) * 1.2, w: 7 + h1 * 1.6, d: 6 + h2 * 1.2, h: 3.0 + h3 * 0.7,
      col: HOUSE_COLS[n % HOUSE_COLS.length], trim: '#f2eee4', roof: ROOF_COLS[n % ROOF_COLS.length], face: r.face, stilt: 0.95 + h3 * 0.2, seed: n, chim: h2 > 0.3});
  }
  return out;
})();
export const LAMPS: V3[] = Array.from({length: 18}, (_, i) => [-96 + i * 12.5, 0, i % 2 ? 5.4 : -5.4] as V3);
export const LAMP_BULB_Y = 4.6;
export const POLES: V3[] = Array.from({length: 16}, (_, i) => [-90 + i * 13, 0, 16.2] as V3);
export const SNOWMOBILES: {p: V3; ry: number; col: string}[] = [
  {p: [-6, 0, -6.6], ry: 0.2, col: '#c8342a'}, {p: [-3.2, 0, -6.9], ry: -0.15, col: '#2a5aa8'}, {p: [14, 0, 6.6], ry: Math.PI + 0.1, col: '#e0a83a'},
  {p: [31, 0, -6.5], ry: 0.4, col: '#2a2a32'}, {p: [-27, 0, 6.8], ry: Math.PI - 0.3, col: '#2f8a86'},
];
export const CHURCH = {x: 38, z: -27, ry: 0};
export const CEMETERY = {x: -58, z: -30, w: 16, d: 11};
export const GATE: V3 = [CEMETERY.x, 0, CEMETERY.z + CEMETERY.d / 2];
export const CROSSES: {x: number; z: number; lean: number; roll: number; sink: number; s: number}[] = (() => {
  const o: {x: number; z: number; lean: number; roll: number; sink: number; s: number}[] = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const n = i * 7 + j * 13 + 2;
    o.push({x: CEMETERY.x - 6 + i * 4 + (hash(n) - 0.5) * 1.2, z: CEMETERY.z - 3.5 + j * 3 + (hash(n + 1) - 0.5) * 0.8, lean: (hash(n + 2) - 0.5) * 0.3, roll: (hash(n + 3) - 0.5) * 0.25, sink: 0.15 + hash(n + 4) * 0.35, s: 0.85 + hash(n + 5) * 0.3}); }
  return o;
})();
export const AIRSTRIP = {x0: 70, x1: 160, z: 36, w: 14};
export const PLANE_PARK: V3 = [86, 0, 30];
export const HANGAR = {x: 100, z: 26, w: 14, d: 10, h: 6};
export const TOWN_SIGN: {p: V3; ry: number} = {p: [-92, 0, 6.5], ry: Math.PI * 0.15};
export const WARN_SIGN: {p: V3; ry: number} = {p: [-100, 0, -6.2], ry: Math.PI * 0.05};
/** the cut-away ground block: west end of the main street, clear of both house rows, cut face toward +z */
export const XSECTION = {p: [-80, 0, -1] as V3, ry: 0};
export const CHIMNEYS: V3[] = HOUSES.filter((h) => h.chim).map((h) => [h.x + h.w * 0.22, h.stilt + 0.2 + h.h + h.d * 0.36 + 0.9, h.z - h.face * h.d * 0.1] as V3);

const vnoise = (x: number, z: number) => {
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, s = (t: number) => t * t * (3 - 2 * t);
  const h = (a: number, b: number) => hash(a * 57.3 + b * 131.7);
  const a = h(xi, zi), b = h(xi + 1, zi), c = h(xi, zi + 1), d = h(xi + 1, zi + 1);
  return a + (b - a) * s(xf) + (c - a) * s(zf) + (a - b - c + d) * s(xf) * s(zf);
};
const ridged = (x: number, z: number) => { let v = 0, a = 0.5, f = 1; for (let o = 0; o < 4; o++) { v += a * (1 - Math.abs(vnoise(x * f, z * f) * 2 - 1)); f *= 2.1; a *= 0.5; } return v; };
const sst = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function groundH(x: number, z: number): number {
  const m = Math.max(sst(38, 120, Math.abs(z) + (vnoise(x * 0.01, 3) - 0.5) * 18), sst(165, 280, Math.abs(x)));
  if (m <= 0) return 0;
  const peaks = 95 * (0.55 + 0.45 * vnoise(x * 0.012, z * 0.012)) + 38 * ridged(x * 0.02, z * 0.02);
  return m * m * peaks;
}
export const TOWN_FLOOR = {x0: -125, x1: 170, z0: -36, z1: 45};
export function snowBump(x: number, z: number): number {
  const F = TOWN_FLOOR, out = Math.max(F.x0 - x, x - F.x1, F.z0 - z, z - F.z1);
  if (out <= 0) return 0;
  return 0.18 * (vnoise(x * 0.25, z * 0.25) - 0.5) * sst(0, 6, out);
}

export type Box = [number, number, number, number, number, number, string];
export function arcticSolids(): Box[] {
  const o: Box[] = [];
  for (const h of HOUSES) {
    const top = h.stilt + 0.2 + h.h + h.d * 0.36;
    o.push([h.x - h.w / 2, h.x + h.w / 2, h.stilt, top, h.z - h.d / 2, h.z + h.d / 2, 'house']);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) o.push([h.x + sx * (h.w / 2 - 0.2) - 0.12, h.x + sx * (h.w / 2 - 0.2) + 0.12, 0, h.stilt, h.z + sz * (h.d / 2 - 0.2) - 0.12, h.z + sz * (h.d / 2 - 0.2) + 0.12, 'stilt']);
    const sz = h.z + h.face * (h.d / 2 + 1.0); o.push([h.x - 0.7, h.x + 0.7, 0, h.stilt, Math.min(sz, h.z + h.face * h.d / 2), Math.max(sz, h.z + h.face * h.d / 2), 'steps']);
  }
  for (const l of LAMPS) o.push([l[0] - 0.12, l[0] + 0.12, 0, 5, l[2] - 0.12, l[2] + 0.12, 'lamp']);
  for (const p of POLES) o.push([p[0] - 0.15, p[0] + 0.15, 0, 8.5, p[2] - 0.15, p[2] + 0.15, 'power pole']);
  for (const s of SNOWMOBILES) o.push([s.p[0] - 1.4, s.p[0] + 1.4, 0, 1.1, s.p[2] - 0.6, s.p[2] + 0.6, 'snowmobile']);
  o.push([CHURCH.x - 5, CHURCH.x + 5, 0, 16, CHURCH.z - 7, CHURCH.z + 7, 'church']);
  const C = CEMETERY;
  o.push([C.x - C.w / 2, C.x - 1.2, 0, 1.1, C.z + C.d / 2 - 0.1, C.z + C.d / 2 + 0.1, 'cemetery fence'], [C.x + 1.2, C.x + C.w / 2, 0, 1.1, C.z + C.d / 2 - 0.1, C.z + C.d / 2 + 0.1, 'cemetery fence'],
    [C.x - C.w / 2, C.x + C.w / 2, 0, 1.1, C.z - C.d / 2 - 0.1, C.z - C.d / 2 + 0.1, 'cemetery fence'], [C.x - C.w / 2 - 0.1, C.x - C.w / 2 + 0.1, 0, 1.1, C.z - C.d / 2, C.z + C.d / 2, 'cemetery fence'],
    [C.x + C.w / 2 - 0.1, C.x + C.w / 2 + 0.1, 0, 1.1, C.z - C.d / 2, C.z + C.d / 2, 'cemetery fence'], [GATE[0] - 1.2, GATE[0] + 1.2, 0, 2.2, GATE[2] - 0.15, GATE[2] + 0.15, 'cemetery gate']);
  for (const c of CROSSES) o.push([c.x - 0.3, c.x + 0.3, 0, 1.1, c.z - 0.1, c.z + 0.1, 'cross']);
  o.push([HANGAR.x - HANGAR.w / 2, HANGAR.x + HANGAR.w / 2, 0, HANGAR.h, HANGAR.z - HANGAR.d / 2, HANGAR.z + HANGAR.d / 2, 'hangar']);
  o.push([PLANE_PARK[0] - 4.5, PLANE_PARK[0] + 4.5, 0, 2.6, PLANE_PARK[2] - 4, PLANE_PARK[2] + 4, 'plane']);
  o.push([TOWN_SIGN.p[0] - 1.6, TOWN_SIGN.p[0] + 1.6, 0, 2.6, TOWN_SIGN.p[2] - 0.3, TOWN_SIGN.p[2] + 0.3, 'town sign'], [WARN_SIGN.p[0] - 0.6, WARN_SIGN.p[0] + 0.6, 0, 2.6, WARN_SIGN.p[2] - 0.2, WARN_SIGN.p[2] + 0.2, 'warning sign']);
  return o;
}
export const LIGHT_SOURCES: V3[] = [
  ...LAMPS.map((l) => [l[0], LAMP_BULB_Y - 0.25, l[2]] as V3),
  ...HOUSES.filter((h) => Math.abs(h.z) < 15).map((h) => [h.x, h.stilt + 1.6, h.z + h.face * (h.d / 2 + 1.2)] as V3),
];

