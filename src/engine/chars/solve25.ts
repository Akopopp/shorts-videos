// PATH: code/src/engine/chars/solve25.ts   (REPLACES v11 - v12)  -> copy the SAME file to code/src/engine/chars_full/solve25.ts
// 2.5D TURNAROUND SOLVER: planar pose -> 3D -> body yaw -> card joints; 3D cart grips; charPts3d for the camera framing.
// v3 caches. v8 world facing (`face`). v9 seated knee, depth push, sit-down, foot tap. v10 side hips one point, seated feet apart.
// v11 seated path for every `sit` person, [sit] log.
// v12 (06_sun test round 4):
//  - E1 READABLE SEATED LEGS FROM EVERY CAMERA: from near-front cameras a forward thigh points at the lens and vanishes behind
//    the body. Seated legs now never turn more than ~37 deg towards the camera (cartoon cheat: knees angle to one side), so the
//    thigh across the seat, the knee corner and the vertical shin always read. The single-hose fallback control point is set so
//    even an OLD rig draws a rounded knee THROUGH the knee point.
//  - E10 ARMS: cross / selfhug / think arms are now solved in REAL 3D (shoulder -> elbow -> wrist at the chest / chin, IK with an
//    outward elbow), then projected like the rest of the body -> both hands stay on the front of the chest from front, 3/4 and side;
//    they go behind the body only when the camera is truly behind (cos(beta) < -0.3). No arm floating beside the body.
//  - SOLVE25_VERSION: the rig prints it once - if the render log does not show "solve25 v12" the render uses an old copy.
import * as THREE from 'three';
import {SK, LOOKS, CART_K, hatTop, HAIR_VOL, wrapPi, type View, type HandK} from './charparts';
import {PX, type Pose, type PersonP, ARM_ELASTIC, LEG_ELASTIC, ARM_DRAG, ARM_DRAG_MAX, HEAD_YAW_K, HEAD_YAW_MAX, HEAD_NOD_K, GAZE3_K, GAZE3_MAX} from './pose';
import {computePose, shiftP} from './pose_acts';
import {facingTrack} from '../core/viewTurn';

