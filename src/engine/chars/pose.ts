// PATH: code/src/engine/chars_full/pose.ts   (REPLACES the file - v4 part A)
// POSE LIBRARY 1/2: tunables, types, seq / gazeSeq, maths, the JELLY springs, the pose record, blinks and the MEASURED WALK.
// pose_acts.ts adds every act and computePose; rig.tsx re-exports both.
// v4: FEEL = per-video jelly / face settings (defaults = the old behaviour, so 01-09 are unchanged; a story calls setRigFeel once).
//     New acts (selfhug, panicRun, rifle2h, rifleWalk, facepalm, nod, dig, carryWalk, jumpScare, thumbs, closeGate),
//     PersonP.shiver (jitter + chattering teeth, never a rotation), PersonP.faceAlive, Pose.mouth (mouth override).
import {SK, type Who, type View, type Expr, type Vis, type HandK, type MouthK} from './charparts';

// ============================================ TUNABLES ============================================
export const JELLY_AMT = 1.3;
export const JELLY_FRAMES = 50;
export const SPR_OVERSHOOT = 0.077;
export const SPR_TAU = 2.6;
export const SPR_DIP = 0;
export const SPR_DIP_F = 0;
export const GEST_PEAK_F = 6;
export const GEST_OS = 0.1;
export const LAG_FORE = 2;
export const LAG_HAND = 4;
export const HEAD_POP = 0;
export const WOB_DECAY = 6;
export const WOB_FREQ = 0.55;
export const HEAD_DELAY_F = 2;
export const BODY_POP = 0;
export const HEAD_NOD_POP = 0;
export const BROW_POP = 0.01;
export const EXPR_ONLY_POP = 0.6;
export const TALK_HSQ = 0.014;
export const IDLE_HSQ = 0.008;
export const EASE_OS = 0.08;
export const EASE_PEAK = 0.7;
export const GLANCE_HOLD_F = 70;
export const GLANCE_EASE_F = 8;
export const DART_PER_MIN_F = 45;
export const DART_PER_RANGE_F = 46;
export const DART_IN_F = 3;
export const DART_HOLD_MIN_F = 2;
export const DART_HOLD_RANGE_F = 5;
export const DART_OUT_F = 4;
export const DART_AMT = 0.3;
export const DART_Y = 0.25;
export const LIFE_TURN = 0.06;
export const LIFE_TURN_S = 5.3;
export const TALK_BEAT_F = 16;
export const TALK_EASE_F = 7;
export const TALK_OS = 0.08;
export const TALK_DRAG_F = 2;
export const TALK_WRIST_F = 4;
export const TALK_WRIST = 0.35;
export const TALK_SWITCH = 0.2;
export const BLINK_CLOSE_F = 1;
export const BLINK_HOLD_F = 1;
export const BLINK_OPEN_F = 3;
export const EXPR_SWAP_F = 2;
export const EXPR_SWAP_HSQ = 0.03;
export const EXPR_SWAP_DIP_F = 4;
export const SEG_DEPTH = 3;
export const GAZE_HEAD_F = 7;
export const GAZE_OS = 0.08;
export const GAZE_EYE_LEAD_F = 2;
export const GAZE_BODY_LAG_F = 3;
export const GAZE_TILT = 0.03;
export const GAZE_SPRING_FRAMES = 40;
export const PUPIL_LOOKY = 0.02;
export const PUPIL_SIDE_BIAS = 0.55;
export const LOOK_SLIDE_EYE = 0.008;
export const SWEAT_CYCLE_F = 22.5;
export const HEAD_ROLL_MAX = 0.6;
export const ARM_ELASTIC = 0.55;
export const ARM_SEGS = 12;
export const ARM_W0 = 0.017;
export const ARM_W1 = 0.014;
export const ARM_INK = 0.0045;
export const ARM_BIG_W = 0.026;
export const ARM_DRAG = 0.8;
export const ARM_DRAG_MAX = 0.08;
export const LEG_ELASTIC = 0.4;
export const LEG_SEGS = 12;
export const LEG_W0 = 0.016;
export const LEG_W1 = 0.013;
export const LEG_INK = 0.0045;
export const HEAD_ROLL_GAIN = 2.2;
export const TURN_K = 0.65;
export const HEAD_YAW_K = 1.25;
export const HEAD_YAW_MAX = 1.05;
export const HEAD_NOD_K = 0.7;
export const FEATURE_HIDE = 0.08;
export const NEAR_EYE_GROW = 0.14;
export const EYE_GAZE_X = 0.016;
export const EYE_GAZE_Y = 0.008;
export const EYE_WIDE_X = 0.6;
export const GAZE3_K = 0.75;
export const GAZE3_MAX = 1.2;
export const CHEEK_MIN = 9;   // cheek bump off (looked like a white dot on the outline)
export const MICRO_MIN_F = 32;
export const MICRO_RANGE_F = 26;
export const MICRO_IN_F = 4;
export const MICRO_HOLD_MIN_F = 6;
export const MICRO_HOLD_RANGE_F = 10;
export const MICRO_OUT_F = 6;
export const MICRO_NARROW = 0.22;
/** v24 REACTION RHYTHM (mutable: the style kit sets RC's measured values in applyKitFeel). Frames at 30 fps.
 *  glance = idle eye-direction change; micro = idle micro expression (in / hold / out); layer = how many face channels one micro moves
 *  (RC moves 2-3 together: lids + brow, glance + brow, lip press + narrow). Defaults = the old engine rhythm. */
