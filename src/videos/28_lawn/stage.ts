// 28_lawn staging: "Why He Mowed His Lawn at 3 AM". Engine characters (cast20 / kit): Franklin = 'dada', Margaret = 'nani',
// the burglar = Bilal in black, police = 'cole' + Bhola in uniform, neighbours in pyjamas, the dog (2D cut-out from 27_ring).
// Every action is keyed to its narration word (timeline.ts, frame = word start * 30). No idle loops: holds + blinks + eye darts.
import {TOTAL, shotAt} from '../../engine/core/clock';
import type {PersonP} from '../../engine/chars/rig';
import {paceFor} from '../../engine/chars/pose';
import {applyKitFeel} from '../../engine/kit/kit';
import {WARDROBE, wear} from '../../engine/kit/cast20';
import {Track, B, H, REST, perfWindow, pathXZ, curve, sm, hash, type Beat, type Ch, type PK, type SK1, type Life} from './anim';
import {camF, CUT_B, CUT_C, CUT_F, CUT_D} from './takes';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: any[]; extra: string[]; cars: any[]; meters: any[]; things: Things; clock: number; nStoryCars: number};
applyKitFeel();
type V3 = [number, number, number];
const P_ = (o: Record<string, unknown>) => o as unknown as PersonP;

// ---------------------------------------------------------------- cast
export const FRANK: string = 'dada';
export const MARG: string = 'nani';
export const BURG = wear('bilal', 'burglar', {hairStyle: 'slick', hair: '#4a3628', ears: true, outfit: 'hoodie', main: '#383b48', second: '#4c5060', accent: '#8a2a2a', hat: 'beanie', hatCol: '#22232a', hatBand: '#2e3038', hatDy: 0.03, pants: '#2a2c34', glasses: false});
export const COLE: string = 'cole';
export const COP2 = wear('bhola', 'cop', {hairStyle: 'bald', outfit: 'police', main: '#2a3a5e', second: '#f0ece0', accent: '#e8c040', badge: '#e8c040', pants: '#1f2c4a', hat: 'police', hatCol: '#1f2c4a', hatBand: '#111a2e', hatDy: 0.05});
export const N1 = wear('khala', 'pj', {outfit: 'pjs', main: '#f2a7b8', second: '#f6efe2', accent: '#c94f6e', pants: '#f2a7b8'});
export const N2 = wear('hakeem', 'pj', {outfit: 'pjs', main: '#9fc4e8', second: '#f4f0e6', accent: '#3d6fa8', pants: '#9fc4e8'});
export const N3 = wear('sana', 'pj', {outfit: 'pjs', main: '#b9e0a5', second: '#f4f0e6', accent: '#4f8a3c', pants: '#b9e0a5'});
export const YF = WARDROBE['zain:wedding'];
export const YM = wear('ayesha', 'bride', {hairStyle: 'bun', outfit: 'dress', main: '#f7f3ea', second: '#f6efe2', accent: '#e0b040', dots: '#efe4cf', lace: true});

// ---------------------------------------------------------------- places (x right, z toward the street)
/** the birdhouse with the hidden camera (on Franklin's side of the picket fence) */
export const BIRD: V3 = [-11.75, 0, -0.35];
export const CAM_LENS: V3 = [-11.82, 2.02, -0.42];
/** Margaret's side (back) door: wall x = -15, centre z = -5.5, faces +x */
export const BDOOR: V3 = [-15, 0, -5.5];
export const GATE_Z = -1.6;
export const MPORCH: V3 = [-18.2, 0.36, 0.55];
export const MWIN: V3 = [-16.7, 0, -1.15];          // Margaret at her front window (inside), D
export const CAR_STOP: V3 = [-7.6, 0, 19.6];
export const CAR_C: V3 = [-10.6, 0, 19.6];           // the car in the morning (C)
export const CHAIR_COP: V3 = [-3.7, 0, 14.75];
export const LCHAIR: V3 = [-11.35, 0, 2.55];         // Franklin's lawn chair (D)

// ---------------------------------------------------------------- faces
const BASE: Ch = {es: 1, uL: 0.4, uR: 0.4, dL: 0, dR: 0, brow: 0, bhL: 0, bhR: 0, baL: 0, baR: 0, mouth: 'line', vis: 'M', mt: 0};
const fc = (o: Ch): Ch => ({...BASE, ...o});
const FLAT = fc({});
const CALM = fc({uL: 0.46, uR: 0.46, mt: 0.02});
const WORRY = fc({es: 1.15, uL: 0, uR: 0, brow: 0.008, bhL: 0.006, bhR: 0.006, baL: -0.28, baR: -0.28, mouth: 'wavy'});
const STERN = fc({uL: 0.48, uR: 0.48, brow: -0.006, baL: 0.22, baR: 0.22, mt: -0.15});
const ANGRY = fc({es: 1.05, uL: 0.3, uR: 0.3, brow: -0.012, baL: 0.32, baR: 0.32, mouth: 'frown', mt: -0.2});
const SHOCK = fc({es: 1.35, uL: 0, uR: 0, brow: 0.024, baL: -0.1, baR: -0.1, mouth: 'o', vis: 'O'});
const DEAD = fc({uL: 0.56, uR: 0.56, mt: -0.05});
const SAD = fc({uL: 0.38, uR: 0.38, dL: 0.08, dR: 0.08, brow: 0.006, baL: -0.32, baR: -0.32, mouth: 'frown'});
const SOFT = fc({uL: 0.35, uR: 0.35, brow: 0.004, baL: -0.18, baR: -0.18, mouth: 'smile', mt: 0.04});
const HAPPY = fc({es: 1.05, uL: 0.15, uR: 0.15, brow: 0.006, mouth: 'smile', mt: 0.15});
const GRIN = fc({es: 1.0, uL: 0.3, uR: 0.3, brow: 0.008, mouth: 'grin', mt: 0.2});
const SMUG = fc({uL: 0.5, uR: 0.5, brow: -0.002, baL: 0.1, baR: -0.05, mouth: 'smirk', mt: 0.12});
const SLY = fc({es: 0.95, uL: 0.42, uR: 0.42, brow: -0.006, baL: 0.24, baR: 0.24, mouth: 'smirk', mt: 0.05});
const FOCUS = fc({es: 0.95, uL: 0.3, uR: 0.3, brow: -0.004, baL: 0.16, baR: 0.16, mt: -0.05});
const EFFORT = fc({es: 0.9, uL: 0.45, uR: 0.45, brow: -0.01, baL: 0.3, baR: 0.3, mouth: 'grit', mt: -0.1});
const PANT = fc({es: 1.05, uL: 0.2, uR: 0.2, brow: 0.004, baL: -0.12, baR: -0.12, mouth: 'pant', vis: 'O'});
const PUZZLE = fc({es: 1.05, uL: 0.2, uR: 0.32, brow: 0.01, bhL: 0.008, bhR: -0.002, baL: -0.2, baR: 0.15, mouth: 'wavy'});

