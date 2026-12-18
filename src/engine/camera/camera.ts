// PATH: code/src/engine/camera/camera.ts   (REPLACES the file - camera fix v2)
// CAMERA v5.1 - subject-driven framing in REAL (voice) time + the RICKS CLIPS camera language (see takes_api.ts / moves.ts).
// v5.1 (fix list v2):
//  G1  the camera is kept >= CAM_MARGIN (0.6 m) outside every solid AND every big prop of the current frame (police car, plane, ice
//      block - from stage().arctic3d), and above the terrain; camInsideAt(rt) reports a hard fail for the gates (CAM_INSIDE)
//  G2  subjectVisibleAt(rt, sub): share (0..1) of a subject's box points inside the 9:16 safe area (top 10 %, bottom 20 %, right 12 %)
//      for the gates (SUBJECT_VISIBLE >= 0.7)
//  G4  a foreground pass lasts at most 0.4 s
import * as THREE from 'three';

const D2R = Math.PI / 180;
import {shotAt, cl, type V3, TOTAL, oldF, realOf, span, shotEndReal, T, SHOT_REAL, END_REAL} from '../core/clock';
import {stage, velocities} from '../core/staging';
import {computePose, PersonP} from '../chars/rig';
import * as RIG from '../chars/rig';
import {SK, LOOKS, CART_K} from '../chars/charparts';
import {facingTrack} from '../core/viewTurn';
import {TAKES, PROPS, KICKS, WHIPS, FLASHES} from '@story/takes';
import * as SOLMOD from '@story/solids';
import * as TKMOD from '@story/takes';
/** frame aspect: a story may export ASPECT from its takes.ts (9/16 for Shorts); default 16/9 (06_sun wide) */
export const ASPECT: number = (TKMOD as unknown as {ASPECT?: number}).ASPECT ?? 16 / 9;
import {SAFE_AREA, SAFE_DEFAULT, type Size, type Setup, type Move, type Take, type FgKind} from './takes_api';
export type {Size, Setup, Move, Take};
export {TAKES, PROPS, KICKS, WHIPS, FLASHES, oldF, realOf, span, shotEndReal, T};
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const UPW = V(0, 1, 0);

// ---------------- world limits for the camera (story solids + big props + terrain) ----------------
type Box = [number, number, number, number, number, number, string];
const SM = SOLMOD as unknown as {CAMERA_SOLIDS?: Box[]; SOLIDS?: Box[]; GROUND?: (x: number, z: number) => number};
const CAM_BOXES: Box[] = (SM.CAMERA_SOLIDS ?? SM.SOLIDS ?? []).filter((b) => b[3] - b[2] > 0.3);
const GROUND = SM.GROUND ?? (() => 0);
/** minimum distance of the camera from any solid / big prop (m). v29: a story may export CAM_MARGIN from its solids.ts (an aisle with
 *  macro inserts uses ~0.04: the camera may come close to a prop, never inside it); default 0.6 as before */
export const CAM_MARGIN: number = (SM as unknown as {CAM_MARGIN?: number}).CAM_MARGIN ?? 0.6;
/** axis-aligned box of a footprint (half length hx along the prop's own x, half width hz) rotated by ry, at p, height h */
const rotBox = (p: V3, ry: number, hx: number, hz: number, y0: number, h: number, name: string): Box => {
  const c = Math.abs(Math.cos(ry)), s = Math.abs(Math.sin(ry)), ex = hx * c + hz * s, ez = hx * s + hz * c;
  return [p[0] - ex, p[0] + ex, p[1] + y0, p[1] + y0 + h, p[2] - ez, p[2] + ez, name];
};
/** boxes of the big props staged at old frame f (police car, plane while parked / rolling, ice block incl. lying, stretcher) */
export function propBoxes(f: number): Box[] {
  const st = stage(f) as unknown as {arctic3d?: {kind: string; p: V3; ry?: number | 'cam'; tip?: number; tipDir?: number; path?: {f0: number}}[]};
  const out: Box[] = [];
  for (const a of st.arctic3d ?? []) {
    const ry = typeof a.ry === 'number' ? a.ry : 0;
    if (a.kind === 'policeCar') out.push(rotBox(a.p, ry, 2.55, 1.1, 0, 2.0, 'police car'));
    else if (a.kind === 'propPlane' && (!a.path || f < a.path.f0)) out.push(rotBox(a.p, ry, 3.7, 4.7, 0, 2.6, 'plane'));
    else if (a.kind === 'iceBlock') out.push((a.tip ?? 0) > 0.3 ? [a.p[0] - 2.1, a.p[0] + 2.1, a.p[1], a.p[1] + 1.0, a.p[2] - 0.8, a.p[2] + 0.8, 'ice block'] : [a.p[0] - 0.55, a.p[0] + 0.55, a.p[1], a.p[1] + 2.1, a.p[2] - 0.5, a.p[2] + 0.5, 'ice block']);
    else if (a.kind === 'stretcher') out.push(rotBox(a.p, ry, 1.1, 0.4, 0, 1.0, 'stretcher'));
  }
  return out;
}
const inside = (q: THREE.Vector3, b: Box, m: number) => !(q.x < b[0] - m || q.x > b[1] + m || q.y < b[2] - m || q.y > b[3] + m || q.z < b[4] - m || q.z > b[5] + m);
/** push a camera position out of every solid / prop (+margin) and above the terrain */
export function keepOut(p: THREE.Vector3, minH = 0.35, extra: Box[] = []): THREE.Vector3 {
  const q = p.clone(), m = CAM_MARGIN, all = extra.length ? [...CAM_BOXES, ...extra] : CAM_BOXES;
  for (let it = 0; it < 4; it++) for (const b of all) {
    if (!inside(q, b, m)) continue;
    const d = [q.x - (b[0] - m), b[1] + m - q.x, q.y - (b[2] - m), b[3] + m - q.y, q.z - (b[4] - m), b[5] + m - q.z], i = d.indexOf(Math.min(...d));
    if (i === 0) q.x = b[0] - m; else if (i === 1) q.x = b[1] + m; else if (i === 2) q.y = Math.max(0.2, b[2] - m); else if (i === 3) q.y = b[3] + m; else if (i === 4) q.z = b[4] - m; else q.z = b[5] + m;
  }
  let g = GROUND(q.x, q.z); for (const [dx, dz] of [[0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]]) g = Math.max(g, GROUND(q.x + dx, q.z + dz));
  if (q.y < g + minH) q.y = g + minH;
  return q;
}

