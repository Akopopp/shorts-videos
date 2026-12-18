import {SETH_PERF, CHOTU_PERF, USTAD_PERF, KISAN_PERF} from './perf';
// 23_rcmine staging - RC acting copied beat by beat (10 fps strips of RC 35.67-45.33), our CAST 20 in the roles:
//   SETH (rich guy, top hat) laughs, talks with ^ ^ eyes; CHOTU (the little listener far back-left) deadpan -> 'o' -> "That's insane";
//   USTAD + KISAN (the miners) grin with teeth and NOD together, "Completely insane", then gape at the money, grab it and run.
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {seq, type PersonP} from '../../engine/chars/rig';
import {applyKitFeel} from '../../engine/kit/kit';
import '../../engine/kit/cast20';
import {CUT_B} from './timeline';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: any[]; extra: string[]; cars: any[]; meters: any[]; things: any; clock: number; nStoryCars: number};
applyKitFeel();
const P_ = (o: Record<string, unknown>) => o as unknown as PersonP;
const FB = Math.round(CUT_B * 30);
/** shot a */
// v26: miners re-placed by the rotoscope medians (RC head positions seen through our camera)
export const SETH: V3 = [0.15, 0, 0.55], CHOTU: V3 = [-1.15, 0, -3.3], USTAD: V3 = [2.045, 0, -0.3], KISAN: V3 = [3.14, 0, -0.45];
/** shot b (after the cut the three are re-staged for the wide pay-out shot, like RC) */
// shot b (RC frame 226): the rich guy well forward, the two miners back by the plank wall -> they read ~1.4x smaller than him
export const SETH_B: V3 = [1.45, 0, 1.25], USTAD_B: V3 = [2.075, 0, -0.72], KISAN_B: V3 = [2.95, 0, -0.82];
/** money props (set.tsx draws them): case open + full -> stacks go to the miners -> empty case lifted -> dropped -> miners run */
export const CASE = {give: [228, 238, 246, 252] as number[], lift: [256, 270] as [number, number], drop: [270, 278] as [number, number], run: 279};
const yaw = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const runX = (f: number) => Math.max(0, f - CASE.run) * 0.2;  // RC: both miners are out of frame ~7 frames after they bolt
export function stage(f: number): Stage {
  const P: PersonP[] = [], b = f >= FB;
  if (!b) {
    P.push(P_({who: 'seth', p: SETH, face: 0.12, ...seq(f, [[0, 'idle', 'closed'], [22, 'laughBig', 'laugh'], [46, 'idle', 'laugh'], [58, 'offer', 'laugh']] as never, 4), perf: SETH_PERF, gaze: f < 43 ? 'cam' : [0.2, 1.5, 3.0], seed: 4}));
    P.push(P_({who: 'chotu', p: CHOTU, face: yaw(CHOTU, SETH) * 0.45, ...seq(f, [[0, 'idle', 'deadpan'], [21, 'idle', 'surprised'], [37, 'idle', 'deadpan'], [50, 'idle', 'suspicious'],
      [106, 'idle', 'deadpan'], [113, 'idle', 'smug'], [116, 'idle', 'neutral'], [133, 'idle', 'deadpan']] as never, 8), perf: CHOTU_PERF, gaze: f >= 104 && f < 113 ? [CHOTU[0] - 2, 1.5, CHOTU[2] + 3] : [SETH[0], 1.6, SETH[2]], seed: 7}));
    // the miners: RC shows them from 40.3 s (pan); they grin with clenched teeth and nod twice together on "nods."
    P.push(P_({who: 'ustad', p: USTAD, face: -0.18, ...seq(f, [[0, 'idle', 'grin'], [142, 'nod', 'grin'], [176, 'idle', 'happy'], [181, 'talk', 'neutral'], [192, 'idle', 'happy'],
      [213, 'idle', 'deadpan']] as never, 8), perf: USTAD_PERF, gaze: 'cam', seed: 11}));
    P.push(P_({who: 'kisan', p: KISAN, face: -0.3, ...seq(f, [[0, 'idle', 'grin'], [150, 'nod', 'grin'], [182, 'idle', 'grin'], [196, 'idle', 'suspicious'], [204, 'idle', 'grin']] as never, 8), perf: KISAN_PERF,
      gaze: [USTAD[0], 1.55, USTAD[2]], seed: 13}));
  } else {
    const lf = f;
    P.push(P_({who: 'seth', p: SETH_B, face: 0.55, ...seq(lf, [[0, 'caseHold', 'closed'], [CASE.lift[0], 'caseHold', 'closed'], [CASE.drop[0], 'idle', 'closed'], [CASE.drop[0] + 8, 'hips', 'closed']] as never, 4), perf: SETH_PERF,
      gaze: [USTAD_B[0], 1.4, USTAD_B[2]], seed: 4}));
    P.push(P_({who: 'ustad', p: [USTAD_B[0] + runX(f - 1), 0, USTAD_B[2]], face: f >= CASE.run + 1 ? Math.PI / 2 : -0.35,
      ...seq(lf, [[0, 'present', 'surprised'], [250, 'clutch', 'grin'], [CASE.run + 1, 'panicRun', 'excited']] as never, 4), perf: USTAD_PERF, gaze: f >= CASE.run + 1 ? [9, 1.5, 0] : [SETH_B[0], 1.0, SETH_B[2]], seed: 11}));
    P.push(P_({who: 'kisan', p: [KISAN_B[0] + runX(f), 0, KISAN_B[2]], face: f >= CASE.run ? Math.PI / 2 : -0.45,
      ...seq(lf, [[0, 'clutch', 'surprised'], [CASE.run, 'panicRun', 'excited']] as never, 4), perf: KISAN_PERF, gaze: f >= CASE.run ? [9, 1.5, 0] : [SETH_B[0], 1.0, SETH_B[2]], seed: 13}));
  }
  return {people: P, carts: [], extra: [shotAt(f).name], cars: [], meters: [], things: {}, clock: 21, nStoryCars: 0};
}