// ---------------------------------------------------------------- arms
const DOWN = REST, DOWN2: [number, number, number] = [0.08, 0.16, 0];
const HIPS = H(0.24, 0.03, 0.2), CHEST = H(0.04, 0.38, 0.1), CHIN = H(0.05, 0.52, 0.2);
const PUSH = H(0.15, 0.27, 0.25), STOPHAND = H(0.42, 0.62, 0.2), POINT = H(0.5, 0.36, 0), OFFER = H(0.4, 0.36, 0.3);
const PAD = H(0.1, 0.36, 0.4), WRITE = H(0.12, 0.42, 0.2), MUG = H(0.12, 0.42, 0.45), SIP = H(0.05, 0.6, 0.5);
const CLIP = H(0.1, 0.34, 0.45), SIGN = H(0.14, 0.4, 0.2), RAISE = H(0.2, 0.78, 0.3), REACH = H(0.38, 0.6, 0.1);
const CUFF = H(0.0, 0.16, 0.2), BAR_HI = H(0.24, 0.58, 0.3), BAR_LO = H(0.3, 0.3, 0.1), BAR_L = H(0.2, 0.3, 0.1);
const UP = H(0.16, 0.84, 0), SHRUG = H(0.36, 0.24, 0.6), PAPER = H(0.22, 0.6, 0.4), TEAR = H(0.32, 0.5, 0.3), CAN = H(0.2, 0.22, 0.2);
const ARMIN = H(0.02, 0.3, 0.2), CASE = H(0.16, 0.02, 0), WAVE = H(0.34, 0.7, 0.4), LAP = H(0.12, 0.2, 0.2);