const HAT_TOP: Record<string, number> = {fedora: 0.34, boater: 0.3, cloche: 0.33, cap: 0.29, beanie: 0.3, tophat: 0.48, bowler: 0.33, cowboy: 0.38, miner: 0.34, ushanka: 0.33, hood: 0.36, police: 0.3, pilot: 0.32};
const HAT_W: Record<string, number> = {fedora: 1.4, boater: 1.32, cloche: 1.2, cap: 1.15, beanie: 1.1, tophat: 1.16, bowler: 1.14, cowboy: 1.6, miner: 1.26, ushanka: 1.2, hood: 1.34, police: 1.2, pilot: 1.12};
export type CharPts = {head: THREE.Vector3; top: THREE.Vector3; chin: THREE.Vector3; cheekL: THREE.Vector3; cheekR: THREE.Vector3; eyes: THREE.Vector3; mouth: THREE.Vector3;
  shoulders: THREE.Vector3; hips: THREE.Vector3; feet: THREE.Vector3; footL: THREE.Vector3; footR: THREE.Vector3; handL: THREE.Vector3; handR: THREE.Vector3; basket?: THREE.Vector3; rx: number};
export function viewOf(c: PersonP, cam: THREE.Vector3, vel?: THREE.Vector3 | null, f?: number) {
  const yaw = Math.atan2(cam.x - c.p[0], cam.z - c.p[2]);
  if (f !== undefined) { const ft = facingTrack(c, f, cam, vel ?? null); return {yaw, view: ft.view, dir: ft.dir, k: ft.k}; }
  let view = (c.view && c.view !== 'auto' ? c.view : 'front') as 'front' | 'side' | 'back', dir = c.dir ?? 1;
  const sp = vel ? Math.hypot(vel.x, vel.z) : 0;
  if (vel && sp > 0.0015) {
    const vx = (vel.x * Math.cos(yaw) - vel.z * Math.sin(yaw)) / sp, vz = (vel.x * Math.sin(yaw) + vel.z * Math.cos(yaw)) / sp;
    if (!c.view || c.view === 'auto') view = Math.abs(vx) > 0.6 ? 'side' : vz >= 0 ? 'front' : 'back';
    if (c.dir === undefined) dir = vx >= 0 ? 1 : -1;
  }
  if (view !== 'side' && c.dir === undefined) dir = 1;
  return {yaw, view, dir, k: 1};
}
type Pts3D = (c: PersonP, f: number, cam: THREE.Vector3, vel?: THREE.Vector3 | null) => CharPts;
const PTS3D: Pts3D | undefined = (RIG as unknown as {charPts3d?: Pts3D}).charPts3d;
export function charPts(c: PersonP, f: number, cam: THREE.Vector3, vel?: THREE.Vector3 | null): CharPts {
  if (PTS3D) return PTS3D(c, f, cam, vel);
  const L = LOOKS[c.who], S = L.scale ?? 1, hk = L.headK ?? 1;
  const {yaw, view, dir, k: turnK} = viewOf(c, cam, vel, f);
  const p = computePose(c, f, view as any, dir, cam), side = view === 'side', sg = side ? 1 : -1;
  const drop = (l: number[]) => SK.T * (1 - l[3]) * Math.cos(l[0]) + SK.S * Math.cos(l[0] + l[1]) + SK.FH;
  const hipY = Math.max(drop(p.lL), drop(p.lR)) + p.y, tr = -p.lean + p.tilt;
  const rot = (x: number, y: number, a: number): [number, number] => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  const add = (a: [number, number], b: [number, number]): [number, number] => [a[0] + b[0], a[1] + b[1]];
  const to: [number, number] = [p.x, hipY];
  const neck = add(to, rot(0, SK.NECK * p.tsy + p.sh * 0.6 + p.hy, tr)), ha = tr + p.hd;
  const head = add(neck, rot(0, SK.HC * hk, ha)), rx = SK.RX * hk, ry = SK.RY * hk;
  const hp = (x: number, y: number) => add(head, rot(x, y, ha));
  const hat = L.hat, hairTop = L.hairStyle === 'bun' ? ry + 0.09 * hk : ry + 0.02;
  const topL = hat ? Math.max(hairTop, (HAT_TOP[hat] ?? 0.32) * hk + p.hat) : hairTop, wHalf = rx * Math.max(1.08, hat ? (HAT_W[hat] ?? 1.2) : 1);
  const turn = side ? 1.15 : p.turn, shx = side ? [-0.025, 0.02] : [-SK.SX, SK.SX];
  const arm = (a: number[], s: number, x: number, st: number) => {
    const sh = add(to, rot(x, SK.SY * p.tsy + p.sh, tr)); let ang = tr + s * a[0];
    const el = add(sh, rot(0, -SK.UA * st, ang)); ang += s * a[1];
    const wr = add(el, rot(0, -SK.FA * st, ang)); ang += s * a[2];
    return add(wr, rot(0, -0.035, ang));
  };
  const hR = arm(p.aR, 1, shx[1], p.stR), hL = arm(p.aL, sg, shx[0], p.stL);
  const right = V(Math.cos(yaw), 0, -Math.sin(yaw)), sx = (dir * S * turnK) / Math.sqrt(p.sq), sy = S * p.sq;
  const W = (q: [number, number]) => V(c.p[0], c.p[1], c.p[2]).addScaledVector(right, q[0] * sx).add(V(0, q[1] * sy, 0));
  return {head: W(head), top: W(hp(0, topL)), chin: W(hp(0, -ry - 0.01)), cheekL: W(hp(-wHalf, 0)), cheekR: W(hp(wHalf, 0)),
    eyes: W(hp(turn * 0.12 * hk, 0.01)), mouth: W(hp(turn * 0.12 * hk, -0.105 * hk)), shoulders: W(add(to, rot(0, SK.SY, tr))), hips: W(to), feet: V(c.p[0], c.p[1], c.p[2]),
    footL: W([-0.1, 0]), footR: W([0.1, 0]), handL: W(hL), handR: W(hR), basket: c.basket ? W([hR[0], hR[1] - 0.34]) : undefined, rx: wHalf * S};
}