export const REACT = {glanceHoldF: GLANCE_HOLD_F, glanceEaseF: GLANCE_EASE_F, microMinF: MICRO_MIN_F, microRangeF: MICRO_RANGE_F, microInF: MICRO_IN_F,
  microHoldMinF: MICRO_HOLD_MIN_F, microHoldRangeF: MICRO_HOLD_RANGE_F, microOutF: MICRO_OUT_F, layer: 1};
export const MICRO_GLANCE = 0.55;
export const MICRO_TURN = 0.12;
export const MICRO_BROW = 0.012;
export const MICRO_BROW_A = 0.1;
export const MICRO_PRESS = 0.6;
export const EXPR_POP = 0.045;
export const WALK_PACE = 1.1;
export const WALK_KEYS: [number, number][] = [[34.9, 37.1], [19.8, 22.2], [13.0, 21.1], [13.1, 29.9], [10.4, 33.9], [3.1, 30.7],
  [-6.5, 26.0], [-11.7, 31.3], [-6.3, 44.8], [11.4, 55.8], [33.1, 58.7], [42.9, 51.6]];
export const WALK_DUTY = 0.59;
export const WALK_STRIDE = 1.45;
export const PUSH_KEYS: [number, number][] = [[37.9, 50.4], [38.1, 43.0], [33.4, 45.0], [29.2, 52.6], [26.7, 56.4], [23.0, 52.1],
  [14.0, 41.9], [1.8, 35.5], [-4.8, 42.3], [-1.1, 54.2], [11.9, 61.0], [27.9, 59.0]];
export const PUSH_DUTY = 0.71;
export const PUSH_PACE = 0.524;
export const PUSH_LEAN = 0.42;
export const WALK_BOUNCE = 0.022;
export const WALK_KNEE_PLANT = 0.15;
export const WALK_KNEE_SWING = 1.15;
export const WALK_SQUASH = 1;
export const WALK_STRETCH = 1;
export const WALK_ARM = 0.32;
export const WALK_ELBOW_MIN = 0.3;
export const WALK_ELBOW_MAX = 0.55;
export const WALK_WRIST = 0.03;
export const WALK_ARM_LAG_F = 2;
export const WALK_FORE_LAG_F = 2;
export const WALK_HAND_LAG_F = 4;
export const WALK_HEAD_LAG_F = 3;
export const WALK_HAT_LAG_F = 3;
export const WALK_HAT = 0.5;
export const WALK_HEAD_SQ = 0;
export const WALK_NOD = 0;
export const WALK_LEAN = 0.096;
export const WALK_LEAN_PULSE = 0;
export const WALK_TOE_UP = 0.22;
export const WALK_TOE_OFF = 0.45;
export const WALK_HEEL_OFF = 0.7;
export const WALK_TOE_DRAG = 0.15;
export const FOOT_BALL = 0.05;
export const PUSH_AMP = 1;
export const TIRED_AMP = 0.72;
export const TIRED_PACE = 0.62;
// ==================================================================================================

/** v4 RIG FEEL (per video). Defaults reproduce the old rig exactly; a story turns the jelly on with setRigFeel() at module load.
 *  bodyPop    whole-body squash / stretch + overshoot on every act change (0.06-0.09 = RC rubber)
 *  headPop    head squash pop on every act change          nodPop   head nod wobble on every act change (rad)
 *  exprPop    face pop after an expression change           exprSquash  face squash during the swap (5-8 %)
 *  breathSq   idle breathing squash of the whole body       walkBob  extra body squash per step while walking / running
 *  faceUnderHat  eyes / brows are kept under the hat brim or cuff (never slide into the hat)
 *  featurePitch  max head pitch used to move the face features (rad; the old rig used up to 0.6)
 *  shiverAmp  gain of PersonP.shiver */
