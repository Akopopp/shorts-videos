// 18_rcbench staging (RC acting = held key poses, snappy changes, the face does the work):
//   VIC (tall, our own design) stands hands-on-hips smiling -> head back -> BIG LAUGH (knee up, hand on belly, ~0.65 s) -> talks.
//   GUS (short listener, behind-left) deadpan -> little 'o' of surprise on the laugh -> back to a flat suspicious look.
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {seq, type PersonP} from '../../engine/chars/rig';
import {applyKitFeel} from '../../engine/kit/kit';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: any[]; extra: string[]; cars: any[]; meters: any[]; things: any; clock: number; nStoryCars: number};
applyKitFeel();
const P_ = (o: Record<string, unknown>) => o as unknown as PersonP;
export const VIC: V3 = [0.15, 0, 0.55], GUS: V3 = [-1.15, 0, -3.3];   // RC: the listener small and far back-left
const yaw = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
export function stage(f: number): Stage {
  const P: PersonP[] = [];
  P.push(P_({who: 'vic', p: VIC, face: 0.12, ...seq(f, [[0, 'hips', 'closed'], [19, 'hips', 'laugh'], [26, 'laughBig', 'laugh'], [37, 'hips', 'laugh'], [45, 'talk', 'happy']] as never, 3),
    talk: f >= 46, gaze: f < 43 ? 'cam' : [0.2, 1.5, 3.0], seed: 4}));
  P.push(P_({who: 'gus', p: GUS, face: yaw(GUS, VIC) * 0.45, ...seq(f, [[0, 'idle', 'deadpan'], [21, 'idle', 'surprised'], [37, 'idle', 'deadpan'], [50, 'idle', 'suspicious']], 3),
    gaze: [VIC[0], 1.6, VIC[2]], seed: 7}));
  return {people: P, carts: [], extra: [shotAt(f).name], cars: [], meters: [], things: {}, clock: 21, nStoryCars: 0};
}
