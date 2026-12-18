// PATH: code/src/videos/10_longyearbyen/stage.ts   (REPLACES the file - v7)
// 10_longyearbyen - staging for all 9 shots. Pure deterministic function of frame f (30 fps). Beats are tied to words with W(shot, word).
// v7 (FIX_LIST_v7) - only s4 (virus + panic run) and s6 (stretcher -> plane -> take-off) changed; every other shot is v6 verbatim.
//  - FIXED GAIT SEEDS for every moving person in s4 / s6. The rig's default seed = f(position), so it drifted while running / walking and
//    cancelled the leg phase (legs nearly froze in the run = "stickers sliding"). The runners keep the exact default value of their dig spot,
//    so everything before the run is unchanged (clean splice at 21.5 s).
//  - s4: run 0.3 s after the BOO jump, real run cycle (pose_acts panicRun), a snow puff on every foot plant (from the gait phase), sweat drops
//    flying off, the virus hop-chases right behind the runners (squash + puff on every landing); geometry from beats.ts (camera = takes s4r)
//  - s6: carriers at their true walk speed (paceFor per scale), stretcher snapped to the snow + bob synced to the steps, arrive at the
//    gull-wing door, the stretcher is shoved in, the door slams (bounce + puffs), patient gone inside; warm cabin / cockpit practicals; pilot
//    thumbs up + grin; propeller parked then spins up; the pilot rides along until lift-off; lift-off squash-stretch; no plane shadow airborne
import {TOTAL, shotAt, W, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {seq, walkSpeed, paceFor, setRigFeel, digParts, type PersonP} from '../../engine/chars_full/rig';
import {LOOKS, type Expr, type Who} from '../../engine/chars_full/charparts';
import type {ArcticProp3DSpec, ArcticHeldSpec} from '../../engine/props';
import type {ArcticGagSpec} from '../../engine/gags/gagsArctic';
import type {DigSiteSpec, CarryStretcherSpec, Bear2Spec} from '../../engine/props/arcticV4';
import {groundH, snowBump, GATE, TOWN_SIGN} from '../../engine/kits/arctic/arcticData';
import {CUT} from './solids';
import {DIG, SCI1_DIG, SCI2_DIG, VIRUS_LF, JUMP_LF, RUN_LF, V_RUN, RUN_DIR, runDist, runMid, RUN_FWD, RUN_RIGHT,
  PLANE_AT, PILOT_AT, PILOT_LOCAL, LANE_Z, DOOR_XC, CARRY_V, CARRY_DX, S6, stretcherX, stretcherZ, doorOpen, propSpin, planeSq, planePos,
  LIFT_LF, PLANE_PATH} from './beats';

/** RC rubber feel for this video only (R1 / R2); v5: shiver amplitude x2 */
setRigFeel({bodyPop: 0.06, headPop: 0.045, nodPop: 0.05, exprPop: 0.065, exprSquash: 0.07, breathSq: 0.012, walkBob: 0.035, faceUnderHat: true, featurePitch: 0.25, shiverAmp: 2});

export {TOTAL, shotAt};
export type PracticalLight = {p: V3; col: string; i: number; d: number; glow?: boolean};
export type Stage = {
  people: PersonP[];
  carts: {p: V3; ry?: number; sc?: number}[];
  arctic3d: ArcticProp3DSpec[];
  held: ArcticHeldSpec[];
  agags: ArcticGagSpec[];
  xsection?: number;
  prints: {from: V3; to: V3; upTo?: number}[];
  police: V3 | null;
  extra: string[];
  cars: any[]; meters: any[]; things: any; clock: number; nStoryCars: number;
  aurora: number; snow: number; cut?: {lid: number}; dig?: DigSiteSpec; carry?: CarryStretcherSpec; bear?: Bear2Spec;
  /** v5: practical lights of this shot (world positions, not snapped) */
  lights?: PracticalLight[];
};

const FR = 30;
const scl = (w: Who) => LOOKS[w].scale ?? 1;
const cl01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => { const t = cl01(x); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const frac = (x: number) => x - Math.floor(x);
const s5 = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
/** the rig / ice block ease a tip value with s5; fall() feeds them a value so the visible fall ACCELERATES (u^2) into the THUD */
const fall = (u: number) => { const y = cl01(u) * cl01(u); let a = 0, b = 1; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (s5(m) < y) a = m; else b = m; } return (a + b) / 2; };
export const GH = (x: number, z: number) => groundH(x, z) + snowBump(x, z);
/** the rig's default gait seed (pose_acts computePose) evaluated at a fixed spot - pass it as PersonP.seed so it never drifts */
const seedOf = (who: Who, p: V3) => who.length * 1.37 + p[0] * 3.1 + p[2] * 1.7;

// ---------- places ----------
export const MAN: V3 = [1.0, 0, 1.2];
/** the ice block lies toward world (-0.28, 0, -0.96) = screen-left for the west cameras (hook + ending) */
export const RY_BLOCK = -1.287;
export const CAR_STOP: V3 = [5.0, 0, -0.3];
const CAR_FROM: V3 = [14, 0, -0.3];
const COP_OUT: V3 = [4.05, 0, -1.85], COP_STAND: V3 = [3.65, 0, -1.8];
const TIP_DIR: -1 | 1 = -1;
export const SIGN_MAN: V3 = [TOWN_SIGN.p[0] + 1.8, 0, TOWN_SIGN.p[2] + 1.5];
export const TOP_MAN: V3 = [CUT.x - 0.4, 0, CUT.zf - 1.0];
export const COFFIN_P: V3 = [CUT.x - 0.2, -3.4, CUT.zf + 0.22];
export {DIG, RUN_DIR, V_RUN, PLANE_AT, PILOT_AT};
export const STRETCH_Z = LANE_Z;
const MAYOR: V3 = [GATE[0] + 1.6, 0, GATE[2] + 1.0];
export const BEAR: V3 = [-91.5, 0, -1.0];
export const S7_Z = 1.0;
const COP8: V3 = [0.9, 0, -1.95];

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, g0 = f - lf;
  const P: PersonP[] = [], A: ArcticProp3DSpec[] = [], H: ArcticHeldSpec[] = [], G: ArcticGagSpec[] = [];
  let police: V3 | null = null, aurora = 1, snow = 1, cut: Stage['cut'], dig: Stage['dig'], carry: Stage['carry'], bear: Stage['bear'], lights: Stage['lights'];
  const at = (w: string) => W(s.name, w);

  if (s.name === 's0') {
    // SCENE 1 HOOK (0-3.5 s, one shot from the west): self-hug shiver -> stronger -> ice crawls up (1.2-1.8) -> hold -> tips over
    // screen-left (accelerating) -> THUD 2.4 s -> police car arrives from the east nose-first, lights flashing -> door -> the cop steps
    // out and facepalms (3.3 s). 3.5-4.6 s: hold while the camera cranes straight up (scene 2a).
    const G0 = 36, G1 = 54, T0 = 57, T1 = 72, C1 = 88, COP = 90, STAND = 99;
    const grow = smooth((lf - G0) / (G1 - G0)), tipv = fall((lf - T0) / (T1 - T0)), froze = grow > 0.55;
    P.push({who: 'arctic', p: MAN, ...seq(lf, [[0, 'selfhug', 'scared'], [28, 'selfhug', 'rage'], [G0 + 4, 'selfhug', 'shock'], [T1 + 6, 'selfhug', 'sad']]),
      shiver: lf < 28 ? 1 : lf < G0 + 8 ? 1.6 : 0, gaze: 'cam', frozen: froze ? 1 : 0, faceAlive: true, iceProp: true, tip: tipv, tipDir: TIP_DIR});
    A.push({kind: 'iceBlock', p: MAN, ry: RY_BLOCK, w: 0.85, grow, tip: tipv, tipDir: TIP_DIR, puffF: g0 + T1});
    G.push({kind: 'breath', personIndex: 0, every: 12, f1: g0 + G0, size: 1.2});
    G.push({kind: 'snowPuff', p: [MAN[0] - 0.25, 0, MAN[2] - 0.95], f0: g0 + T1, size: 0.8, seed: 4});
    if (lf >= T1 - 2) {
      A.push({kind: 'policeCar', p: CAR_STOP, ry: Math.PI, lights: true, arrive: {from: CAR_FROM, f0: g0 + T1, f1: g0 + C1}, door: 0.5 * smooth((lf - C1) / 5)});
      police = CAR_STOP;
      G.push({kind: 'snowPuff', p: [CAR_STOP[0] + 1.6, 0, CAR_STOP[2]], f0: g0 + C1 - 3, size: 0.6, seed: 8});
    }
    if (lf >= COP) {
      const u = cl01((lf - COP) / (STAND - COP)), d = Math.hypot(COP_STAND[0] - COP_OUT[0], COP_STAND[2] - COP_OUT[2]);
      const pace = paceFor('walk', scl('cop2'), d / ((STAND - COP) / FR));
      P.push({who: 'cop2', p: [lerp(COP_OUT[0], COP_STAND[0], u), 0, lerp(COP_OUT[2], COP_STAND[2], u)], pace,
        ...seq(lf - COP, [[0, 'walk', 'surprised'], [STAND - COP, 'facepalm', 'tired']]), gaze: [MAN[0] - 0.2, 0.4, MAN[2] - 1.0]});
    }
    aurora = 1 + 1.4 * smooth((lf - 105) / 30);
  } else if (s.name === 's1') {
    // LOOP: the sky drop lands on the street man in the exact state of s0 frame 0 (shiver, self-hug, not frozen)
    P.push({who: 'arctic', p: MAN, ...seq(0, [[0, 'selfhug', 'scared']]), shiver: 1, gaze: 'cam', frozen: 0, faceAlive: true, iceProp: true, tip: 0, tipDir: TIP_DIR});
    A.push({kind: 'iceBlock', p: MAN, ry: RY_BLOCK, w: 0.85, grow: 0, tip: 0, tipDir: TIP_DIR, puffF: 99999});
    aurora = 2.4 - 1.4 * smooth((lf - 45) / 45);
  } else if (s.name === 's2') {
    const cd = at('cold'), gr = at('ground'), fz = at('frozen');
    P.push({who: 'arctic', p: TOP_MAN, ...seq(lf, [[0, 'idle', 'happy'], [cd - 2, 'selfhug', 'scared'], [gr, 'present', 'excited'], [fz, 'selfhug', 'shock']]),
      shiver: (lf >= cd && lf < gr) || lf >= fz + 4 ? 1 : 0, gaze: lf < gr ? 'cam' : [TOP_MAN[0], -2.6, CUT.zf + 1.2]});
    G.push({kind: 'breath', personIndex: 0, every: 16});
    cut = {lid: 0};
  } else if (s.name === 's3') {
    const nv = at('never'), rt = at('rotted'), dc = at('decades');
    P.push({who: 'magee', p: COFFIN_P, ...seq(lf, [[0, 'lie', 'closed'], [rt, 'lie', 'surprised'], [rt + 16, 'lie', 'neutral'], [dc, 'lie', 'wink']]),
      gaze: 'cam', frozen: 1, faceAlive: true, stretcher: false, seed: 3});
    P.push({who: 'arctic', p: TOP_MAN, ...seq(lf, [[0, 'idle', 'shock'], [dc, 'shrug', 'scared']]), gaze: [COFFIN_P[0], -2.6, COFFIN_P[2]]});
    cut = {lid: smooth((lf - nv) / 14)};
  } else if (s.name === 's4') {
    // SCENE 4 (v7): dig site; "found": they freeze; "virus": BOO pops out; jump in fright; land + RUN 0.3 s later toward the 3/4 front
    // tracking camera (takes s4r). Everything before the run is identical to v6 (same seeds = the rig's default at the dig spot).
    const fd = at('found'), vi = VIRUS_LF, jump = JUMP_LF, run = RUN_LF, d = runDist(lf), gHole: V3 = [DIG[0], 0.15, DIG[2]];
    const R4 = ([{who: 'sci1', b: SCI1_DIG, k: 0}, {who: 'sci2', b: SCI2_DIG, k: 1}] as {who: Who; b: V3; k: number}[])
      .map((r) => ({...r, sd: seedOf(r.who, r.b), pace: paceFor('panicRun', scl(r.who), V_RUN)}));
    const runP = (b: V3, dd = d): V3 => [b[0] + RUN_DIR[0] * dd, 0, b[2] + RUN_DIR[1] * dd];
    P.push({who: 'sci1', p: runP(SCI1_DIG), pace: R4[0].pace, seed: R4[0].sd,
      ...seq(lf, [[0, 'dig', 'neutral'], [at('1918'), 'dig', 'tired'], [fd, 'idle', 'surprised'], [jump, 'jumpScare', 'shock'], [run, 'panicRun', 'scared']]),
      gaze: lf < run ? gHole : 'cam'});
    P.push({who: 'sci2', p: runP(SCI2_DIG), pace: R4[1].pace, seed: R4[1].sd,
      ...seq(lf, [[0, 'think', 'suspicious'], [at('1918'), 'think', 'worried'], [fd, 'idle', 'surprised'], [jump, 'jumpScare', 'shock'], [run, 'panicRun', 'scared']]),
      gaze: lf < run ? gHole : 'cam'});
    const dp = digParts(lf - 2);
    H.push({personIndex: 0, kind: 'shovel', hand: 'R', rot: lf < fd ? 0.25 + 0.75 * dp.thr - 0.45 * dp.push : 0.2, frames: [g0, g0 + jump]});
    H.push({personIndex: 1, kind: 'magnifier', hand: 'R', rot: -0.3, frames: [g0, g0 + jump]});
    dig = {p: DIG, r: 0.55, f0: g0, f1: g0 + fd};
    if (lf >= jump) for (let i = 0; i < 2; i++) G.push({kind: 'sweat', personIndex: i, f0: g0 + jump, every: 5, seed: 3 + i * 7});
    // a snow puff under every foot plant: plants happen where the gait phase pace * t + seed / PI crosses 0.25 / 0.75 (rig walkU / legSide)
    if (lf >= run) for (const r of R4) {
      const F0 = g0 + run, ph = (F: number) => (r.pace * F) / FR + r.sd / Math.PI;
      const k0 = Math.ceil((ph(Math.max(F0, f - 20)) - 0.25) / 0.5), k1 = Math.floor((ph(f) - 0.25) / 0.5);
      for (let k = k0; k <= k1; k++) {
        const Fk = ((0.25 + 0.5 * k - r.sd / Math.PI) * FR) / r.pace; if (Fk < F0) continue;
        const q = runP(r.b, runDist(Fk - g0) + 0.32), side = Math.abs(k) % 2 ? 0.11 : -0.11;
        G.push({kind: 'snowPuff', p: [q[0] - RUN_DIR[1] * side, 0, q[2] + RUN_DIR[0] * side], f0: Fk, size: 0.3, seed: 40 + (k % 97) + r.k * 300});
      }
    }
    if (lf >= vi - 1) {
      // VIRUS: pops out, BOO, angry hops in the hole; from tc (a landing) it hop-chases right behind the runners, between them on screen
      const HOP = 11, h0 = vi + 8, tc = h0 + 2 * HOP;
      const vxz = (l: number): [number, number] => {
        if (l <= tc) return [DIG[0], DIG[2]];
        const [cx, cz] = runMid(tc), rD = (DIG[0] - cx) * RUN_FWD[0] + (DIG[2] - cz) * RUN_FWD[1], rS = (DIG[0] - cx) * RUN_RIGHT[0] + (DIG[2] - cz) * RUN_RIGHT[1];
        const k = smooth((l - tc) / 16), gap = lerp(rD, 1.95, k) - 0.4 * smooth((l - tc - 24) / 40), sx = lerp(rS, 0.05, k), [mx, mz] = runMid(l);
        return [mx + RUN_FWD[0] * gap + RUN_RIGHT[0] * sx, mz + RUN_FWD[1] * gap + RUN_RIGHT[1] * sx];
      };
      const w = lf < h0 ? -1 : frac((lf - h0) / HOP), air = w < 0 ? 0 : Math.sin(Math.PI * w), land = w < 0 ? 0 : Math.exp(-((Math.min(w, 1 - w) / 0.08) ** 2));
      const hop = lf < tc ? 0.16 : 0.5, [vx, vz] = vxz(lf);
      const boo = Math.max(smooth((lf - vi - 2) / 4) * (1 - smooth((lf - tc + 2) / 6)), 0.28 * smooth((lf - tc) / 6));
      A.push({kind: 'virus', p: [vx, hop * air, vz], ry: 'cam', scale: 0.42 + 0.22 * smooth((lf - run) / 14), pop: smooth((lf - vi + 1) / 5), boo, sq: 1 - 0.28 * land + 0.1 * air});
      G.push({kind: 'snowPuff', p: [DIG[0], 0, DIG[2]], f0: g0 + vi, size: 0.5, seed: 6});
      for (let n = Math.max(0, Math.ceil((Math.max(tc, lf - 20) - h0) / HOP)); h0 + n * HOP <= lf; n++) {
        const l = h0 + n * HOP; if (l < tc) continue; const [px, pz] = vxz(l);
        G.push({kind: 'snowPuff', p: [px, 0, pz], f0: g0 + l, size: 0.42, seed: 20 + n});
      }
    }
  } else if (s.name === 's5') {
    // SCENE 5: the mayor slams the gate on "1950" (jelly bounce + snow puff + kick), stern; firm nod on "banned". Lit by a lantern on the
    // right gate post + a cool moon fill.
    const yr = at('1950'), ban = at('banned'), slamT = yr + 2;
    A.push({kind: 'closedGate', p: GATE, ry: 0, slam: smooth((lf - slamT) / 6), swing: 0.18 * Math.exp(-Math.max(0, lf - slamT - 6) / 20)});
    P.push({who: 'preacher', p: MAYOR, ...seq(lf, [[0, 'idle', 'deadpan'], [yr - 3, 'closeGate', 'angry'], [slamT + 16, 'idle', 'angry'], [ban, 'nod', 'angry'], [ban + 14, 'proud', 'deadpan']]),
      gaze: lf < ban + 14 ? [GATE[0], 1.0, GATE[2]] : 'cam'});
    G.push({kind: 'snowPuff', p: [GATE[0], 0.2, GATE[2] + 0.3], f0: g0 + slamT + 6, size: 0.5, seed: 9});
    lights = [{p: [GATE[0] + 1.15, 2.32, GATE[2]], col: '#ffc27a', i: 20, d: 9, glow: true}, {p: [GATE[0] + 3.5, 3.2, GATE[2] + 6.5], col: '#a8bcff', i: 14, d: 14}];
    aurora = 1.5;
  } else if (s.name === 's6') {
    // SCENE 6 (v7): two medics carry the patient (true walk speed, fixed seeds, stretcher bob synced to the steps) along the lane beside the
    // plane to the open gull-wing door; shove - the stretcher slides in - the door slams with a bounce + puffs. CUT to the cockpit: thumbs up
    // + grin (warm cockpit light), the propeller starts. CUT: take-off (the pilot rides along until lift-off), the medics stay and wave.
    const B = S6, sx = stretcherX(lf), sz = stretcherZ(lf), walking = lf < B.arrive, loaded = lf >= B.slam;
    const SD1 = 31.7, SD2 = 47.3, pace1 = paceFor('pull', scl('sci1'), CARRY_V), pace2 = paceFor('carryWalk', scl('sci2'), CARRY_V);
    const u2 = frac((pace2 * f) / FR + SD2 / Math.PI);
    const bob = walking ? 0.012 * Math.cos(4 * Math.PI * (u2 - 0.5)) : 0.016 * Math.exp(-(lf - B.arrive) / 4) * Math.cos((lf - B.arrive) * 0.9);
    const h = 0.86 + bob, gDoor: V3 = [PLANE_AT[0] + DOOR_XC, 1.0, PLANE_AT[2] + 0.6];
    if (!loaded) {
      A.push({kind: 'stretcher', p: [sx, 0, sz], ry: 0});
      carry = {p: [sx, GH(sx, sz), sz], ry: 0, h};
      const pat: PersonP & {lieYaw?: number} = {who: 'patient', p: [sx - 0.05, h - 0.4, sz],
        ...seq(lf, [[0, 'lie', 'tired'], [B.slide0, 'lie', 'surprised'], [B.slide1, 'lie', 'happy']]), sweat: true, gaze: 'cam', stretcher: false, seed: 5, lieYaw: 0};
      P.push(pat);
    }
    P.push({who: 'sci1', p: [sx + CARRY_DX, 0, LANE_Z], pace: pace1, seed: SD1,
      ...seq(lf, [[0, 'pull', 'worried'], [B.arrive, 'idle', 'worried'], [B.shove, 'present', 'happy'], [B.slam + 3, 'wave', 'happy']]),
      gaze: walking ? [sx + 7, 1.3, LANE_Z] : lf < B.slam + 3 ? gDoor : [PILOT_AT[0], 1.5, PILOT_AT[2]]});
    P.push({who: 'sci2', p: [sx - CARRY_DX, 0, LANE_Z], pace: pace2, seed: SD2,
      ...seq(lf, [[0, 'carryWalk', 'tired'], [B.arrive, 'idle', 'tired'], [B.shove, 'present', 'excited'], [B.slam + 5, 'cheer', 'happy']]),
      gaze: walking ? [sx + 2, 1.0, LANE_Z] : lf < B.slam + 5 ? gDoor : 'cam'});
    if (lf < LIFT_LF - 4) {
      const pp = planePos(lf);
      P.push({who: 'pilot', p: [pp[0] + PILOT_LOCAL[0], PILOT_LOCAL[1], pp[2]], sit: true, inCar: true, seed: 9,
        ...seq(lf, [[0, 'idle', 'neutral'], [B.cockpit, 'thumbs', 'grin']]), gaze: lf < B.cockpit ? [sx, 1.2, LANE_Z] : 'cam'});
    }
    A.push({kind: 'propPlane', p: PLANE_AT, ry: 0, spin: propSpin(lf), door: doorOpen(lf), sq: planeSq(lf), shadow: lf < LIFT_LF + 5,
      path: {pts: PLANE_PATH, f0: g0 + B.cut, f1: g0 + B.end}});
    if (lf >= B.slam - 1) {
      G.push({kind: 'snowPuff', p: [PLANE_AT[0] + DOOR_XC, 1.95, PLANE_AT[2] + 0.7], f0: g0 + B.slam, size: 0.5, seed: 12});
      G.push({kind: 'snowPuff', p: [PLANE_AT[0] + DOOR_XC, 0, PLANE_AT[2] + 0.9], f0: g0 + B.slam + 2, size: 0.45, seed: 13});
    }
    if (lf < B.slam + 2) lights = [{p: [PLANE_AT[0] + DOOR_XC, 1.6, PLANE_AT[2] + 0.1], col: '#ffcf96', i: 5, d: 4.5}];
    else if (lf >= B.cockpit && lf < B.cut) lights = [{p: [PILOT_AT[0] + 0.42, 1.42, PILOT_AT[2]], col: '#ffc68a', i: 3.2, d: 2.4}];
  } else if (s.name === 's7') {
    const bc = at('because'), po = at('polar'), be = at('bears'), PACE = 0.8, v = walkSpeed('rifleWalk', scl('arctic'), PACE);
    const x = -84.5 - (v * Math.min(lf, bc)) / FR;
    P.push({who: 'arctic', p: [x, 0, S7_Z], pace: PACE,
      ...seq(lf, [[0, 'rifleWalk', 'suspicious'], [bc, 'rifle2h', 'worried'], [po + 2, 'rifle2h', 'scared'], [be + 16, 'rifle2h', 'suspicious']]),
      gaze: lf < bc - 6 ? [x - 6, 1.4, S7_Z] : [BEAR[0] + 1.9, 1.3, BEAR[2]]});
    H.push({personIndex: 0, kind: 'rifle', hand: 'both', scale: 0.95});
    G.push({kind: 'breath', personIndex: 0, every: 20});
    bear = {p: BEAR, ry: 0, scale: 1.2, walk: 0, sniff: lf < po ? 1 : 0.3, lookUp: smooth((lf - po) / 6) * (1 - 0.6 * smooth((lf - be - 24) / 10)),
      look: 0.18 * smooth((lf - po) / 6), roar: smooth((lf - be) / 4) * (1 - smooth((lf - be - 20) / 6))};
  } else if (s.name === 's8') {
    // SCENE 8 ending: the cop at the far end of the lying block pushes it upright again (beside it from the camera - never in front),
    // tired; the frozen face keeps acting; firm nod on "die" -> loops into the hook. Car + block exactly where the hook left them.
    const al = at('allowed'), di = at('die'), tipv = 1 - smooth((lf - 6) / 24);
    P.push({who: 'arctic', p: MAN, ...seq(lf, [[0, 'idle', 'sad'], [30, 'idle', 'scared'], [al, 'idle', 'surprised'], [di, 'idle', 'shock']]),
      gaze: 'cam', frozen: 1, faceAlive: true, iceProp: true, tip: tipv, tipDir: TIP_DIR});
    A.push({kind: 'iceBlock', p: MAN, ry: RY_BLOCK, w: 0.85, grow: 1, tip: tipv, tipDir: TIP_DIR});
    P.push({who: 'cop2', p: COP8, ...seq(lf, [[0, 'closeGate', 'tired'], [28, 'facepalm', 'tired'], [al - 2, 'cross', 'deadpan'], [di, 'nod', 'deadpan']]),
      gaze: lf < 28 ? [MAN[0] - 0.2, 0.6, MAN[2] - 1.0] : 'cam'});
    A.push({kind: 'policeCar', p: CAR_STOP, ry: Math.PI, lights: true, door: 0.5});
    police = CAR_STOP;
  }

  autoGaze(P, []);
  for (const c of P) c.p = [c.p[0], c.p[1] + GH(c.p[0], c.p[2]), c.p[2]];
  for (const a of A) a.p = [a.p[0], a.p[1] + GH(a.p[0], a.p[2]), a.p[2]];
  for (const g of G) if (g.kind === 'snowPuff') g.p = [g.p[0], g.p[1] + GH(g.p[0], g.p[2]), g.p[2]];
  return {people: P, carts: [], arctic3d: A, held: H, agags: G, prints: [], police, extra: [], cars: [], meters: [], things: {}, clock: 9, nStoryCars: 0,
    aurora, snow, cut, dig, carry, bear, lights};
}
export type {Expr};

