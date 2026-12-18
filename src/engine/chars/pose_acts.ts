// PATH: code/src/engine/chars_full/pose_acts.ts   (REPLACES the file - v7)
// POSE LIBRARY 2/2: every act, expression dressing, the jelly hand-over, grips / carry, micro expressions and computePose.
// v4: acts selfhug, panicRun, rifle2h, rifleWalk, facepalm, nod, dig, carryWalk, jumpScare, thumbs, closeGate; FEEL-driven jelly;
//     PersonP.shiver (jitter + chattering teeth, never a rotation); idle breathing squash; PersonP.faceAlive; digPhase().
// v7 (only acts that are used by 10_longyearbyen alone - no other video changes):
//  - panicRun = a REAL run cycle: big strides (gait amp 1.25), body bob ~9 cm once per step (flight between the foot plants at gait phase
//    0.25 / 0.75), SQUASH on each foot plant / STRETCH on push-off, 20 deg forward lean (+ a dip on landing), arms flailing forward-up in
//    ALTERNATION with the steps (+ a little flutter), head wobble per step, hat bounce, sweat. (The bob of v6 ran 4x per cycle.)
//  - SCREAM face (panicRun / jumpScare), RC style: big solid black oval eyes cut by a thin lid line, high worried brows, a wide open D mouth
//    with the top teeth row (corners pulled down) - STEADY (no O / A flicker), no blinks / squints / eye darts, sweat.
//  - thumbs: the hand is raised beside the face (forearm up) - visible through a windscreen; rig.tsx turns the mitten so the thumb points up.
import * as THREE from 'three';
import {SK, LOOKS, CART_K, EXPR, type View, type Expr, type Vis} from './charparts';
import {PX, FEEL, type Pose, type PersonP, type PerfKey, type Seg, type ActName, type Arm, type Ctx,
  WALK_PACE, PUSH_AMP, PUSH_PACE, PUSH_LEAN, TIRED_AMP, TIRED_PACE, TALK_BEAT_F, TALK_EASE_F, TALK_OS, TALK_DRAG_F, TALK_WRIST_F, TALK_WRIST, TALK_SWITCH,
  HEAD_ROLL_GAIN, JELLY_AMT, JELLY_FRAMES, LAG_FORE, LAG_HAND, EXPR_SWAP_F, EXPR_ONLY_POP, WOB_DECAY, WOB_FREQ, HEAD_DELAY_F,
  BROW_POP, BLINK_CLOSE_F, EXPR_SWAP_DIP_F, SEG_DEPTH, TALK_HSQ, GAZE_TILT, GAZE_SPRING_FRAMES, GAZE_HEAD_F,
  GAZE_EYE_LEAD_F, GAZE_OS, GAZE_BODY_LAG_F, PUPIL_LOOKY, LIFE_TURN, LIFE_TURN_S, MICRO_MIN_F, MICRO_RANGE_F, MICRO_HOLD_MIN_F, MICRO_HOLD_RANGE_F,
  MICRO_IN_F, MICRO_OUT_F, MICRO_NARROW, REACT, MICRO_GLANCE, MICRO_TURN, MICRO_BROW, MICRO_BROW_A, MICRO_PRESS, DART_PER_MIN_F, DART_PER_RANGE_F,
  DART_HOLD_MIN_F, DART_HOLD_RANGE_F, DART_IN_F, DART_OUT_F, DART_AMT, DART_Y, HEAD_ROLL_MAX} from './pose';

const {TAU, cl, sm, s5, hash, lerp, pos, frac, osEase, ik, spr, spk, gsp, wob, blend, blinkCurve, armIK, HIP_HAND, legDrop, walkU, idle, walk} = PX;
type V3 = [number, number, number];
function blendArm(a: Arm, b: Arm, k: number): Arm { return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; }

// ---------- v4 arm targets (planar card units from the hip; left arm targets are mirrored like every act) ----------
const HUG_R: Arm = armIK(-0.12, 0.25, 1), HUG_L: Arm = armIK(-0.14, 0.22, 1);
const RIF_R_F: Arm = armIK(0.1, 0.12, 1), RIF_L_F: Arm = armIK(0.06, 0.33, 1);
const RIF_R_S: Arm = armIK(0.12, 0.16, -1, 'side'), RIF_L_S: Arm = armIK(0.34, 0.26, -1, 'side');
const FACEPALM: Arm = armIK(0.04, 0.73, 1);
/** v7 panic run: forward lean (rad), flight height per step (m), arm base angle (rad from straight down, forward-up) and flail swing */
export const PANIC_LEAN = 0.35;
export const PANIC_HOP = 0.09;
export const PANIC_ARM = 2.05;
export const PANIC_FLAIL = 0.45;
const SCREAM = new Set<ActName>(['panicRun', 'jumpScare', 'yank', 'flail', 'heave']);
/** 'dig' cycle (frames) and its phase 0..1 - the story uses it to sync the shovel angle and the dirt throws */
export const DIG_P = 26;
export const digPhase = (lf: number) => (((lf % DIG_P) + DIG_P) % DIG_P) / DIG_P;
export const digParts = (lf: number) => { const u = digPhase(lf); return {push: sm(u / 0.35) * (1 - sm((u - 0.45) / 0.15)), thr: sm((u - 0.45) / 0.15) * (1 - sm((u - 0.72) / 0.25))}; };

