// 27_ring staging: Zain (engine 'zain:engineer'), the dog and (Sunday) the wife. Every action is keyed to its narration word
// (timeline.ts WORDS, frame = word start). No idle loops: the body holds between beats, life comes from blinks + eye darts.
import {TOTAL, shotAt} from '../../engine/core/clock';
import type {PersonP} from '../../engine/chars/rig';
import {paceFor} from '../../engine/chars/pose';
import {applyKitFeel} from '../../engine/kit/kit';
import {WARDROBE} from '../../engine/kit/cast20';
import {Track, B, H, REST, perfWindow, pathXZ, curve, sm, hash, type Beat, type Ch, type PK, type SK1, type Life} from './anim';
import {camF} from './takes';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: any[]; extra: string[]; cars: any[]; meters: any[]; things: Things; clock: number; nStoryCars: number};
applyKitFeel();
export const ZAIN = WARDROBE['zain:engineer'];
export const WIFE = WARDROBE['ayesha:party'];
const P_ = (o: Record<string, unknown>) => o as unknown as PersonP;
type V3 = [number, number, number];

// ---------------------------------------------------------------- places (camera looks toward -z)
export const DOOR: [number, number] = [0.6, -2.95];
export const FILTER: V3 = [2.05, 0, -2.5];
export const SHOVEL0: V3 = [2.75, 0, -2.82];
export const SOFA: V3 = [3.55, 0, -6.45];
export const DRESSER: V3 = [1.75, 0, -6.68];
export const BENCH: V3 = [6.0, 0, -0.55];
export const SHED: V3 = [8.25, 0, -2.55];
export const POT: V3 = [-0.3, 0, 1.45];
export const DETECT0: V3 = [7.35, 0, -1.62];
/** lawn holes in dig order (x, z) */
export const HOLES: [number, number][] = [[3.9, -1.15], [4.4, -0.6], [4.15, 0.05], [4.75, 0.35], [5.2, -0.35], [5.55, 0.25], [4.9, 0.95], [4.35, 1.3], [5.35, 1.45], [5.95, 1.05],
  [6.35, 0.4], [6.7, 1.15], [6.15, 1.85], [5.45, 2.2], [4.7, 2.05], [3.95, 2.25], [4.0, 1.75], [6.85, 1.95], [7.1, 0.6], [6.5, 2.5]];
export const HOLE_F: number[] = [444, 450, 455, 459, 462, 465, 467, 469, 470, 472, 492, 497, 501, 505, 508, 511, 513, 515, 517, 520];
/** detector finds: [word frame, x, z, kind] */
export const FINDS: [number, number, number, string][] = [[652, 6.75, -0.75, 'cap'], [663, 6.45, -0.45, 'cap'], [671, 6.2, -0.05, 'coin'], [689, 5.85, 0.3, 'keys']];
/** stash items (under the shed front): [word frame, x, z, kind] */
export const STASH: [number, number, number, string][] = [[1006, 7.72, -1.98, 'sock'], [1016, 8.0, -2.02, 'keys'], [1024, 8.3, -1.96, 'slipper'], [1071, 8.58, -2.0, 'watch'], [1099, 8.86, -1.94, 'candy']];