export const propBox = (k: string, arg: string): [V3, V3] => { const [p, r] = k === 'prop' ? PROPS[arg] : [arg.split(',').slice(0, 3).map(Number) as V3, +arg.split(',')[3]];
  return [p, typeof r === 'number' ? [r, r, r] : r]; };
type Sample = {pts: THREE.Vector3[]; anchor: THREE.Vector3; head?: CharPts; nChar: number};
const cartBox = (c: {p: V3; ry?: number; sc?: number}) => { const r = c.ry ?? 0, o: THREE.Vector3[] = [], k = (c.sc ?? 1) * CART_K;
  for (const x of [-0.33 * k, 0.33 * k]) for (const z of [-0.24 * k, 0.24 * k]) for (const y of [0, 1.05 * k]) o.push(V(c.p[0] + x * Math.cos(r) + z * Math.sin(r), y, c.p[2] - x * Math.sin(r) + z * Math.cos(r)));
  return o; };
export function findPerson(st: ReturnType<typeof stage>, who: string) { return st.people.findIndex((p) => p.who === who); }
function sampleAt(sub: string[], size: Size, f: number, cam: THREE.Vector3): Sample {
  const st = stage(f), vel = velocities(f, st), pts: THREE.Vector3[] = []; const anchor = V(0, 0, 0); let na = 0, head: CharPts | undefined, nChar = 0;
  const big = size === 'FS' || size === 'WS' || size === 'EWS', mid = size === 'MS';
  for (const s of sub) {
    const [k, arg] = s.includes(':') ? s.split(':') : ['char', s];
    if (k === 'char' || k === 'hand' || k === 'arms') {
      const i = findPerson(st, arg); if (i < 0) continue;
      const q = charPts(st.people[i], f, cam, vel[i]);
      { const rc = q.head.clone().sub(cam).cross(UPW); if (q.cheekR.clone().sub(q.cheekL).dot(rc) < 0) { const t = q.cheekL; q.cheekL = q.cheekR; q.cheekR = t; } }
      if (k === 'hand') { pts.push(q.handR.clone().add(V(0, 0.08, 0)), q.handR.clone().add(V(0, -0.06, 0))); if (q.basket) pts.push(q.basket.clone().add(V(0.17, 0, 0)), q.basket.clone().add(V(-0.17, -0.02, 0)));
        const c = q.basket ? q.handR.clone().lerp(q.basket, 0.5) : q.handR; anchor.add(c); na++; continue; }
      nChar++; if (!head) head = q;
      pts.push(q.top.clone().add(V(0, 0.06, 0)), q.chin, q.cheekL, q.cheekR);   // v5.1: 6 cm headroom above the hat / hair top
      if (k === 'arms') { const S = LOOKS[st.people[i].who].scale ?? 1, r = q.cheekR.clone().sub(q.cheekL).setY(0).normalize();
        pts.push(q.top.clone().addScaledVector(r, 0.55 * S).add(V(0, 0.2 * S, 0)), q.top.clone().addScaledVector(r, -0.55 * S).add(V(0, 0.2 * S, 0)), q.hips.clone().addScaledVector(r, 0.46 * S), q.hips.clone().addScaledVector(r, -0.46 * S)); }
      if (mid && sub.length > 1) pts.push(q.hips);
      if (big) { const S = LOOKS[st.people[i].who].scale ?? 1, r = V(q.cheekR.x - q.cheekL.x, 0, q.cheekR.z - q.cheekL.z).normalize().multiplyScalar(0.3 * S);
        pts.push(q.feet.clone().add(r), q.feet.clone().sub(r), q.hips.clone().add(r), q.hips.clone().sub(r)); }
      anchor.add(q.head); na++;
    } else if (k === 'car') { const c = (st as any).cars?.[+arg]; if (!c) continue; const r = c.ry ?? 0;
      for (const x of [-2.1, 2.1]) for (const z of [-0.9, 0.9]) for (const y of [0, 1.66]) pts.push(V(c.p[0] + x * Math.cos(r) + z * Math.sin(r), c.p[1] + y, c.p[2] - x * Math.sin(r) + z * Math.cos(r)));
      anchor.add(V(c.p[0], c.p[1] + 0.9, c.p[2])); na++;
    } else if (k === 'meter') { const c = (st as any).meters?.[+arg]; if (!c) continue;
      for (const y of [0, 1.45]) for (const d of [-0.14, 0.14]) pts.push(V(c.p[0] + d, y, c.p[2]), V(c.p[0], y, c.p[2] + d));
      anchor.add(V(c.p[0], 1.0, c.p[2])); na++;
    } else if (k === 'cart') { const c = (st as any).carts?.[+arg]; if (!c) continue; pts.push(...cartBox(c)); anchor.add(V(c.p[0], 0.55 * (c.sc ?? 1) * CART_K, c.p[2])); na++; }
    else { const [p, h] = propBox(k, arg);
      for (const d of [[h[0], 0, 0], [-h[0], 0, 0], [0, h[1], 0], [0, -h[1], 0], [0, 0, h[2]], [0, 0, -h[2]]]) pts.push(V(p[0] + d[0], p[1] + d[1], p[2] + d[2]));
      anchor.add(V(...p)); na++; }
  }
  if (na) anchor.multiplyScalar(1 / na);
  return {pts, anchor, head, nChar};
}