export const FEEL = {
  bodyPop: BODY_POP, headPop: HEAD_POP, nodPop: HEAD_NOD_POP, exprPop: EXPR_POP, exprSquash: EXPR_SWAP_HSQ,
  breathSq: 0, walkBob: 0, faceUnderHat: false, featurePitch: 0.6, shiverAmp: 1,
  /** standing legs (kit v3): sideways splay of each leg (rad) and a soft knee bend (rad); 0.035 / 0 = the old straight stance */
  legSplay: 0.035, kneeBend: 0,
  /** v26 SMOOTH (RC living motion, measured with tools/headtrack.py on RC vs ours): 0 = the old springy jelly; 1 = act changes ease
   *  in on an S-curve over smoothF frames with NO overshoot / wobble, no head squash while talking, slow eased talk beats instead of a
   *  2.4 Hz head bob, micro beats move the face only (not the head), no gaze overshoot, laughs do not shake. */
  smooth: 0, smoothF: 8,
};
export function setRigFeel(o: Partial<typeof FEEL>) { Object.assign(FEEL, o); }

type V3 = [number, number, number];
export type ActName = 'idle' | 'offer' | 'caseHold' | 'clutch' | 'cartPush' | 'walk' | 'talk' | 'push' | 'point' | 'cross' | 'flex' | 'shrug' | 'slump' | 'bounce' | 'cheer' | 'tired' | 'tiredWalk'
  | 'wink' | 'lookSide' | 'think' | 'present' | 'proud' | 'eureka' | 'pull' | 'wave' | 'lie'
  | 'selfhug' | 'panicRun' | 'rifle2h' | 'rifleWalk' | 'facepalm' | 'nod' | 'dig' | 'carryWalk' | 'jumpScare' | 'thumbs' | 'closeGate'
  | 'yank' | 'flail' | 'crank' | 'heave' | 'crouch' | 'laughBig' | 'hips' | 'scratch' | 'fistShake' | 'phone' | 'phoneHi' | 'drive';
export type Seg = {act: ActName; expr?: Expr; lf?: number; from?: Seg; k?: number};
export type PersonP = {
  who: Who; p: V3; act?: ActName; expr?: Expr;
  from?: Seg; k?: number; lf?: number;
  talk?: boolean; view?: View | 'auto'; dir?: 1 | -1; look?: number; turn?: number; pace?: number; seed?: number;
  basket?: boolean; sweat?: boolean; pointUp?: boolean; sit?: boolean; bg?: boolean; inCar?: boolean;
  hold?: {p: V3; ry: number; sc?: number; id?: number; k?: number};
  gaze?: V3 | 'cam'; gazeFrom?: V3 | 'cam'; gazeLf?: number; talkK?: number;
  /** frozen in ice (0 = no, 1 = fully frozen: blue tint; the rig's own ice card unless iceProp) */
  frozen?: number;
  /** draw the 2D stretcher card under a lying ('lie') character (default: only for 'patient'; false = never, e.g. a 3D stretcher prop) */
  stretcher?: boolean;
  /** ARCTIC: tip the whole figure over sideways round its foot edge (0..1 = 0..90 deg) toward tipDir (+1 screen right / -1 left) */
  tip?: number; tipDir?: 1 | -1;
  /** ARCTIC: a 3D iceBlock prop wraps this person - the rig draws no ice card (the frozen tint still applies) */
  iceProp?: boolean;
  /** v4: SHIVER amount (0 = none, 1 = cold, 2 = violent): fast small jitter of body + head (15 Hz) + chattering teeth, never a rotation */
  shiver?: number;
  /** v4: frozen, but the face keeps acting (eyes / expressions inside the ice) */
  faceAlive?: boolean;
  /** v14 PERF: a frame-matched performance track (keyed face / head / arms / body, see PerfKey) - overrides the act's procedural motion */
  perf?: PerfKey[];
};
/** v14 PERF key (frame-matched acting, measured frame by frame on the reference). A key HOLDS its values until the next key's
 *  transition starts; the transition lasts tr frames (default 3, RC snaps in 2-4) and ARRIVES exactly on the key frame.
 *  Channels missing from a key keep the last keyed value; channels never keyed stay procedural. Discrete channels (mouth, vis,
 *  hands) switch half-way through the transition. Arms overlap: the forearm arrives 1 frame and the hand 2 frames after the upper arm.
 *  Face: es = eye size (>= 1.1 = white eye with a pupil), uL/uR upper lid, dL/dR lower lid (u + d >= 1 = shut, d-heavy = ^ arc),
 *  tL/tR lid tilt (rad, + = inner corner down = angry), bhL/bhR brow lift (m), baL/baR brow angle (rad, + = inner end down), bc = arch,
 *  mouth / vis = shape (vis 'M' = closed), mt = corner lift (+ smile / - frown), ms = skew, look / ly = pupils (-1..1 sideways / up),
 *  hd = head roll (rad, + = top of the head toward screen left), nod (+ chin up), turn (head yaw), hy = head drop.
 *  L / R = the SCREEN-left / -right eye, brow and arm of a figure facing the camera (the rig's -x / +x side). */