// ---------------------------------------------------------------- faces (perf head units)
const BASE: Ch = {es: 1, uL: 0.4, uR: 0.4, dL: 0, dR: 0, brow: 0, bhL: 0, bhR: 0, baL: 0, baR: 0, mouth: 'line', vis: 'M', mt: 0};
const fc = (o: Ch): Ch => ({...BASE, ...o});
const FLAT = fc({});
const WORRY = fc({es: 1.15, uL: 0, uR: 0, brow: 0.008, bhL: 0.006, bhR: 0.006, baL: -0.28, baR: -0.28, mouth: 'wavy'});
const STERN = fc({uL: 0.48, uR: 0.48, brow: -0.006, baL: 0.22, baR: 0.22, mt: -0.15});
const SHOCK = fc({es: 1.35, uL: 0, uR: 0, brow: 0.024, baL: -0.1, baR: -0.1, mouth: 'o', vis: 'O'});
const DEAD = fc({uL: 0.56, uR: 0.56, mt: -0.05});
const HOPE = fc({es: 1.2, uL: 0, uR: 0, brow: 0.016, bhL: 0.004, bhR: 0.004, baL: -0.15, baR: -0.15, mouth: 'smile', mt: 0.1});
const SAD = fc({uL: 0.38, uR: 0.38, dL: 0.08, dR: 0.08, brow: 0.006, baL: -0.32, baR: -0.32, mouth: 'frown'});
const EUREKA = fc({es: 1.25, uL: 0, uR: 0, brow: 0.02, baL: 0.05, baR: 0.05, mouth: 'smirk', mt: 0.12});
const FOCUS = fc({es: 0.95, uL: 0.3, uR: 0.3, brow: -0.004, baL: 0.16, baR: 0.16, mt: -0.05});
const EFFORT = fc({es: 0.9, uL: 0.45, uR: 0.45, brow: -0.01, baL: 0.3, baR: 0.3, mouth: 'grit', mt: -0.1});
const PANT = fc({es: 1.05, uL: 0.2, uR: 0.2, brow: 0.004, baL: -0.12, baR: -0.12, mouth: 'pant', vis: 'O'});
const WIFE_SMILE = fc({es: 1.05, uL: 0.15, uR: 0.15, brow: 0.006, mouth: 'smile', mt: 0.15});
const WIFE_GRIN = fc({es: 1.0, uL: 0.3, uR: 0.3, brow: 0.008, mouth: 'grin', mt: 0.2});

// ---------------------------------------------------------------- arms (right arm aR = his right = screen left in front view)
const DOWN = REST, DOWN2: [number, number, number] = [0.08, 0.16, 0];
const HIPS = H(0.24, 0.03, 0.2);
const FACE_HAND = H(0.03, 0.56, 0.3), CHEST = H(0.04, 0.38, 0.1), CHIN = H(0.05, 0.52, 0.2);
const PHONE = H(0.08, 0.42, 0.4), POINT = H(0.5, 0.34, 0), SCRATCH: [number, number, number] = [2.25, 0.62, 0];
const UP = H(0.12, 0.82, 0), SH_HI_R = H(0.06, 0.62, 0), SH_HI_L = H(0.02, 0.8, 0), SH_LO_R = H(0.06, -0.04, 0), SH_LO_L = H(0.0, 0.16, 0);
const SH_CARRY_R = H(0.1, 0.16, 0), SH_CARRY_L = H(0.02, 0.34, 0), SH_REST_R = H(0.12, 0.3, 0), SH_REST_L = H(0.08, 0.42, 0);
const DET_R = H(0.18, 0.22, -0.2), DET_L = H(0.02, 0.3, 0), TORCH = H(0.28, 0.3, -0.4), REACH = H(0.32, 0.1, -0.2), HOLDUP = H(0.28, 0.5, 0.3);
const FINGER = H(0.3, 0.7, 0), RING_SHOW = H(0.22, 0.5, 0.4), PULL_A = H(0.0, 0.38, 0), PULL_B = H(0.22, 0.46, 0.2);
const FLING_UP = H(0.46, 0.46, 0), FLING_BK = H(0.5, 0.38, 0), YANK = H(0.4, 0.2, 0), GRAB = H(0.42, 0.34, 0);

// ---------------------------------------------------------------- Zain
// path: [frame, x, z, ease]
const ZP: PK[] = [
  [0, 1.95, 0.05], [232, 1.95, 0.05],
  [233, 2.75, -5.6], [324, 2.75, -5.6], [331, 2.2, -4.55, 'in'], [340, 0.62, -3.3, 'lin'], [362, 1.42, -2.05, 'io'],
  [404, 1.42, -2.05], [414, 2.4, -2.3], [425, 2.4, -2.3], [443, 3.75, -1.1, 'io'],
  [449, 4.25, -0.5], [455, 4.05, 0.15], [460, 4.6, 0.45], [464, 5.05, -0.2], [468, 5.4, 0.35], [472, 4.85, 1.0], [478, 4.3, 1.4],
  [490, 5.25, 1.55], [496, 6.2, 0.5], [502, 6.55, 1.25], [507, 6.0, 1.95], [512, 5.0, 2.1], [517, 4.1, 1.85], [522, 4.95, 1.0], [528, 5.25, 0.95],
  [566, 5.25, 0.95], [598, 7.0, -1.2], [612, 7.0, -1.2], [660, 6.6, -0.55], [700, 6.0, 0.05], [712, 5.95, 0.1],
  [740, 5.95, 0.1], [762, 6.0, -0.32], [906, 6.0, -0.32], [915, 6.05, -0.5], [946, 7.45, -0.92],
  [1360, 7.45, -0.92], [1378, 7.0, -0.55], [1430, 2.6, 0.9, 'lin'], [1452, 1.05, 1.35, 'os'], [1518, 1.05, 1.35],
  [1519, 2.05, 0.35], [1675, 2.05, 0.35]];
