// 16_train staging: HANK drives (in the cab, leaning to the -z window, waving, laughing); a happy CROWD on the platform cheers,
// jumps and waves at the arriving train; when it stops the doors slide open and LEO, NINA and PIP step off onto the platform.
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import type {PersonP} from '../../engine/chars/rig';
import {applyKitFeel} from '../../engine/kit/kit';
import {CAB} from '../../engine/kits/rcworld/train3d';
import {PLATFORM} from '../../engine/kits/rcworld/station';
import {cabX, frontX, DOOR_X, T_STOP} from './motion';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: any[]; extra: string[]; cars: any[]; meters: any[]; things: any; clock: number; nStoryCars: number};
applyKitFeel();
const P_ = (o: Record<string, unknown>) => o as unknown as PersonP;
const H = PLATFORM.h;
/** the crowd: who, x, z, act before / after the stop, expression, facing bias */
export const CROWD: [string, number, number, string, string, string][] = [
  ['bruno', 2.6, 4.2, 'wave', 'cheer', 'laugh'], ['rosa', 4.3, 5.4, 'present', 'cheer', 'happy'], ['sam', 5.2, 3.6, 'bounce', 'bounce', 'happy'],
  ['tess', 9.0, 4.6, 'wave', 'cheer', 'laugh'], ['doc', 11.2, 5.9, 'thumbs', 'present', 'happy'], ['omar', 9.9, 3.0, 'cheer', 'wave', 'laugh'],
  ['ivy', 1.2, 5.6, 'wave', 'bounce', 'happy'], ['vic', -2.4, 4.6, 'cheer', 'present', 'happy'], ['cole', -3.8, 3.6, 'wave', 'thumbs', 'happy'],
  ['mae', 13.8, 6.1, 'bounce', 'cheer', 'laugh'], ['max', 14.6, 5.4, 'wave', 'cheer', 'happy'], ['gus', -5.6, 5.4, 'thumbs', 'wave', 'happy'],
  ['reed', 21.5, 5.6, 'wave', 'present', 'happy'],
];
/** passengers stepping off: who, door x, start time, where they stop on the platform */
const OFF: [string, number, number, number][] = [['leo', DOOR_X[0], 8.25, 0.0], ['pip', DOOR_X[0], 8.75, 0.9], ['nina', DOOR_X[1], 8.45, -0.4]];
const yaw = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
export function stage(f: number): Stage {
  const t = f / 30, P: PersonP[] = [], cab: V3 = [cabX(t), CAB.floor, -0.85];
  // the driver: in the cab, facing out of the -z window (a little toward the front), waving + laughing all the way in
  P.push(P_({who: 'hank', p: cab, face: Math.PI - 0.45, act: 'wave', expr: t < 6.5 ? 'laugh' : 'happy', gaze: 'cam', inCar: true, lf: f + 20, seed: 2}));
  const stopped = t >= T_STOP, tgt: V3 = [frontX(t) - 4, 2.5, 0];
  CROWD.forEach(([who, x, z, a0, a1, ex], i) => {
    const p: V3 = [x, H, z], look: V3 = stopped ? [DOOR_X[0], 2.2, 2.4] : tgt;
    P.push(P_({who, p, face: yaw(p, look) * 0.6, act: stopped ? a1 : a0, expr: ex, gaze: [look[0], look[1], look[2]], lf: f + 13 * i, seed: 5 + i}));
  });
  OFF.forEach(([who, dx, t0, ox]) => {
    if (t < t0) return;
    const u = Math.min(1, (t - t0) / 1.1), z = 1.05 + u * 2.1, p: V3 = [dx + ox * u, H, z], walking = u < 1;
    P.push(P_({who, p, face: walking ? yaw([dx, 0, 1.05], [dx + ox, 0, 3.15]) : 0.4, act: walking ? 'walk' : 'cheer', expr: walking ? 'happy' : 'laugh',
      gaze: walking ? 'cam' : 'cam', lf: f - Math.round(t0 * 30), pace: 1.1, seed: 31}));
  });
  return {people: P, carts: [], extra: [shotAt(f).name], cars: [], meters: [], things: {}, clock: 17, nStoryCars: 0};
}