export const SOLVE25_VERSION = 'v12';
const {cl, legDrop} = PX;
type P2 = [number, number];
type L4 = [number, number, number, number];
type V = [number, number, number];
export type P3c = [number, number, number];
export type ArmJ = {sh: P3c; c: P3c; wr: P3c; hand: P3c; dir: P2; kind: HandK; side: -1 | 1};
export type LegJ = {hip: P3c; c: P3c; an: P3c; ang: number; side: -1 | 1; kn?: P3c};
export type CardJ = {
  pose: Pose; S: number; beta: number; psi: number; pitch: number; move: number; view: View;
  hip: P3c; bodyRoll: number; neck: P3c; head: P3c; headRoll: number; arms: [ArmJ, ArmJ]; legs: [LegJ, LegJ]; push?: number;
};
export const SIT_LEGS: {L: L4; R: L4} = {L: [1.34, -1.28, 0, 0], R: [1.31, -1.1, 0, 0]};
const STAND_LEGS: {L: L4; R: L4} = {L: [0.05, 0, 0, 0], R: [-0.03, 0, 0, 0]};
export const SIT_SPREAD = 0.07;
/** seated legs are drawn at least this much sideways (sin of the leg view angle) */
export const SIT_LEG_SIDE_MIN = 0.6;
export const SIDE_STANCE: [number, number] = [0.06, -0.05];
export const FRONT_ARMS = new Set<string>(['cross', 'think', 'selfhug']);
/** 3D wrist targets relative to the shoulder centre (x lateral, left arm = index 0 at -SX; y up; z forward) + elbow pole */
const ARM3D: Record<string, [{w: V; pole: V}, {w: V; pole: V}]> = {
  cross: [{w: [0.07, -0.21, 0.15], pole: [-1, -0.7, 0.2]}, {w: [-0.07, -0.17, 0.165], pole: [1, -0.7, 0.2]}],
  selfhug: [{w: [0.11, -0.1, 0.1], pole: [-0.7, -1, 0.6]}, {w: [-0.11, -0.14, 0.11], pole: [0.7, -1, 0.6]}],
  think: [{w: [0.08, -0.22, 0.15], pole: [-1, -0.7, 0.2]}, {w: [0.02, 0.1, 0.14], pole: [0.4, -1, 0.3]}],
};
const STAND_ACTS = new Set<string>(['idle', 'talk', 'cross', 'point', 'shrug', 'think', 'present', 'proud', 'wave', 'wink', 'lookSide', 'cheer', 'facepalm', 'nod', 'thumbs', 'rifle2h', 'selfhug', 'eureka', 'slump', 'tired']);
const FACE_SIDE0 = 0.62, FACE_SIDE1 = 0.92;
const LRU = <T,>(max: number) => { const m = new Map<string, T>(); return {get: (k: string) => m.get(k), set: (k: string, v: T) => { m.set(k, v); if (m.size > max) m.delete(m.keys().next().value as string); }}; };
const r4 = (v: number) => Math.round(v * 4) / 4;
const camKey = (cam: THREE.Vector3) => r4(cam.x) + ',' + r4(cam.y) + ',' + r4(cam.z);
type Ext = PersonP & {face?: number; faceCam?: number; sitK?: number};
const faceOf = (c: PersonP) => (c as Ext).face;
const sitOf = (c: PersonP) => { const k = (c as Ext).sitK; return k !== undefined ? k : c.sit ? 1 : undefined; };
const personKey = (c: PersonP) => c.who + '|' + c.p[0].toFixed(3) + ',' + c.p[1].toFixed(3) + ',' + c.p[2].toFixed(3) + '|' + (c.act ?? '') + (c.lf ?? '') + (c.expr ?? '') + (c.tip ?? '') + (c.gazeLf ?? '')
  + '|' + (faceOf(c) ?? '') + 'c' + ((c as Ext).faceCam ?? '') + (c.sit ? 's' : '') + ((c as Ext).sitK ?? '');
const POSES = LRU<Pose>(4096);
function poseOf(c: PersonP, f: number, view: View, cam: THREE.Vector3): Pose {
  const k = personKey(c) + '|' + f.toFixed(3) + '|' + view + '|' + camKey(cam), hit = POSES.get(k); if (hit) return hit;
  const p = computePose(c, f, view, 1, cam); POSES.set(k, p); return p;
}
const ease = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
function legsAt(k: number): {L: L4; R: L4} {
  const e = k >= 1 ? k : ease(k), L = (a: L4, b: L4): L4 => [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, 0, 0];
  return {L: L(STAND_LEGS.L, SIT_LEGS.L), R: L(STAND_LEGS.R, SIT_LEGS.R)};
}
export function sitReach(k: number): number { const l = legsAt(k).L; return SK.T * Math.sin(l[0]) + SK.S * Math.sin(l[0] + l[1]); }
const tapAt = (f: number, s: number) => { const per = 170, ph = (((f + s * 37) % per) + per) % per; return ph < 44 ? Math.abs(Math.sin((ph / 44) * Math.PI * 4)) * Math.sin((ph / 44) * Math.PI) : 0; };
const SIT_LOG = new Set<string>();
const sitLog = (c: PersonP, f: number, msg: string) => { const k = c.who + '|' + Math.floor(f / 90); if (SIT_LOG.has(k)) return; SIT_LOG.add(k); console.warn('[sit ' + SOLVE25_VERSION + '] ' + c.who + ' f=' + Math.round(f) + ' ' + msg); };