type Rect = [number, number, number, number];
const SINGLE: Partial<Record<Size, [number, number]>> = {ECU: [1.0, 0.95], CU: [0.8, 0.85], MCU: [0.6, 0.8], MS: [0.46, 0.76]};
const RECT_SINGLE_BIG: Partial<Record<Size, Rect>> = {FS: [-0.8, 0.8, -0.8, 0.7], WS: [-0.5, 0.5, -0.62, 0.1], EWS: [-0.3, 0.3, -0.5, -0.1]};
const RECT_GROUP: Record<Size, Rect> = {ECU: [-0.95, 0.95, -0.45, 0.85], CU: [-0.86, 0.86, -0.5, 0.8], MCU: [-0.76, 0.76, -0.45, 0.78], MS: [-0.66, 0.66, -0.6, 0.74],
  FS: [-0.8, 0.8, -0.82, 0.72], WS: [-0.48, 0.48, -0.6, 0.3], EWS: [-0.3, 0.3, -0.45, 0.15]};
const SX0 = -1 + 2 * SAFE_AREA.left, SX1 = 1 - 2 * SAFE_AREA.right, SY0 = -1 + 2 * SAFE_AREA.bottom, SY1 = 1 - 2 * SAFE_AREA.top;
const safeMap = (r: Rect): Rect => { const mx = (x: number) => SX0 + ((x + 1) / 2) * (SX1 - SX0), my = (y: number) => SY0 + ((y + 1) / 2) * (SY1 - SY0); return [mx(r[0]), mx(r[1]), my(r[2]), my(r[3])]; };
function rectFor(size: Size, single: boolean, k: number, sx = 0, sy = 0, safe = false): Rect {
  let out: Rect;
  if (single && SINGLE[size]) { const [hw, top] = SINGLE[size]!; out = [-hw * k + sx, hw * k + sx, top - 6 + sy, top + sy]; }
  else { const r = (single && RECT_SINGLE_BIG[size]) || RECT_GROUP[size];
    const cx = (r[0] + r[1]) / 2 + sx, cy = (r[2] + r[3]) / 2 + sy, hx = (r[1] - r[0]) / 2 * k, hy = (r[3] - r[2]) / 2 * k; out = [cx - hx, cx + hx, cy - hy, cy + hy]; }
  return safe ? safeMap(out) : out;
}
const ARMS: Partial<Record<Size, Rect>> = {CU: [-0.97, 0.97, -1.2, 0.9], MCU: [-0.96, 0.96, -1.0, 0.86], MS: [-0.9, 0.9, -0.66, 0.84], FS: [-0.7, 0.7, -0.35, 0.82]};
function rectArms(size: Size, k: number, sx = 0, sy = 0, safe = false): Rect {
  const r = ARMS[size] ?? RECT_GROUP[size], cx = (r[0] + r[1]) / 2 + sx, cy = (r[2] + r[3]) / 2 + sy, hx = (r[1] - r[0]) / 2 * k, hy = (r[3] - r[2]) / 2 * k;
  const out: Rect = [cx - hx, cx + hx, cy - hy, cy + hy]; return safe ? safeMap(out) : out;
}
export type Basis = {fwd: THREE.Vector3; right: THREE.Vector3; up: THREE.Vector3};
export const basis = (az: number, el: number): Basis => {
  const u = V(Math.sin(az * D2R) * Math.cos(el * D2R), Math.sin(el * D2R), Math.cos(az * D2R) * Math.cos(el * D2R));
  const fwd = u.clone().negate(); let right = fwd.clone().cross(UPW); if (right.lengthSq() < 1e-8) right = V(Math.cos(az * D2R), 0, -Math.sin(az * D2R)); right.normalize();
  return {fwd, right, up: right.clone().cross(fwd)};
};
export function solveFit(pts: THREE.Vector3[], anchor: THREE.Vector3, B: Basis, fov: number, r: Rect, alignTop = false) {
  const Tt = Math.tan(fov * D2R / 2), a = pts.map((p) => { const d = p.clone().sub(anchor); return [d.dot(B.right), d.dot(B.up), d.dot(B.fwd)]; });
  const zmin = Math.min(...a.map((q) => q[2])), zmean = a.reduce((s, q) => s + q[2], 0) / a.length;
  let d = 3, ox = 0, oy = 0;
  for (let it = 0; it < 14; it++) {
    d = Math.max(d, 0.25 - zmin);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const q of a) { const z = q[2] + d, nx = (q[0] - ox) / (z * Tt * ASPECT), ny = (q[1] - oy) / (z * Tt); x0 = Math.min(x0, nx); x1 = Math.max(x1, nx); y0 = Math.min(y0, ny); y1 = Math.max(y1, ny); }
    const s = Math.max((x1 - x0) / (r[1] - r[0]), (y1 - y0) / (r[3] - r[2])), zc = zmean + d;
    ox += ((x0 + x1) / 2 - (r[0] + r[1]) / 2) * zc * Tt * ASPECT; oy += (alignTop ? y1 - r[3] : (y0 + y1) / 2 - (r[2] + r[3]) / 2) * zc * Tt;
    d = (zc * s) - zmean;
  }
  d = Math.max(d, 0.25 - zmin);
  return {C: anchor.clone().addScaledVector(B.fwd, -d).addScaledVector(B.right, ox).addScaledVector(B.up, oy), d};
}