const ACTS: Record<ActName, (c: Ctx) => Pose> = {
  idle,
  walk: (c) => walk(c),
  pull: (c) => { const p = walk(c); if (c.view !== 'side') { p.aR = [0.42, -0.08, 0]; p.hR = 'fist'; } else p.aL = [-0.7, 0.1, 0]; return p; },
  talk: (c) => {
    const p = idle(c), q = c.f + c.s * 7, G: [number, number][] = [[0.35, 1.3], [0.65, 1.75], [0.25, 0.8], [0.5, 1.05], [0.8, 2.0], [0.4, 1.55]];
    const pick = (b: number) => G[Math.floor(hash(b + c.s) * G.length)];
    const gest = (qq: number): [number, number] => { const bi = Math.floor(qq / TALK_BEAT_F), e = osEase((qq - bi * TALK_BEAT_F) / Math.max(1, TALK_EASE_F), TALK_OS), g0 = pick(bi - 1), g1 = pick(bi); return [lerp(g0[0], g1[0], e), lerp(g0[1], g1[1], e)]; };
    const gN = gest(q), gF = gest(q - TALK_DRAG_F), gW = gest(q - TALK_WRIST_F);
    p.aR = [gN[0], gF[1], 0.25 + TALK_WRIST * (gW[0] - gN[0])]; p.hR = 'open';
    const h2 = Math.sin(q * 0.11), hip = sm((h2 - 0.3) / Math.max(1e-3, TALK_SWITCH) + 0.5), sw = Math.pow(pos(Math.sin(q * 0.17)), 2);
    p.aL = blendArm([0.2 + 0.15 * sw, 0.6 + 0.6 * sw, 0], HIP_HAND, hip); p.hL = hip > 0.5 ? 'fist' : 'open';
    p.lean = 0; p.tilt += 0.02 * Math.sin(q * 0.09); return p;
  },
  push: (c) => {
    const p = walk(c, PUSH_AMP, c.pace * PUSH_PACE, 'push');
    if (c.view === 'side') {
      p.lean = PUSH_LEAN;
      const hy = 1.05 / c.scale - (Math.max(legDrop(p.lL), legDrop(p.lR)) + p.y), r = p.lean - p.tilt;
      const tf = (x: number, y: number): [number, number] => [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
      const [rx, ry] = tf(0.36, hy), [lx, ly] = tf(0.34, hy + 0.01);
      p.aR = armIK(rx, ry, -1, 'side'); p.aL = armIK(lx, ly, -1, 'side');
    } else if (c.view === 'front') { p.aR = armIK(0.16, 0.27, 1); p.aL = armIK(0.16, 0.27, 1); p.tilt *= 0.5; }
    else { p.aR = armIK(0.18, 0.3, 1); p.aL = armIK(0.18, 0.3, 1); }
    p.hd *= 0.6; p.hR = p.hL = 'fist'; return p;
  },
  point: (c) => { const p = idle(c), e = gsp(c.lf), jab = 0.07 * Math.pow(pos(Math.sin(c.f * 0.26 + c.s)), 6);
    p.aR = c.pointUp ? [2.75 * e + jab, 0.05, 0] : [1.52 * e + jab, 0.04 + 0.1 * (1 - e), 0]; p.hR = 'point'; p.aL = HIP_HAND; p.turn = 0.25 * e; p.look = 0.8 * e; p.tilt -= 0.03 * e; p.brow = 0.008; return p; },
  cross: (c) => { const p = idle(c), e = sm(c.lf / 8);
    p.aR = blendArm(p.aR, armIK(-0.11, 0.24, 1), e); p.aL = blendArm(p.aL, armIK(-0.08, 0.21, 1), e); p.hd = 0.07 + 0.02 * Math.sin(c.t * 2); p.tilt = 0.025;
    p.lR = [0.06, 0, 0, 0.07 * Math.pow(pos(Math.sin(c.f * 0.55)), 2)]; return p; },
  flex: (c) => { const p = idle(c), e = gsp(c.lf), pumpL = Math.pow(pos(Math.sin(c.f * 0.2)), 2), pumpR = Math.pow(pos(Math.sin(c.f * 0.2 + Math.PI)), 2);
    p.aL = blendArm(p.aL, [1.4 + 0.08 * pumpL, 1.9 - 0.25 * pumpL, 0], e); p.aR = blendArm(p.aR, [1.4 + 0.08 * pumpR, 1.9 - 0.25 * pumpR, 0], e);
    p.tilt = 0.04 * (pumpL - pumpR); p.tsy = 1.03 + 0.015 * (pumpL + pumpR); p.hd = -0.05 * (pumpL - pumpR); p.lL = [0.12, 0, 0, 0]; p.lR = [0.12, 0, 0, 0]; p.y = 0.008 * (pumpL + pumpR); return p; },
  shrug: (c) => { const p = idle(c), u = (c.lf % 40) / 40, k = sm(u / 0.2) * (1 - sm((u - 0.7) / 0.25));
    p.sh = 0.045 * k; p.hy = -0.03 * k; p.hd = 0.13 * k; p.brow = 0.02 * k; p.aL = [0.35 + 0.3 * k, 0.4 + 1.0 * k, 0.3]; p.aR = [0.35 + 0.3 * k, 0.4 + 1.0 * k, 0.3]; p.hL = p.hR = 'open'; return p; },
  slump: (c) => { const p = idle(c), sigh = Math.pow(pos(Math.sin((TAU * c.t) / 2.8 + c.s)), 4);
    p.tsy = 0.96 + 0.025 * sigh; p.sh = -0.025 + 0.02 * sigh; p.hy = -0.03; p.lookY = -0.025; p.nod = -0.2; p.hd = 0.05;
    p.aL = [0.05, 0.03, 0]; p.aR = [0.05, 0.03, 0]; p.stL = p.stR = 1.05; p.lL = [0.04, 0, 0, 0.05]; p.lR = [0.04, 0, 0, 0.05]; p.tilt = 0.02 * Math.sin(c.t); return p; },
  bounce: (c) => { const p = idle(c), P = 17, u = ((c.f + c.s * 5) % P) / P, air = u < 0.72 ? Math.sin((Math.PI * u) / 0.72) : 0, land = u >= 0.72 ? Math.sin((Math.PI * (u - 0.72)) / 0.28) : 0;
    p.y = 0.13 * air; p.sq = 1 + 0.07 * air - 0.12 * land; const arm = 2.35 + 0.25 * Math.sin(TAU * u - 0.8);
    p.aL = [arm, 0.25 + 0.2 * land, 0]; p.aR = [arm, 0.25 + 0.2 * land, 0]; p.hL = p.hR = 'open'; p.lL = [0.06, 0, 0, 0.18 * air]; p.lR = [0.06, 0, 0, 0.18 * air]; p.hat = 0.025 * land; p.brow = 0.012; return p; },
  cheer: (c) => { const p = idle(c), w = Math.sin(c.f * 0.4 + c.s), e = gsp(c.lf);
    p.aL = blendArm(p.aL, [2.5 + 0.12 * w, 0.3, 0], e); p.aR = blendArm(p.aR, [2.5 - 0.12 * w, 0.3, 0], e); p.hL = p.hR = 'open'; p.y = 0.02 * pos(Math.sin(c.f * 0.4)); p.hd = 0.05 * w; return p; },
  tired: (c) => { const p = idle(c), pant = Math.sin((TAU * c.t) / 1.05 + c.s);
    p.tsy = 0.98 + 0.026 * pant; p.sh = 0.012 * pant - 0.02; p.hy = -0.02 + 0.008 * pant; p.aR = [0.02, 0.0, 0]; p.stR = 1.16; p.aL = [0.07, 0.04, 0]; p.stL = 1.04;
    p.tilt = -0.1 + 0.01 * Math.sin(c.t * 1.7); p.hd = 0.13; p.lookY = -0.012; p.x = -0.02 + 0.008 * Math.sin((TAU * c.t) / 1.6);
    p.lL = [0.06, 0, 0, 0.06]; p.lR = [0.02, 0, 0, 0.02]; p.sweat = 1; p.swing = 0.04 * Math.sin((TAU * c.t) / 1.6 + 1);
    if (c.view === 'side') { p.lean = 0.12; p.tilt = 0; p.hd = -0.1; p.aR = [-0.04, 0, 0]; p.lL = [0.05, -0.12, 0, 0]; p.lR = [-0.05, -0.12, 0, 0]; } return p; },
  tiredWalk: (c) => { const pace = c.pace * TIRED_PACE, p = walk(c, TIRED_AMP, pace), ph = TAU * walkU(c, pace);
    p.tsy -= 0.02; p.sweat = 1; p.stR = 1.16; p.lookY = -0.015;
    if (c.view === 'side') { p.lean = 0.17; p.hd = -0.12 + 0.7 * p.hd; p.aR = [-0.12 + 0.05 * Math.sin(ph), 0.02, 0]; p.aL = [0.45 * p.aL[0], lerp(0.15, p.aL[1], 0.4), 0.5 * p.aL[2]]; }
    else { p.tilt = -0.09 + 0.03 * Math.sin(ph); p.hd = 0.12; p.aR = [0.02, 0.0, 0]; }
    p.swing = 0.12 * Math.sin(ph - 0.8); return p; },
  wink: (c) => { const p = idle(c), e = gsp(c.lf);
    p.aR = blendArm(p.aR, [0.8, 1.55, 0], e); p.hR = e > 0.4 ? 'thumb' : 'fist'; p.aL = HIP_HAND; p.hd = 0.11 * sm(c.lf / 6) + 0.02 * Math.sin(c.t * 2); p.turn = 0.12; p.look = 0.25; p.tilt = 0.03;
    p.y = 0.03 * Math.sin(Math.PI * cl(c.lf / 7)) * (c.lf < 7 ? 1 : 0); return p; },
  lookSide: (c) => { const p = idle(c), d = c.dir; p.turn = 0.4 * d; p.look = 0.9 * d; p.hd = -0.05 * d + 0.02 * Math.sin(c.t * 1.3); return p; },
  think: (c) => { const p = idle(c), e = sm(c.lf / 8);
    p.aR = blendArm(p.aR, armIK(0.04, SK.NECK + SK.HC - SK.RY * 0.92, 1), e); p.aL = blendArm(p.aL, armIK(-0.13, 0.17, 1), e);
    p.hd = 0.09 + 0.025 * Math.sin(c.f * 0.15); p.look = 0.7; p.lookY = 0.012; p.nod = 0.15; p.turn = 0.12; return p; },
  /** 25_rcroad office: a handset held to the ear (screen-right when facing the lens), the other forearm resting forward on the desk */
  phone: (c) => { const p = idle(c), e = sm(c.lf / 6);
    p.aR = blendArm(p.aR, armIK(0.27, SK.NECK + SK.HC - SK.RY * 0.62, 1), e); p.aL = blendArm(p.aL, armIK(-0.02, 0.2, 1), e); p.hR = 'fist';
    p.hd = 0.012 * Math.sin(c.f * 0.11); p.look = 0; p.nod = 0.05; return p; },
  /** 25_rcroad pool: same handset grip, fist up level with the ear (the big round head sits higher over the shoulder) */
  phoneHi: (c) => { const p = idle(c), e = sm(c.lf / 6);
    p.aR = blendArm(p.aR, armIK(0.3, SK.NECK + SK.HC - SK.RY * 0.2, 1), e); p.aL = blendArm(p.aL, armIK(-0.02, 0.2, 1), e); p.hR = 'fist';
    p.hd = 0.012 * Math.sin(c.f * 0.11); p.look = 0; p.nod = 0.05; return p; },
  /** 25_rcroad: seated driver, both fists in front at chest height on the wheel */
  drive: (c) => { const p = idle(c), e = sm(c.lf / 6);
    p.aL = blendArm(p.aL, armIK(0.2, 0.36, 1), e); p.aR = blendArm(p.aR, armIK(0.4, 0.38, 1), e); p.hL = p.hR = 'fist';
    p.hd = 0.01 * Math.sin(c.f * 0.09); return p; },
  present: (c) => { const p = idle(c), e = gsp(c.lf), w = Math.sin(c.f * 0.18 + c.s);
    p.aL = blendArm(p.aL, [1.05 + 0.08 * w, 0.5, 0.2], e); p.aR = blendArm(p.aR, [1.05 - 0.08 * w, 0.5, 0.2], e); p.hL = p.hR = 'open';
    p.tsy = 1.02; p.hd = 0.06 * w; p.y = 0.04 * Math.sin(Math.PI * cl(c.lf / 9)) * (c.lf < 9 ? 1 : 0); return p; },
  proud: (c) => { const p = idle(c), b = pos(Math.sin((TAU * c.t) / 1.3 + c.s));
    p.aL = HIP_HAND; p.aR = HIP_HAND; p.tsy = 1.03 + 0.01 * b; p.y = 0.012 * b; p.hd = 0.06; p.lL = [0.09, 0, 0, 0]; p.lR = [0.09, 0, 0, 0]; return p; },
  eureka: (c) => { const p = idle(c), e = gsp(c.lf);
    p.aR = blendArm(p.aR, [2.95, 0.05, 0], e); p.hR = 'point'; p.aL = HIP_HAND;
    p.y = 0.09 * Math.sin(Math.PI * cl(c.lf / 9)) * (c.lf < 9 ? 1 : 0); p.sq = 1 + 0.06 * Math.sin(Math.PI * cl(c.lf / 9));
    p.lookY = 0.015; p.look = 0.4; p.brow = 0.015; p.hat = 0.03 * Math.sin(Math.PI * cl((c.lf - 4) / 8)); return p; },
  wave: (c) => { const p = idle(c), e = gsp(c.lf); p.aR = blendArm(p.aR, [2.3, 0.35 + 0.4 * Math.sin(c.f * 0.55), 0], e); p.hR = 'open'; p.hd = 0.05; return p; },
  lie: (c) => {
    const p = idle(c), br = Math.sin((TAU * c.t) / 3.6 + c.s);
    p.aL = armIK(-0.06, 0.12, 1); p.aR = armIK(-0.04, 0.1, 1); p.lL = [0.02, 0, 0, 0]; p.lR = [0.02, 0, 0, 0];
    p.tsy = 1 + br * 0.02; p.hd = 0.0; p.tilt = 0; p.x = 0; p.look = 0.2 * Math.sin(c.t * 0.4); return p; },
  // ---------------- v4 / v7 acts ----------------
  selfhug: (c) => {
    const p = idle(c), e = sm(c.lf / 5);
    p.aR = blendArm(p.aR, HUG_R, e); p.aL = blendArm(p.aL, HUG_L, e); p.hR = p.hL = 'fist';
    p.sh = 0.03 * e; p.hy = -0.022 * e; p.tsy = 0.975; p.tilt *= 0.4; p.hd *= 0.5;
    p.lL = [0.0, 0, 0, 0.02]; p.lR = [0.0, 0, 0, 0.02]; return p; },
  panicRun: (c) => {   // v7: a real run cycle (see header)
    const p = walk(c, 1.25, c.pace, 'walk'), u = walkU(c, c.pace), ph = TAU * u, v = frac(2 * u - 0.5);   // v = 0 at each foot plant (u 0.25 / 0.75)
    const air = Math.pow(Math.sin(Math.PI * v), 1.2), land = Math.exp(-((((v < 0.5 ? v : v - 1) - 0.02) / 0.07) ** 2)), push = Math.exp(-(((v - 0.22) / 0.1) ** 2));
    p.y += PANIC_HOP * air;
    p.sq *= 1 - 0.12 * land + 0.08 * push; p.tsy *= 1 - 0.04 * land + 0.05 * push;
    const fl = 0.1 * Math.sin(c.f * 1.7 + c.s), sw = Math.sin(ph);
    if (c.view === 'side') {
      p.lean = PANIC_LEAN + 0.05 * land;
      p.aR = [PANIC_ARM + PANIC_FLAIL * sw + fl, 0.25 + 0.3 * Math.sin(ph + 0.8), 0.3 * Math.sin(ph + 1.6)];
      p.aL = [PANIC_ARM - PANIC_FLAIL * sw - fl, 0.25 - 0.3 * Math.sin(ph + 0.8), -0.3 * Math.sin(ph + 1.6)];
      p.hd = -0.05 + 0.07 * Math.sin(2 * ph + 0.9);
    } else {
      p.aR = [2.25 + 0.3 * sw + fl, 0.35 + 0.2 * Math.sin(ph + 0.8), 0];
      p.aL = [2.25 - 0.3 * sw - fl, 0.35 - 0.2 * Math.sin(ph + 0.8), 0];
      p.tilt += 0.05 * sw; p.hd += 0.06 * Math.sin(2 * ph + 0.9);
    }
    p.hy -= 0.012 * land; p.hR = p.hL = 'open'; p.sweat = 1; p.brow = 0.024; p.hat = 0.045 * air; return p; },
  rifle2h: (c) => {
    const p = idle(c);
    if (c.view === 'side') { p.aR = RIF_R_S; p.aL = RIF_L_S; } else { p.aR = RIF_R_F; p.aL = RIF_L_F; }
    p.hR = p.hL = 'fist'; p.sh = 0.012; p.tsy = 1.01; p.hd *= 0.6; return p; },
  rifleWalk: (c) => {
    const p = walk(c), b = 0.03 * Math.sin(TAU * walkU(c, c.pace) * 2);
    if (c.view === 'side') { p.aR = [RIF_R_S[0] + b, RIF_R_S[1], 0]; p.aL = [RIF_L_S[0] + b, RIF_L_S[1], 0]; }
    else { p.aR = [RIF_R_F[0] + b, RIF_R_F[1], 0]; p.aL = [RIF_L_F[0] - b, RIF_L_F[1], 0]; }
    p.hR = p.hL = 'fist'; return p; },
  facepalm: (c) => {
    const p = idle(c), e = gsp(c.lf), sig = Math.sin(c.t * 2.2 + c.s);
    p.aR = blendArm(p.aR, FACEPALM, e); p.hR = 'open'; p.aL = blendArm(p.aL, HIP_HAND, sm(c.lf / 10));
    p.hd = 0.1 * e + 0.015 * sig; p.nod = -0.22 * e; p.hy = -0.012 * e; p.sh = -0.012 * e + 0.006 * sig; p.tsy = 1 - 0.02 * e; return p; },
  nod: (c) => {
    const p = idle(c), k = c.lf < 10 ? Math.sin((Math.PI * c.lf) / 10) : 0;
    p.nod -= 0.42 * k - 0.07 * wob(c.lf - 10, 4, 0.75); p.hy -= 0.018 * k; p.sq *= 1 - 0.035 * k; p.hd *= 0.4; return p; },
  dig: (c) => {
    const p = idle(c), {push, thr} = digParts(c.lf);
    p.aR = [0.55 + 0.35 * thr - 0.25 * push, 0.45 + 0.4 * push, 0.2]; p.aL = [0.25 + 0.55 * thr, 1.15 - 0.3 * thr, 0.1];
    p.sq = 1 - 0.07 * push + 0.06 * thr; p.tsy = 1 - 0.04 * push + 0.03 * thr; p.hd = 0.06 * push - 0.08 * thr; p.tilt = -0.04 * push + 0.06 * thr;
    p.lL = [0.06, 0, 0, 0.1 * push]; p.lR = [0.06, 0, 0, 0.1 * push]; p.y = 0.02 * thr; p.hR = p.hL = 'fist'; return p; },
  carryWalk: (c) => {
    const p = walk(c);
    if (c.view === 'side') { p.aR = armIK(0.24, 0.14, -1, 'side'); p.aL = armIK(0.22, 0.16, -1, 'side'); p.lean += 0.04; }
    else { p.aR = armIK(0.2, 0.2, 1); p.aL = armIK(0.2, 0.2, 1); }
    p.hR = p.hL = 'fist'; return p; },
  jumpScare: (c) => {
    const p = idle(c), lf = c.lf, up = lf < 10 ? Math.sin((Math.PI * lf) / 10) : 0, land = lf >= 10 && lf < 18 ? Math.sin((Math.PI * (lf - 10)) / 8) : 0, fl = 0.15 * Math.sin(c.f * 0.8 + c.s);
    p.y = 0.16 * up; p.sq = 1 + 0.12 * up - 0.14 * land;
    p.aL = [2.3 + fl, 0.5, 0]; p.aR = [2.3 - fl, 0.5, 0]; p.hL = p.hR = 'open'; p.lL = [0.08, 0, 0, 0.22 * up]; p.lR = [0.08, 0, 0, 0.22 * up];
    p.hat = 0.05 * up; p.brow = 0.02; p.sweat = 1; return p; },
  thumbs: (c) => {   // v7: hand raised beside the face (forearm up), small pumps; rig.tsx turns the mitten so the thumb points up
    const p = idle(c), e = gsp(c.lf), pump = 0.07 * Math.sin(c.f * 0.4 + c.s) * sm((c.lf - 6) / 6);
    p.aR = blendArm(p.aR, [1.55 + pump, 1.25 - pump, 0], e); p.hR = e > 0.3 ? 'thumb' : 'fist'; p.hd = 0.08 * e; p.tilt += 0.02 * e;
    p.y = 0.02 * Math.sin(Math.PI * cl(c.lf / 8)) * (c.lf < 8 ? 1 : 0); return p; },
  closeGate: (c) => {
    const p = idle(c), e = gsp(c.lf), k = 1 - sm((c.lf - 14) / 8);
    p.aR = blendArm(p.aR, [1.35, 0.15, -0.3], e * k); p.aL = blendArm(p.aL, [1.3, 0.2, -0.3], e * k); p.hR = p.hL = 'open';
    p.tilt -= 0.03 * e * k; p.sq = 1 - 0.04 * e * k; return p; },
  // v9 RC acting (measured on "How Mine Salting Worked" 36.4-37.1): LAUGH BIG = lean back, one knee up and out, hand on the belly,
  // the other on the hip, quick laugh bounces (~4 per second); HIPS = both hands on the hips, still (only breathing)
  laughBig: (c) => { const p = idle(c), e = sm(c.lf / 3), b = (1 - FEEL.smooth) * Math.sin(c.f * 1.35 + c.s) + FEEL.smooth * 0.35 * Math.sin(c.f * 0.32 + c.s);
    p.aR = blendArm(p.aR, armIK(-0.05, 0.2, 1), e); p.aL = blendArm(p.aL, HIP_HAND, e); p.hR = 'open'; p.hL = 'fist';
    p.lR = [1.0 * e, -1.05 * e, 0, 0.5 * e]; p.lL = [0.04, 0, 0, 0.03 * e];
    p.y = (0.045 + 0.018 * b) * e; p.sq = 1 + 0.035 * b * e; p.tsy = 1 + 0.02 * b * e; p.hd = 0.15 * e + 0.035 * b; p.nod = -0.2 * e; p.tilt += 0.07 * e; return p; },
  /** v9 SCRATCH the head / cap (sheepish 'eh, probably nothing'): one hand up beside the head, small scratching circles, head tilts toward it */
  scratch: (c) => { const p = idle(c), e = sm(c.lf / 5), w = Math.sin(c.f * 1.6 + c.s);
    p.aR = blendArm(p.aR, [2.25 + 0.06 * w, 0.62 + 0.1 * Math.cos(c.f * 1.6), 0], e); p.hR = 'open'; p.hd = 0.1 * e + 0.015 * w; p.tilt += 0.03 * e; return p; },
  /** v9 FIST SHAKE (RC spike 28.6 s 'Are you insane?!'): right fist thrown up beside the head, shaken hard, body leans in, the other hand low */
  fistShake: (c) => { const p = idle(c), e = sm(c.lf / 3), w = Math.sin(c.f * 2.4 + c.s), up: [number, number, number] = [2.05 + 0.08 * w, 0.55 + 0.12 * w, 0], low: [number, number, number] = [0.35, 0.5, 0];
    // seed parity picks the arm (odd = right): pick the one nearer the lens so the fist is not hidden behind the body
    if ((Math.round(c.s) & 1) === 1) { p.aR = blendArm(p.aR, up, e); p.aL = blendArm(p.aL, low, e); } else { p.aL = blendArm(p.aL, up, e); p.aR = blendArm(p.aR, low, e); }
    p.hR = p.hL = 'fist'; p.y = 0.01 * Math.abs(w) * e; p.hd = -0.04 * e + 0.02 * w; p.tilt += 0.05 * e; p.sq = 1 + 0.02 * w * e; return p; },
  /** v26b RC: one arm offered out to the side at the waist (screen-left), the other hand resting on the belly */
  offer: (c) => { const p = idle(c), e = gsp(c.lf); p.aL = blendArm(p.aL, [1.0, 0.45, 0.15], e); p.aR = blendArm(p.aR, armIK(-0.05, 0.2, 1), e); p.hL = 'open'; p.hR = 'fist'; return p; },
  /** v26b RC: holding the case out at the right side (hand under it, waist high), the free fist bent up at the chest */
  caseHold: (c) => { const p = idle(c), e = gsp(c.lf); p.aR = blendArm(p.aR, armIK(0.3, 0.0, 1), e); p.aL = blendArm(p.aL, armIK(-0.02, 0.3, 1), e); p.hL = 'fist'; p.hR = 'open'; return p; },
  /** v27: both hands on a cart handle at hip height in front of him (walking legs from push) */
  cartPush: (c) => { const p = walk(c, PUSH_AMP * 0.6, c.pace * PUSH_PACE, 'push'), e = gsp(c.lf); p.aL = blendArm(p.aL, armIK(0.2, 0.02, 1), e); p.aR = blendArm(p.aR, armIK(0.06, 0.02, 1), e); p.hL = p.hR = 'fist'; return p; },
  /** v26b RC: both hands clutching a pile of cash at the chest */
  clutch: (c) => { const p = idle(c), e = gsp(c.lf); p.aL = blendArm(p.aL, armIK(-0.07, 0.3, 1), e); p.aR = blendArm(p.aR, armIK(-0.07, 0.3, 1), e); p.hL = p.hR = 'fist'; return p; },
  hips: (c) => { const p = idle(c), e = sm(c.lf / 4); p.aL = blendArm(p.aL, HIP_HAND, e); p.aR = blendArm(p.aR, HIP_HAND, e); p.hL = p.hR = 'fist'; p.lL = [0.08, 0, 0, 0]; p.lR = [0.08, 0, 0, 0]; return p; },
  // v8 (17_nobrakes): YANK a lever (both fists pump down hard, lean back on each pull), FLAIL (both arms wave wildly over the head),
  // CRANK a handbrake wheel (fists circle in turn), HEAVE someone up (reach down, then a big lift), CROUCH (squat, reaching to the ground)
  yank: (c) => { const p = idle(c), P = 11, u = ((c.f + c.s * 3) % P) / P, pull = u < 0.35 ? sm(u / 0.35) : 1 - sm((u - 0.35) / 0.65), sn = Math.sin(c.f * 1.9) * 0.05;
    p.aR = [1.05 - 0.55 * pull + sn, 0.45 - 0.25 * pull, 0]; p.aL = [2.35 + 0.25 * Math.sin(c.f * 0.8 + c.s), 0.55 + 0.3 * Math.sin(c.f * 1.1), 0]; p.hR = 'fist'; p.hL = 'open';
    p.sq = 1 - 0.08 * pull; p.tsy = 1 - 0.04 * pull; p.y = -0.03 * pull; p.hd = -0.06 * pull + 0.03 * Math.sin(c.f * 0.9); p.tilt += 0.05 * Math.sin(c.f * 0.6 + c.s);
    p.lL = [0.08, 0, 0, 0.12 * pull]; p.lR = [0.08, 0, 0, 0.12 * pull]; p.sweat = 1; p.brow = 0.024; return p; },
  flail: (c) => { const p = idle(c), a = Math.sin(c.f * 0.95 + c.s), b = Math.sin(c.f * 0.95 + c.s + 2.2), hop = Math.pow(pos(Math.sin(c.f * 0.48 + c.s)), 2);
    p.aR = [2.45 + 0.5 * a, 0.25 + 0.35 * b, 0]; p.aL = [2.45 + 0.5 * b, 0.25 + 0.35 * a, 0]; p.hR = p.hL = 'open';
    p.y = 0.05 * hop; p.sq = 1 + 0.05 * hop; p.tilt += 0.07 * a; p.hd = 0.06 * b; p.sweat = 1; p.brow = 0.024; p.hat = 0.03 * hop; return p; },
  crank: (c) => { const p = idle(c), ph = c.f * 0.62 + c.s, s1 = Math.sin(ph), c1 = Math.cos(ph);
    p.aR = [1.25 + 0.4 * s1, 0.75 + 0.35 * c1, 0]; p.aL = [1.25 - 0.4 * s1, 0.75 - 0.35 * c1, 0]; p.hR = p.hL = 'fist';
    p.tilt += 0.06 * s1; p.sq = 1 - 0.04 * Math.abs(c1); p.y = -0.02 - 0.015 * Math.abs(s1); p.hd = -0.04 + 0.03 * c1; p.lL = [0.1, 0, 0, 0.12]; p.lR = [0.1, 0, 0, 0.12]; p.sweat = 1; return p; },
  heave: (c) => { const p = idle(c), lf = c.lf, up = sm((lf - 4) / 7), d = 1 - up, os = lf > 11 ? 0.08 * Math.exp(-(lf - 11) / 4) * Math.sin((lf - 11) * 1.2) : 0;
    p.aR = [0.35 + 1.9 * up + os, 0.12 + 0.3 * up, 0]; p.aL = [0.35 + 1.9 * up - os, 0.12 + 0.3 * up, 0]; p.hR = p.hL = 'fist';
    p.y = -0.16 * d; p.sq = 1 - 0.1 * d + 0.06 * up * (lf < 16 ? 1 : 0); p.hd = 0.18 * d - 0.08 * up; p.lL = [0.12, 0, 0, 0.45 * d]; p.lR = [0.12, 0, 0, 0.45 * d]; p.sweat = 1; return p; },
  crouch: (c) => { const p = idle(c), e = sm(c.lf / 7);
    p.y = -0.22 * e; p.sq = 1 - 0.05 * e; p.hd = 0.2 * e; p.aR = [0.45 * e + 0.08, 0.25, 0]; p.aL = [0.4 * e + 0.08, 0.25, 0]; p.hR = p.hL = 'open';
    p.lL = [0.12, 0, 0, 0.55 * e]; p.lR = [0.12, 0, 0, 0.55 * e]; return p; },
};
const ACTING_ACTS = new Set<ActName>(['talk', 'point', 'shrug', 'think', 'wink', 'lookSide', 'cheer', 'eureka', 'wave', 'present', 'thumbs', 'facepalm']);
function dress(p: Pose, act: ActName, expr: Expr): Pose {
  const rg = ACTING_ACTS.has(act) ? HEAD_ROLL_GAIN : 1, F = EXPR[expr].f;
  p.expr = expr; p.hd *= rg; p.rg = rg;
  p.es = F.es; p.ps = F.ps; p.luL = F.u[0]; p.luR = F.u[1]; p.ldL = F.d[0]; p.ldR = F.d[1]; p.ltL = F.t[0]; p.ltR = F.t[1];
  p.bhL = F.bh[0]; p.bhR = F.bh[1]; p.baL = F.ba[0]; p.baR = F.ba[1]; p.bc = F.bc; p.mt = F.mt; p.ms = F.ms; p.lb = F.lx; p.lbY = F.ly; p.ck = F.ck;
  if (act !== 'slump') p.nod += F.nod;
  return p;
}
function jellyIn(q: Pose, p: Pose, newAct: boolean, lf: number): Pose {
  const e = (d: number) => (FEEL.smooth > 0 ? lerp(spr(lf - d), s5((lf - d) / Math.max(1, FEEL.smoothF)), FEEL.smooth) : spr(lf - d)), n = blend(q, p, e(0));
  const lag = (a: Arm, b: Arm): Arm => [lerp(a[0], b[0], e(0)), lerp(a[1], b[1], e(LAG_FORE)), lerp(a[2], b[2], e(LAG_HAND))];
  n.aL = lag(q.aL, p.aL); n.aR = lag(q.aR, p.aR);
  n.expr = lf < EXPR_SWAP_F ? q.expr : p.expr; n.hL = lf < 3 ? q.hL : p.hL; n.hR = lf < 3 ? q.hR : p.hR;
  n.y = Math.max(0, n.y);
  const J = JELLY_AMT * (newAct ? 1 : EXPR_ONLY_POP) * (1 - FEEL.smooth);
  n.sq *= 1 - FEEL.bodyPop * J * wob(lf, WOB_DECAY * 0.7, WOB_FREQ * 1.3);
  n.tsy *= 1 + FEEL.bodyPop * 0.5 * J * wob(lf - 1, WOB_DECAY * 0.7, WOB_FREQ * 1.3);
  n.hsq *= 1 + FEEL.headPop * J * wob(lf - HEAD_DELAY_F);
  n.hd += FEEL.nodPop * J * wob(lf - HEAD_DELAY_F, WOB_DECAY, WOB_FREQ * 0.8);
  n.brow += BROW_POP * J * pos(wob(lf, 4, 0.6));
  if (q.expr !== p.expr) {
    n.lidK = Math.max(n.lidK, blinkCurve(lf - (EXPR_SWAP_F - 1 - BLINK_CLOSE_F), 1));
    n.hsq *= 1 - FEEL.exprSquash * Math.sin(Math.PI * cl(lf / Math.max(1, EXPR_SWAP_DIP_F)));
    n.hsq *= 1 + FEEL.exprPop * wob(lf - EXPR_SWAP_F, 5, 0.7);
  }
  n.blink = n.lidK > 0.5;
  return n;
}
function segPose(ctx: Ctx, sg: Seg, depth: number, dexpr: Expr = 'neutral'): Pose {
  const lfA = sg.lf ?? (depth === 0 ? ctx.f : 999), expr = sg.expr ?? dexpr;
  const p = dress(ACTS[sg.act]({...ctx, lf: lfA}), sg.act, expr);
  const fr = depth < SEG_DEPTH ? sg.from : undefined;
  if (!fr) return p;
  const lf = sg.lf ?? Infinity;
  if (JELLY_AMT > 0 && lf < JELLY_FRAMES) return jellyIn(segPose(ctx, fr, depth + 1, expr), p, fr.act !== sg.act, lf);
  if ((sg.k ?? 1) < 1) return blend(segPose(ctx, fr, depth + 1, expr), p, sm(sg.k ?? 1));
  return p;
}
function applyGrip(p: Pose, c: PersonP, view: View, dir: number, cam: THREE.Vector3, S: number) {
  const yaw = Math.atan2(cam.x - c.p[0], cam.z - c.p[2]), h = c.hold!, sc = (h.sc ?? 1) * CART_K, k = h.k ?? 1; if (k <= 0) return;
  const side = view === 'side', sx = dir * S / Math.sqrt(p.sq), sy = S * p.sq, hipY = Math.max(legDrop(p.lL), legDrop(p.lR)) + p.y, tr = -p.lean + p.tilt;
  const right = [Math.cos(yaw), -Math.sin(yaw)], r = h.ry, hx = h.p[0] - 0.3 * sc * Math.cos(r), hz = h.p[2] + 0.3 * sc * Math.sin(r), bz = [Math.sin(r), Math.cos(r)];
  const local = (t: number): [number, number] => {
    let wx = hx + bz[0] * t * sc, wz = hz + bz[1] * t * sc, wy = 1.0 * sc;
    const nx = Math.sin(yaw), nz = Math.cos(yaw), den = (wx - cam.x) * nx + (wz - cam.z) * nz;
    if (Math.abs(den) > 1e-4) { const k2 = Math.min(3, Math.max(0.3, ((c.p[0] - cam.x) * nx + (c.p[2] - cam.z) * nz) / den)); wx = cam.x + (wx - cam.x) * k2; wz = cam.z + (wz - cam.z) * k2; wy = cam.y + (wy - cam.y) * k2; }
    wx -= c.p[0]; wz -= c.p[2];
    const x = (wx * right[0] + wz * right[1]) / sx - p.x, y = (wy + 0.03) / sy - hipY;
    return [x * Math.cos(-tr) - y * Math.sin(-tr), x * Math.sin(-tr) + y * Math.cos(-tr)];
  };
  let a = local(-0.12), b = local(0.12); if (a[0] > b[0]) [a, b] = [b, a]; if (side) { a = b = local(0); }
  const solve = (t: [number, number], s: number, shx: number, st: number): Arm => { const [u, e] = ik(s * t[0], t[1], s * shx, SK.SY * p.tsy + p.sh, SK.UA * st, SK.FA * st, side ? -1 : 1); return [u, e, 0]; };
  p.aL = blendArm(p.aL, solve(a, side ? 1 : -1, side ? -0.025 : -SK.SX, p.stL), k); p.aR = blendArm(p.aR, solve(b, 1, side ? 0.02 : SK.SX, p.stR), k); p.hL = p.hR = 'fist';
}
function applyCarry(p: Pose, c: PersonP, view: View, S: number) {
  const side = view === 'side', sy = S * p.sq, tr = -p.lean + p.tilt, hipY = Math.max(legDrop(p.lL), legDrop(p.lR)) + p.y;
  const rot = (x: number, y: number, a: number): [number, number] => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  const shx = side ? 0.02 : SK.SX, shY = SK.SY * p.tsy + p.sh, a = p.aR, st = p.stR, sh = rot(shx, shY, tr); let ang = tr + a[0];
  const el = rot(0, -SK.UA * st, ang); ang += a[1]; const wr = rot(0, -SK.FA * st, ang); ang += a[2]; const hd = rot(0, -0.035, ang);
  const hx = sh[0] + el[0] + wr[0] + hd[0], hy = hipY + sh[1] + el[1] + wr[1] + hd[1], need = 0.34 + (0.02 - c.p[1]) / sy;
  if (hy >= need) return;
  const t = rot(hx, need + 0.035 - hipY, -tr), [u, e] = ik(t[0], t[1], shx, shY, SK.UA * st, SK.FA * st, side ? -1 : 1); p.aR = [u, e, 0];
}
function viseme(f: number, s: number): Vis {
  const k = Math.floor((f + s * 5) / 3), h = hash(k * 7.13 + s);
  if (Math.floor((f + s * 11) / 3) % 6 === 5) return 'M';
  return h < 0.12 ? 'M' : h < 0.55 ? 'A' : h < 0.8 ? 'E' : 'O';
}
function micro(f: number, s: number): {kind: number; env: number; t: number; side: number} {
  const R = REACT, per = R.microMinF + Math.floor(hash(s * 4.7 + 1.3) * R.microRangeF), off = Math.floor(hash(s * 2.9 + 7.1) * per), cyc = Math.floor((f + off) / per), ph = f + off - cyc * per;
  const hold = R.microHoldMinF + Math.floor(hash(cyc * 2.31 + s) * R.microHoldRangeF), start = Math.floor(hash(cyc * 5.17 + s * 0.7) * Math.max(1, per - R.microInF - hold - R.microOutF)), t = ph - start;
  const env = t < 0 ? 0 : t < R.microInF ? s5(t / R.microInF) : t < R.microInF + hold ? 1 : 1 - s5((t - R.microInF - hold) / Math.max(1, R.microOutF));
  return {kind: Math.floor(hash(cyc * 9.13 + s * 3.3) * 6), env: Math.max(0, env), t, side: hash(cyc * 1.91 + s) > 0.5 ? 1 : -1};
}
const SEAT_HIP = 0.56;
// ---------- v14 PERF track (frame-matched acting; see PerfKey in pose.ts) ----------
const PERF_NUM: [keyof PerfKey, keyof Pose][] = [['es', 'es'], ['uL', 'luL'], ['uR', 'luR'], ['dL', 'ldL'], ['dR', 'ldR'], ['tL', 'ltL'], ['tR', 'ltR'],
  ['bhL', 'bhL'], ['bhR', 'bhR'], ['baL', 'baL'], ['baR', 'baR'], ['bc', 'bc'], ['brow', 'brow'], ['mt', 'mt'], ['ms', 'ms'], ['ck', 'ck'],
  ['look', 'look'], ['hd', 'hd'], ['nod', 'nod'], ['turn', 'turn'], ['hy', 'hy'], ['stL', 'stL'], ['stR', 'stR'],
  ['lean', 'lean'], ['tilt', 'tilt'], ['y', 'y'], ['sq', 'sq'], ['tsy', 'tsy'], ['sh', 'sh'], ['shx', 'shx'], ['hx', 'hx'], ['x', 'x'], ['hat', 'hat']];
const perfEase = (k: PerfKey['ease'], u: number) => (k === 'lin' ? cl(u) : k === 'snap' ? 1 - Math.pow(1 - cl(u), 3) : s5(u));
const PERF_SORTED = new WeakMap<PerfKey[], PerfKey[]>();
const perfKeys = (k: PerfKey[]) => { let s = PERF_SORTED.get(k); if (!s) { s = [...k].sort((a, b) => a.f - b.f); PERF_SORTED.set(k, s); } return s; };
/** the keyed value of one channel at frame f (undefined = never keyed) */
function perfAt<T>(keys: PerfKey[], ch: keyof PerfKey, f: number, mix: ((a: T, b: T, e: number) => T) | null): T | undefined {
  let prev: PerfKey | undefined, next: PerfKey | undefined;
  for (const k of keys) { if (k[ch] === undefined) continue; if (k.f <= f) prev = k; else { next = k; break; } }
  if (!prev && !next) return undefined;
  if (!prev) return next![ch] as T;
  if (!next) return prev[ch] as T;
  const tr = Math.max(1, next.tr ?? 3), st = next.f - tr;
  if (!mix) return (f >= next.f - tr / 2 ? next[ch] : prev[ch]) as T;
  return f <= st ? (prev[ch] as T) : mix(prev[ch] as T, next[ch] as T, perfEase(next.ease, (f - st) / tr));
}
function applyPerf(p: Pose, keys0: PerfKey[], f: number) {
  const keys = perfKeys(keys0), num = (a: number, b: number, e: number) => lerp(a, b, e);
  for (const [ch, pk] of PERF_NUM) { const v = perfAt<number>(keys, ch, f, num); if (v !== undefined) (p as unknown as Record<string, number>)[pk] = v; }
  const ly = perfAt<number>(keys, 'ly', f, num); if (ly !== undefined) p.lookY = ly * PUPIL_LOOKY;
  const m = perfAt<Pose['mouth']>(keys, 'mouth', f, null); if (m !== undefined) p.mouth = m;
  const v = perfAt<Vis>(keys, 'vis', f, null); if (v !== undefined) p.vis = v;
  const hL = perfAt<Pose['hL']>(keys, 'hL', f, null); if (hL !== undefined) p.hL = hL;
  const hR = perfAt<Pose['hR']>(keys, 'hR', f, null); if (hR !== undefined) p.hR = hR;
  // arms: upper arm on time, forearm 1 frame later, hand 2 frames later (overlap - never a rigid stick swinging)
  // v15f: a key with sync: 1 = the arms are frame-MATCHED to a reference (the overlap is already in the drawings) -> no extra lag
  const sync = keys.some((k) => k.sync);
  for (const ch of ['aL', 'aR'] as const) {
    const at = (ff: number) => perfAt<Arm>(keys, ch, ff, (a, b, e) => blendArm(a, b, e));
    const a0 = at(f); if (!a0) continue; const a1 = sync ? a0 : at(f - 1)!, a2 = sync ? a0 : at(f - 2)!;
    p[ch] = [a0[0], a1[1], a2[2]];
  }
  p.blink = p.luL + p.ldL >= 1 && p.luR + p.ldR >= 1; p.lidK = 0;
}

// v12 hook: a story may post-process every computed pose (new acting poses / faces live in pose_rc.ts); null = off (default)
export function computePose(c: PersonP, f: number, view: View, dir: number, cam?: THREE.Vector3): Pose {
  const L = LOOKS[c.who], s = c.seed ?? (c.who.length * 1.37 + c.p[0] * 3.1 + c.p[2] * 1.7);
  const ctx: Ctx = {f, t: f / 30, lf: c.lf ?? f, s, view, pace: c.pace ?? WALK_PACE, dir, pointUp: !!c.pointUp, scale: L.scale ?? 1};
  const p = segPose(ctx, {act: c.act ?? 'idle', expr: c.expr, lf: c.lf, from: c.from, k: c.k}, 0);
  const pf = !!c.perf && c.perf.length > 0, rg = p.rg, tk = c.talk && !pf ? cl(c.talkK ?? 1) : 0;
  const frozenFace = (c.frozen ?? 0) > 0.5 && !c.faceAlive;
  const scream = SCREAM.has(c.act ?? 'idle');
  if (tk > 0) { const sj = 1 - FEEL.smooth; p.vis = tk > 0.5 ? viseme(f, s) : 'M';
    p.hsq *= 1 + sj * tk * TALK_HSQ * JELLY_AMT * Math.abs(Math.sin(f * 0.5 + s));
    p.hd += sj * tk * 0.03 * rg * Math.sin(f * 0.37 + s); p.hy += sj * tk * 0.005 * Math.abs(Math.sin(f * 0.5 + s)); p.brow += tk * 0.012 * Math.pow(pos(Math.sin(f * 0.21 + s)), 3); p.nod += sj * tk * 0.045 * Math.sin(f * 0.5 + s);
    // v26 smooth: RC talks with a few EASED head beats (a small nod or tilt every ~0.6-0.9 s, S-curve over ~6 frames, then held)
    if (FEEL.smooth > 0) { const P = 22, bi = Math.floor((f + s * 7) / P), u = s5(((f + s * 7) - bi * P) / 6), g = (i: number) => hash(i * 3.71 + s) - 0.5;
      p.nod += FEEL.smooth * tk * 0.05 * lerp(g(bi - 1), g(bi), u); p.hd += FEEL.smooth * tk * 0.04 * rg * lerp(g(bi + 17), g(bi + 18), u); } }
  if (c.hold && cam) applyGrip(p, c, view, dir, cam, L.scale ?? 1);
  if (c.basket && !c.hold) applyCarry(p, c, view, L.scale ?? 1);
  if (c.sit) { if (view === 'side' || view === '3q') { p.lL = [-1.34, 1.28, 0, view === '3q' ? 0.4 : 0]; p.lR = [-1.31, 1.1, 0, view === '3q' ? 0.4 : 0]; } else { p.lL = [-1.25, 1.3, 0, 0.2]; p.lR = [-1.2, 1.25, 0, 0.2]; } }
  if (view !== 'side') {
    const gz = (t: V3 | 'cam' | undefined): number | null => {
      if (t === 'cam') return 0;
      if (t && cam) { const yaw = Math.atan2(cam.x - c.p[0], cam.z - c.p[2]), dx = (t[0] - c.p[0]) * Math.cos(yaw) - (t[2] - c.p[2]) * Math.sin(yaw); return cl(dx / 0.9, -1, 1) * dir * (view === 'back' ? -1 : 1); }
      return null;
    };
    const a = c.from && (c.k ?? 1) < 1 ? sm(c.k ?? 1) : 1, b0 = {look: p.look, turn: p.turn, hd: p.hd, tilt: p.tilt};
    const aim = (t: V3 | 'cam' | undefined) => {
      const g = gz(t);
      if (g !== null) return {look: lerp(b0.look, g, a), turn: lerp(b0.turn, 0.55 * g, a), hd: b0.hd + rg * (-0.13 * g + (t === 'cam' ? 0.05 * (hash(s) - 0.5) : 0)), tilt: b0.tilt + GAZE_TILT * g * a};
      const d0 = hash(s * 1.9) > 0.5 ? 1 : -1; return {look: b0.look + 0.35 * d0, turn: b0.turn + 0.22 * d0, hd: b0.hd - 0.05 * rg * d0, tilt: b0.tilt};
    };
    const B = aim(c.gaze), gl = c.gazeLf;
    if (gl !== undefined && gl < GAZE_SPRING_FRAMES) {
      // v26 smooth: the head turns on an S-curve over ~11 frames (RC), the eyes lead by 2 frames, the body lags 3 (the spring reached
      // most of its move in 2 frames = a snap)
      const sF = 6, sE = (tJ: number, tS: number, P: number) => lerp(spk(tJ, P, GAZE_OS), s5(tS / sF), FEEL.smooth);
      const A = aim(c.gazeFrom), eE = sE(gl, gl + GAZE_EYE_LEAD_F, GAZE_HEAD_F - GAZE_EYE_LEAD_F), eH = sE(gl, gl, GAZE_HEAD_F), eB = sE(gl - GAZE_BODY_LAG_F, gl - GAZE_BODY_LAG_F, GAZE_HEAD_F);
      p.look = lerp(A.look, B.look, eE); p.turn = lerp(A.turn, B.turn, eH); p.hd = lerp(A.hd, B.hd, eH); p.tilt = lerp(A.tilt, B.tilt, eB);
    } else { p.look = B.look; p.turn = B.turn; p.hd = B.hd; p.tilt = B.tilt; }
    if (FEEL.faceUnderHat && c.gaze && c.gaze !== 'cam') { const eyeY = c.p[1] + 1.36 * (L.scale ?? 1); p.lookY += cl((c.gaze[1] - eyeY) / 1.5, -1, 1) * PUPIL_LOOKY; }
  }
  p.look += p.lb; p.lookY += p.lbY * PUPIL_LOOKY;
  if (!pf) p.turn += LIFE_TURN * Math.sin((TAU * ctx.t) / LIFE_TURN_S + s * 1.31);
  const mc = micro(f, s), me = pf ? 0 : mc.env;
  if (me > 0 && c.act !== 'lie' && !frozenFace && !scream) {
    if (mc.kind === 0) { p.luL += MICRO_NARROW * me; p.luR += MICRO_NARROW * me; }
    else if (mc.kind === 1) { p.look += mc.side * MICRO_GLANCE * me; p.turn += (1 - FEEL.smooth) * mc.side * MICRO_TURN * me; }
    else if (mc.kind === 2) { if (mc.side < 0) { p.bhL += MICRO_BROW * me; p.baL -= MICRO_BROW_A * me; } else { p.bhR += MICRO_BROW * me; p.baR -= MICRO_BROW_A * me; } }
    else if (mc.kind === 3) { p.mt -= MICRO_PRESS * me; p.brow -= 0.004 * me; }
    else if (mc.kind === 4) { p.lidK = Math.max(p.lidK, blinkCurve(mc.t)); p.blink = p.lidK > 0.5; }
    // v24 RC layering: one beat moves 2-3 face channels together (REACT.layer >= 2)
    if (REACT.layer >= 2) {
      if (mc.kind === 0) { p.mt -= MICRO_PRESS * 0.6 * me; p.look += mc.side * MICRO_GLANCE * 0.5 * me; }
      else if (mc.kind === 1) { const b = mc.side < 0 ? 'L' : 'R'; p[`bh${b}` as 'bhL'] += MICRO_BROW * 0.6 * me; p.luL += MICRO_NARROW * 0.3 * me; p.luR += MICRO_NARROW * 0.3 * me; }
      else if (mc.kind === 2) { p.turn += (1 - FEEL.smooth) * mc.side * MICRO_TURN * 0.6 * me; p.mt += MICRO_PRESS * 0.5 * me; }
      else if (mc.kind === 3) { p.luL += MICRO_NARROW * 0.6 * me; p.luR += MICRO_NARROW * 0.6 * me; p.look -= mc.side * MICRO_GLANCE * 0.4 * me; }
      else if (mc.kind === 5) { p.bhL += MICRO_BROW * 0.5 * me; p.bhR += MICRO_BROW * 0.5 * me; p.look += mc.side * MICRO_GLANCE * 0.6 * me; }
    }
  }
  if (p.expr === 'chew') { const ch = Math.abs(Math.sin(f * 0.42 + s)); p.ck *= 0.55 + 0.45 * ch; p.hy += 0.003 * ch; }
  if (frozenFace) { p.look = 0; p.turn *= 0.2; p.lidK = 0; }
  if (c.look !== undefined) p.look = c.look;
  if (c.turn !== undefined) p.turn = c.turn;
  if (c.sweat) p.sweat = 1;
  // v7 RC SCREAM face for panicRun / jumpScare: big solid black oval eyes with a thin lid line (no blinks / squints), high worried brows,
  // a wide open D mouth with the top teeth row, corners pulled down - steady, no flicker
  if (scream) {
    p.es = 1.34; p.ps = 1; p.luL = p.luR = 0.12; p.ldL = p.ldR = 0; p.ltL = p.ltR = -0.14; p.lidK = 0; p.blink = false;
    p.bhL = p.bhR = 0.03; p.baL = p.baR = -0.3; p.bc = 1; p.brow += 0.012;
    p.mouth = 'scream'; p.vis = 'A'; p.mt = 0; p.ms = 0; p.ck = 0; p.sweat = 1;
  }
  if (!pf) { p.hd += 0.03 * Math.sin((TAU * ctx.t) / 4.1 + s * 2.17); p.nod += 0.03 * Math.sin((TAU * ctx.t) / 6.63 + s * 3.71); }
  if (FEEL.breathSq > 0 && (c.frozen ?? 0) < 0.5) p.sq *= 1 + FEEL.breathSq * Math.sin((TAU * ctx.t) / 3.3 + s - 0.4);
  const sv = (c.shiver ?? 0) * FEEL.shiverAmp;
  if (sv > 0 && (c.frozen ?? 0) < 0.5) {
    const fi = Math.floor(f), alt = fi % 2 ? 1 : -1, j1 = hash(fi * 1.37 + s) - 0.5, j2 = hash(fi * 2.71 + s * 1.3) - 0.5;
    p.x += sv * (0.006 * alt + 0.008 * j1); p.y = Math.max(0, p.y + sv * 0.004 * (0.5 + j2)); p.sh += sv * 0.004 * alt; p.hy -= sv * 0.003 * alt;
    p.aR = [p.aR[0] + sv * 0.025 * alt, p.aR[1], p.aR[2]]; p.aL = [p.aL[0] - sv * 0.025 * alt, p.aL[1], p.aL[2]];
    p.mouth = 'grit'; p.vis = Math.floor(fi / 2) % 2 ? 'E' : 'M'; p.brow += 0.006;
  }
  const dPer = DART_PER_MIN_F + Math.floor(hash(s * 5.3 + 2.1) * DART_PER_RANGE_F), dOff = Math.floor(hash(s * 8.7 + 4.3) * dPer), dCyc = Math.floor((f + dOff) / dPer), dPh = f + dOff - dCyc * dPer;
  const dHold = DART_HOLD_MIN_F + Math.floor(hash(dCyc * 3.17 + s * 1.9) * DART_HOLD_RANGE_F);
  const dEnv = dPh < DART_IN_F ? s5(dPh / Math.max(1e-3, DART_IN_F)) : dPh < DART_IN_F + dHold ? 1 : 1 - s5((dPh - DART_IN_F - dHold) / Math.max(1e-3, DART_OUT_F));
  if (!frozenFace && !scream && !pf) {
    p.look = cl(p.look + DART_AMT * dEnv * (hash(dCyc * 7.41 + s * 2.3) > 0.5 ? 1 : -1), -1.3, 1.3);
    p.lookY += DART_Y * PUPIL_LOOKY * dEnv * (hash(dCyc * 5.93 + s * 1.1) - 0.5) * 2;
  }
  if (pf) applyPerf(p, c.perf!, f);
  p.hd = HEAD_ROLL_MAX * Math.tanh(p.hd / HEAD_ROLL_MAX);
  return p;
}
const shiftSeg = (sg: Seg | undefined, d: number): Seg | undefined => sg && {...sg, lf: sg.lf !== undefined ? sg.lf + d : undefined, from: shiftSeg(sg.from, d)};
export const shiftP = (c: PersonP, d: number): PersonP => ({...c, lf: c.lf !== undefined ? c.lf + d : undefined, from: shiftSeg(c.from, d), gazeLf: c.gazeLf !== undefined ? c.gazeLf + d : undefined});
export type LegT = [number, number, number, number];