type Planar = {hip: P2; tr: number; arm: [P2, P2, P2][]; leg: [P2, P2, P2][]; neck: P2; head: P2; ha: number; foot: [number, number]};
const rot = (x: number, y: number, a: number): P2 => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const add = (a: P2, b: P2): P2 => [a[0] + b[0], a[1] + b[1]];
function planar(p: Pose, side: boolean, hk: number, prev?: Pose, el = ARM_ELASTIC): Planar {
  const hipY = Math.max(legDrop(p.lL), legDrop(p.lR)) + p.y, tr = -p.lean + p.tilt, to: P2 = [p.x, hipY];
  const sg = side ? 1 : -1, sxk = p.shx ?? 1, shx = side ? [-0.025, 0.02] : [-SK.SX * sxk, SK.SX * sxk], hipx = side ? [0, 0] : [-SK.HX, SK.HX];
  const wl = (a: number[], s: number, st: number): P2 => { const r1 = s * a[0], r2 = r1 + s * a[1]; return [SK.UA * st * Math.sin(r1) + SK.FA * st * Math.sin(r2), -SK.UA * st * Math.cos(r1) - SK.FA * st * Math.cos(r2)]; };
  const arm = (a: number[], s: number, x: number, st: number, aP?: number[], stP?: number): [P2, P2, P2] => {
    const shY = SK.SY * p.tsy + p.sh, r1 = s * a[0], E: P2 = [SK.UA * st * Math.sin(r1), -SK.UA * st * Math.cos(r1)], W = wl(a, s, st);
    let vx = 0, vy = 0;
    if (prev && aP && stP !== undefined) {
      const trP = -prev.lean + prev.tilt, hP = Math.max(legDrop(prev.lL), legDrop(prev.lR)) + prev.y, shP = SK.SY * prev.tsy + prev.sh, wP0 = wl(aP, s, stP);
      const wN = add(to, rot(x + W[0], shY + W[1], tr)), wP = add([prev.x, hP], rot(x + wP0[0], shP + wP0[1], trP));
      [vx, vy] = rot(wN[0] - wP[0], wN[1] - wP[1], -tr);
    }
    const spd = Math.hypot(vx, vy), dr = spd > 1e-6 ? Math.min(ARM_DRAG_MAX, ARM_DRAG * spd) / spd : 0;
    const C: P2 = [E[0] + el * (E[0] - W[0] / 2) - vx * dr, E[1] + el * (E[1] - W[1] / 2) - vy * dr];   // v15f: el = 0 -> C IS the elbow (RC straight bones)
    return [add(to, rot(x, shY, tr)), add(to, rot(x + C[0], shY + C[1], tr)), add(to, rot(x + W[0], shY + W[1], tr))];
  };
  const leg = (l: number[], s: number, x: number): [P2, P2, P2] => {
    const T1 = SK.T * (1 - l[3]), r1 = s * l[0], r2 = r1 + s * l[1], K: P2 = [T1 * Math.sin(r1), -T1 * Math.cos(r1)], A: P2 = [K[0] + SK.S * Math.sin(r2), K[1] - SK.S * Math.cos(r2)];
    const C: P2 = [K[0] + LEG_ELASTIC * (K[0] - A[0] / 2), K[1] + LEG_ELASTIC * (K[1] - A[1] / 2)], h: P2 = [x, hipY];
    return [h, add(h, C), add(h, A)];
  };
  const neck = add(to, rot(p.hx ?? 0, SK.NECK * p.tsy + p.sh * 0.6 + p.hy, tr)), ha = tr + p.hd, head = add(neck, rot(0, SK.HC * hk, ha));
  return {hip: to, tr, arm: [arm(p.aL, sg, shx[0], p.stL, prev?.aL, prev?.stL), arm(p.aR, 1, shx[1], p.stR, prev?.aR, prev?.stR)],
    leg: [leg(p.lL, sg, hipx[0]), leg(p.lR, 1, hipx[1])], neck, head, ha, foot: [sg * p.lL[2], p.lR[2]]};
}
function sitLeg(l: L4, hipY: number, x: number): {h: P2; k: P2; a: P2} {
  const r1 = l[0], r2 = r1 + l[1], K: P2 = [SK.T * Math.sin(r1), -SK.T * Math.cos(r1)], A: P2 = [K[0] + SK.S * Math.sin(r2), K[1] - SK.S * Math.cos(r2)];
  return {h: [x, hipY], k: add([x, hipY], K), a: add([x, hipY], A)};
}
const lift = (q: P2, side: boolean, lat: number): V => side ? [lat, q[1], q[0]] : [q[0], q[1], 0];
const upLift = (a: number, side: boolean): V => side ? [0, Math.cos(a), -Math.sin(a)] : [-Math.sin(a), Math.cos(a), 0];
function ik3(sh: number[], t: number[], L1: number, L2: number, pole: number[]): {el: number[]; wr: number[]} {
  const d = [t[0] - sh[0], t[1] - sh[1], t[2] - sh[2]], dl = Math.hypot(d[0], d[1], d[2]) || 1, dist = cl(dl, Math.abs(L1 - L2) + 1e-3, L1 + L2 - 1e-3), u = d.map((v) => v / dl);
  const a = (L1 * L1 - L2 * L2 + dist * dist) / (2 * dist), h = Math.sqrt(Math.max(0, L1 * L1 - a * a)), pd = pole[0] * u[0] + pole[1] * u[1] + pole[2] * u[2];
  let pv = [pole[0] - pd * u[0], pole[1] - pd * u[1], pole[2] - pd * u[2]]; const pl = Math.hypot(pv[0], pv[1], pv[2]); pv = pl > 1e-6 ? pv.map((v) => v / pl) : [0, -1, 0];
  return {el: [0, 1, 2].map((i) => sh[i] + u[i] * a + pv[i] * h), wr: [0, 1, 2].map((i) => sh[i] + u[i] * dist)};
}