export const CREEP = 2.5, ARC_DRIFT = 5;
const WH = 3 / 30;
const whipAmt = (rt: number) => { for (const w of WHIPS) { const d = rt - w.t;
  if (d >= -WH && d < 0) { const u = (d + WH + 1 / 30) / WH; return {ang: w.s * 0.6 * u * u, blur: 10 * u * u}; }
  if (d >= 0 && d < WH) { const u = 1 - (d + 1 / 30) / WH; return {ang: -w.s * 0.6 * u * u, blur: 10 * u * u}; } } return {ang: 0, blur: 0}; };
export const inWhip = (rt: number) => WHIPS.some((w) => rt >= w.t - WH - 1e-6 && rt < w.t + WH);
export const flashAt = (rt: number) => { for (const x of FLASHES) { const d = Math.floor((rt - x.t) * 30 + 1e-6); if (d >= 0 && d < 4) return x.a * [1, 0.55, 0.25, 0.08][d]; } return 0; };

const DOF: Record<Size, number> = {ECU: 30, CU: 28, MCU: 22, MS: 17, FS: 12, WS: 7, EWS: 3};
type EaseK = Setup['ease'] | 'ref' | 'drop';
const easeF = (k: EaseK, u: number) => { u = cl(u); if (k === 'ref') u = Math.pow(u, 0.8); if (k === 'drop') return 1 - Math.pow(1 - u, 2.6);
  return k === 'lin' ? u : k === 'out' ? 1 - (1 - u) * (1 - u) : k === 'in' ? u * u : u * u * (3 - 2 * u); };
const snapE = (u: number, os: number) => { u = cl(u); if (u < 0.6) { const t = u / 0.6; return (1 + os) * (1 - Math.pow(1 - t, 3)); } const t = (u - 0.6) / 0.4; return 1 + os * (1 - t * t * (3 - 2 * t)); };
export type Cam = {p: THREE.Vector3; l: THREE.Vector3; fov: number; roll: number; yaw: number; pitch: number; blur: number; key: string; focus: number; cInf: number; setup: Setup; shot: string; anchor: THREE.Vector3;
  fg?: {kind: FgKind; side: 1 | -1; u: number}};
const safeOf = (s: Setup) => s.safe ?? SAFE_DEFAULT.on;
const t0Of = (t: Take) => (SHOT_REAL[t.name] !== undefined && Math.abs(SHOT_REAL[t.name] - t.keys[0].at) < 1e-6 ? span(t.name)[0] : t.keys[0].at);
const TK = TAKES.map((t, i) => ({...t, t0: t0Of(t), t1: i + 1 < TAKES.length ? t0Of(TAKES[i + 1]) : END_REAL + 1 / 30,
  ks: t.keys.map((k, j) => { const ts = j === 0 ? t0Of(t) : k.at - (k.lead ?? 0.15); return {s: j === 0 ? k : {settle: [0, 0.01] as [number, number], ...k}, ts, te: j === 0 ? ts : ts + (k.dur ?? (k.move === 'whip' ? 0.3 : k.move === 'snap' ? 0.17 : 0.8))}; })}));
