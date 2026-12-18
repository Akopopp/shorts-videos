// PATH: code/src/engine/core/viewTurn.ts   (REPLACES the old file - part 13b of the RC character redesign v2)
// VIEW TURN: a character's view (front / 3q / side / back), facing (dir) and - for the RC v2 turnaround renderer - its smoothed BODY
// FACING YAW and side-pose weight, decided from a short history of the staging itself (pure function of the frame, no state):
//   1. velocity = mean of the last VEL_MEAN frame-to-frame moves, 2. debounce = majority of the last DEBOUNCE decisions,
//   3. a change plays over TURN_F frames. The 2D card renderer now turns through the yaw (front -> 3/4 -> side -> 3/4 -> back), so `k`
//   (the old card squash) is only used by older renderers. Explicit stage views go through the same turn; '3q' = a fixed 45 deg turn.
// Only frames of the same shot count (a cut never turns).
import * as THREE from 'three';
import {shotAt, type V3} from './clock';
import {stage} from './staging';
import type {PersonP} from '../chars/rig';

export type View = 'front' | '3q' | 'side' | 'back';
export const TURN_F = 6;
export const TURN_MIN = 0.12;
export const VEL_MEAN = 3;
export const DEBOUNCE = 3;
export const MOVE_EPS = 0.0015;
export const SIDE_K = 0.6;
const HN = TURN_F + DEBOUNCE + VEL_MEAN + 2;

export type Facing = {view: View; dir: 1 | -1; k: number; move: number; yaw: number};

type Snap = {key: string; c: PersonP};
const SNAPS = new Map<string, Snap[]>();
const fk = (g: number) => (Math.round(g * 1000) / 1000).toFixed(3);
function snapsAt(g: number): Snap[] {
  const id = fk(g); const hit = SNAPS.get(id); if (hit) return hit;
  const ppl = stage(g).people, seen = new Map<string, number>();
  const out = ppl.map((c) => { const n = seen.get(c.who) ?? 0; seen.set(c.who, n + 1); return {key: c.who + '#' + n, c}; });
  SNAPS.set(id, out);
  if (SNAPS.size > 96) SNAPS.delete(SNAPS.keys().next().value as string);
  return out;
}
const sameP = (a: V3, b: V3) => Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6 && Math.abs(a[2] - b[2]) < 1e-6;
function history(c: PersonP, f: number): (PersonP | null)[] | null {
  let now: Snap[];
  try { now = snapsAt(f); } catch { return null; }
  const me = now.find((s) => s.c.who === c.who && sameP(s.c.p, c.p)) ?? now.find((s) => s.c.who === c.who);
  if (!me) return null;
  const shot = shotAt(f).name, h: (PersonP | null)[] = [];
  for (let k = 0; k < HN; k++) {
    const g = f - k;
    if (g < 0 || shotAt(g).name !== shot) { h.push(null); continue; }
    const s = snapsAt(g).find((q) => q.key === me.key);
    h.push(s ? s.c : null);
  }
  h[0] = c;
  return h;
}