const CACHE = LRU<CardJ>(4096);
export function solveCard(c: PersonP, f: number, cam: THREE.Vector3, vel?: THREE.Vector3 | null): CardJ {
  const id = personKey(c) + '|' + f.toFixed(3) + '|' + camKey(cam);
  const hit = CACHE.get(id); if (hit) return hit;
  const L = LOOKS[c.who], S = L.scale ?? 1, hk = L.headK ?? 1, camYaw = Math.atan2(cam.x - c.p[0], cam.z - c.p[2]);
  // v15 faceCam: the body + head face the CAMERA every frame (RC: characters play to the lens), plus a yaw offset (rad)
  const fcm = (c as Ext).faceCam, face0 = fcm !== undefined ? camYaw + fcm : faceOf(c), track = face0 === undefined ? facingTrack(c, f, cam, vel ?? null) : null;
  const face = face0 !== undefined ? face0 : c.sit ? track!.yaw : undefined;
  const sk = face !== undefined ? sitOf(c) : undefined, seat = sk !== undefined;
  const rel = face !== undefined ? wrapPi(face - camYaw) : 0;
  const ft = face !== undefined ? {yaw: face, move: cl((Math.abs(Math.sin(rel)) - FACE_SIDE0) / (FACE_SIDE1 - FACE_SIDE0))} : track!;
  const m = c.act === 'lie' ? 0 : cl(ft.move), beta = c.act === 'lie' ? 0 : wrapPi(ft.yaw - camYaw);
  const frontView: View = Math.cos(beta) < -0.3 ? 'back' : 'front', cNo = c.hold ? {...c, hold: undefined} : c;
  const kS = seat ? Math.max(0, sk!) : 0, kC = cl(kS), sitLegs = seat ? legsAt(kS) : null;
  const antic = seat && kS < 1 ? Math.sin(Math.PI * kC) : 0, press = seat ? cl((kS - 1) / 0.03) : 0, tap = seat && kS >= 0.999 ? tapAt(f, c.seed ?? 0) : 0;
  const sets: {pl: Planar; pose: Pose; w: number; side: boolean}[] = [];
  for (const side of [false, true]) {
    const w = side ? m : 1 - m; if (w <= 1e-4) continue;
    const view: View = side ? 'side' : frontView;
    let po = poseOf(cNo, f, view, cam), prev = poseOf(shiftP(cNo, -1), f - 1, view, cam);
    if (sitLegs) {
      const fix = (p: Pose): Pose => ({...p, y: 0, lL: sitLegs.L, lR: sitLegs.R, lean: p.lean + (side ? 0.42 * antic : 0), tsy: p.tsy * (side ? 1 : 1 - 0.06 * antic), sq: p.sq * (1 - 0.04 * press)});
      po = fix(po); prev = fix(prev);
    } else if (side && STAND_ACTS.has(c.act ?? 'idle')) {
      const st = (p: Pose): Pose => ({...p, lL: [SIDE_STANCE[0], 0, p.lL[2], p.lL[3]], lR: [SIDE_STANCE[1], 0, p.lR[2], p.lR[3]]});
      po = st(po); prev = st(prev);
    }
    sets.push({pl: planar(po, side, hk, prev, (L as {armEl?: number}).armEl ?? ARM_ELASTIC), pose: po, w, side});
  }
  const main = sets.reduce((a, b) => (b.w > a.w ? b : a)), pose = main.pose, sq = pose.sq;
  const hx = S / Math.sqrt(sq), hy = S * sq, cb = Math.cos(beta), sb = Math.sin(beta);
  const card = (v: V): P3c => [(v[0] * cb + v[2] * sb) * hx, v[1] * hy, (-v[0] * sb + v[2] * cb) * hx];
  // seated legs: view angle clamped to >= SIT_LEG_SIDE_MIN sideways while the camera is in front (the knee corner always reads)
  // Dec 16: also from behind (cb < 0), else a driver seen over the shoulder has his shins lying flat along the seat
  const sL = Math.abs(sb) < SIT_LEG_SIDE_MIN ? (sb < 0 ? -1 : 1) * SIT_LEG_SIDE_MIN : sb, cL = Math.abs(sb) < SIT_LEG_SIDE_MIN ? (cb < 0 ? -1 : 1) * Math.sqrt(1 - sL * sL) : cb;
  const cardL = (v: V): P3c => [(v[0] * cL + v[2] * sL) * hx, v[1] * hy, (-v[0] * sL + v[2] * cL) * hx];
  const mixL = (get: (s: (typeof sets)[number]) => V) => sets.reduce<V>((acc, s) => { const v = get(s); return [acc[0] + v[0] * s.w, acc[1] + v[1] * s.w, acc[2] + v[2] * s.w]; }, [0, 0, 0]);
  const pt = (get: (pl: Planar) => P2, lat = 0) => mixL((s) => lift(get(s.pl), s.side, lat));
  const armL = [0, 1].map((i) => [0, 1, 2].map((j) => pt((pl) => pl.arm[i][j], (i ? 1 : -1) * SK.SX)));
  let legL = [0, 1].map((i) => [0, 1, 2].map((j) => pt((pl) => pl.leg[i][j], (i ? 1 : -1) * SK.HX)));
  let knees: V[] | null = null;
  if (sitLegs) {
    const hipY = Math.max(legDrop(pose.lL), legDrop(pose.lR)) + pose.y;
    const R0: L4 = [pose.lR[0], pose.lR[1] - 0.12 * tap, 0, 0];
    const lg = [sitLeg(pose.lL, hipY, 0), sitLeg(R0, hipY, 0)];
    const spread = SK.HX + (SIT_SPREAD - SK.HX) * kC;
    legL = lg.map((q, i) => { const lat = (i ? 1 : -1) * spread, H = lift(q.h, true, lat * 0.8), K = lift(q.k, true, lat), A = lift(q.a, true, lat);
      // fallback control point: a single quadratic hose through H-C-A passes THROUGH the knee at t = 0.5
      const C: V = [2 * K[0] - (H[0] + A[0]) / 2, 2 * K[1] - (H[1] + A[1]) / 2, 2 * K[2] - (H[2] + A[2]) / 2];
      return [H, C, A]; });
    knees = lg.map((q, i) => lift(q.k, true, (i ? 1 : -1) * spread));
  }
  if (c.sit) sitLog(c, f, `face=${face0 === undefined ? 'MISSING(tracker)' : face0.toFixed(2)} sitK=${(c as Ext).sitK ?? '-'} seatPath=${seat} knee=${!!knees} m=${m.toFixed(2)} beta=${beta.toFixed(2)}`);
  // v12 real-3D crossed / hugging / thinking arms
  const a3 = ARM3D[c.act ?? ''];
  if (a3 && !c.hold) {
    const C0 = [(armL[0][0][0] + armL[1][0][0]) / 2, (armL[0][0][1] + armL[1][0][1]) / 2, (armL[0][0][2] + armL[1][0][2]) / 2];
    const neck = pt((pl) => pl.neck);
    [0, 1].forEach((i) => {
      const sh = armL[i][0], spec = a3[i], st = i ? pose.stR : pose.stL;
      const tgt = [C0[0] + spec.w[0], (c.act === 'think' && i === 1 ? neck[1] + 0.02 : C0[1] + spec.w[1]), C0[2] + spec.w[2]];
      const s3 = ik3(sh, tgt, SK.UA * st, SK.FA * st, spec.pole);
      const mid = [(sh[0] + s3.wr[0]) / 2, (sh[1] + s3.wr[1]) / 2, (sh[2] + s3.wr[2]) / 2];
      armL[i][1] = s3.el.map((v, j) => v + (v - mid[j]) * ARM_ELASTIC * 0.6); armL[i][2] = s3.wr;
    });
  }
  const h = c.hold, k = h ? cl(h.k ?? 1) : 0;
  if (h && k > 0) {
    const sc = (h.sc ?? 1) * CART_K, r = h.ry, hxw = h.p[0] - 0.3 * sc * Math.cos(r), hzw = h.p[2] + 0.3 * sc * Math.sin(r), bar = [Math.sin(r), Math.cos(r)];
    const toLocal = (wx: number, wy: number, wz: number): number[] => {
      const vx = wx - c.p[0], vz = wz - c.p[2], x = vx * Math.cos(camYaw) - vz * Math.sin(camYaw), d = vx * Math.sin(camYaw) + vz * Math.cos(camYaw);
      return [(x * cb - d * sb) / S, (wy - c.p[1]) / S, (x * sb + d * cb) / S];
    };
    let eL = toLocal(hxw - bar[0] * 0.12 * sc, 1.0 * sc + 0.02, hzw - bar[1] * 0.12 * sc), eR = toLocal(hxw + bar[0] * 0.12 * sc, 1.0 * sc + 0.02, hzw + bar[1] * 0.12 * sc);
    if (eL[0] > eR[0]) [eL, eR] = [eR, eL];
    [eL, eR].forEach((tgt, i) => {
      const a = armL[i], st = i ? pose.stR : pose.stL, s3 = ik3(a[0], tgt, SK.UA * st, SK.FA * st, [(i ? 1 : -1) * 0.5, -1, -0.3]);
      const mid = [(a[0][0] + s3.wr[0]) / 2, (a[0][1] + s3.wr[1]) / 2, (a[0][2] + s3.wr[2]) / 2], cc = s3.el.map((v, j) => v + (v - mid[j]) * ARM_ELASTIC * 0.6);
      for (let j = 0; j < 3; j++) { a[1][j] += (cc[j] - a[1][j]) * k; a[2][j] += (s3.wr[j] - a[2][j]) * k; }
    });
  }
  const arms = armL.map((a, i): ArmJ => {
    const sh = card(a[0] as V), cc = card(a[1] as V), wr = card(a[2] as V);
    const dx = wr[0] - cc[0], dy = wr[1] - cc[1], n = Math.hypot(dx, dy) || 1, dir: P2 = [dx / n, dy / n];
    return {sh, c: cc, wr, hand: [wr[0] + dir[0] * 0.03 * S, wr[1] + dir[1] * 0.03 * S, wr[2]], dir, kind: i ? (k > 0 ? 'fist' : pose.hR) : (k > 0 ? 'fist' : pose.hL), side: i ? 1 : -1};
  }) as [ArmJ, ArmJ];
  // hands in FRONT whenever the camera sees the front / 3/4 / side; behind the body only from behind
  if (FRONT_ARMS.has(c.act ?? 'idle') || (c as {frontArms?: boolean}).frontArms) for (const a of arms) a.sh[2] = cb > -0.3 ? Math.max(a.sh[2], 0) : Math.min(a.sh[2], -0.03 * S);
  const legs = legL.map((l, i): LegJ => {
    const ang = sitLegs ? (i ? 0.3 * tap : 0) : sets.reduce((acc, s) => acc + (s.side ? s.pl.foot[i] : 0) * s.w, 0), cv = sitLegs ? cardL : card;
    return {hip: cv(l[0] as V), c: cv(l[1] as V), an: cv(l[2] as V), ang, side: i ? 1 : -1, kn: knees ? cv(knees[i]) : undefined};
  }) as [LegJ, LegJ];
  const roll = (v: V) => { const q = card(v); return Math.atan2(-q[0], q[1]); };
  const bodyRoll = roll(mixL((s) => upLift(s.pl.tr, s.side))), headRoll = roll(mixL((s) => upLift(s.pl.ha, s.side)));
  let turn = (1 - m) * cl(pose.turn * HEAD_YAW_K, -HEAD_YAW_MAX, HEAD_YAW_MAX);
  if (m > 0 && c.gaze) {
    const tgt = c.gaze === 'cam' ? [cam.x, cam.z] : [c.gaze[0], c.gaze[2]], fy = ft.yaw, a = Math.atan2(tgt[0] - c.p[0], tgt[1] - c.p[2]);
    turn += m * GAZE3_K * cl(wrapPi(a - fy), -GAZE3_MAX, GAZE3_MAX);
  }
  const cr = Math.cos(rel), sr = Math.abs(Math.sin(rel)), push = seat && cr > -0.2 ? Math.max(0.18, 0.55 * cr, 1.0 * sr) * S : 0;
  const out: CardJ = {
    pose, S, beta, psi: wrapPi(beta + turn), pitch: cl(pose.nod * HEAD_NOD_K, -0.6, 0.6), move: m, view: m > 0.5 ? 'side' : frontView,
    hip: card(pt((pl) => pl.hip)), bodyRoll, neck: card(pt((pl) => pl.neck)), head: card(pt((pl) => pl.head)), headRoll, arms, legs, push,
  };
  CACHE.set(id, out);
  return out;
}

