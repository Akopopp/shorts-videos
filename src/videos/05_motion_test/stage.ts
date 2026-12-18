// 05_motion_test staging: 10-second character motion showcase outside the grocery store (300 frames @ 30 fps).
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq, strideLength} from '../../engine/chars/rig';
import {LOOKS} from '../../engine/chars/charparts';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };

const HERO_A_START: V3 = [-3.35, 0, 6.5];
const HERO_A_STOP: V3 = [-0.55, 0, 6.5];
const HERO_B_POS: V3 = [0.85, 0, 6.65];

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [], K: CarP[] = [], Mt: MeterP[] = [];
  K.push({p: [6.75, 0, 9.45], ry: Math.PI, col: '#2f4f6a'}, {p: [-6.75, 0, 9.45], ry: Math.PI, col: '#a8443a'});
  const u = cl(lf / 60);
  const walkU = u;   // constant speed -> feet stay planted (pace below matches the stride)
  const heroAPos: V3 = lf < 60 ? [HERO_A_START[0] + (HERO_A_STOP[0] - HERO_A_START[0]) * walkU, 0, HERO_A_STOP[2]] : HERO_A_STOP;
  const heroAHead: V3 = [heroAPos[0], 1.45, heroAPos[2]];
  const heroBHead: V3 = [HERO_B_POS[0], 1.45, HERO_B_POS[2]];
  const WALK_PACE = ((HERO_A_STOP[0] - HERO_A_START[0]) / 2) / (2 * strideLength(LOOKS.heroA.scale ?? 1));
  P.push({who: 'heroA', p: heroAPos, pace: WALK_PACE,
    ...seq(lf, [[0, 'walk', 'neutral'], [60, 'wave', 'happy'], [90, 'idle', 'happy'], [135, 'shrug', 'surprised'], [165, 'bounce', 'happy'], [210, 'idle', 'happy'], [240, 'cheer', 'grin']]),
    gaze: lf < 60 ? undefined : lf < 90 ? 'cam' : lf < 270 ? heroBHead : 'cam'});
  P.push({who: 'heroB', p: HERO_B_POS, dir: -1,
    ...seq(lf, [[0, 'cross', 'neutral'], [90, 'point', 'grin'], [135, 'idle', 'smirk'], [165, 'idle', 'happy'], [210, 'eureka', 'proud'], [240, 'cheer', 'happy']]),
    talk: lf >= 90 && lf < 135, gaze: lf < 270 ? heroAHead : 'cam'});
  autoGaze(P, Mt);
  return {people: P, carts: [], extra: [], cars: K, meters: Mt, things: {}, clock: 9 + f / 30 / 120, nStoryCars: K.length};
}
