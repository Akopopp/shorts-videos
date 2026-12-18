// 12_lottery staging per shot (real frame = old frame, no warp). Interior print room around the origin; street set at x = 100.
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {setRigFeel, seq, gazeSeq, type PersonP} from '../../engine/chars/rig';
import './cast';
import {SHOT_REAL as R} from './timeline';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: any[]; extra: string[]; cars: any[]; meters: any[]; things: any; clock: number; nStoryCars: number};
setRigFeel({bodyPop: 0.06, headPop: 0.05, nodPop: 0.05, exprPop: 0.07, exprSquash: 0.08, breathSq: 0.012, walkBob: 0.03, faceUnderHat: true, featurePitch: 0.3});
const P_ = (o: Record<string, unknown>) => o as unknown as PersonP;
export const HERO: V3 = [0, 0, 0];
export const INV1: V3 = [0.15, 0, 2.6], INV2: V3 = [-0.8, 0, 3.0];
export const WALL_HERO: V3 = [3.7, 0, -1.4];
export const STREET_HERO: V3 = [101.5, 0, -13.6];
/** store (QUIK STOP) at x = -100: counter along x at z -0.2, clerk behind it, customers in front */
export const CLERK: V3 = [-99.75, 0, -1.05];
export const SHUT_MGR: V3 = [97.2, 0.14, -20.0], SHOCK_HERO: V3 = [96.2, 0.14, -18.4];
export const DIG: V3[] = [[0.85, 0, -0.75], [2.55, 0, -0.55], [1.55, 0, 0.05]];
export const WALL14: V3 = [2.95, 0, 4.75];
export const INV_A: V3 = [1.1, 0, 0.5], INV_B: V3 = [1.9, 0, 0.15];
/** Ray's walk from his dig spot to the cheque wall (one path over s16 -> s17, so there is no jump at the shot change) */
const WALK_PTS: V3[] = [DIG[0], [0.75, 0, 1.4], WALL14];
const WALK_F = 80;
const rayWalk = (t: number): V3 => { const k = Math.max(0, Math.min(1, t / WALK_F)), L1 = Math.hypot(WALK_PTS[1][0] - WALK_PTS[0][0], WALK_PTS[1][2] - WALK_PTS[0][2]),
  L2 = Math.hypot(WALK_PTS[2][0] - WALK_PTS[1][0], WALK_PTS[2][2] - WALK_PTS[1][2]), d = k * (L1 + L2), [a, b, u] = d < L1 ? [WALK_PTS[0], WALK_PTS[1], d / L1] : [WALK_PTS[1], WALK_PTS[2], (d - L1) / L2];
  return [a[0] + (b[0] - a[0]) * u, 0, a[2] + (b[2] - a[2]) * u]; };