export type PerfKey = {
  /** v15f: arms frame-matched to a reference -> no procedural overlap lag (set on any key) */ sync?: number;f: number; tr?: number; ease?: 'io' | 'snap' | 'lin';
  es?: number; uL?: number; uR?: number; dL?: number; dR?: number; tL?: number; tR?: number;
  bhL?: number; bhR?: number; baL?: number; baR?: number; bc?: number; brow?: number;
  mouth?: MouthK; vis?: Vis; mt?: number; ms?: number; ck?: number;
  look?: number; ly?: number; hd?: number; nod?: number; turn?: number; hy?: number;
  aL?: Arm; aR?: Arm; hL?: HandK; hR?: HandK; stL?: number; stR?: number;
  lean?: number; tilt?: number; y?: number; sq?: number; tsy?: number; sh?: number; shx?: number; hx?: number; x?: number; hat?: number;
};
export function seq(lf: number, list: [number, ActName, Expr?][], fade = 6): Pick<PersonP, 'act' | 'expr' | 'from' | 'k' | 'lf'> {
  let i = 0; while (i + 1 < list.length && list[i + 1][0] <= lf) i++;
  const [a, act, expr] = list[i];
  const prev = (j: number, depth: number): Seg | undefined => {
    if (j < 0) return undefined;
    const sl = lf - list[j][0];
    return {act: list[j][1], expr: list[j][2] ?? 'neutral', lf: sl, k: j > 0 ? cl(sl / fade) : 1,
      from: j > 0 && depth < SEG_DEPTH && sl < JELLY_FRAMES ? prev(j - 1, depth + 1) : undefined};
  };
  return {act, expr, lf: lf - a, from: prev(i - 1, 1), k: i > 0 ? cl((lf - a) / fade) : 1};
}
export function gazeSeq(lf: number, list: [number, V3 | 'cam' | null][]): Pick<PersonP, 'gaze' | 'gazeFrom' | 'gazeLf'> {
  let i = 0; while (i + 1 < list.length && list[i + 1][0] <= lf) i++;
  const [a, g] = list[i];
  return {gaze: g ?? undefined, gazeFrom: i > 0 ? (list[i - 1][1] ?? undefined) : undefined, gazeLf: i > 0 ? lf - a : undefined};
}

