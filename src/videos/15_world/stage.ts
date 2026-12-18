// 15_world staging: LEO (customer) at the counter, VIC (clerk) behind it. Kit v3 characters.
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import type {PersonP} from '../../engine/chars/rig';
import {applyKitFeel} from '../../engine/kit/kit';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: any[]; extra: string[]; cars: any[]; meters: any[]; things: any; clock: number; nStoryCars: number};
applyKitFeel();
const P_ = (o: Record<string, unknown>) => o as unknown as PersonP;
export const LEO: V3 = [-0.45, 0, 0.05], VIC: V3 = [0.35, 0, -1.6];
const yaw = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
export function stage(f: number): Stage {
  const P: PersonP[] = [];
  P.push(P_({who: 'vic', p: VIC, face: yaw(VIC, LEO) * 0.7, act: 'talk', talk: f < 84, expr: 'smug', gaze: [LEO[0], 1.6, LEO[2]], lf: f + 30, seed: 4}));
  P.push(P_({who: 'leo', p: LEO, face: yaw(LEO, VIC), act: 'idle', expr: 'neutral', gaze: [VIC[0], 1.6, VIC[2]], lf: f + 30, seed: 7}));
  return {people: P, carts: [], extra: [shotAt(f).name], cars: [], meters: [], things: {}, clock: 21, nStoryCars: 0};
}