const takeAt = (rt: number) => { let i = 0; while (i + 1 < TK.length && TK[i + 1].t0 <= rt + 1e-6) i++; return TK[i]; };
export function takeState(rt: number) {
  const tk = takeAt(rt); let j = 0; while (j + 1 < tk.ks.length && tk.ks[j + 1].ts <= rt + 1e-6) j++;
  const moving = j > 0 && rt < tk.ks[j].te, u = moving ? (rt - tk.ks[j].ts) / Math.max(1e-3, tk.ks[j].te - tk.ks[j].ts) : 1;
  return {tk, j, moving, u};
}
export function setupAt(rt: number) {
  const {tk, j, moving} = takeState(rt), k = tk.ks[j];
  return {shot: tk.name, k: j, s: k.s, t0: k.ts, t1: j + 1 < tk.ks.length ? tk.ks[j + 1].ts : tk.t1, moving};
}
export const CUTS = TK.slice(1).map((t) => t.t0);
export const WHIP_EDITS = TK.flatMap((t) => t.ks.filter((k) => k.s.move === 'whip').map((k) => (k.ts + k.te) / 2));
function smoothed(s: Setup, rt: number, shot: string, cam: THREE.Vector3): Sample {
  const [a, b] = span(shot), h = Math.max(0, Math.round((s.track ?? 10) / 2)), W = Array.from({length: 2 * h + 1}, (_, j) => h + 1 - Math.abs(j - h));
  const ok = (q: Sample) => q.pts.length > 0 && q.nChar + (s.sub.some((x) => x.includes(':')) ? 1 : 0) >= 1;
  let out: Sample | null = null, ws = 0, n0 = -1;
  W.forEach((w, j) => { const t = cl(rt + (j - h) * (2 / 30), a, b), q = sampleAt(s.sub, s.size, oldF(t), cam);
    if (!ok(q)) return;
    if (!out) { out = {pts: q.pts.map((p) => p.clone().multiplyScalar(w)), anchor: q.anchor.clone().multiplyScalar(w), head: q.head, nChar: q.nChar}; n0 = q.pts.length; ws = w; return; }
    if (q.pts.length !== n0) return;
    q.pts.forEach((p, i) => out!.pts[i].addScaledVector(p, w)); out.anchor.addScaledVector(q.anchor, w); ws += w; });
  if (!out) {
    for (let d = 1 / 30; d < 2; d += 1 / 30) for (const t of [rt + d, rt - d]) { if (t < 0 || t > END_REAL) continue; const q = sampleAt(s.sub, s.size, oldF(t), cam); if (ok(q)) return q; }
    return sampleAt(s.sub, s.size, oldF(rt), cam); }
  const o = out as Sample; o.pts.forEach((p) => p.multiplyScalar(1 / ws)); o.anchor.multiplyScalar(1 / ws); return o;
}
function headingAz(s: Setup, rt: number, side: number): number {
  const a = sampleAt(s.sub, s.size, oldF(Math.max(0, rt - 0.2)), V(0, 2, 10)).anchor, b = sampleAt(s.sub, s.size, oldF(rt + 0.2), V(0, 2, 10)).anchor;
  const dx = b.x - a.x, dz = b.z - a.z; if (Math.hypot(dx, dz) < 1e-3) return s.az;
  const m = V(dx, 0, dz).normalize(), sv = V(-m.z, 0, m.x).multiplyScalar(side), off = sv.addScaledVector(m, s.follow?.ahead ?? 0.5).normalize();
  return Math.atan2(off.x, off.z) / D2R;
}
function frameAt(s: Setup, rt: number, u: number, lt: number, shot: string) {
  const e = easeF(s.ease, u), eh = easeF('io', u);
  let az0 = s.az, el0 = s.el;
  if (s.follow) { az0 = headingAz(s, rt, s.follow.side); el0 = Math.atan2(s.follow.h, s.follow.dist) / D2R; }
  const az = az0 + (s.arc ?? (s.pan || s.orbit || s.spin || s.follow ? 0 : ARC_DRIFT * (Math.round(s.at * 7) % 2 ? 1 : -1))) * e + (s.orbit ?? 0) * eh + (s.spin ?? 0) * u;
  const el = el0 + (s.crane ?? 0) * e, fov = s.fov + ((s.fov1 ?? s.fov) - s.fov) * e;
  const st = s.settle ?? [0.06, 0.45], ks = 1 - st[0] * (1 - easeF('out', lt / Math.max(0.01, st[1])));
  const k = (1 + Math.min(0.2, ((s.push ?? 1.05) - 1) * (s.sub[0].startsWith('arms:') ? 1 : CREEP)) * e) * ks;
  const B = basis(az, el);
  const smp0 = sampleAt(s.sub, s.size, oldF(rt), V(0, 0, 0)), guess0 = smp0.pts.length ? smp0.anchor : null;
  const smp = smoothed(s, rt, shot, guess0 ? guess0.clone().addScaledVector(B.fwd, -3) : V(0, 1, 12));
  const arms = s.sub.length === 1 && s.sub[0].startsWith('arms:');
  const single = smp.nChar === 1 && s.sub.length === 1 && !arms;
  const r = arms ? rectArms(s.size, k, s.sx ?? 0, s.sy ?? 0, safeOf(s)) : rectFor(s.size, single, k, s.sx ?? 0, s.sy ?? 0, safeOf(s));
  const {C} = solveFit(smp.pts, smp.anchor, B, fov, r, single && !!SINGLE[s.size]);
  return {C, B, fov, anchor: smp.anchor, el, az};
}
const cache = new Map<string, ReturnType<typeof frameAt>>();
export const clearCamCache = () => cache.clear();
type Solved = {p: THREE.Vector3; fwd: THREE.Vector3; fov: number; anchor: THREE.Vector3; az: number; el: number};
function along(pts: V3[], e: number): THREE.Vector3 {
  const n = pts.length - 1; if (n <= 0) return V(...pts[0]);
  const x = cl(e) * n, i = Math.min(n - 1, Math.floor(x)), t = x - i, P = (k: number) => V(...pts[Math.max(0, Math.min(n, k))]);
  const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2), t2 = t * t, t3 = t2 * t;
  return p1.clone().multiplyScalar(2).add(p2.clone().sub(p0).multiplyScalar(t)).add(p0.clone().multiplyScalar(2).sub(p1.clone().multiplyScalar(5)).add(p2.clone().multiplyScalar(4)).sub(p3).multiplyScalar(t2))
    .add(p1.clone().multiplyScalar(3).sub(p0).sub(p2.clone().multiplyScalar(3)).add(p3).multiplyScalar(t3)).multiplyScalar(0.5);
}
function heldAt(tk: (typeof TK)[number], j: number, rt: number): Solved {
  const k = tk.ks[j], s = k.s, t1 = j + 1 < tk.ks.length ? tk.ks[j + 1].ts : tk.t1, shot = shotAt(oldF(rt)).name;
  const u = (rt - k.ts) / Math.max(1 / 30, t1 - k.ts), lt = rt - k.ts;
  if (s.path) {
    const e = easeF(s.path.ease ?? 'io', u), p = along(s.path.p, e), l = along(s.path.l, e), fwd = l.clone().sub(p).normalize();
    const fa = s.path.fov, fv = fa && fa.length > 1 ? (() => { const x = cl(e) * (fa.length - 1), i = Math.min(fa.length - 2, Math.floor(x)); return fa[i] + (fa[i + 1] - fa[i]) * (x - i); })() : s.fov + ((s.fov1 ?? s.fov) - s.fov) * e;
    return {p, fwd, fov: fv, anchor: l, az: Math.atan2(-fwd.x, -fwd.z) / D2R, el: Math.asin(cl(-fwd.y, -1, 1)) / D2R};
  }
  let F = frameAt(s, rt, u, lt, shot);
  let p = F.C.clone(), fwd = F.B.fwd.clone();
  if (s.pan) {
    const key = tk.name + j; let F0 = cache.get(key); if (!F0) { F0 = frameAt(s, k.ts, 0, 0, shotAt(oldF(k.ts)).name); cache.set(key, F0); }
    const look0 = F0.C.clone().addScaledVector(F0.B.fwd, F0.anchor.clone().sub(F0.C).dot(F0.B.fwd));
    p = F0.C.clone(); fwd = F.anchor.clone().add(look0.sub(F0.anchor)).sub(p).normalize();
    const dS = F.C.distanceTo(F.anchor), dP = p.distanceTo(F.anchor);
    F = {...F, fov: 2 * Math.atan(Math.tan(F.fov * D2R / 2) * dS / dP) / D2R};
  }
  const aim = p.clone().addScaledVector(fwd, Math.max(0.3, F.anchor.clone().sub(p).dot(fwd)));
  return {p, fwd, fov: F.fov, anchor: aim, az: F.az, el: F.el};
}
const angLerp = (a: number, b: number, e: number) => { const d = ((b - a) % 360 + 540) % 360 - 180; return a + d * e; };
const dirOf = (az: number, el: number) => basis(az, el).fwd;
function solvedAt(rt: number): Solved & {u: number; moving: boolean; move?: Move; j: number} {
  const {tk, j, moving, u} = takeState(rt);
  const B = heldAt(tk, j, rt);
  if (!moving) return {...B, u: 1, moving, j};
  const A = heldAt(tk, j - 1, rt), s = tk.ks[j].s, mv = s.move ?? 'arc', e = easeF('ref', u);
  const lerpV = (a: THREE.Vector3, b: THREE.Vector3, t: number) => a.clone().lerp(b, t);
  const dA = A.p.distanceTo(A.anchor), dB = B.p.distanceTo(B.anchor);
  if (mv === 'arc' || mv === 'pullpush') {
    const az = angLerp(A.az, B.az, e), el = A.el + (B.el - A.el) * e, fwd0 = dirOf(az, el);
    const fA = A.fwd.clone().sub(dirOf(A.az, A.el)), fB = B.fwd.clone().sub(dirOf(B.az, B.el));
    const fwd = fwd0.add(fA.multiplyScalar(1 - e)).add(fB.multiplyScalar(e)).normalize();
    let d = Math.exp(Math.log(dA) + (Math.log(dB) - Math.log(dA)) * e);
    if (mv === 'pullpush') d *= 1 + (s.bump ?? 0.5) * Math.sin(Math.PI * e);
    const aim = lerpV(A.anchor, B.anchor, e);
    return {p: aim.clone().addScaledVector(fwd, -d), fwd, fov: A.fov + (B.fov - A.fov) * e, anchor: aim, az, el, u, moving, move: mv, j};
  }
  if (mv === 'snap') {
    const es = snapE(u, s.snap ?? 0.06), p = lerpV(A.p, B.p, es), aim = lerpV(A.anchor, B.anchor, Math.min(1, es)), fwd = aim.clone().sub(p).normalize();
    return {p, fwd, fov: A.fov + (B.fov - A.fov) * Math.min(1, es), anchor: aim, az: angLerp(A.az, B.az, Math.min(1, es)), el: A.el + (B.el - A.el) * Math.min(1, es), u, moving, move: mv, j};
  }
  if (mv === 'crane') {
    const ec = easeF('io', u), p = lerpV(A.p, B.p, ec).add(V(0, Math.sin(Math.PI * ec) * 0.25 * Math.max(dA, dB), 0)), aim = lerpV(A.anchor, B.anchor, ec), fwd = aim.clone().sub(p).normalize();
    return {p, fwd, fov: A.fov + (B.fov - A.fov) * ec, anchor: aim, az: angLerp(A.az, B.az, ec), el: A.el + (B.el - A.el) * ec, u, moving, move: mv, j};
  }
  const ea = mv === 'dolly' ? e : easeF('ref', u / 0.7), ep = mv === 'dolly' ? e : easeF('io', (u - 0.35) / 0.65);
  const p = lerpV(A.p, B.p, ep), aim = lerpV(A.anchor, B.anchor, ea), fwd = aim.clone().sub(p).normalize();
  return {p, fwd, fov: A.fov + (B.fov - A.fov) * ep, anchor: aim, az: angLerp(A.az, B.az, ea), el: A.el + (B.el - A.el) * ea, u, moving, move: mv, j};
}
const hsh = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const vn = (t: number, seed: number) => { const i = Math.floor(t), f = t - i, a = hsh(i + seed * 17.3), b = hsh(i + 1 + seed * 17.3); return a + (b - a) * f * f * (3 - 2 * f) - 0.5; };
export function camAt(rt: number): Cam {
  const {tk, j, moving, u} = takeState(rt), s = tk.ks[j].s;
  const n = moving ? (s.smooth ?? 5) : Math.min(s.smooth ?? 5, (j + 1 < tk.ks.length && (tk.ks[j + 1].s.move === 'whip' || tk.ks[j + 1].s.move === 'snap')) ? 2 : 5);
  const p = V(0, 0, 0), fwd = V(0, 0, 0), anchor = V(0, 0, 0); let fovS = 0, ws = 0;
  for (let q = -n; q <= n; q++) { const t = cl(rt + q / 30, tk.t0, tk.t1 - 1 / 30), w = n + 1 - Math.abs(q), z = solvedAt(t);
    p.addScaledVector(z.p, w); fwd.addScaledVector(z.fwd, w); fovS += z.fov * w; anchor.addScaledVector(z.anchor, w); ws += w; }
  p.multiplyScalar(1 / ws); fwd.normalize(); anchor.multiplyScalar(1 / ws);
  const pc = keepOut(p, s.minH ?? 0.35, propBoxes(oldF(rt))), fwdC = pc.distanceTo(p) > 1e-4 ? anchor.clone().sub(pc).normalize() : fwd;
  const F = {fov: fovS / ws, anchor};
  const l = pc.clone().addScaledVector(fwdC, 10);
  const roll = ((s.roll ?? 0) + ((s.roll1 ?? s.roll ?? 0) - (s.roll ?? 0)) * easeF(s.ease, moving ? 0 : cl((rt - tk.ks[j].ts) / 1.2))) * D2R;
  let yaw = 0.0009 * Math.sin(rt * 2 * Math.PI / 5.3), pitch = 0.0007 * Math.sin(rt * 2 * Math.PI / 6.1 + 1), fz = 1;
  const Tt = Math.tan(F.fov * D2R / 2);
  for (const q of KICKS) { const d = (rt - q.t) * 30; if (d < 0 || d > 9) continue; const dec = Math.exp(-d / 2.6);
    pitch += Math.sin(d * 2.3) * q.a * (8 / 960) * Tt * dec; yaw += Math.sin(d * 1.9 + 1) * q.a * (4 / 960) * Tt * dec; fz *= 1 - q.z * dec; }
  if (s.shake) { const d = rt - tk.ks[j].ts, dec = Math.exp(-d / 0.35) * s.shake; yaw += 0.012 * dec * vn(rt * 22, 1); pitch += 0.012 * dec * vn(rt * 25, 2); }
  const w = whipAmt(rt); yaw += w.ang;
  const mb = moving && s.move === 'whip' ? (s.blur ?? 9) * Math.sin(Math.PI * u) ** 2 : 0;
  const focus = Math.max(0.3, F.anchor.clone().sub(pc).dot(fwdC));
  const prev = tk.ks[Math.max(0, j - 1)].s, cInf = moving ? (prev.dof ?? DOF[prev.size]) + ((s.dof ?? DOF[s.size]) - (prev.dof ?? DOF[prev.size])) * easeF('ref', u) : (s.dof ?? DOF[s.size]);
  let fg: Cam['fg'];
  if (s.fg) { const t0 = tk.ks[j].ts, [a, b0] = s.fg.t ?? [t0, t0 + 0.4], b = Math.min(b0, a + 0.4), uu = (rt - a) / Math.max(0.05, b - a);
    if (uu >= 0 && uu <= 1) fg = {kind: s.fg.kind, side: s.fg.side ?? 1, u: uu}; }
  return {p: pc, l, fov: F.fov * fz, roll, yaw, pitch, blur: Math.max(w.blur, mb), key: tk.name + j + (moving ? '~' : ''), focus, cInf, setup: s, shot: tk.name, anchor: F.anchor, fg};
}
export function applyCam(camera: THREE.PerspectiveCamera, c: Cam) {
  camera.position.copy(c.p); camera.up.set(0, 1, 0); camera.lookAt(c.l); camera.rotateZ(c.roll); camera.rotateY(c.yaw); camera.rotateX(c.pitch);
  camera.fov = c.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
}