export function charPts3d(c: PersonP, f: number, cam: THREE.Vector3, vel?: THREE.Vector3 | null) {
  const j = solveCard(c, f, cam, vel), L = LOOKS[c.who], hk = L.headK ?? 1, S = j.S, yaw = Math.atan2(cam.x - c.p[0], cam.z - c.p[2]);
  const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), base = new THREE.Vector3(c.p[0], c.p[1], c.p[2]);
  const W = (q: P3c | P2) => base.clone().addScaledVector(right, q[0]).add(new THREE.Vector3(0, q[1], 0));
  const up: P2 = [-Math.sin(j.headRoll), Math.cos(j.headRoll)], rx = SK.RX * hk * S, ry = SK.RY * hk * S;
  const hp = (a: number, b: number): P2 => [j.head[0] + up[1] * a + up[0] * b, j.head[1] - up[0] * a + up[1] * b];
  const top = Math.max(hatTop(c.who) * S, ry * HAIR_VOL + 0.02 * S), wHalf = rx * (L.hat ? 1.3 : 1.08);
  return {
    head: W(j.head), top: W(hp(0, top)), chin: W(hp(0, -ry - 0.01 * S)), cheekL: W(hp(-wHalf, 0)), cheekR: W(hp(wHalf, 0)),
    eyes: W(hp(rx * Math.sin(j.psi) * 0.9, 0.01 * S)), mouth: W(hp(rx * Math.sin(j.psi) * 0.85, -0.105 * hk * S)),
    shoulders: W([(j.arms[0].sh[0] + j.arms[1].sh[0]) / 2, (j.arms[0].sh[1] + j.arms[1].sh[1]) / 2]), hips: W(j.hip), feet: new THREE.Vector3(c.p[0], c.p[1], c.p[2]),
    footL: W([j.legs[0].an[0], 0]), footR: W([j.legs[1].an[0], 0]), handL: W(j.arms[0].hand), handR: W(j.arms[1].hand), elbowL: W(j.arms[0].c), elbowR: W(j.arms[1].c),
    basket: c.basket ? W([j.arms[1].hand[0], j.arms[1].hand[1] - 0.34 * S]) : undefined, rx: wHalf,
  };
}