// ---------- maths ----------
const TAU = Math.PI * 2, FPS = 30;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
const s5 = (t: number) => { t = cl(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const pos = (x: number) => Math.max(0, x);
const frac = (x: number) => x - Math.floor(x);
const osEase = (t: number, os = EASE_OS, pk = EASE_PEAK) => { if (t <= 0) return 0; if (t >= 1) return 1; return t < pk ? (1 + os) * s5(t / pk) : 1 + os * (1 - s5((t - pk) / (1 - pk))); };
function ik(tx: number, ty: number, sx: number, sy: number, L1: number, L2: number, bend: 1 | -1): [number, number] {
  const dx = tx - sx, dy = ty - sy, d = cl(Math.hypot(dx, dy), Math.abs(L1 - L2) + 1e-3, L1 + L2 - 1e-3);
  const base0 = Math.atan2(dx, -dy), A = Math.acos(cl((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), B = Math.acos(cl((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
  return [base0 + bend * A, -bend * (Math.PI - B)];
}
const SPR_OS = Math.min(0.6, Math.max(1e-3, SPR_OVERSHOOT * JELLY_AMT)), SPR_W = Math.PI / (Math.log(1 / SPR_OS) * SPR_TAU);
const spr = (t: number) => {
  if (t <= 0) return 0;
  if (t < SPR_DIP_F) { const d = Math.sin((Math.PI * t) / SPR_DIP_F); return -SPR_DIP * JELLY_AMT * d * d; }
  const u = t - SPR_DIP_F; return 1 - Math.exp(-u / SPR_TAU) * (Math.cos(SPR_W * u) + Math.sin(SPR_W * u) / (SPR_W * SPR_TAU));
};
const spk = (t: number, peakF: number, os: number) => {
  if (t <= 0) return 0;
  const P = Math.max(1, peakF), o = Math.min(0.6, Math.max(1e-3, os)), tau = P / Math.log(1 / o), w = Math.PI / P;
  return 1 - Math.exp(-t / tau) * (Math.cos(w * t) + Math.sin(w * t) / (w * tau));
};
const gsp = (lf: number) => spk(lf, GEST_PEAK_F, GEST_OS);
const wob = (t: number, decay = WOB_DECAY, w = WOB_FREQ) => {
  if (t <= 0) return 0;
  const tp = Math.atan(w * decay) / w, pk = Math.exp(-tp / decay) * Math.sin(w * tp);
  return (Math.exp(-t / decay) * Math.sin(w * t)) / pk;
};

// ---------- pose ----------
export type Arm = [number, number, number];
export type Leg = [number, number, number, number];
export type Pose = {
  x: number; y: number; sq: number; lean: number; tilt: number; tsy: number; sh: number; /** v15d shoulder width scale (perf) */ shx?: number; /** v15e head x offset on the neck (m, torso frame; perf) */ hx?: number;
  hd: number; hy: number; turn: number; look: number; lookY: number; nod: number; brow: number; hat: number;
  aL: Arm; aR: Arm; lL: Leg; lR: Leg; stL: number; stR: number; hL: HandK; hR: HandK;
  expr: Expr; vis: Vis; blink: boolean; sweat: number; swing: number; hsq: number;
  es: number; ps: number; luL: number; luR: number; ldL: number; ldR: number; ltL: number; ltR: number;
  bhL: number; bhR: number; baL: number; baR: number; bc: number; mt: number; ms: number; lb: number; lbY: number; lidK: number; rg: number; ck: number;
  /** v4: mouth override (e.g. chattering teeth) - else the expression's mouth */
  mouth?: MouthK;
};
const NUM: (keyof Pose)[] = ['x', 'y', 'sq', 'lean', 'tilt', 'tsy', 'sh', 'hd', 'hy', 'turn', 'look', 'lookY', 'nod', 'brow', 'hat', 'stL', 'stR', 'sweat', 'swing', 'hsq',
  'es', 'ps', 'luL', 'luR', 'ldL', 'ldR', 'ltL', 'ltR', 'bhL', 'bhR', 'baL', 'baR', 'bc', 'mt', 'ms', 'lb', 'lbY', 'lidK', 'rg', 'ck'];
const base = (): Pose => ({x: 0, y: 0, sq: 1, lean: 0, tilt: 0, tsy: 1, sh: 0, hd: 0, hy: 0, turn: 0, look: 0, lookY: 0, nod: 0, brow: 0, hat: 0,
  aL: [0.08, 0.06, 0], aR: [0.08, 0.06, 0], lL: [0.03, 0, 0, 0], lR: [0.03, 0, 0, 0], stL: 1, stR: 1, hL: 'fist', hR: 'fist', expr: 'neutral', vis: 'M', blink: false, sweat: 0, swing: 0, hsq: 1,
  es: 1, ps: 1, luL: 0, luR: 0, ldL: 0, ldR: 0, ltL: 0, ltR: 0, bhL: 0, bhR: 0, baL: 0, baR: 0, bc: 0, mt: 0, ms: 0, lb: 0, lbY: 0, lidK: 0, rg: 1, ck: 0});
function blend(a: Pose, b: Pose, k: number): Pose {
  const o = {...(k < 0.5 ? a : b)} as Pose;
  for (const n of NUM) (o as any)[n] = lerp(a[n] as number, b[n] as number, k);
  const la = <T extends number[]>(x: T, y: T) => x.map((v, i) => lerp(v, y[i], k)) as T;
  o.aL = la(a.aL, b.aL); o.aR = la(a.aR, b.aR); o.lL = la(a.lL, b.lL); o.lR = la(a.lR, b.lR);
  return o;
}
export type Ctx = {f: number; t: number; lf: number; s: number; view: View; pace: number; dir: number; pointUp: boolean; scale: number};
const blinkCurve = (t: number, hold = BLINK_HOLD_F) => {
  const C = Math.max(0, BLINK_CLOSE_F), O = Math.max(0, BLINK_OPEN_F);
  if (t < 0) return 0; if (t < C) return sm((t + 1) / (C + 1)); if (t <= C + hold) return 1; return 1 - sm((t - C - hold) / (O + 1));
};
const blinkK = (f: number, s: number) => {
  const per = 78 + Math.floor(hash(s * 3.1) * 64), off = Math.floor(hash(s + 9) * per), cyc = Math.floor((f + off) / per), ph = f + off - cyc * per;
  return Math.max(blinkCurve(ph), hash(cyc * 1.7 + s) > 0.65 ? blinkCurve(ph - 6) : 0);
};
const armIK = (tx: number, ty: number, bend: 1 | -1, side: View = 'front'): Arm => { const sx = side === 'side' ? 0.02 : SK.SX; const [a, b] = ik(tx, ty, sx, SK.SY, SK.UA, SK.FA, bend); return [a, b, 0]; };
const HIP_HAND: Arm = armIK(0.24, 0.03, 1);
const legDrop = (l: Leg) => SK.T * (1 - l[3]) * Math.cos(l[0]) + SK.S * Math.cos(l[0] + l[1]) + SK.FH;
const DEG = Math.PI / 180;
type GaitKind = 'walk' | 'push';
type Gait = {kind: GaitKind; amp: number; keys: [number, number][]; duty: number; x0: number; x1: number; h0: number; h1: number; step: number; B: number; Hm: number; Hmax: number; H: number[]; pmax: number};
const GAIT_N = 96, GAIT_CACHE = new Map<string, Gait>();
const crKeys = (keys: [number, number][], ph: number, j: 0 | 1) => {
  const N = keys.length, x = frac(ph) * N, i = Math.floor(x), t = x - i;
  const p0 = keys[(i + N - 1) % N][j], p1 = keys[i % N][j], p2 = keys[(i + 1) % N][j], p3 = keys[(i + 2) % N][j];
  return 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t);
};
const tablePose = (keys: [number, number][], ph: number, a: number): [number, number] => {
  const kmin = WALK_KNEE_PLANT, kn = Math.max(kmin, crKeys(keys, ph, 1) * DEG);
  return [crKeys(keys, ph, 0) * DEG * a * WALK_STRIDE, Math.min(WALK_KNEE_SWING, kmin + (kn - kmin) * (0.55 + 0.45 * a))];
};
const peel = (phi: number): [number, number] => [FOOT_BALL * (1 - Math.cos(phi)) + SK.FH * Math.sin(phi), FOOT_BALL * Math.sin(phi) - SK.FH * (1 - Math.cos(phi))];
const peelAt = (v: number, pmax: number) => pmax * sm((v - WALK_HEEL_OFF) / (1 - WALK_HEEL_OFF));
const fk = (th: number, kn: number): [number, number] => [SK.T * Math.sin(th) + SK.S * Math.sin(th - kn), SK.T * Math.cos(th) + SK.S * Math.cos(th - kn)];
function gait(kind: GaitKind = 'walk', amp = 1): Gait {
  const a = cl(amp, 0.2, 1.5), id = kind + ':' + a.toFixed(4) + ':' + SK.T + ':' + SK.S + ':' + WALK_BOUNCE, hit = GAIT_CACHE.get(id); if (hit) return hit;
  const keys = kind === 'push' ? PUSH_KEYS : WALK_KEYS, duty = cl(kind === 'push' ? PUSH_DUTY : WALK_DUTY, 0.51, 0.9);
  const at = (ph: number) => { const [th, kn] = tablePose(keys, ph, a); return fk(th, kn); };
  const x0 = at(0)[0], x1 = at(duty)[0], h0 = at(duty)[1], h1 = at(0)[1];
  const Lm = Math.sqrt(SK.T * SK.T + SK.S * SK.S + 2 * SK.T * SK.S * Math.cos(WALK_KNEE_PLANT)), ramp = (ph: number) => x0 + ((x1 - x0) * ph) / duty;
  const raw: number[] = [], cap: number[] = [];
  for (let i = 0; i < GAIT_N; i++) {
    let h = 0, c = Lm;
    for (const off of [0, 0.5]) { const ph = frac(i / GAIT_N + off); if (ph < duty) { const [dx, up] = peel(peelAt(ph / duty, WALK_TOE_OFF * a)), x = ramp(ph) + dx; h = Math.max(h, at(ph)[1]); c = Math.min(c, Math.sqrt(Math.max(0, Lm * Lm - x * x)) + up); } }
    raw.push(Math.min(h, c)); cap.push(c);
  }
  let H = raw;
  for (let pass = 0; pass < 3; pass++) { const at2 = (i: number) => H[(i + GAIT_N) % GAIT_N]; H = H.map((_, i) => (at2(i - 2) + 4 * at2(i - 1) + 6 * at2(i) + 4 * at2(i + 1) + at2(i + 2)) / 16); }
  const low = Math.min(...H.map((v, i) => Math.min(v, cap[i]))), k = (WALK_BOUNCE * a * a) / Math.max(1e-6, Math.max(...H) - low);
  H = H.map((v, i) => Math.min(cap[i], low + (v - low) * k));
  const g: Gait = {kind, amp: a, keys, duty, x0, x1, h0, h1, step: (x0 - x1) / (2 * duty), B: Math.max(...H) - Math.min(...H), Hm: H.reduce((s, v) => s + v, 0) / GAIT_N, Hmax: Math.max(...H), H, pmax: WALK_TOE_OFF * a};
  GAIT_CACHE.set(id, g); return g;
}
const hipH = (g: Gait, ph: number) => { const x = frac(ph) * GAIT_N, i = Math.floor(x); return lerp(g.H[i % GAIT_N], g.H[(i + 1) % GAIT_N], x - i); };
const hipH0 = hipH;
export function strideLength(scale = 1, amp = 1, kind: GaitKind = 'walk'): number { return gait(kind, amp).step * scale; }
/** gait of each walking act: [amplitude, pace multiplier, kind]. walkSpeed() = ground speed (m/s) that matches the leg cycle exactly */
const GAITS: Partial<Record<ActName, [number, number, GaitKind]>> = {walk: [1, 1, 'walk'], pull: [1, 1, 'walk'], push: [PUSH_AMP, PUSH_PACE, 'push'], tiredWalk: [TIRED_AMP, TIRED_PACE, 'walk'],
  panicRun: [1.25, 1, 'walk'], rifleWalk: [1, 1, 'walk'], carryWalk: [1, 1, 'walk']};
export function walkSpeed(act: ActName = 'walk', scale = 1, pace = WALK_PACE): number { const g = GAITS[act]; return g ? 2 * strideLength(scale, g[0], g[2]) * pace * g[1] : 0; }
/** v4: pace that makes `act` move at `speed` m/s (so legs never slide) */
export function paceFor(act: ActName, scale: number, speed: number): number { const v1 = walkSpeed(act, scale, 1); return v1 > 1e-6 ? speed / v1 : WALK_PACE; }
const walkU = (c: Ctx, pace: number) => frac(pace * c.t + c.s / Math.PI);
const cw = (u: number) => { const v = frac(2 * (u - 0.25)); return (1 - 2 * v) * (1 - 2 * v); };
function legSide(lu: number, g: Gait, H: number): Leg {
  lu = frac(lu); const a = g.amp; let ax: number, ay: number, an: number;
  if (lu < g.duty) { const v = lu / g.duty, phi = peelAt(v, g.pmax), [dx, up] = peel(phi); ax = g.x0 + (g.x1 - g.x0) * v + dx; ay = -(H - up); an = WALK_TOE_UP * a * (1 - sm(v / 0.2)) - phi; }
  else {
    const w = (lu - g.duty) / (1 - g.duty), [dx0, up0] = peel(g.pmax), [th, kn] = tablePose(g.keys, lu, a), [fx, fh] = fk(th, kn);
    ax = fx + dx0 * (1 - sm(w / 0.45)); ay = Math.max(-H, -fh + (g.h0 - (H - up0)) * (1 - sm(w / 0.5)) + (g.h1 - H) * sm((w - 0.5) / 0.5));
    an = -g.pmax * (1 - sm(w / 0.5)) - WALK_TOE_DRAG * a * Math.sin(Math.PI * cl(w / 0.5)) + WALK_TOE_UP * a * sm((w - 0.55) / 0.45);
  }
  const [th, kn] = ik(ax, ay, 0, 0, SK.T, SK.S, 1); return [th, kn, an, 0];
}
const legFront = (ph: number, lift = 0.3, dip = 0): Leg => [0.035, 0, 0, Math.min(0.9, lift * Math.pow(pos(Math.cos(ph)), 2) + dip)];
function armWalk(uu: number, amp: number, pace: number): Arm {
  const lag = (fr: number) => (fr * pace) / FPS, x = uu - 0.25 - lag(WALK_ARM_LAG_F), fw = (q: number) => -Math.cos(TAU * q);
  return [WALK_ARM * amp * fw(x), lerp(WALK_ELBOW_MIN, WALK_ELBOW_MAX, 0.5 + 0.5 * fw(x - lag(WALK_FORE_LAG_F))), -WALK_WRIST * amp * Math.sin(TAU * (x - lag(WALK_HAND_LAG_F)))];
}
function idle(c: Ctx): Pose {
  const p = base(), t = c.t, s = c.s, br = Math.sin((TAU * t) / 3.3 + s), ws = Math.sin((TAU * t) / 6.4 + s * 2.3);
  p.tsy = 1 + 0.014 * br; p.sh = 0.005 * br; p.hy = 0.004 * br;
  p.x = 0.01 * ws; p.tilt = -0.02 * ws; p.hd = 0.03 * Math.sin((TAU * t) / 4.7 + s * 1.7) + 0.02 * ws;
  const la = Math.sin((TAU * t) / 3.3 + s - 0.7);
  p.aL = [0.12 + 0.02 * la, 0.1 + 0.02 * la, 0]; p.aR = [0.12 + 0.02 * la, 0.1 + 0.02 * la, 0];
  { const sp = FEEL.legSplay, kb = FEEL.kneeBend;
    p.lL = [sp + 0.5 * kb, -kb * (1 + 0.15 * ws), 0, 0.035 * pos(ws)]; p.lR = [sp + 0.5 * kb, -kb * (1 - 0.15 * ws), 0, 0.035 * pos(-ws)];
    if (kb > 0) p.y = -(legDrop([0, 0, 0, 0]) - Math.max(legDrop(p.lL), legDrop(p.lR))); }
  if (c.view === 'side') { p.lL = [0.06, -0.06, 0, 0]; p.lR = [-0.05 + 0.02 * ws, -0.04, 0, 0]; p.aL = [-0.08, 0.15, 0]; p.aR = [0.06 + 0.02 * la, 0.18, 0]; }
  const gq = (c.f + s * 40) / REACT.glanceHoldF, gi = Math.floor(gq), gt = (gq - gi) * REACT.glanceHoldF, glance = (k: number) => (hash(k + s) - 0.5) * 0.8 * (hash(k * 3 + s) > 0.5 ? 1 : 0);
  p.look = lerp(glance(gi - 1), glance(gi), osEase(gt / Math.max(1, REACT.glanceEaseF), EASE_OS));
  p.lidK = blinkK(c.f, s); p.blink = p.lidK > 0.5;
  p.hsq = 1 + JELLY_AMT * IDLE_HSQ * Math.sin((TAU * t) / 3.3 + s - 1.2);
  return p;
}
/** mix style (LOOK_MOTION: walk head bob under 0.03 D, body upright, no squash pump): scales the walk's vertical bob + squash. 1 = old look */
export const MOTION = {bob: 1};
function walk(c: Ctx, amp = 1, pace = c.pace, kind: GaitKind = 'walk'): Pose {
  const p = idle(c), g = gait(kind, amp), a = g.amp, u = walkU(c, pace), lag = (fr: number) => (fr * pace) / FPS, kb = MOTION.bob, ab = a * kb;
  const hipH = (gg: typeof g, uu: number) => gg.Hmax - kb * (gg.Hmax - hipH0(gg, uu));
  const squash = (uu: number) => lerp(1 + (WALK_STRETCH - 1) * ab, 1 - (1 - WALK_SQUASH) * ab, cw(uu)), headY = (uu: number) => hipH(g, uu - 0.25) - g.Hmax + SK.NECK * squash(uu);
  p.look = 0;
  if (c.view === 'side') {
    const H = hipH(g, u - 0.25); p.lR = legSide(u - 0.25, g, H); p.lL = legSide(u + 0.25, g, H);
    p.y = H + SK.FH - Math.max(legDrop(p.lL), legDrop(p.lR)); p.aR = armWalk(u, a, pace); p.aL = armWalk(u + 0.5, a, pace);
    p.lean = WALK_LEAN * a + WALK_LEAN_PULSE * a * cw(u - lag(2)); p.hd = -WALK_NOD * a * cw(u - lag(WALK_HEAD_LAG_F));
  } else {
    const ph = TAU * u, dip = (g.Hmax - hipH(g, u - 0.25)) / (SK.T * Math.cos(0.035));
    p.lR = legFront(ph, 0.3 * amp, dip); p.lL = legFront(ph + Math.PI, 0.3 * amp, dip); p.x = 0.018 * kb * Math.sin(ph); p.tilt = -0.035 * kb * Math.sin(ph);
    p.aR = [0.14 + 0.07 * Math.sin(ph - 0.3), 0.22 + 0.18 * Math.sin(ph + 0.2), 0]; p.aL = [0.14 - 0.07 * Math.sin(ph - 0.3), 0.22 - 0.18 * Math.sin(ph + 0.2), 0];
    p.hd = 0.045 * Math.sin(ph - 0.6); p.y = 0;
  }
  const lh = lag(WALK_HEAD_LAG_F);
  p.tsy = squash(u); p.hy = headY(u - lh) - headY(u); p.hat = WALK_HAT * (headY(u - lh - lag(WALK_HAT_LAG_F)) - headY(u - lh)); p.hsq = 1 + JELLY_AMT * WALK_HEAD_SQ * (squash(u - lh) - 1);
  if (FEEL.walkBob > 0) {   // v4: rubbery step - the bean squashes on each foot plant and stretches in between, the head follows 2 frames late
    const st = Math.cos(2 * TAU * u), sth = Math.cos(2 * TAU * (u - lag(2)));
    p.sq *= 1 - FEEL.walkBob * ab * st; p.hsq *= 1 + FEEL.walkBob * 0.6 * ab * sth;
  }
  return p;
}
/** internals shared with pose_acts.ts / solve25.ts */
export const PX = {TAU, FPS, cl, sm, s5, hash, lerp, pos, frac, osEase, ik, spr, spk, gsp, wob, base, blend, blinkCurve, blinkK, armIK, HIP_HAND, legDrop, walkU, idle, walk, NUM};