/** sit amount (bench) */
const ZSIT: SK1[] = [[0, 0], [760, 0], [776, 1.03], [782, 1], [905, 1], [915, 0]];
/** crouch frames (the act) */
const CROUCH: [number, number][] = [[946, 1168], [1318, 1356], [1458, 1500]];
/** facing: offset from facing the camera (rad), used while standing; walking faces the move direction */
const ZFACE: SK1[] = [[0, 0.35], [150, 0.35], [158, -0.9, 'snap'], [176, -0.9], [182, 0.05, 'snap'], [192, 0.05], [198, 0.25, 'snap'],
  [233, 0.9], [238, 1.25, 'snap'], [262, 1.25], [272, -1.0, 'snap'], [292, -1.0], [298, 1.15, 'snap'], [316, 1.15], [322, 0.35],
  [354, 1.25], [372, 1.25], [378, 0.2, 'snap'], [404, 0.2], [414, 1.2], [425, 1.2],
  [528, 0.15], [566, 0.15], [612, 0.3], [700, 0.3], [712, 0.15], [740, 0.1], [762, 0.0], [840, 0.0], [850, -0.5], [905, 0.9],
  [946, 0.0], [1168, 0.0], [1272, 0.15], [1312, -0.9, 'io'], [1356, -0.9], [1362, -1.2],
  [1452, 0.6], [1500, 0.6], [1519, -0.2], [1560, -0.2], [1568, -0.55, 'snap'], [1590, 0.0], [1630, -0.6], [1636, 0.05, 'snap'], [1675, 0.05]];

