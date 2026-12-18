// 27_ring acting core (claude-animated-shorts rules): every channel is keyed to a frame, eased in / out, held still between
// beats (no idle loops), anticipation before each strike, arms with bent elbows and overlap, expression swaps in 2 frames
// with a blink on every swap, auto blinks every 0.5-2.3 s (4 frames: half / shut / shut / half), eye darts during holds.
// The engine perf track is fed a fresh 3-key window every frame (the rig reads f, f-1, f-2 for the arm overlap).
import {SK} from '../../engine/chars/charparts';
import type {PerfKey, Arm} from '../../engine/chars/rig';

export type Ease = 'io' | 'snap' | 'os' | 'lin' | 'in';
export type Ch = Partial<Omit<PerfKey, 'f' | 'tr' | 'ease' | 'sync'>>;
/** a beat: at frame f the channels in `s` arrive, after a transition of d frames (default 6) */
export type Beat = {f: number; d?: number; e?: Ease; s: Ch};
export const B = (f: number, d: number, e: Ease, s: Ch): Beat => ({f, d, e, s});

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const s5 = (t: number) => { t = cl(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const easeF = (e: Ease, u: number) => {
  u = cl(u);
  if (e === 'lin') return u;
  if (e === 'snap') return 1 - Math.pow(1 - u, 3);
  if (e === 'in') return u * u * u;
  if (e === 'os') { const pk = 0.72, os = 0.12; return u < pk ? (1 + os) * s5(u / pk) : 1 + os * (1 - s5((u - pk) / (1 - pk))); }
  return s5(u);
};

/** arm IK: hand target (x outward from the body centre on the arm's own side, y up from the hip), rig units; bend +1 = elbow out/down */
export function H(tx: number, ty: number, wrist = 0, bend: 1 | -1 = 1): Arm {
  const sx = SK.SX, sy = SK.SY, L1 = SK.UA, L2 = SK.FA, dx = tx - sx, dy = ty - sy, d = cl(Math.hypot(dx, dy), Math.abs(L1 - L2) + 1e-3, L1 + L2 - 1e-3);
  const base0 = Math.atan2(dx, -dy), A = Math.acos(cl((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), Bq = Math.acos(cl((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
  return [base0 + bend * A, -bend * (Math.PI - Bq), wrist];
}
export const REST: Arm = [0.12, 0.1, 0];

const NUMS = ['es', 'uL', 'uR', 'dL', 'dR', 'tL', 'tR', 'bhL', 'bhR', 'baL', 'baR', 'bc', 'brow', 'mt', 'ms', 'ck', 'look', 'ly', 'hd', 'nod', 'turn', 'hy',
  'stL', 'stR', 'lean', 'tilt', 'y', 'sq', 'tsy', 'sh', 'shx', 'hx', 'x', 'hat'] as const;
const DISC = ['mouth', 'vis', 'hL', 'hR'] as const;

export class Track {
  beats: Beat[];
  idx = new Map<string, Beat[]>();
  faceSwaps: number[] = [];
  constructor(beats: Beat[]) {
    this.beats = [...beats].sort((a, b) => a.f - b.f);
    for (const b of this.beats) for (const k of Object.keys(b.s)) { if (!this.idx.has(k)) this.idx.set(k, []); this.idx.get(k)!.push(b); }
    // expression swaps = beats that change the mouth or the eye size (a blink rides on each)
    const m = this.idx.get('mouth') ?? []; for (let i = 1; i < m.length; i++) if (m[i].s.mouth !== m[i - 1].s.mouth) this.faceSwaps.push(m[i].f - Math.round((m[i].d ?? 2) / 2));
  }
  num(ch: string, f: number): number | undefined {
    const L = this.idx.get(ch); if (!L) return undefined;
    let prev: Beat | undefined, next: Beat | undefined;
    for (const b of L) { if (b.f <= f) prev = b; else { next = b; break; } }
    const v = (b: Beat) => (b.s as Record<string, number>)[ch];
    if (!prev) return v(next!);
    if (!next) return v(prev);
    const d = Math.max(1, next.d ?? 6), st = next.f - d;
    return f <= st ? v(prev) : v(prev) + (v(next) - v(prev)) * easeF(next.e ?? 'io', (f - st) / d);
  }
  arm(ch: 'aL' | 'aR', f: number): Arm | undefined {
    const L = this.idx.get(ch); if (!L) return undefined;
    let prev: Beat | undefined, next: Beat | undefined;
    for (const b of L) { if (b.f <= f) prev = b; else { next = b; break; } }
    const v = (b: Beat) => b.s[ch] as Arm;
    if (!prev) return v(next!);
    if (!next) return v(prev);
    const d = Math.max(1, next.d ?? 6), st = next.f - d;
    if (f <= st) return v(prev);
    const e = easeF(next.e ?? 'io', (f - st) / d), a = v(prev), b = v(next);
    return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e];
  }
  disc(ch: string, f: number): unknown {
    const L = this.idx.get(ch); if (!L) return undefined;
    let prev: Beat | undefined, next: Beat | undefined;
    for (const b of L) { if (b.f <= f) prev = b; else { next = b; break; } }
    const v = (b: Beat) => (b.s as Record<string, unknown>)[ch];
    if (!prev) return v(next!);
    if (!next) return v(prev);
    const d = Math.max(1, next.d ?? 6);
    return f >= next.f - d / 2 ? v(next) : v(prev);
  }
}

/** blink curve: 4 frames half / shut / shut / half */
const BLINK = [0.55, 1, 1, 0.55];
export function blinkAt(f: number, seed: number, extra: number[], f0: number, f1: number): number {
  for (const b of extra) { const t = f - b; if (t >= 0 && t < 4) return BLINK[t]; }
  // auto blinks every 0.5-2.3 s (15-69 frames), deterministic per seed
  let t = f0 + Math.floor(hash(seed) * 30), i = 0;
  while (t <= f && i < 400) { const dt = f - t; if (dt >= 0 && dt < 4) return BLINK[dt]; t += 15 + Math.floor(hash(seed * 3.1 + i * 7.7) * 55); i++; }
  return f1 >= 0 ? 0 : 0;
}

/** eye darts during a hold: a quick 3-frame move to a side, held 4-9 frames, back in 3 (every ~1.2-2.8 s) */
export function dartAt(f: number, seed: number): number {
  const per = 36 + Math.floor(hash(seed * 1.7) * 48), cyc = Math.floor((f + seed * 13) / per), ph = f + seed * 13 - cyc * per;
  const hold = 4 + Math.floor(hash(cyc * 2.3 + seed) * 6), side = hash(cyc * 5.1 + seed) > 0.5 ? 1 : -1, amp = 0.18 + 0.14 * hash(cyc * 9.7 + seed);
  const env = ph < 3 ? s5(ph / 3) : ph < 3 + hold ? 1 : ph < 6 + hold ? 1 - s5((ph - 3 - hold) / 3) : 0;
  return side * amp * env;
}

export type Life = {seed: number; darts?: (f: number) => number; blinkOff?: (f: number) => boolean; noArms?: (f: number) => boolean};
/** full channel sample of a track at frame f, with auto blinks + darts */
export function sample(tr: Track, f: number, life: Life): Ch {
  const o: Record<string, unknown> = {};
  for (const ch of NUMS) { const v = tr.num(ch, f); if (v !== undefined) o[ch] = v; }
  for (const ch of DISC) { const v = tr.disc(ch, f); if (v !== undefined) o[ch] = v; }
  if (!(life.noArms && life.noArms(f))) for (const ch of ['aL', 'aR'] as const) { const v = tr.arm(ch, f); if (v) o[ch] = v; }
  const dart = (life.darts ? life.darts(f) : 1) * dartAt(f, life.seed);
  o.look = ((o.look as number) ?? 0) + dart;
  const k = life.blinkOff && life.blinkOff(f) ? 0 : blinkAt(f, life.seed, tr.faceSwaps, 0, 0);
  if (k > 0) for (const s of ['L', 'R']) { const u = (o['u' + s] as number) ?? 0, d = (o['d' + s] as number) ?? 0; if (u + d < 1) o['u' + s] = u + (1 - u - d) * k; }
  return o as Ch;
}
/** the 3-key perf window the rig needs at frame f */
export function perfWindow(tr: Track, f: number, life: Life): PerfKey[] {
  return [f - 2, f - 1, f].map((ff) => ({f: ff, tr: 1, ease: 'lin' as const, ...sample(tr, ff, life)}));
}

/** piecewise eased path [frame, x, z] (each leg eased in/out unless 'lin' legs) */
export type PK = [number, number, number, Ease?];
export function pathXZ(keys: PK[], f: number): [number, number] {
  if (f <= keys[0][0]) return [keys[0][1], keys[0][2]];
  for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) { const [a, x0, z0] = keys[i - 1], [b, x1, z1, e] = keys[i], u = easeF(e ?? 'io', (f - a) / (b - a));
    return [x0 + (x1 - x0) * u, z0 + (z1 - z0) * u]; }
  const k = keys[keys.length - 1]; return [k[1], k[2]];
}
/** scalar keyed curve [frame, value, ease?] */
export type SK1 = [number, number, Ease?];
export function curve(keys: SK1[], f: number): number {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) { const [a, v0] = keys[i - 1], [b, v1, e] = keys[i]; return v0 + (v1 - v0) * easeF(e ?? 'io', (f - a) / (b - a)); }
  return keys[keys.length - 1][1];
}
export const sm = (a: number, b: number, x: number) => s5((x - a) / (b - a));