type Dec = {view: View; dir: 1 | -1; moving: boolean; mx: number; mz: number; p: V3; explicit: boolean};
const camYaw = (cam: THREE.Vector3, p: V3) => Math.atan2(cam.x - p[0], cam.z - p[2]);
function rule(c: PersonP, mx: number, mz: number, cam: THREE.Vector3): Dec {
  const yaw = camYaw(cam, c.p), explicit = !!c.view && c.view !== 'auto';
  let view: View = explicit ? (c.view as View) : 'front', dir: 1 | -1 = c.dir ?? 1;
  const sp = Math.hypot(mx, mz), moving = sp > MOVE_EPS;
  if (moving) {
    const vx = (mx * Math.cos(yaw) - mz * Math.sin(yaw)) / sp, vz = (mx * Math.sin(yaw) + mz * Math.cos(yaw)) / sp;
    if (!explicit) view = Math.abs(vx) > SIDE_K ? 'side' : vz >= 0 ? 'front' : 'back';
    if (c.dir === undefined) dir = vx >= 0 ? 1 : -1;
  }
  if (view !== 'side' && view !== '3q' && c.dir === undefined) dir = 1;
  return {view, dir, moving, mx, mz, p: c.p, explicit};
}
function decide(h: (PersonP | null)[], k: number, cam: THREE.Vector3): Dec | null {
  const c = h[k]; if (!c) return null;
  let sx = 0, sz = 0, n = 0;
  for (let j = k; j < k + VEL_MEAN && j + 1 < h.length; j++) { const a = h[j], b = h[j + 1]; if (!a || !b) break; sx += a.p[0] - b.p[0]; sz += a.p[2] - b.p[2]; n++; }
  return rule(c, n ? sx / n : 0, n ? sz / n : 0, cam);
}
const keyOf = (d: Dec) => d.view + (d.view === 'side' || d.view === '3q' ? (d.dir > 0 ? '+' : '-') : '');
function debounced(h: (PersonP | null)[], k: number, cam: THREE.Vector3, memo: Map<number, Dec | null>): Dec | null {
  if (memo.has(k)) return memo.get(k)!;
  const ds: Dec[] = [];
  for (let j = k; j < k + DEBOUNCE; j++) { const d = decide(h, j, cam); if (d) ds.push(d); else break; }
  let out: Dec | null = ds[0] ?? null;
  if (ds.length > 1) {
    const cnt = new Map<string, number>(); for (const d of ds) cnt.set(keyOf(d), (cnt.get(keyOf(d)) ?? 0) + 1);
    let best = keyOf(ds[0]), bn = cnt.get(best)!;
    cnt.forEach((v, kk) => { if (v > bn) { best = kk; bn = v; } });
    out = ds.find((d) => keyOf(d) === best)!;
  }
  memo.set(k, out); return out;
}
const s5 = (t: number) => { t = Math.min(1, Math.max(0, t)); return t * t * t * (t * (t * 6 - 15) + 10); };
/** body facing yaw of one decision (world; facing vector = (sin yaw, 0, cos yaw)) */
function faceYaw(d: Dec, cam: THREE.Vector3): number {
  const cy = camYaw(cam, d.p);
  if (d.moving && !d.explicit) return Math.atan2(d.mx, d.mz);
  if (d.view === 'side') return cy + (d.dir > 0 ? Math.PI / 2 : -Math.PI / 2);
  if (d.view === '3q') return cy + (d.dir > 0 ? Math.PI / 4 : -Math.PI / 4);
  if (d.view === 'back') return cy + Math.PI;
  if (d.moving) return Math.atan2(d.mx, d.mz);
  return cy;
}
/** view / facing of a staged person at (old) frame f seen from cam. vel = this frame's velocity (fallback without history) */
export function facingTrack(c: PersonP, f: number, cam: THREE.Vector3, vel?: THREE.Vector3 | null): Facing {
  const h = history(c, f);
  if (!h) {
    const d = rule(c, vel ? vel.x : 0, vel ? vel.z : 0, cam);
    return {view: d.view, dir: d.dir, k: 1, move: d.view === 'side' || d.moving ? 1 : 0, yaw: faceYaw(d, cam)};
  }
  const memo = new Map<number, Dec | null>();
  const D0 = debounced(h, 0, cam, memo) ?? rule(c, 0, 0, cam);
  let view = D0.view, dir = D0.dir, k = 1;
  for (let j = 0; j < TURN_F; j++) {
    const a = debounced(h, j, cam, memo), b = debounced(h, j + 1, cam, memo);
    if (!a || !b) break;
    if (keyOf(a) !== keyOf(b)) { const t = (j + 1) / TURN_F, from = t < 0.5 ? b : a; view = from.view; dir = from.dir; k = Math.max(TURN_MIN, Math.abs(Math.cos(Math.PI * t))); break; }
  }
  const mv = (d: Dec | null) => (d ? (d.moving || d.view === 'side' ? 1 : 0) : null);
  let move = mv(D0) ?? 0;
  for (let j = 0; j < TURN_F; j++) {
    const a = mv(debounced(h, j, cam, memo)), b = mv(debounced(h, j + 1, cam, memo));
    if (a === null || b === null) break;
    if (a !== b) { move = b + (a - b) * s5((j + 1) / TURN_F); break; }
  }
  let sx = 0, sz = 0;
  for (let j = 0; j < TURN_F; j++) {
    const d = debounced(h, j, cam, memo); if (!d) break;
    const y = faceYaw(d, cam), w = TURN_F - j;
    sx += w * Math.sin(y); sz += w * Math.cos(y);
  }
  const yaw = Math.hypot(sx, sz) > 1e-6 ? Math.atan2(sx, sz) : faceYaw(D0, cam);
  return {view, dir, k, move, yaw};
}
export const clearViewTurnCache = () => SNAPS.clear();

