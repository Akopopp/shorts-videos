// 20_rcbell staging (RC acting, held faces): the SLEEPER sits up in bed under the quilt. Flat half-lid look ("decides") ->
// one brow up, small 'o' mouth, eyes to the side ("probably") -> eyes closed, little smile, hand up to scratch his cap ("the wind.").
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {seq, type PersonP} from '../../engine/chars/rig';
import {applyKitFeel} from '../../engine/kit/kit';
import {ATTIC} from '../../engine/kits/rcworld/attic';
import {SLEEPER_PERF, bodyZ} from './perf';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: any[]; extra: string[]; cars: any[]; meters: any[]; things: any; clock: number; nStoryCars: number};
applyKitFeel();
const P_ = (o: Record<string, unknown>) => o as unknown as PersonP;
/** not seated (the seated path pushes the card toward the lens and limits arms): he stands IN the bed, legs hidden by the mattress + quilt */
export const SLEEPER: V3 = [ATTIC.bed.x, ATTIC.bed.top - 0.78, ATTIC.bed.z - 0.15];
export function stage(f: number): Stage {
  const P: PersonP[] = [];
  // v14: the whole performance is a frame-matched PERF track (perf.ts) - no procedural acting
  P.push(P_({who: 'sleeper', p: [SLEEPER[0], SLEEPER[1], SLEEPER[2] + bodyZ(f)], faceCam: 0, sit: false, act: 'idle', expr: 'neutral', perf: SLEEPER_PERF, sweat: f < 12, talk: false, gaze: 'cam', seed: 11}));
  return {people: P, carts: [], extra: [shotAt(f).name], cars: [], meters: [], things: {}, clock: 2, nStoryCars: 0};
}