const HEAD: V3 = [0, 1.5, 0];
export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [];
  switch (s.name) {
    // 0.0-3.0 "He printed seven million tickets and told his investors, Relax": Ray with his two investors by the paper mountain
    case 's2':
      P.push(P_({who: 'ray', p: HERO, ...seq(lf, [[0, 'present', 'smug'], [62, 'talk', 'smirk']]), talk: lf >= 62, gaze: lf >= 40 && lf < 66 ? [1.1, 1.5, 0.5] : 'cam'}));
      P.push(P_({who: 'inv1', p: INV_A, ...seq(lf, [[0, 'idle', 'worried'], [40, 'shrug', 'worried']]), gaze: [0, 1.5, 0]}));
      P.push(P_({who: 'inv2', p: INV_B, ...seq(lf, [[0, 'idle', 'suspicious'], [48, 'cross', 'worried']]), gaze: [0, 1.5, 0]}));
      break;
    // 3.0-8.4 "We can't lose ... seven million combos, a dollar each, 27 million jackpot": Ray walks over to the wall of combos and points
    case 's5': {
      const k = Math.min(1, lf / 66), wp: V3 = [HERO[0] + (WALL_HERO[0] - HERO[0]) * k, 0, HERO[2] + (WALL_HERO[2] - HERO[2]) * k];
      P.push(P_({who: 'ray', p: wp, ...(lf < 66 ? {act: 'walk', expr: 'smirk', view: 'side', dir: 1, pace: 1.0} : seq(lf - 66, [[0, 'point', 'smirk'], [54, 'present', 'happy']])),
        talk: lf < 66, gaze: lf < 66 ? undefined : lf < 120 ? [5.8, 1.9, -2.6] : 'cam'}));
      P.push(P_({who: 'inv1', p: INV_A, ...seq(lf, [[0, 'shrug', 'worried'], [30, 'idle', 'worried']]), gaze: wp}));
      P.push(P_({who: 'inv2', p: INV_B, ...seq(lf, [[0, 'cross', 'worried']]), gaze: wp}));
      break;
    }
    // 8.4-14.85 "Buy them all ... store clerks laughed as stacks hit their counters": Ray carries a stack into the QUIK STOP
    case 's8': {
      const wx = Math.min(1.4, (lf / 30) * 0.95);
      P.push(P_({who: 'ray', p: [-101.9 + wx, 0, 0.95], ...(lf < 48 ? {act: 'carryWalk', expr: 'smirk', view: 'side', dir: 1, pace: 1.1} : seq(lf - 48, [[0, 'present', 'smirk']])), gaze: lf < 48 ? undefined : lf < 70 ? 'cam' : [-99.75, 1.5, -1.05]}));
      P.push(P_({who: 'clerk', p: CLERK, ...seq(lf, [[0, 'idle', 'surprised'], [62, 'point', 'happy'], [120, 'idle', 'happy']]), gaze: [-100.5, 1.4, 0.95]}));
      break;
    }
    // 14.85-20.5 "a store chain quit ... 700,000 numbers never got bought": the shutter comes down, Ray watches it
    case 's12':
      P.push(P_({who: 'mgr', p: SHUT_MGR, ...seq(lf, [[0, 'closeGate', 'deadpan'], [40, 'cross', 'deadpan']]), gaze: [94.9, 1.5, -18.0]}));
      P.push(P_({who: 'ray', p: [94.9, 0.14, -18.0], ...seq(lf, [[0, 'idle', 'worried'], [94, 'think', 'worried']]), gaze: lf < 94 ? [97.2, 1.5, -20.0] : 'cam'}));
      break;
    // 20.5-23.35 "Draw night. His team tears through box after box"
    case 's14':
      P.push(P_({who: 'ray', p: DIG[0], act: 'dig', expr: 'worried', seed: 1, gaze: [1.7, 0.4, -1.6]}));
      P.push(P_({who: 'inv1', p: DIG[1], act: 'dig', expr: 'worried', seed: 2, lf: lf + 9, gaze: [1.7, 0.4, -1.6]}));
      P.push(P_({who: 'inv2', p: DIG[2], act: 'dig', expr: 'worried', seed: 3, lf: lf + 17, gaze: [1.7, 0.4, -1.6]}));
      break;
    // 23.35-26.05 "There it is. Twenty-seven million dollars": Ray lifts the winning slip, the team cheers, Ray heads for the cheque wall
    case 's16': {
      const w = lf >= 60;
      P.push(P_({who: 'ray', p: w ? rayWalk(lf - 60) : DIG[0], ...(w ? {act: 'walk', expr: 'happy', view: 'front', pace: 1.2} : seq(lf, [[0, 'eureka', 'surprised'], [38, 'cheer', 'happy']])),
        gaze: w ? undefined : lf < 38 ? [0.95, 2.1, -0.6] : 'cam'}));
      P.push(P_({who: 'inv1', p: DIG[1], ...seq(lf, [[0, 'idle', 'surprised'], [38, 'cheer', 'grin']]), gaze: lf < 38 ? [0.95, 2.1, -0.6] : 'cam'}));
      P.push(P_({who: 'inv2', p: DIG[2], ...seq(lf, [[0, 'idle', 'surprised'], [42, 'cheer', 'happy']]), gaze: lf < 42 ? [0.95, 2.1, -0.6] : 'cam'}));
      break;
    }
    // 26.05-29.6 "And the craziest part? It was his fourteenth jackpot": Ray walks to the wall of 13 cheques and #14 goes up
    case 's17': {
      const t = lf + (R.s17 - R.s16) * 30 - 60, w = t < WALK_F;
      const vw = t < 40 ? 'front' : t < 50 ? '3q' : 'back';
      P.push(P_({who: 'ray', p: rayWalk(t), ...(w ? {act: 'walk', expr: 'happy', view: vw, pace: 1.2} : {...seq(t - WALK_F, [[0, 'eureka', 'proud']]), view: 'back'}), gaze: w ? undefined : [3.05, 2.2, 5.4]}));
      break;
    }
  }
  void HEAD;
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 17.5, nStoryCars: 0};
}
