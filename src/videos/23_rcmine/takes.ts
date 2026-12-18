// 23_rcmine camera, measured on RC 35.67-45.33 with rcmatch/react/camtrack.py (2D similarity per frame, integrated):
//   a 0.00-0.73 near-static  | 0.73-1.53 PUSH-IN on the laugh +17.6 % (ease in-out, the frame rises with his head)
//     1.53-4.33 dead still   | 4.33-5.60 PAN RIGHT ~1 frame width with a 12 % pull-back, eased (peak 0.037 frame widths / frame)
//     5.60-7.50 slow push +7.5 %                                         | hard CUT at 7.5 s
//   b 7.50-9.66 wider 3-shot, static with a +5 % creep.
import {K, SAFE_DEFAULT, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import type {V3} from '../../engine/core/clock';
import {END_REAL, CUT_B} from './timeline';
SAFE_DEFAULT.on = false;
export const PROPS: Props = {room: [[0, 1.2, 0], [2, 1.2, 2]]};
import {rcChain, rcPath} from '../../engine/camera/rcmoves';
// shot a, chained from the engine's RC moves (camera/rcmoves.ts): a hair of creep -> PUSH-IN on the laugh -> dead still ->
// PAN to the miners (lands wider) -> slow push
const A0 = {p: [0.2, 1.3, 5.65] as V3, l: [0.3, 0.85, 0.55] as V3}, A1 = {p: [0.3, 1.4, 4.75] as V3, l: [0.12, 1.18, 0.55] as V3};
const A2 = {p: [2.72, 1.42, 4.95] as V3, l: [2.62, 1.16, -0.38] as V3};
const chainA = rcChain(A0.p, A0.l).creep(0.73, 1.012, true).push(0.8, 1.176, {to: A1}).still(2.77).pan(1.23, A2).still(0.07).creep(1.9, 1.075);
export const CAM_A = chainA.at;
// shot b: RC frame 226 - all three full-length (the rich guy ~0.55 frame heights tall), rock ceiling in the top ~28 %, the red
// lantern top-right; static with a +5 % linear creep
// a LOW camera (chest height of the rich guy, tilted up ~3 deg): he looms, the miners sit lower, the ceiling fills the top
// v26: 0.25 m higher (rotoscope: RC's heads sit ~0.2 m lower in frame; RC looks INTO the case from above)
const B0 = {p: [1.95, 1.25, 6.5] as V3, l: [2.1, 1.55, 0.0] as V3};
export const CAM_B = rcChain(B0.p, B0.l, CUT_B).creep(END_REAL - CUT_B, 1.05, true).at;
const path = rcPath;
export const TAKES: Take[] = [
  {name: 'a', why: 'RC 35.67-43.17 shot-for-shot (laugh push-in, still, pan to the miners, slow push)', keys: [K(0, 'prop:room', 'MS', 0, 0, 40, {fov1: 40, path: path(CAM_A, 0, CUT_B), safe: false, smooth: 0, lead: 0, dur: 0.03, dof: 8})]},
  {name: 'b', why: 'RC 43.17-45.33: the pay-out 3-shot', keys: [K(CUT_B, 'prop:room', 'MS', 0, 0, 40, {fov1: 40, path: path(CAM_B, CUT_B, END_REAL), safe: false, smooth: 0, lead: 0, dur: 0.03, dof: 8})]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