const Z: Beat[] = [
  // ---- A: night yard. bare hand up, CU; "lost" shock; "wife" phone; "Saturday night" up; "took it off" mime; "That's all it took" deadpan
  B(0, 1, 'io', {...WORRY, aR: H(0.16, 0.36, 0.7), aL: DOWN2, hR: 'open', hL: 'open', look: 0.3, ly: -0.38, nod: 0.06, turn: 0.12, lean: 0, y: 0, tilt: 0}),
  B(9, 2, 'snap', {...SHOCK, look: 0.4, nod: -0.05, y: 0.012, lean: -0.04}),
  B(14, 3, 'os', {y: 0, lean: -0.02}),
  B(30, 6, 'io', {...WORRY, aR: H(0.13, 0.4, 0.5), aL: H(0.08, 0.3, 0.3), hL: 'fist', look: 0.4, ly: -0.3, nod: 0.08}),
  B(36, 6, 'io', {aR: H(0.12, 0.42, 0.2), aL: H(0.1, 0.32, 0.1)}),
  B(44, 6, 'io', {aR: DOWN2, aL: PHONE, hL: 'fist', look: -0.15, ly: -0.25, turn: -0.08}),
  B(52, 3, 'snap', {...FOCUS, nod: 0.1}),
  B(83, 3, 'snap', {...WORRY, nod: 0.05, brow: 0.012}),
  B(106, 3, 'snap', {nod: -0.06, look: 0, ly: 0.05, turn: 0, aL: DOWN2}),
  B(108, 2, 'snap', {...SHOCK, vis: 'M', mouth: 'wavy', es: 1.3}),
  B(122, 4, 'os', {lean: -0.05, y: 0.008}),
  B(134, 6, 'io', {...WORRY, lean: 0, y: 0}),
  B(152, 4, 'snap', {look: -0.5, turn: -0.15, nod: 0.05, aR: PULL_A, aL: PULL_A, hR: 'open', hL: 'fist'}),
  B(166, 3, 'snap', {aL: PULL_B, lean: 0.03}),
  B(172, 4, 'io', {lean: 0}),
  B(183, 4, 'snap', {aL: POINT, hL: 'point', aR: DOWN2, hR: 'open', look: -0.6, ly: 0.2, nod: -0.04}),
  B(194, 3, 'snap', {...DEAD, look: 0, turn: 0, nod: 0, aL: DOWN2, aR: DOWN2, hL: 'open', hR: 'open'}),
  B(212, 2, 'snap', {...DEAD, uL: 0.62, uR: 0.62, nod: 0.03}),
  // ---- B room: "flipped" cushion toss right; "drawer" yank left; "cushion" fling over the shoulder
  B(233, 1, 'io', {...EFFORT, aR: DOWN2, aL: DOWN2, look: 0.3, nod: 0.12, lean: 0.1, turn: 0.1, y: 0}),
  B(237, 3, 'in', {aR: H(0.2, 0.1, 0), aL: H(0.18, 0.08, 0), y: -0.03, lean: 0.18}),
  B(241, 1, 'snap', {aR: FLING_UP, aL: FLING_UP, y: 0.02, lean: -0.08, nod: -0.1}),
  B(250, 6, 'io', {aR: DOWN2, aL: DOWN2, lean: 0.06, y: 0, nod: 0.05}),
  B(262, 3, 'snap', {...FOCUS, look: -0.5, turn: -0.1}),
  B(276, 3, 'in', {aL: GRAB, hL: 'fist', aR: DOWN2, lean: 0.12, y: -0.02}),
  B(282, 1, 'snap', {aL: YANK, lean: -0.1, y: 0.01, nod: -0.06, ...EFFORT}),
  B(288, 5, 'io', {aL: DOWN2, hL: 'open', lean: 0.02, y: 0}),
  B(293, 3, 'snap', {look: 0.4, turn: 0.1}),
  B(302, 4, 'in', {aR: H(0.22, 0.05, 0), aL: H(0.2, 0.06, 0), lean: 0.2, y: -0.035}),
  B(306, 1, 'snap', {aR: FLING_BK, aL: FLING_BK, lean: -0.12, y: 0.025, nod: -0.12}),
  B(314, 6, 'io', {aR: DOWN2, aL: DOWN2, lean: 0, y: 0, nod: 0}),
  B(322, 3, 'snap', {...SHOCK, vis: 'M', mouth: 'teeth', look: 0, turn: 0}),
  B(326, 3, 'snap', {...PANT, lean: 0.15}),
  B(354, 3, 'snap', {...FOCUS, lean: 0.05, look: 0.3}),
  B(356, 3, 'in', {aR: GRAB, aL: GRAB, hR: 'fist', hL: 'fist'}),
  B(359, 1, 'snap', {aR: UP, aL: H(0.3, 0.5, 0), y: 0.03, lean: -0.08}),
  B(366, 4, 'io', {y: 0, lean: 0}),
  B(368, 6, 'io', {aR: H(0.2, 0.3, 0.2), aL: DOWN2, hR: 'open', hL: 'open'}),
  B(376, 2, 'snap', {...DEAD, look: 0, nod: 0.02, aR: DOWN2}),
  B(400, 4, 'io', {aR: DOWN2, aL: DOWN2, hR: 'open', hL: 'open', ...STERN}),
  B(414, 3, 'in', {aR: H(0.38, 0.2, 0), hR: 'fist', lean: 0.1}),
  B(416, 1, 'snap', {aR: SH_CARRY_R, aL: SH_CARRY_L, hL: 'fist', lean: 0, ...EFFORT}),
  B(426, 3, 'snap', {...PANT, lean: 0.15}),
  // dig strikes: raise (anticipation hold) then a one-frame strike
  ...[444, 452, 460, 468, 476, 492, 500, 508, 516].flatMap((s, i) => [
    B(s - 5, 3, 'io', {aR: SH_HI_R, aL: SH_HI_L, y: 0.01, lean: -0.06, ...(i === 0 ? EFFORT : {})}),
    B(s, 1, 'snap', {aR: SH_LO_R, aL: SH_LO_L, y: -0.05, lean: 0.22, nod: 0.1}),
    B(s + 3, 2, 'io', {y: -0.02, lean: 0.12})]),
  B(470, 2, 'snap', {...FOCUS, mouth: 'grit'}),
  B(522, 4, 'io', {aR: SH_REST_R, aL: SH_REST_L, y: 0, lean: 0, nod: 0, ...PANT}),
  B(524, 2, 'snap', {...DEAD, nod: 0.04}),
  B(536, 8, 'io', {...SAD, nod: 0.1, y: -0.01}),
  B(562, 3, 'snap', {aR: DOWN2, aL: DOWN2, hR: 'open', hL: 'open', ...FOCUS, nod: 0}),
  B(598, 3, 'in', {aR: REACH, hR: 'fist', lean: 0.12}),
  B(602, 2, 'snap', {aR: DET_R, aL: DET_L, hL: 'fist', lean: 0.04, ...HOPE}),
  B(612, 3, 'io', {...FOCUS}),
  // sweeps keyed to the finds (not a loop: each sweep lands on its word)
  ...([[622, 0.45], [638, -0.3], [650, 0.35], [661, -0.25], [670, 0.3], [686, -0.2]] as [number, number][]).map(([s, v]) => B(s, 7, 'io', {turn: v * 0.4, x: v * 0.02})),
  B(652, 2, 'snap', {...HOPE}), B(658, 4, 'io', {...FOCUS}), B(663, 2, 'snap', {...HOPE}), B(667, 3, 'io', {...FOCUS}),
  B(671, 2, 'snap', {...HOPE}), B(678, 4, 'io', {...FOCUS}), B(689, 2, 'snap', {...HOPE, es: 1.3}),
  B(694, 4, 'in', {aR: REACH, lean: 0.15}), B(700, 3, 'snap', {aR: HOLDUP, hR: 'fist', lean: 0, turn: 0, x: 0}),
  B(706, 3, 'io', {...FOCUS, look: 0.25, ly: 0.1}),
  B(730, 2, 'snap', {...DEAD, look: 0, ly: 0}),
  B(742, 6, 'io', {aR: DOWN2, aL: DOWN2, hR: 'open', hL: 'open', ...SAD}),
  B(777, 4, 'io', {lean: 0.12, nod: 0.12, aR: H(0.12, 0.12, 0), aL: H(0.12, 0.12, 0)}),
  B(792, 8, 'io', {nod: 0.22, lean: 0.22, ...SAD, uL: 0.5, uR: 0.5}),
  B(838, 3, 'snap', {look: -0.7, ly: 0.05, nod: 0.15}),
  B(842, 4, 'io', {nod: 0.02, lean: 0.06, ...FOCUS, look: -0.6}),
  B(851, 2, 'snap', {...SHOCK, vis: 'M', mouth: 'line', es: 1.25}),
  B(864, 12, 'lin', {look: 0.0}),
  B(885, 10, 'lin', {look: 0.6, turn: 0.12}),
  B(888, 2, 'snap', {...EUREKA, mouth: 'line'}),
  B(905, 4, 'snap', {...FOCUS, lean: 0.12, aR: H(0.16, 0.2, 0), aL: H(0.16, 0.2, 0)}),
  B(946, 4, 'io', {lean: 0.06, look: 0.1, ly: -0.2, aR: TORCH, hR: 'fist', aL: DOWN2, turn: 0}),
  B(992, 3, 'snap', {...SHOCK, vis: 'M', mouth: 'line', es: 1.2, look: -0.3, ly: -0.3}),
  // torch picks each stash item on its word: eyes + torch follow
  ...STASH.map(([s], i) => B(s - 2, 3, 'snap', {look: -0.35 + i * 0.18, ly: -0.3, aR: H(0.3 - 0.05 * i, 0.26, -0.4)})),
  B(1006, 2, 'snap', {...FOCUS}), B(1043, 3, 'snap', {...SHOCK, vis: 'M', mouth: 'line', es: 1.2}), B(1060, 5, 'io', {...FOCUS}),
  B(1089, 3, 'snap', {...HOPE, es: 1.28}), B(1099, 2, 'snap', {...HOPE, mouth: 'grin', mt: 0.2}),
  B(1106, 5, 'in', {aL: REACH, hL: 'fist', lean: 0.16}),
  B(1116, 3, 'os', {aL: HOLDUP, lean: 0, look: 0.2, ly: 0.05}),
  B(1127, 2, 'snap', {...DEAD, uL: 0.6, uR: 0.6}),
  B(1150, 5, 'io', {aL: DOWN2, aR: DOWN2, hR: 'open', hL: 'open'}),
  B(1164, 3, 'snap', {...WORRY, look: 0.2, ly: 0.3}),
  B(1172, 6, 'io', {look: 0, ly: 0}),
  B(1205, 4, 'snap', {aL: H(0.06, 0.42, 0.3), look: 0.35, ly: -0.3, nod: 0.08, ...WORRY, es: 1.25}),
  B(1222, 4, 'io', {aL: DOWN2, nod: 0, look: 0, ly: 0}),
  B(1240, 6, 'io', {...FOCUS, nod: 0.06, aR: CHIN, hR: 'fist'}),
  B(1263, 3, 'in', {nod: 0.1}),
  B(1267, 1, 'snap', {...EUREKA, aR: FINGER, hR: 'point', nod: -0.08, y: 0.012}),
  B(1272, 4, 'os', {y: 0}),
  B(1280, 3, 'in', {aR: CHEST, hR: 'fist'}),
  B(1286, 3, 'snap', {aR: H(0.22, 0.4, 0.2), ...FOCUS}),
  B(1318, 4, 'io', {aR: H(0.3, 0.18, 0), lean: 0.12, look: -0.4, ly: -0.25, ...HOPE, mouth: 'smirk'}),
  B(1335, 2, 'snap', {aR: H(0.36, 0.12, 0.2)}),
  B(1356, 3, 'snap', {...SHOCK, vis: 'M', mouth: 'line', look: -0.6, lean: 0}),
  B(1362, 3, 'snap', {...PANT, aR: DOWN2}),
  B(1452, 4, 'io', {...FOCUS, look: -0.3, ly: -0.3, lean: 0.1}),
  B(1484, 3, 'snap', {...SHOCK, vis: 'M', mouth: 'line', es: 1.3}),
  B(1496, 3, 'snap', {...HOPE, mouth: 'grin'}),
  // ---- C: Sunday morning (fresh pose, cut)
  B(1519, 1, 'io', {...FLAT, uL: 0.3, uR: 0.3, aR: DOWN2, aL: HIPS, hL: 'fist', hR: 'open', look: 0, ly: 0, lean: 0, nod: 0, turn: 0, x: 0, y: 0}),
  B(1555, 3, 'snap', {look: -0.6, turn: -0.12, ...WORRY, mouth: 'line'}),
  B(1572, 6, 'io', {...fc({uL: 0.1, uR: 0.1, mouth: 'smile', mt: 0.08, brow: 0.008})}),
  B(1590, 5, 'in', {aL: DOWN2}),
  B(1596, 4, 'os', {aL: RING_SHOW, hL: 'open', look: 0.3, ly: 0.1}),
  B(1610, 5, 'io', {nod: -0.04}),
  B(1628, 6, 'io', {aL: DOWN2, look: -0.5, turn: -0.1}),
  B(1636, 2, 'snap', {...DEAD, look: 0, turn: 0, uL: 0.58, uR: 0.58, nod: 0.03}),
];
export const ZT = new Track(Z);
// arms that the beats do not own while he runs: the walk swings them (unless he carries something)
const CARRY = (f: number) => (f >= 416 && f < 565) || (f >= 602 && f < 742) || (f >= 1286 && f < 1360);
const moveSpeed = (path: PK[], f: number) => { const a = pathXZ(path, f - 1), b = pathXZ(path, f + 1); return Math.hypot(b[0] - a[0], b[1] - a[1]) * 15; };
const moveYaw = (path: PK[], f: number) => { const a = pathXZ(path, f - 2), b = pathXZ(path, f + 2); return Math.atan2(b[0] - a[0], b[1] - a[1]); };
const angLerp = (a: number, b: number, t: number) => { const d = ((b - a) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI; return a + d * t; };
const zLife: Life = {seed: 3, noArms: (f) => moveSpeed(ZP, f) > 1.0 && !CARRY(f), darts: (f) => (moveSpeed(ZP, f) > 0.6 ? 0 : 1)};
const SC = 1;

function person(who: string, path: PK[], faceK: SK1[], tr: Track, life: Life, f: number, extra: Record<string, unknown> = {}, crouch: [number, number][] = [], sitK?: SK1[]): PersonP {
  const [x, z] = pathXZ(path, f), v = moveSpeed(path, f), cam = camF(f).p, camYaw = Math.atan2(cam[0] - x, cam[2] - z);
  const w = sm(0.25, 0.9, v), face = angLerp(camYaw + curve(faceK, f), moveYaw(path, f), w);
  const sk = sitK ? curve(sitK, f) : 0, cr = crouch.some(([a, b]) => f >= a && f < b);
  const act = cr ? 'crouch' : v > 2.6 ? 'panicRun' : v > 0.25 ? 'walk' : 'idle';
  const cw = crouch.reduce((m, [a, b]) => Math.max(m, sm(a - 1, a + 5, f) * (1 - sm(b - 5, b + 1, f))), 0);
  const pf = perfWindow(tr, f, life) as unknown as Record<string, number>[];
  if (cw > 0) for (const k of pf) k.y = (k.y ?? 0) - 0.5 * cw;
  const o: Record<string, unknown> = {who, p: [x, 0, z], act, face, seed: life.seed, perf: pf, ...extra};
  if (act !== 'walk' && act !== 'panicRun') o.frontArms = true;
  if (act === 'walk' || act === 'panicRun') o.pace = paceFor(act, SC, Math.max(0.6, v));
  if (sk > 0.001) { o.sitK = sk; o.p = [x, -0.06 * Math.min(1, sk), z]; }
  return P_(o);
}

// ---------------------------------------------------------------- the dog (2D cut-out, drawn in set.tsx)
const DP: PK[] = [[0, 0.62, -3.6], [828, 0.62, -3.6], [838, 0.75, -2.55, 'lin'], [850, 2.8, -1.55, 'lin'], [870, 5.0, -1.45, 'lin'], [892, 7.2, -1.7, 'lin'], [906, 8.0, -2.2, 'io'],
  [1290, 8.0, -2.2], [1306, 7.0, -0.95, 'os'], [1372, 7.0, -0.95], [1380, 6.4, -0.6, 'in'], [1418, 0.55, 1.4, 'lin'], [1428, -0.05, 1.75, 'os'],
  [1468, -0.05, 1.75], [1478, -0.5, 2.25, 'io'], [1518, -0.5, 2.25], [1519, 2.75, 0.55], [1675, 2.75, 0.55]];
export type DogS = {x: number; z: number; speed: number; dir: number; dist: number; mode: 'trot' | 'run' | 'sit' | 'sniff' | 'dig' | 'stand' | 'hide'; sock: boolean; head: number; tail: number; mud: number; vis: boolean};
export function dogAt(f: number): DogS {
  const [x, z] = pathXZ(DP, f), v = moveSpeed(DP, f), a = pathXZ(DP, f - 3), b = pathXZ(DP, f + 3);
  let dist = 0; for (let k = 0; k < f; k += 3) { const p = pathXZ(DP, k), q = pathXZ(DP, k + 3); dist += Math.hypot(q[0] - p[0], q[1] - p[1]); }
  const dx = b[0] - a[0], mode: DogS['mode'] = f < 828 ? 'hide' : f >= 906 && f < 1290 ? 'hide' : v > 3 ? 'run' : v > 0.3 ? 'trot' : f >= 1428 && f < 1480 ? 'dig' : f >= 1330 && f < 1360 ? 'sniff' : f >= 1306 && f < 1372 ? 'sit' : 'stand';
  const sniff = mode === 'sniff' ? 0.06 * Math.max(0, Math.sin((f - 1330) * 1.1)) : 0;
  const tail = mode === 'trot' || mode === 'run' ? 0.6 : (f >= 1335 && f < 1372) || f >= 1600 ? 0.5 + 0.45 * Math.sin(f * 0.9) : f >= 1519 ? 0.7 : 0.55;
  return {x, z, speed: v, dir: Math.abs(dx) > 0.01 ? Math.sign(dx) : f >= 1519 ? 1 : f >= 1290 ? -1 : 1, dist, mode, sock: f >= 828 && f < 906, head: sniff, tail, mud: f >= 1440 ? 1 : 0, vis: mode !== 'hide'};
}

// ---------------------------------------------------------------- the wife (Sunday)
const WP: PK[] = [[1519, 0.62, -3.5], [1548, 0.62, -3.5], [1556, 0.66, -2.75, 'lin'], [1572, 1.0, -1.75, 'lin'], [1588, 1.12, -0.95, 'os'], [1675, 1.12, -0.95]];
const WFACE: SK1[] = [[1519, 0.2], [1588, 0.2], [1596, 0.6], [1632, 0.6], [1638, 0.85], [1675, 0.85]];
const W: Beat[] = [
  B(1519, 1, 'io', {...fc({uL: 0.2, uR: 0.2, brow: 0.006, mouth: 'smile'}), aR: DOWN2, aL: DOWN2, hR: 'open', hL: 'open', look: 0.2, lean: 0, nod: 0}),
  B(1588, 4, 'io', {...WIFE_SMILE, look: 0.5, aR: H(0.1, 0.36, 0.3), aL: H(0.12, 0.34, 0.3)}),
  B(1608, 3, 'snap', {...WIFE_GRIN, nod: -0.05}),
  B(1625, 4, 'io', {...WIFE_SMILE, nod: 0.04, look: 0.6, aR: DOWN2, aL: HIPS, hL: 'fist'}),
  B(1644, 3, 'snap', {...WIFE_GRIN, uL: 0.45, uR: 0.45}),
];
const WT = new Track(W);
const wLife: Life = {seed: 11, noArms: (f) => moveSpeed(WP, f) > 0.6};

// ---------------------------------------------------------------- props + world state
export type Things = {t: number; f: number;
  holes: number; holeAge: number[]; shovel: 'lean' | 'hand' | 'drop'; detector: 'lean' | 'hand' | 'drop'; lidOpen: number;
  drawer: number; cushA: number; cushB: number; finds: number[]; stash: number; torchOn: boolean; torchTo: [number, number, number];
  candy: 'stash' | 'hand'; scarf: number; potDig: number; ringK: number; dawn: number; phone: boolean; bareHand: boolean; ringOn: boolean; morning: boolean};
function things(f: number): Things {
  const holes = HOLE_F.filter((h) => f >= h).length;
  const ti = STASH.reduce((n, [s]) => (f >= s - 2 ? n + 1 : n), 0) - 1, tgt = STASH[Math.max(0, Math.min(STASH.length - 1, ti))];
  return {t: f / 30, f, holes, holeAge: HOLE_F.map((h) => f - h),
    shovel: f < 416 ? 'lean' : f < 540 ? 'hand' : 'drop', detector: f < 602 ? 'lean' : f < 742 ? 'hand' : 'drop', lidOpen: sm(357, 362, f) * (1 - sm(398, 406, f)),
    drawer: sm(281, 284, f), cushA: f - 241, cushB: f - 306, finds: FINDS.map(([s]) => f - s), stash: ti, torchOn: f >= 946 && f < 1168, torchTo: [tgt[1], 0.08, tgt[2]],
    candy: f >= 1112 && f < 1150 ? 'hand' : 'stash', scarf: f >= 1284 && f < 1362 ? 1 : 0, potDig: f - 1430, ringK: sm(1470, 1484, f),
    dawn: f >= 1519 ? 1 : sm(1164, 1300, f) * 0.3, phone: f >= 44 && f < 106, bareHand: f < 44, ringOn: f >= 1519, morning: f >= 1519};
}

export function stage(f: number): Stage {
  const P: PersonP[] = [];
  const cr = f >= 1519 ? [] : CROUCH;
  P.push(person(ZAIN, ZP, ZFACE, ZT, zLife, f, {}, cr, f < 1519 ? ZSIT : undefined));
  if (f >= 1519) P.push(person(WIFE, WP, WFACE, WT, wLife, f, {}));
  return {people: P, carts: [], extra: [shotAt(f).name], cars: [], meters: [], things: things(f), clock: 22, nStoryCars: 0};
}
export const _h = hash;