// ---------------- gate helpers ----------------
/** G1: the solid / prop the camera is inside at real time rt (no margin), or null */
export function camInsideAt(rt: number): string | null {
  const c = camAt(rt), all = [...CAM_BOXES, ...propBoxes(oldF(rt))];
  for (const b of all) if (inside(c.p, b, 0)) return b[6];
  if (c.p.y < GROUND(c.p.x, c.p.z) + 0.05) return 'ground';
  return null;
}
const _gc = new THREE.PerspectiveCamera(38, ASPECT, 0.05, 450);
/** G2: share (0..1) of the subject's box points inside the safe area (top 10 %, bottom 20 %, right 12 %) at real time rt */
export function subjectVisibleAt(rt: number, sub: string[]): number {
  const c = camAt(rt); applyCam(_gc, c); _gc.aspect = ASPECT; _gc.updateProjectionMatrix();
  const smp = sampleAt(sub, 'FS', oldF(rt), c.p); if (!smp.pts.length) return 0;
  let n = 0; const y0 = -1 + 2 * 0.2, y1 = 1 - 2 * 0.1, x1 = 1 - 2 * SAFE_AREA.right;
  for (const p of smp.pts) { const q = p.clone().project(_gc); if (q.z < 1 && q.x >= -1 && q.x <= x1 && q.y >= y0 && q.y <= y1) n++; }
  return n / smp.pts.length;
}
export {TOTAL};
export const SETUPS: Record<string, Setup[]> = Object.fromEntries(TAKES.map((t) => [t.name, t.keys]));