// ---------------------------------------------------------------- person helper
const moveSpeed = (path: PK[], f: number) => { const a = pathXZ(path, f - 1), b = pathXZ(path, f + 1); return Math.hypot(b[0] - a[0], b[1] - a[1]) * 15; };
const moveYaw = (path: PK[], f: number) => { const a = pathXZ(path, f - 2), b = pathXZ(path, f + 2); return Math.atan2(b[0] - a[0], b[1] - a[1]); };
const angLerp = (a: number, b: number, t: number) => { const d = ((b - a) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI; return a + d * t; };
type Opt = {face?: SK1[]; to?: (f: number) => [number, number] | null; toK?: number | ((f: number) => number); crouch?: [number, number][]; sitK?: SK1[]; lift?: SK1[]; moveK?: number; act?: (f: number) => string | null; extra?: Record<string, unknown>};
function person(who: string, path: PK[], tr: Track, life: Life, f: number, o: Opt = {}): PersonP {
  const [x, z] = pathXZ(path, f), v = moveSpeed(path, f), cam = camF(f).p, camYaw = Math.atan2(cam[0] - x, cam[2] - z);
  let face = camYaw + (o.face ? curve(o.face, f) : 0);
  const tg = o.to ? o.to(f) : null; if (tg) face = angLerp(face, Math.atan2(tg[0] - x, tg[1] - z), typeof o.toK === 'function' ? o.toK(f) : o.toK ?? 0.45);
  const w = sm(0.25, 0.9, v) * (o.moveK ?? 1); face = angLerp(face, moveYaw(path, f), w);
  const sk = o.sitK ? curve(o.sitK, f) : 0, cr = (o.crouch ?? []).some(([a, b]) => f >= a && f < b);
  let act = cr ? 'crouch' : v > 2.6 ? 'panicRun' : v > 0.25 ? 'walk' : 'idle'; const forced = o.act ? o.act(f) : null; if (forced) act = forced;
  const cw = (o.crouch ?? []).reduce((m, [a, b]) => Math.max(m, sm(a - 1, a + 5, f) * (1 - sm(b - 5, b + 1, f))), 0);
  const pf = perfWindow(tr, f, life) as unknown as Record<string, number>[];
  if (cw > 0) for (const k of pf) k.y = (k.y ?? 0) - 0.4 * cw;
  // sidewalk slabs (realkit Street: y 0.072, near side z 14.05..15.45, far side z 23.75..25.15): feet stand on the slab, not in it
  const walkY = 0.072 * Math.max(sm(13.95, 14.05, z) * (1 - sm(15.5, 15.6, z)), sm(23.7, 23.8, z) * (1 - sm(25.1, 25.2, z)));
  // Margaret's porch slab (set.tsx: 10 cm, x -20.4..-16.8, z -0.4..1.6)
  const porchY = 0.1 * sm(-20.45, -20.35, x) * (1 - sm(-16.85, -16.75, x)) * sm(-0.45, -0.35, z) * (1 - sm(1.55, 1.65, z));
  const lift = (o.lift ? curve(o.lift, f) : 0) + Math.max(walkY, porchY);
  const r: Record<string, unknown> = {who, p: [x, lift, z], act, face, seed: life.seed, perf: pf, ...(o.extra ?? {})};
  if (act !== 'walk' && act !== 'panicRun') r.frontArms = true;
  if (act === 'walk' || act === 'panicRun') r.pace = paceFor(act as 'walk', 1, Math.max(0.6, v));
  if (sk > 0.001) { r.sitK = sk; r.p = [x, -0.06 * Math.min(1, sk) + lift, z]; }
  return P_(r);
}
const life = (seed: number, path?: PK[], carry?: (f: number) => boolean): Life => ({seed, noArms: path ? (f) => moveSpeed(path, f) > 1.2 && !(carry && carry(f)) : undefined, darts: path ? (f) => (moveSpeed(path, f) > 0.6 ? 0 : 1) : undefined});

// ================================================================= FRANKLIN
// A: mows toward the lens (0-62), on toward the street (62-150), stops at the cop, pays (163-215), mows away (220-) in lanes.
// C: stands by his mower (morning), looks at Margaret's house. D: sits in a lawn chair by the fence.
const FP: PK[] = [
  [0, -6.0, 4.6], [62, -6.0, 6.9, 'lin'], [150, -6.15, 11.9, 'lin'], [160, -6.15, 12.05, 'os'], [222, -6.15, 12.05],
  [262, -6.15, 8.6, 'in'], [330, -6.15, 4.4, 'lin'], [345, -7.6, 4.4, 'io'], [480, -7.6, 12.3, 'lin'], [500, -9.0, 12.3, 'io'], [572, -9.0, 8.0, 'lin'],
  [CUT_C, -7.2, 9.4], [CUT_F - 1, -7.2, 9.4],
  [CUT_D, LCHAIR[0], LCHAIR[2]], [1810, LCHAIR[0], LCHAIR[2]]];
const MOWING = (f: number) => f < 160 || (f >= 222 && f < CUT_B);
const F_FACE: SK1[] = [[0, 0], [150, 0], [156, -0.55, 'io'], [222, -0.55], [CUT_C, 0.15], [1462, 0.15], [1476, 0.95, 'io'], [1500, 0.75], [CUT_F, 0.75],
  [CUT_D, 0.75], [1690, 0.75], [1700, 0.45, 'io'], [1810, 0.45]];
const FB: Beat[] = [
  B(0, 1, 'io', {...STERN, uL: 0.5, uR: 0.5, aR: PUSH, aL: PUSH, hR: 'fist', hL: 'fist', look: 0, ly: -0.15, nod: 0.05, lean: 0.08, turn: 0, x: 0, y: 0}),
  B(38, 3, 'snap', {nod: 0.02, ly: 0.05}),                       // "3 AM": eyes up to the lens, dead calm
  B(64, 2, 'snap', {...CALM, ly: -0.1}),
  B(100, 4, 'io', {look: 0.35, ly: 0.05}),                        // the car lights hit him: a glance, nothing more
  B(112, 4, 'io', {look: 0, ly: -0.1}),
  B(133, 2, 'snap', {...STERN, nod: 0.06}),                       // "did not stop"
  B(146, 2, 'snap', {nod: -0.03}),
  B(158, 4, 'io', {aR: DOWN2, hR: 'open', lean: 0, look: 0.2, ly: 0.12, nod: 0}),
  B(164, 6, 'io', {aL: DOWN2, hL: 'open'}),                      // lets go of the mower he swung to his side
  B(173, 2, 'snap', {...FLAT, uL: 0.5, uR: 0.5}),                // "Franklin?" deadpan at the cop
  B(187, 4, 'in', {aR: CHEST, hR: 'fist'}),                       // "he paid": hand to the cardigan pocket
  B(197, 4, 'os', {aR: OFFER, hR: 'open', lean: 0.05}),          // the cash out to the cop
  B(209, 3, 'snap', {...CALM, nod: 0.08}),                        // "fine." a polite nod
  B(214, 5, 'io', {aR: CHEST, hR: 'fist', lean: 0}),             // takes the ticket, pockets it
  B(220, 4, 'io', {aR: PUSH, aL: PUSH, hR: 'fist', hL: 'fist', ...STERN, look: 0, ly: -0.12, nod: 0.05, lean: 0.08}),
  B(253, 3, 'snap', {uL: 0.55, uR: 0.55}),
  // C (morning): by the mower, then the look to her house
  B(CUT_C, 1, 'io', {...CALM, aR: DOWN2, aL: DOWN2, hR: 'open', hL: 'open', look: 0, ly: 0, nod: 0, lean: 0, turn: 0}),
  B(1476, 6, 'io', {...SOFT, look: -0.25, ly: 0.02}),
  B(1498, 3, 'snap', {uL: 0.48, uR: 0.48, mt: 0.0, mouth: 'line'}),
  B(1510, 6, 'io', {nod: 0.06, uL: 0.52, uR: 0.52}),
  // D (night): in the lawn chair, hands in the lap, eyes on her window
  B(CUT_D, 1, 'io', {...SOFT, mouth: 'line', mt: 0, aR: LAP, aL: LAP, hR: 'open', hL: 'open', look: -0.3, ly: 0.12, nod: -0.02, lean: 0.04, turn: 0}),
  B(1660, 6, 'io', {look: -0.35, ly: 0.15}),
  B(1700, 8, 'io', {...SOFT, mt: 0.06, look: -0.4, ly: 0.14}),     // "she still": the smallest smile
  B(1722, 10, 'io', {uL: 0.6, uR: 0.6, nod: 0.05}),              // "know." eyes half shut, at peace
];
const FT = new Track(FB);

// ================================================================= COLE (police officer 1)
// A: car stops (f100), he gets out on the curb side, walks to the lawn edge, hand up "stop", writes the ticket, takes the cash.
// Then the hidden camera: sneaks to the birdhouse (485-572). C: holds the cuffed burglar by the car.
const CP: PK[] = [[0, -7.2, 17.6], [92, -7.2, 17.6], [150, -5.5, 13.6, 'lin'], [470, -5.5, 13.6], [471, -12.1, 0.9], [492, -12.1, 0.9], [505, -11.95, 0.35, 'io'], [534, -11.95, 0.35], [560, -11.95, 2.05, 'lin'], [572, -11.95, 2.05],
  [CUT_C, -9.7, 17.3], [1532, -9.7, 17.3]];
const C_FACE: SK1[] = [[0, 0], [140, 0], [146, 0.5, 'io'], [226, 0.5], [236, 0.05, 'io'], [262, 0.1], [470, 0.2], [471, 0.2], [CUT_C, -0.15], [1532, -0.15]];
const CB: Beat[] = [
  B(0, 1, 'io', {...STERN, aR: DOWN2, aL: DOWN2, hR: 'open', hL: 'open', look: 0, ly: 0, nod: 0, lean: 0, turn: 0}),
  B(125, 4, 'os', {aR: STOPHAND, hR: 'open', ...STERN, look: -0.2}),   // "But he did not stop": the stop hand
  B(146, 3, 'snap', {...WORRY, mouth: 'o', vis: 'O', es: 1.2}),       // he does NOT stop
  B(160, 6, 'io', {aR: DOWN2, ...STERN}),
  B(168, 4, 'io', {aR: PAD, aL: WRITE, hR: 'fist', hL: 'fist', ly: -0.25, look: 0.1}),   // the ticket pad
  B(176, 3, 'snap', {aL: H(0.14, 0.38, 0.2)}), B(181, 3, 'snap', {aL: WRITE}), B(186, 3, 'snap', {aL: H(0.16, 0.4, 0.2)}),
  B(197, 3, 'snap', {...SHOCK, vis: 'M', mouth: 'line', es: 1.2, ly: 0.05, look: -0.1}),  // the cash
  B(205, 4, 'io', {aL: OFFER, hL: 'open'}), B(212, 4, 'io', {aL: DOWN2, ...DEAD}),
  B(236, 3, 'snap', {...DEAD, uL: 0.6, uR: 0.6, nod: 0.04}),
  // the camera job: crouched at the birdhouse, raises the camera on "camera", sets it in, sly
  B(471, 1, 'io', {...SLY, aR: CHEST, aL: DOWN2, hR: 'fist', hL: 'open', look: 0.2, ly: 0.1, nod: 0, lean: 0}),
  B(507, 4, 'os', {aR: H(0.28, 0.86, 0.4), hR: 'fist', ly: 0.35, look: 0.1}),
  B(521, 5, 'io', {aR: H(0.22, 0.92, 0.2), aL: H(0.2, 0.84, 0.2), hL: 'open'}),
  B(536, 3, 'snap', {...SMUG, aR: DOWN2, aL: DOWN2, hR: 'open', ly: 0.05, look: 0.3}),
  B(548, 3, 'snap', {...SLY, look: 0.5, nod: 0.05}),
  // C
  B(CUT_C, 1, 'io', {...STERN, aR: H(0.3, 0.3, 0.3), aL: HIPS, hR: 'fist', hL: 'fist', look: 0.3, ly: 0, nod: 0}),
  B(1213, 3, 'snap', {nod: -0.05, uL: 0.42, uR: 0.42}),
  B(1294, 3, 'snap', {...SHOCK, vis: 'M', mouth: 'line', es: 1.15, look: 0.2}),
  B(1333, 4, 'io', {...ANGRY, look: 0.4}),
];
const CT = new Track(CB);

// ================================================================= COP 2 (Bhola): coffee in a folding chair on the sidewalk (A), the pocket (C)
const BP: PK[] = [[0, CHAIR_COP[0], CHAIR_COP[2]], [CUT_B, CHAIR_COP[0], CHAIR_COP[2]], [CUT_C, -8.6, 17.0], [1532, -8.6, 17.0]];
const B_SIT: SK1[] = [[0, 1], [CUT_B, 1], [CUT_C, 0], [1532, 0]];
const B_FACE: SK1[] = [[0, -0.5], [CUT_B, -0.5], [CUT_C, 0.35], [1532, 0.35]];
const BB: Beat[] = [
  B(0, 1, 'io', {...CALM, aR: MUG, aL: LAP, hR: 'fist', hL: 'open', look: -0.4, ly: 0.05, nod: 0, lean: -0.04}),
  B(319, 4, 'os', {aR: H(0.14, 0.5, 0.45)}),                       // "coffee": mug up
  B(326, 3, 'snap', {...SMUG}),
  B(343, 5, 'io', {aR: SIP, uL: 0.8, uR: 0.8, nod: -0.04}),        // "watch": the sip
  B(352, 5, 'io', {aR: MUG, ...HAPPY, uL: 0.45, uR: 0.45, nod: 0.02}),
  B(380, 3, 'snap', {look: -0.6}),
  // C: the pocket
  B(CUT_C, 1, 'io', {...STERN, aR: DOWN2, aL: DOWN2, hR: 'open', hL: 'open', look: 0.3, ly: -0.05, nod: 0, lean: 0}),
  B(1237, 4, 'in', {aR: H(0.42, 0.18, 0), hR: 'fist', lean: 0.1, look: 0.5, ly: -0.2}),
  B(1250, 5, 'os', {aR: PAPER, hR: 'fist', lean: -0.02, ...FOCUS, ly: 0.2, look: 0.1}),
  B(1270, 3, 'snap', {...SHOCK, vis: 'M', mouth: 'line', es: 1.2}),
  B(1294, 3, 'snap', {...ANGRY, look: 0.5}),
];
const BT = new Track(BB);

// ================================================================= NEIGHBOURS (pyjamas at night, day clothes in C)
// A: a row on the sidewalk, the clipboard passes down the row on "signed", all glare at "kick him out".
const NROW: [number, number][] = [[-8.3, 14.55], [-9.55, 14.7], [-10.8, 14.6]];
const NCROW: [number, number][] = [[-13.0, 14.7], [-14.3, 14.55], [-15.6, 14.7]];
const nPath = (i: number): PK[] => [[0, NROW[i][0], NROW[i][1]], [CUT_B, NROW[i][0], NROW[i][1]], [CUT_C, NCROW[i][0], NCROW[i][1]], [1532, NCROW[i][0], NCROW[i][1]]];
/** who holds the clipboard when (index 0..2, 3 = handed to the dog) */
export const CLIPK: [number, number][] = [[0, 0], [393, 1], [406, 2], [452, 3]];
const signer = (f: number) => { let w = 0; for (const [a, i] of CLIPK) if (f >= a) w = i; return w; };
const nBeats = (i: number): Beat[] => {
  const sF = [376, 394, 407][i];
  return [
    B(0, 1, 'io', {...FOCUS, aR: DOWN2, aL: DOWN2, hR: 'open', hL: 'open', look: 0.15, ly: 0, nod: 0, lean: 0, turn: 0}),
    B(sF - 6, 4, 'io', {aR: CLIP, aL: SIGN, hR: 'fist', hL: 'fist', ly: -0.3, look: 0.1, ...STERN}),
    B(sF, 2, 'snap', {aL: H(0.18, 0.4, 0.2)}), B(sF + 3, 2, 'snap', {aL: SIGN}), B(sF + 6, 2, 'snap', {aL: H(0.18, 0.41, 0.2)}),
    B(sF + 12, 4, 'io', {aR: DOWN2, aL: DOWN2, hR: 'open', hL: 'open', ly: 0}),
    B(407 + i * 2, 3, 'snap', {...ANGRY, look: 0.5, ly: 0.05}),
    B(415 + i * 2, 4, 'os', {aR: i === 1 ? POINT : DOWN2, hR: i === 1 ? 'point' : 'open', aL: i === 0 ? HIPS : DOWN2, hL: i === 0 ? 'fist' : 'open'}),
    B(447 + i * 2, 3, 'snap', {...DEAD, look: -0.5, ly: -0.15, aR: DOWN2, hR: 'open'}),      // "dog": they look down at the dog
    ...(i === 2 ? [B(452, 4, 'io', {aR: H(0.3, 0.2, 0.3), hR: 'fist', lean: 0.1})] : []),
    // C (morning): ashamed, the tear, the puzzle
    B(CUT_C, 1, 'io', {...STERN, aR: i === 0 ? CLIP : DOWN2, aL: DOWN2, hR: i === 0 ? 'fist' : 'open', hL: 'open', look: 0.4, ly: 0, nod: 0, lean: 0}),
    B(1355 + i * 4, 6, 'io', {...SAD, nod: 0.14, ly: -0.3, look: 0.1}),
    ...(i === 0 ? [B(1393, 4, 'in', {aR: PAPER, aL: PAPER, hR: 'fist', hL: 'fist', nod: 0.04, ly: -0.1}), B(1398, 2, 'snap', {aR: TEAR, aL: TEAR, ...EFFORT}),
      B(1418, 6, 'io', {aR: DOWN2, aL: DOWN2, hR: 'open', hL: 'open', ...SAD})] : []),
    B(1436 + i * 3, 4, 'snap', {...PUZZLE, nod: -0.02, look: i === 1 ? -0.5 : 0.5, ly: 0.05}),
    B(1452 + i * 2, 5, 'os', {aR: SHRUG, aL: SHRUG, hR: 'open', hL: 'open'}),
    B(1470, 6, 'io', {aR: DOWN2, aL: DOWN2}),
    B(1490 + i * 3, 4, 'snap', {look: 0.7, ly: 0.05, ...fc({es: 1.12, uL: 0.1, uR: 0.1, brow: 0.01, mouth: 'line'})}),
  ];
};
const NT = [0, 1, 2].map((i) => new Track(nBeats(i)));

// ================================================================= BURGLAR (B: the footage; C: cuffed by the car)
// gate fence at z = -1.6 (x -15 .. -12.5). Comes from the street side, climbs over, creeps to the side door, pries, runs.
// he comes over Margaret's BACK fence (z = -8.5), toward the hidden lens, creeps to her side door (x = -15, z = -5.5), pries, and runs back over it.
const GP: PK[] = [[CUT_B, -14.05, -9.3], [648, -14.05, -9.05], [656, -14.05, -8.8, 'io'], [667, -14.05, -8.8], [668, -14.05, -8.33, 'lin'], [680, -14.05, -8.33], [683, -14.05, -8.15, 'io'], [691, -14.05, -8.15],
  [696, -14.05, -7.85, 'io'], [703, -14.05, -7.7, 'io'],  // stays clear of the cottage eave (z -7.97) until he is down
  [712, -14.05, -7.5], [740, -14.3, -6.4, 'lin'], [757, -14.3, -5.5, 'io'], [940, -14.3, -5.5], [956, -14.3, -6.1, 'in'], [970, -14.05, -7.8, 'lin'], [976, -14.05, -8.1, 'snap'], [982, -14.05, -8.2, 'io'],
  [985, -14.05, -8.22, 'io'], [988, -14.05, -8.22], [989, -14.05, -8.78, 'lin'], [1004, -14.05, -9.15, 'in'],
  [1107, -14.05, -9.3],
  [CUT_C, -9.3, 17.75], [1532, -9.3, 17.75]];  // a step behind Cole, so the two never share a depth
// over the 1.8 m back fence (boards z -8.48..-8.52, rails to -8.6): the way a person really does it. Hauls up, SITS on the top (hips on the rail),
// swings the legs over in one frame (the card jumps from behind the fence to in front, so no frame has it inside the fence; audit: 0 flags),
// sits on "climbed", hops down. Out: the same, mirrored, and he sinks away behind the fence.
const G_LIFT: SK1[] = [[CUT_B, -0.3], [650, -0.3], [657, 0.95, 'snap'], [663, 1.38, 'io'], [680, 1.38], [689, 0, 'in'], [740, 0], [745, 0.34, 'io'], [955, 0.34], [959, 0, 'in'],  // up onto the 0.34 m back stoop and off it
  [976, 0], [981, 0.5, 'snap'], [985, 0.95, 'io'], [988, 1.38, 'io'], [989, 1.38], [996, 0.1, 'in'], [1006, 0, 'io'], [1030, -0.5, 'io'],
  [1058, -0.5], [1068, 0.22, 'io'], [1090, 0.22], [1102, -0.6, 'in'], [1107, -0.6], [CUT_C, 0], [1532, 0]];
const G_SIT: SK1[] = [[0, 0], [659, 0], [663, 1, 'io'], [680, 1], [684, 0.85], [689, 0, 'io'],  /* slides off the top still seated, legs reach for the ground */ [985, 0], [988, 1, 'io'], [990, 1], [996, 0, 'io']];
const G_CROUCH: [number, number][] = [[688, 704], [712, 760], [973, 980], [997, 1030]];
const G_FACE: SK1[] = [[CUT_B, 0], [CUT_C, 0.25], [1532, 0.25]];
const G_SEEN = (f: number) => (f >= 648 && f < 1010) || (f >= 1058 && f < CUT_C);
export const BAR_IN_HAND = (f: number) => (f >= 762 && f < 955);
const GB: Beat[] = [
  B(CUT_B, 1, 'io', {...SLY, aR: H(0.3, 0.68, 0.2), aL: H(0.28, 0.66, 0.2), hR: 'fist', hL: 'fist', look: 0.2, ly: -0.05, nod: 0.06, lean: 0.06, turn: 0, x: 0, y: 0}),
  // the climb in: both hands stay on the top rail (1.82 m) while the body rises, so the hand target falls as the lift grows
  B(651, 3, 'snap', {aR: UP, aL: UP, hR: 'fist', hL: 'fist', ...EFFORT, look: 0, ly: 0.1, lean: 0}),   // jumps, grabs the top
  B(656, 3, 'io', {aR: H(0.22, 0.12, 0.3), aL: H(0.22, 0.12, 0.3), lean: 0.1}),                      // hauls: hands at chest
  B(660, 3, 'io', {aR: H(0.26, -0.3, 0.2), aL: H(0.26, -0.3, 0.2), lean: 0.16}),                     // presses up, arms straight
  B(664, 3, 'io', {aR: H(0.3, -0.02, 0.2), aL: H(0.3, -0.02, 0.2), hR: 'open', hL: 'open', lean: 0.08}), // sits on the top, hands beside him
  B(667, 2, 'io', {lean: -0.06}),                                                                      // leans back, swings his legs over
  B(670, 3, 'snap', {...FOCUS, nod: 0.08, lean: 0.04}),            // "climbed"
  B(681, 3, 'io', {aR: H(0.32, 0.05, 0.3), aL: H(0.32, 0.05, 0.3), lean: 0.14}),                     // pushes off
  B(686, 4, 'io', {aR: H(0.36, 0.22, 0.3), aL: H(0.36, 0.22, 0.3), lean: 0}),                         // drops, arms out for balance
  B(688, 3, 'io', {aR: H(0.3, 0.3, 0.1), aL: H(0.3, 0.3, 0.1)}),
  B(702, 5, 'io', {aR: DOWN2, aL: DOWN2, hR: 'open', hL: 'open', lean: 0.1}),
  B(712, 4, 'io', {...SLY, look: 0.4, ly: 0, nod: 0.08, aR: H(0.2, 0.22, 0.2), aL: H(0.14, 0.26, 0.2)}),   // the creep: hands up, eyes sliding
  B(727, 3, 'snap', {look: -0.3}), B(742, 3, 'snap', {look: 0.35}),
  B(760, 4, 'in', {aR: CHEST, hR: 'fist', look: 0, ly: 0}),       // "pulled out"
  B(770, 4, 'os', {aR: BAR_HI, ...SMUG, lean: -0.03}),            // "a crowbar" held up
  B(788, 4, 'io', {aR: BAR_LO, aL: BAR_L, hL: 'fist', ...FOCUS, lean: 0.12, look: -0.3}),
  // "prying": three heaves keyed on the words
  ...[803, 814, 822, 846, 857, 879, 890, 898, 914].flatMap((s, i) => [B(s - 4, 3, 'in', {aR: H(0.32, 0.36, 0.1), aL: H(0.24, 0.34, 0.1), lean: 0.16, y: -0.01}),
    B(s, 2, 'snap', {aR: BAR_LO, aL: BAR_L, lean: 0.04, y: 0.008, ...(i % 3 === 0 ? EFFORT : {})})]),
  B(921, 3, 'snap', {...FOCUS, look: -0.2}),
  B(934, 2, 'snap', {...SHOCK, look: 0.6, ly: 0.1, lean: -0.12, y: 0.035, nod: -0.06}),   // "roared"
  B(941, 4, 'os', {y: 0, lean: -0.06}),
  B(953, 2, 'snap', {aR: UP, aL: UP, hR: 'open', hL: 'open', ...SHOCK, es: 1.4}),     // "dropped everything"
  B(962, 4, 'io', {...PANT, es: 1.3, look: 0.3}),
  B(974, 3, 'in', {aR: H(0.12, 0.05, 0.3), aL: H(0.12, 0.05, 0.3), hR: 'open', hL: 'open', lean: 0.1}),  // plants at the fence, loads
  B(977, 3, 'snap', {aR: UP, aL: UP, hR: 'fist', hL: 'fist', ...EFFORT, lean: 0}),                     // jumps, both hands on the top
  B(981, 3, 'io', {aR: H(0.22, 0.12, 0.3), aL: H(0.22, 0.12, 0.3), lean: 0.12}),                      // hauls: hands at chest
  B(984, 3, 'io', {aR: H(0.26, -0.3, 0.2), aL: H(0.26, -0.3, 0.2), lean: 0.16}),                      // presses up, arms straight
  B(987, 2, 'io', {aR: H(0.3, -0.02, 0.2), aL: H(0.3, -0.02, 0.2), hR: 'open', hL: 'open', lean: 0.06}), // sits on the top
  B(989, 2, 'io', {lean: -0.08}),                                                                       // swings his legs over
  B(993, 3, 'io', {aR: H(0.26, 0.3, 0.3), aL: H(0.26, 0.3, 0.3), lean: 0.02}),                       // slides down the far side
  B(1000, 4, 'io', {aR: H(0.2, 0.6, 0.2), aL: H(0.2, 0.6, 0.2)}),                                      // lets go of the top
  // "Defeated by a lawnmower": peeks back over the fence, droops, sinks
  B(1062, 1, 'io', {...DEAD, uL: 0.5, uR: 0.5, aR: H(0.3, 0.68, 0.2), aL: H(0.28, 0.66, 0.2), look: 0.4, ly: 0, y: 0, lean: 0, nod: 0}),
  B(1077, 3, 'snap', {...DEAD, uL: 0.62, uR: 0.62, nod: 0.05}),
  B(1090, 6, 'io', {...SAD, nod: 0.12}),
  // C: cuffed, head down
  B(CUT_C, 1, 'io', {...SAD, aR: CUFF, aL: CUFF, hR: 'fist', hL: 'fist', look: -0.2, ly: -0.3, nod: 0.12, lean: 0.04, y: 0}),
  B(1243, 3, 'snap', {...SHOCK, vis: 'M', mouth: 'wavy', es: 1.2, look: 0.5, ly: 0}),
  B(1262, 5, 'io', {...SAD, ly: -0.3, look: -0.1}),
];
const GT = new Track(GB);

// ================================================================= MARGARET
// C: her porch, the watering can. D: inside her front window, the lamp.
const MP: PK[] = [[CUT_C, MPORCH[0], MPORCH[2]], [1532, MPORCH[0], MPORCH[2]], [CUT_D, MWIN[0], MWIN[2]], [1810, MWIN[0], MWIN[2]]];
const M_FACE: SK1[] = [[CUT_C, 0.55], [1140, 0.55], [1150, 0.15, 'io'], [1532, 0.15], [CUT_D, 0], [1810, 0]];
const MB: Beat[] = [
  B(CUT_C, 1, 'io', {...SOFT, aR: CAN, aL: DOWN2, hR: 'fist', hL: 'open', look: 0.4, ly: -0.2, nod: 0.04, lean: 0.06, turn: 0}),
  B(1150, 4, 'io', {...HAPPY, ly: 0.05, look: 0.05, lean: 0}),      // "Margaret": she looks up, a warm small smile
  B(1168, 5, 'io', {...SOFT, look: 0.35, ly: -0.15}),
  B(1185, 6, 'io', {...SOFT, mt: 0.0, mouth: 'line', uL: 0.45, uR: 0.45, nod: 0.06}),
  // D: at the window
  B(CUT_D, 1, 'io', {...SOFT, aR: DOWN2, aL: DOWN2, hR: 'open', hL: 'open', look: 0, ly: 0.05, nod: 0, lean: 0, turn: 0}),
  B(1700, 6, 'io', {...HAPPY, uL: 0.35, uR: 0.35, mt: 0.1}),
  B(1712, 4, 'in', {aR: H(0.42, 0.42, 0.1), hR: 'open', lean: 0.05}),    // reaches for the lamp
  B(1722, 6, 'io', {aR: DOWN2, uL: 0.55, uR: 0.55, lean: 0}),
];
const MT = new Track(MB);

// ================================================================= FLASHBACK: young Franklin + Margaret on her porch
const YFP: PK[] = [[CUT_F, -18.65, 1.15], [CUT_D - 1, -18.65, 1.15]];
const YMP: PK[] = [[CUT_F, -17.85, 1.2], [1614, -17.85, 1.2], [1624, -17.7, 1.75, 'in'], [CUT_D - 1, -16.6, 6.2, 'lin']];
const YFB: Beat[] = [
  B(CUT_F, 1, 'io', {...HAPPY, aR: DOWN2, aL: ARMIN, hR: 'open', hL: 'open', look: 0.4, ly: 0, nod: 0, lean: 0.03, turn: 0}),
  B(1582, 4, 'snap', {...GRIN, look: 0.5}),
  B(1600, 5, 'io', {...HAPPY, look: 0.1}),
  B(1614, 3, 'snap', {...SHOCK, vis: 'M', mouth: 'line', es: 1.15, look: 0.55, aL: DOWN2}),   // "She left"
  B(1622, 4, 'os', {aL: REACH, hL: 'open', lean: 0.06, ...WORRY}),
  B(1632, 6, 'io', {aL: DOWN2, ...SAD, lean: 0, nod: 0.08, look: 0.5}),
];
const YMB: Beat[] = [
  B(CUT_F, 1, 'io', {...HAPPY, aR: ARMIN, aL: DOWN2, hR: 'open', hL: 'open', look: -0.4, ly: 0, nod: 0, lean: -0.03, turn: 0}),
  B(1582, 4, 'snap', {...GRIN, look: -0.3}),
  B(1612, 3, 'snap', {...STERN, aR: DOWN2, aL: CASE, hL: 'fist', look: 0.2}),
  B(1626, 5, 'io', {...SAD, look: -0.4}),
];
const YFT = new Track(YFB), YMT = new Track(YMB);

// ================================================================= the dog (2D cut-out): sits at the end of the row (A)
const DP: PK[] = [[0, -11.85, 14.95], [CUT_B, -11.85, 14.95]];
export type DogS = {x: number; z: number; speed: number; dir: number; dist: number; mode: 'trot' | 'run' | 'sit' | 'sniff' | 'dig' | 'stand' | 'hide'; sock: boolean; pen: boolean; head: number; tail: number; mud: number; vis: boolean};
export function dogAt(f: number): DogS {
  const [x, z] = pathXZ(DP, f), vis = f >= 380 && f < CUT_B;
  const sign = f >= 462 && f < 480 ? 0.05 * Math.max(0, Math.sin((f - 462) * 0.9)) : 0;   // pen scribble on "signed it"
  return {x, z, speed: 0, dir: 1, dist: 0, mode: vis ? 'sit' : 'hide', sock: false, pen: f >= 452, head: f >= 455 ? 0.07 + sign : 0, tail: f >= 466 ? 0.5 + 0.4 * Math.sin(f * 0.9) : 0.55, mud: 0, vis};
}

// ---------------------------------------------------------------- props + world state
export type Things = {t: number; f: number;
  mowing: boolean; mowOn: boolean; carK: number; carLights: boolean; ticket: number; cash: number; mug: boolean; clip: number; camIn: number; camHand: boolean;
  night: number; nightN: number; bars: number; barDrop: number; barHand: boolean; mowerRoar: number; doorPry: number; scratches: number;
  cuffs: boolean; paper: number; paperUp: boolean; circle: number; tear: number; morning: boolean; flash: boolean; lampOn: boolean; winLight: number; suitcase: boolean};
function things(f: number): Things {
  const nightN = f < 827 ? 1 : f < 1010 ? Math.min(10, 1 + Math.floor((f - 827) / 3.2)) : 11;
  return {t: f / 30, f,
    mowing: MOWING(f), mowOn: f < CUT_B || (f >= CUT_D), carK: sm(52, 90, f), carLights: f < CUT_B, ticket: f >= 176 && f < 218 ? 1 : 0, cash: f >= 197 && f < 214 ? 1 : 0,
    mug: f < CUT_B, clip: signer(f), camIn: sm(521, 532, f), camHand: f >= 492 && f < 527,
    night: f >= CUT_B && f < CUT_C ? 1 : 0, nightN, bars: f >= 1010 ? 11 : f >= 953 ? 1 : 0, barDrop: f - 953, barHand: BAR_IN_HAND(f), mowerRoar: f >= 934 && f < CUT_C ? sm(934, 940, f) : 0,
    doorPry: f >= 799 && f < 934 ? 1 : 0, scratches: f >= 1010 ? 11 : f >= 820 ? 1 + Math.min(9, Math.floor((f - 820) / 4)) * (f >= 827 ? 1 : 0) : 0,
    cuffs: f >= CUT_C && f < CUT_F, paper: f >= 1250 && f < CUT_F ? 1 : 0, paperUp: f >= 1250 && f < CUT_F, circle: sm(1318, 1336, f), tear: f >= 1398 && f < CUT_F ? f - 1398 : -1,
    morning: f >= CUT_C && f < CUT_D, flash: f >= CUT_F && f < CUT_D, lampOn: f < 1719, winLight: f >= CUT_D ? 1 - sm(1719, 1724, f) : 1, suitcase: f >= 1612 && f < CUT_D};
}

export function stage(f: number): Stage {
  const P: PersonP[] = [];
  const A = f < CUT_B, Bv = f >= CUT_B && f < CUT_C, C = f >= CUT_C && f < CUT_F, Fl = f >= CUT_F && f < CUT_D, D = f >= CUT_D;
  const carry = (ff: number) => MOWING(ff);
  if (A || C || D) P.push(person(FRANK, FP, FT, life(3, FP, carry), f, {face: F_FACE, moveK: MOWING(f) ? 0.45 : 1, sitK: D ? [[0, 1]] : undefined,
    act: (ff) => (D ? 'idle' : MOWING(ff) && moveSpeed(FP, ff) > 0.25 ? 'walk' : null)}));
  if ((A && f >= 92) || C) P.push(person(COLE, CP, CT, life(7, CP), f, {face: C_FACE, crouch: [[478, 500]],
    to: (ff) => (ff >= 140 && ff < 226 ? [-6.15, 12.05] : null), toK: 0.4}));
  if ((A && f >= 262) || C) P.push(person(COP2, BP, BT, life(11), f, {face: B_FACE, sitK: B_SIT}));
  if ((A && f >= 340) || C) for (let i = 0; i < 3; i++) P.push(person([N1, N2, N3][i], nPath(i), NT[i], life(20 + i), f, {face: C ? [[0, 0.1]] : [[0, -0.15 + 0.12 * i]]}));
  if ((Bv && G_SEEN(f)) || C) P.push(person(BURG, GP, GT, life(31, GP), f, {face: G_FACE, crouch: G_CROUCH, lift: G_LIFT, sitK: G_SIT, moveK: 0.6,
    to: (ff) => (ff >= 757 && ff < 936 ? [-16, -5.5] : ff >= 958 && ff < 1020 ? [-14.05, -14] : null), toK: (ff) => (ff >= 958 && ff < 1020 ? 1 : 0.75)}));
  if (C || D) P.push(person(MARG, MP, MT, life(41), f, {face: M_FACE}));
  if (Fl) { P.push(person(YF, YFP, YFT, life(51), f, {face: [[0, 0.25]]})); P.push(person(YM, YMP, YMT, life(52, YMP, (ff) => ff >= 1612), f, {face: [[0, -0.25]], moveK: 0.5})); }
  return {people: P, carts: [], extra: [shotAt(f).name], cars: [], meters: [], things: things(f), clock: 3, nStoryCars: 0};
}
export const _h = hash;
export const whoIdx = (st: Stage, who: string) => st.people.findIndex((p) => (p as unknown as {who: string}).who === who);
export {FP as FRANK_PATH};
