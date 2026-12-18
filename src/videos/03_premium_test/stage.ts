// TEMPLATE staging: who / what is where per frame (old frame = real frame for identity timelines).
import {TOTAL, shotAt, W, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [], K: CarP[] = [], Mt: MeterP[] = [];
  K.push({p: [6.75, 0, 9.45], ry: Math.PI, col: '#2f4f6a'}, {p: [-6.75, 0, 9.45], ry: Math.PI, col: '#a8443a'});
  switch (s.name) {
    case 'intro': P.push({who: 'heroA', p: [-0.45, 0, 7.4], ...seq(lf, [[0, 'talk', 'smirk'], [44, 'point', 'smug'], [74, 'talk', 'proud']]), talk: true, gaze: lf < 44 ? 'cam' : [0.9, 1.5, 7.7]});
      P.push({who: 'heroB', p: [0.9, 0, 7.7], ...seq(lf, [[0, 'idle', 'neutral'], [40, 'lookSide', 'worried'], [80, 'shrug', 'surprised']]), dir: -1, gaze: [-0.45, 1.5, 7.4]}); break;
  }
  autoGaze(P, Mt);
  return {people: P, carts: [], extra: [], cars: K, meters: Mt, things: {}, clock: 9 + f / 30 / 120, nStoryCars: K.length};
}
