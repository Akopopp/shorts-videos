// PATH: code/src/videos/06_sun/stage.ts   (REPLACES v9 - WORLD v10)
// 06_sun staging: park / dark / space / street / streetN / cast3 / sitTurn / look / sunCU / cars / castWalk.
// v9 props, delivery man, castWalk. v10: castWalk - the extra and Ray walk side by side from frame 0 (Ray no longer stands then
// slides), the camera tracks them close (takes.ts).
// (sitReach is only called inside functions: solve25 may still be initialising when this module loads - import cycle via viewTurn)
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {paceFor, setRigFeel, seq, gazeSeq, type PersonP} from '../../engine/chars/rig';
import {sitReach} from '../../engine/chars/solve25';
import {LOOKS} from '../../engine/chars/charparts';
import {CAST_EXTRAS} from './cast';
import {BENCH, HIP_LOCAL, WALKERS, walkerX, walkerDir, WAITER, CHAT, SHOPKEEPER, DELIVERY, CAST_X, CAST_Z, hash, type Walker} from './layout';
import {KIND, SHOT_REAL} from './timeline';
export {TOTAL, shotAt};
export {BENCH} from './layout';
export type Stage = {people: PersonP[]; carts: any[]; extra: string[]; cars: any[]; meters: any[]; things: any; clock: number; nStoryCars: number};

setRigFeel({bodyPop: 0.05, headPop: 0.04, nodPop: 0.04, exprPop: 0.05, exprSquash: 0.06, breathSq: 0.01, walkBob: 0.03, faceUnderHat: true, featurePitch: 0.3});
void CAST_EXTRAS;

const P_ = (o: Record<string, unknown>) => o as unknown as PersonP;
const scaleOf = (w: string) => (LOOKS as unknown as Record<string, {scale?: number}>)[w]?.scale ?? 1;
const HIP_Z = BENCH[2] + HIP_LOCAL;
const UP: V3 = [BENCH[0], 60, HIP_Z + 4], UP2: V3 = [BENCH[0] + 6, 55, HIP_Z + 6];
const footZ = () => HIP_Z + sitReach(1);
const rayAt = (k: number): V3 => [BENCH[0], 0, footZ() - sitReach(k)];
const SIT0 = 18, SIT1 = 60;
function sitK(lf: number): number {
  if (lf < SIT0) return 0;
  if (lf < SIT1) { const u = (lf - SIT0) / (SIT1 - SIT0); return 1.03 * u * u * (3 - 2 * u); }
  const v = lf - SIT1; return 1 + 0.03 * Math.exp(-v / 6) * Math.cos(v * 0.55);
}
const lampK = (lf: number) => (lf < 8 ? 0 : lf < 45 ? (hash(Math.floor(lf / 2) * 3.7) > 0.45 ? 1 : 0.12) : 1);
const RAY_DARK_ACTS: [number, any, any?][] = [[0, 'cross', 'happy'], [6, 'cross', 'surprised'], [12, 'selfhug', 'surprised'], [90, 'cross', 'surprised']];
const RAY_DARK_GAZE: [number, V3 | 'cam' | null][] = [[0, 'cam'], [5, UP], [140, UP2], [220, UP]];
const RUN_V = 2.2;

