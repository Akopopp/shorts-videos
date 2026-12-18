// 19_rctrench staging (RC acting: still bodies, faces act): PVT (left) talks with a sly half-smile, turns his head to his mate;
// CPL (right, glasses) listens deadpan, eyes go wide on "alive", then back. Both stand on crate stacks, chests above the parapet.
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {seq, type PersonP} from '../../engine/chars/rig';
import {applyKitFeel} from '../../engine/kit/kit';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: any[]; extra: string[]; cars: any[]; meters: any[]; things: any; clock: number; nStoryCars: number};
applyKitFeel();
const P_ = (o: Record<string, unknown>) => o as unknown as PersonP;
export const PVT: V3 = [-0.75, 0.92, 0.42], CPL: V3 = [0.37, 0.92, 0.5];
export function stage(f: number): Stage {
  const P: PersonP[] = [];
  P.push(P_({who: 'pvt', p: PVT, face: 0.35, ...seq(f, [[0, 'idle', 'smug'], [20, 'idle', 'smug'], [62, 'idle', 'smirk']] as never, 4), talk: f >= 20 && f < 60,
    gaze: f < 30 ? 'cam' : [CPL[0], 2.6, CPL[2]], seed: 3}));
  P.push(P_({who: 'cpl', p: CPL, face: 0.15, ...seq(f, [[0, 'idle', 'deadpan'], [50, 'idle', 'surprised'], [64, 'idle', 'worried']] as never, 3),
    gaze: f < 48 ? [PVT[0], 2.6, PVT[2]] : 'cam', seed: 8}));
  return {people: P, carts: [], extra: [shotAt(f).name], cars: [], meters: [], things: {}, clock: 10, nStoryCars: 0};
}
