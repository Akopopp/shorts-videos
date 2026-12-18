// 21_rcstreet staging (RC acting): GUS yells "Are you insane?" (angry talk -> fist thrown up and shaken on 'insane'), NINA beside him,
// arms folded-ish, flat annoyed look, eyes shut in disgust on the yell. Cut: COLE in the open window, mug on the sill, eyes-closed
// contented smile -> calm happy talk "Give it a month."
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {seq, type PersonP} from '../../engine/chars/rig';
import {applyKitFeel} from '../../engine/kit/kit';
import {STREET} from '../../engine/kits/rcworld/street';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: any[]; extra: string[]; cars: any[]; meters: any[]; things: any; clock: number; nStoryCars: number};
applyKitFeel();
const P_ = (o: Record<string, unknown>) => o as unknown as PersonP;
export const GUS: V3 = [5.0, 0, 2.52], NINA: V3 = [5.39, 0, 1.91], COLE: V3 = [STREET.win.x - 0.05, STREET.win.deck, 0.36];
export function stage(f: number): Stage {
  const P: PersonP[] = [];
  if (f < 35) {
    P.push(P_({who: 'gus', p: GUS, face: 0.55, ...seq(f, [[0, 'idle', 'angry'], [6, 'fistShake', 'rage'], [30, 'idle', 'angry']] as never, 3), talk: true, gaze: 'cam', seed: 8}));
    P.push(P_({who: 'nina', p: NINA, face: 0.35, ...seq(f, [[0, 'hips', 'deadpan'], [18, 'hips', 'tired'], [31, 'hips', 'deadpan']] as never, 4), gaze: [GUS[0], 1.6, GUS[2]], seed: 9}));
  } else {
    P.push(P_({who: 'cole', p: COLE, face: 0.25, ...seq(f, [[35, 'idle', 'deadpan'], [44, 'idle', 'closed'], [56, 'talk', 'laugh'], [70, 'idle', 'smug']] as never, 3), talk: f >= 56 && f < 70, gaze: 'cam', seed: 5}));
  }
  return {people: P, carts: [], extra: [shotAt(f).name], cars: [], meters: [], things: {}, clock: 12, nStoryCars: 0};
}