function dayWalker(w: Walker, t: number): PersonP {
  const x = walkerX(w, t), d = walkerDir(w, t);
  return P_({who: w.who, p: [x, 0, w.z], act: 'walk', expr: w.expr, pace: paceFor('walk', scaleOf(w.who), w.v), bg: true, seed: 11 + Math.round(w.x0),
    basket: w.kind === 'shop', prop: w.prop, gaze: w.kind === 'phone' ? [x + d * 1.2, 0.2, w.z] : undefined});
}
function crowd(P: PersonP[], t: number, lf: number, dark: boolean, tDark: number) {
  WALKERS.forEach((w, i) => {
    if (!dark) { P.push(dayWalker(w, t)); return; }
    const x0 = walkerX(w, tDark), d0 = walkerDir(w, tDark), d = 6 + ((i * 7) % 26), up: V3 = [x0 + (i % 2 ? 3 : -3), 30, w.z > 15 ? 0 : 40];
    const runner = w.kind === 'jog' || w.kind === 'phone', run0 = d + 34;
    if (runner && lf > run0) {
      const x = Math.max(w.a, Math.min(w.b, x0 + d0 * RUN_V * (lf - run0) / 30)), moving = x > w.a + 0.01 && x < w.b - 0.01;
      P.push(P_({who: w.who, p: [x, 0, w.z], ...(moving ? {act: 'walk', pace: paceFor('walk', scaleOf(w.who), RUN_V)} : {act: 'idle'}), expr: 'scared', bg: true, seed: 11 + Math.round(w.x0),
        prop: w.prop, gaze: [x + d0 * 3, 1.5, w.z]}));
      return;
    }
    const hug = w.kind === 'mum' || w.kind === 'kid', calm = w.kind === 'old';
    const acts: [number, any, any?][] = calm ? [[0, 'idle', w.expr], [d, 'idle', 'surprised'], [d + 40, 'idle', 'deadpan']]
      : hug ? [[0, 'idle', w.expr], [d, 'idle', 'surprised'], [d + 14, 'selfhug', 'scared']]
      : [[0, 'idle', w.expr], [d, 'idle', 'surprised'], [d + 10, 'shrug', 'shock'], [d + 55, 'idle', 'scared']];
    P.push(P_({who: w.who, p: [x0, 0, w.z], bg: true, seed: 11 + Math.round(w.x0), basket: w.kind === 'shop', prop: hug && lf > d + 14 ? (w.prop === 'pram' ? 'pram' : undefined) : w.prop,
      ...seq(lf, acts), ...gazeSeq(lf, [[0, null], [d - 2, up], [d + 90, [BENCH[0], 1.2, BENCH[2]]], [d + 160, up]])}));
  });
  CHAT.forEach((c, i) => P.push(P_({who: c.who, p: c.p, face: c.face, bg: true, seed: 40 + i, prop: i ? 'coffee' : undefined,
    ...(dark ? {...seq(lf, [[0, 'talk', 'happy'], [9 + i * 4, 'idle', 'surprised'], [28 + i * 3, 'selfhug', 'scared']]), ...gazeSeq(lf, [[0, null], [8 + i * 4, [c.p[0], 30, 20]]])}
      : {act: 'talk', expr: i ? 'happy' : 'smirk'})})));
  if (!dark) P.push(P_({who: SHOPKEEPER.who, p: SHOPKEEPER.p, face: 0, act: 'idle', expr: 'neutral', bg: true, seed: 60}));
  else { const u = Math.max(0, Math.min(1, (lf - 50) / 45)), z = SHOPKEEPER.p[2] + (SHOPKEEPER.out[2] - SHOPKEEPER.p[2]) * u;
    P.push(P_({who: SHOPKEEPER.who, p: [SHOPKEEPER.p[0], 0, z], face: 0, bg: true, seed: 60, ...(u > 0 && u < 1 ? {act: 'walk', pace: paceFor('walk', scaleOf(SHOPKEEPER.who), 1.0), expr: 'worried'} : seq(lf, [[0, 'idle', 'neutral'], [20, 'idle', 'surprised'], [96, 'idle', 'scared']])),
      ...gazeSeq(lf, [[0, null], [18, [SHOPKEEPER.p[0], 40, 30]]])})); }
  P.push(P_({who: DELIVERY.who, p: DELIVERY.p, face: DELIVERY.face, bg: true, seed: 70, prop: dark && lf > 30 ? undefined : 'box', boxDrop: dark ? lf - 30 : -1,
    ...(dark ? {...seq(lf, [[0, 'present', 'neutral'], [16, 'present', 'surprised'], [30, 'idle', 'shock'], [70, 'idle', 'scared']]), ...gazeSeq(lf, [[0, null], [14, [DELIVERY.p[0], 40, 20]]])}
      : {act: 'present', expr: 'neutral'})}));
  P.push(P_({who: WAITER.who, p: WAITER.p, dir: 1, bg: true, seed: 5, prop: 'phone',
    ...(dark ? {...seq(lf, [[0, 'idle', 'neutral'], [14, 'idle', 'scared']]), ...gazeSeq(lf, [[0, null], [12, [14, 30, 20]]])} : {act: 'lookSide', expr: 'neutral'})}));
}

// v14 REAL CUT: 19 segments timed to the voice (timeline.ts SHOT_START / KIND). Names park, park2.. share the kind 'park' etc.
const KS = (sec: number) => Math.round(sec * 30);
/** dark segments: how long ago (s) the blackout happened when the segment starts (people already reacted in the later ones) */
const DARK_AGE: Record<string, number> = {dark: 0, streetN: 3, dark2: 40, streetN2: 60, dark3: 90};
const RAY_SIT: Record<string, [number, any, any?][]> = {
  park: [[0, 'present', 'chew'], [KS(1.1), 'think', 'chew'], [KS(2.0), 'present', 'chew'], [KS(3.6), 'present', 'happy']],
  park2: [[0, 'present', 'neutral'], [KS(1.4), 'present', 'surprised'], [KS(3.0), 'present', 'neutral']],
  park3: [[0, 'think', 'chew'], [KS(2.4), 'present', 'chew'], [KS(3.2), 'present', 'neutral'], [KS(6.4), 'present', 'surprised']],
  park4: [[0, 'idle', 'shock'], [KS(1.2), 'idle', 'surprised'], [KS(3.4), 'idle', 'happy'], [KS(6.4), 'think', 'neutral']],
  park5: [[0, 'present', 'deadpan'], [KS(2.6), 'present', 'tired'], [KS(4.0), 'idle', 'neutral'], [KS(6.2), 'idle', 'happy']],
};
const RAY_GAZE: Record<string, [number, V3 | 'cam' | null][]> = {
  park: [[0, [0.25, 0.85, 7.9]], [KS(2.2), 'cam'], [KS(3.8), [0.25, 0.85, 7.9]]],
  park2: [[0, 'cam'], [KS(0.9), UP]],
  park3: [[0, 'cam'], [KS(3.0), UP]],
  park4: [[0, UP], [KS(4.2), 'cam']],
  park5: [[0, [0.25, 0.85, 7.9]], [KS(3.6), UP], [KS(6.6), 'cam']],
};
const RAY_NIGHT: Record<string, [[number, any, any?][], [number, V3 | 'cam' | null][]]> = {
  dark2: [[[0, 'idle', 'neutral'], [KS(2.1), 'shrug', 'deadpan'], [KS(4.4), 'idle', 'neutral'], [KS(8.6), 'selfhug', 'worried']], [[0, 'cam'], [KS(4.4), UP2], [KS(7.0), 'cam']]],
  dark3: [[[0, 'idle', 'worried']], [[0, UP]]],
};
const SANDWICH = new Set(['park', 'park2', 'park3', 'park5']);

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, t = f / 30, P: PersonP[] = [], extra = [s.name], kind = KIND[s.name] ?? s.name, t0 = SHOT_REAL[s.name] ?? 0;
  const seated = (acts: [number, any, any?][], gz: [number, V3 | 'cam' | null][], prop?: string) => P_({who: 'ray', p: rayAt(1), face: 0, sitK: 1, seed: 7, prop, ...seq(lf, acts), ...gazeSeq(lf, gz)});
  if (kind === 'park') {
    P.push(seated(RAY_SIT[s.name] ?? RAY_SIT.park, RAY_GAZE[s.name] ?? RAY_GAZE.park, SANDWICH.has(s.name) ? 'sandwich' : undefined));
    crowd(P, t, lf, false, 0);
  } else if (kind === 'dark' || kind === 'streetN') {
    const age = DARK_AGE[s.name] ?? 0, n = RAY_NIGHT[s.name];
    P.push(n ? seated(n[0], n[1]) : seated(RAY_DARK_ACTS, RAY_DARK_GAZE));
    const lf2 = lf + age * 30, bt = t0 - age;
    // people react from the blackout moment (bt); in later segments they are already in their late states
    crowd(P, bt, lf2, true, bt); extra.push('lk' + (s.name === 'streetN' ? lampK(lf) : age > 2 ? 1 : lampK(lf2)).toFixed(2), 'bt' + bt.toFixed(3));
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra, cars: [], meters: [], things: {}, clock: 12, nStoryCars: 0};
}
