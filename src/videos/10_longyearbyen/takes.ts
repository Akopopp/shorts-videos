// PATH: code/src/videos/10_longyearbyen/takes.ts   (REPLACES the file - v7)
// 10_longyearbyen - camera v8 (FIX_LIST_v7). Only the two broken sections changed; every other take is v7 verbatim.
//  s4r  NEW take (hard cut at the run start): 3/4 FRONT tracking shot that dollies BACKWARD in front of the runners at their speed,
//       35 deg off their heading (never side-on), handheld wobble, the virus chasing between them (beats.ts runCamPath)
//  s6   LOADING A: 3/4 medium-wide from the door side looking NW at the lit town, tracking the carriers (explicit path: no solver)
//  s6b  NEW take: LOADING B, closer under the wing - stretcher shoved in through the gull-wing door, the door slams with a bounce
//  s6c  NEW take: cockpit from OUTSIDE - in front of the nose, above the cowling, outside the propeller disc, through the windscreen
//  s6t  take-off: static camera down the strip, the look follows the real plane path (beats.ts takeoffLook)
// No camera in s4r / s6 / s6b / s6c / s6t uses the solver -> no white frame, no dark void, never inside the plane.
import {K, type Take, type Kick, type Whip, type Flash, type Props, type Setup} from '../../engine/camera/takes_api';
import {snapZoom, dutch, follow} from '../../engine/camera/moves';
import {T, type V3} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
import {RUN_T, RUN_CAM, runCamPath, S6, s6Real, LOAD_A, LOAD_B, COCKPIT_CAM, TAKEOFF_CAM, takeoffLook} from './beats';

export const PROPS: Props = {};
const at = (s: string, w: string, d = 0) => T(s, w) + d;
const pos = (x: number, y: number, z: number, r: number) => `pos:${x},${y},${z},${r}`;
const PATH = (p: V3[], l: V3[], ease: 'io' | 'lin' | 'out' | 'in' | 'drop' = 'io') => ({p, l, ease});
const BLOCK_BASE = pos(0.95, 0.7, 0.6, 0.7), ENDV = pos(2.2, 0.8, -0.4, 2.5), CARP = pos(5.0, 1.0, -0.3, 2.6), BLOCK8 = pos(1.0, 0.8, 0.2, 1.2);
const BLOCK_UP = pos(1.0, 1.0, 1.2, 1.15), FACE8 = pos(1.0, 1.3, 1.2, 0.7);
const SIGNP = pos(-90.6, 1.5, 8.0, 1.5), CUTV = pos(-80.2, -1.5, -1.5, 1.5), COFF = pos(-80.1, -2.6, -1.3, 1.3), FACE3 = pos(-79.35, -2.58, -1.3, 0.45);
const DIGP = pos(-38, 0.4, -2.5, 0.6), GATEP = pos(-58, 1.15, -24.5, 1.4);
const PLANE1 = pos(96, 2, 36, 4), PLANE2 = pos(180, 38, 36, 5), BEARP = pos(-91.5, 1.0, -1.0, 1.6), BEARHEAD = pos(-89.6, 1.35, -1.0, 0.6);
const LOADA = pos(LOAD_A.sub[0], LOAD_A.sub[1], LOAD_A.sub[2], 1.2), LOADB = pos(LOAD_B.sub[0], LOAD_B.sub[1], LOAD_B.sub[2], 1.0);
const SLAM = T('s5', '1950') + 8 / 30, WIDE6 = R.s6 + 4.5;
const RUNP = runCamPath();

export const TAKES: Take[] = [
  {name: 's0', why: 'HOOK one take from the west: push-in MS -> fall -> low pull-back (block + cop + car nose-on) -> crane straight up',
    keys: [
      K(R.s0, 'arctic', 'MS', 0, 0, 40, {path: PATH([[-2.9, 1.45, 2.3], [-1.8, 1.38, 2.0], [-0.75, 1.32, 1.7]], [[1.0, 1.05, 1.2], [1.0, 1.15, 1.2], [1.0, 1.22, 1.2]]), safe: false, smooth: 3, dof: 5}),
      K(R.s0 + 1.85, BLOCK_BASE, 'FS', 0, 0, 46, {path: PATH([[-0.75, 1.32, 1.7], [-1.8, 1.6, 2.1], [-2.9, 1.9, 2.4]], [[1.0, 1.22, 1.2], [1.0, 0.9, 0.6], [1.0, 0.6, -0.1]], 'out'),
        move: 'dolly', lead: 0, dur: 0.1, safe: false, smooth: 3, dof: 3}),
      K(R.s0 + 2.45, ENDV, 'FS', 0, 0, 42, {path: PATH([[-2.9, 1.9, 2.4], [-4.1, 2.3, 2.3], [-5.2, 2.6, 2.0]], [[1.0, 0.6, -0.1], [1.8, 0.7, -0.2], [2.6, 0.75, -0.3]]),
        move: 'dolly', lead: 0, dur: 0.1, safe: false, smooth: 3, dof: 2}),
      K(R.s0 + 3.5, ENDV, 'FS', 0, 0, 42, {path: PATH([[-5.2, 2.6, 2.0], [-5.2, 24, 2.6], [-5.2, 60, 3.4]], [[2.6, 0.75, -0.3], [2.6, 0.5, -0.4], [2.6, 0.3, -0.5]], 'in'),
        move: 'dolly', lead: 0, dur: 0.05, safe: false, smooth: 3, dof: 1}),
    ]},
  {name: 's1', why: 'SKY DROP: looking up into the aurora above the town, dive, land MS on the narrator at the sign, snap MCU on "coldest"',
    keys: [
      K(R.s1, SIGNP, 'WS', 0, 0, 52, {path: PATH([[-40, 95, 95], [-42, 93.5, 92], [-44, 92, 90]], [[-110, 250, -160], [-109, 248, -160], [-108, 245, -160]], 'lin'), safe: false, smooth: 3, dof: 1}),
      K(R.s1 + 0.9, SIGNP, 'WS', 0, 0, 48, {path: PATH([[-44, 92, 90], [-66, 38, 52], [-93.8, 1.9, 13.5]], [[-108, 245, -160], [-84, 12, 0], [-90.6, 1.5, 8.0]], 'io'),
        move: 'dolly', lead: 0, dur: 0.1, safe: false, smooth: 3, dof: 1}),
      K(R.s1 + 2.0, 'arctic', 'MS', -20, 6, 40, {move: 'dolly', lead: 0.1, dur: 0.45, push: 1.05, dof: 4}),
      snapZoom(at('s1', 'coldest'), 'arctic', 'MCU', -15, 4, {dof: 5}),
    ]},
  {name: 's2', why: 'MS on the man above the cut face, then DOWN through the ground line into the cut-away, slow push on the permafrost',
    keys: [
      K(R.s2, 'arctic', 'MS', 0, 6, 40, {push: 1.04, arc: 0, dof: 4}),
      K(at('s2', 'ground', -0.25), CUTV, 'FS', 0, 0, 42, {path: PATH([[-80.4, 1.9, 3.6], [-80.4, 0.4, 6.6], [-80.4, -1.2, 8.6]], [[-80.4, 1.2, -2.5], [-80.3, -0.5, -1.5], [-80.2, -1.5, -1.5]]),
        move: 'dolly', lead: 0, dur: 0.3, safe: false, smooth: 3, dof: 1}),
      K(at('s2', 'frozen', -0.05), CUTV, 'FS', 0, 0, 40, {path: PATH([[-80.2, -1.2, 8.6], [-80.1, -1.85, 7.4]], [[-80.2, -1.5, -1.5], [-80.05, -2.3, -1.5]]),
        move: 'dolly', lead: 0, dur: 0.1, safe: false, smooth: 3, dof: 1}),
    ]},
  {name: 's3', why: 'coffin in the permafrost: continuous slow push-in, snap on "rotted", snap on the face for the wink',
    keys: [
      K(R.s3, COFF, 'MS', 0, 0, 40, {path: PATH([[-80.1, -1.85, 7.4], [-80.05, -2.3, 5.2]], [[-80.05, -2.3, -1.5], [-80.05, -2.62, -1.4]]), safe: false, smooth: 3, dof: 1}),
      K(at('s3', 'rotted', -0.05), COFF, 'MS', 0, 0, 40, {path: PATH([[-80.05, -2.4, 4.4], [-80.0, -2.45, 4.0]], [[-80.0, -2.62, -1.35], [-80.0, -2.6, -1.35]]),
        move: 'snap', lead: 0.04, dur: 0.17, snap: 0.05, safe: false, smooth: 0, dof: 1}),
      K(at('s3', 'decades', -0.05), FACE3, 'MCU', 0, 0, 40, {path: PATH([[-79.45, -2.5, 2.7], [-79.4, -2.5, 2.5]], [[-79.35, -2.58, -1.3], [-79.35, -2.58, -1.3]]),
        move: 'snap', lead: 0.04, dur: 0.17, snap: 0.05, safe: false, smooth: 0, dof: 1}),
    ]},
  {name: 's4', why: 'dig two-shot, dig close-up, snap on "found", dutch + shake on BOO and the jump scare (the run is its own take s4r)',
    keys: [
      K(R.s4, ['sci1', 'sci2'], 'FS', -60, 10, 44, {push: 1.04, dof: 3}),
      K(at('s4', '1918', -0.1), ['sci1', DIGP], 'MS', -50, 8, 40, {move: 'arc', lead: 0.2, dur: 0.6, push: 1.05, dof: 3}),
      snapZoom(at('s4', 'found'), ['sci1', 'sci2', DIGP], 'FS', -60, 6, {dof: 3}),
      dutch(at('s4', 'virus', -0.03), ['sci1', 'sci2', DIGP], 'FS', -60, 10, {move: 'snap', lead: 0.03, dur: 0.15, snap: 0.05, shake: 0.8, dof: 3}),
    ]},
  {name: 's4r', why: 'CUT on the run start: 3/4 FRONT tracking shot dollying backward in front of the runners, handheld, virus chasing behind',
    keys: [K(RUN_T, ['sci1', 'sci2'], 'FS', 0, 0, RUN_CAM.fov, {path: PATH(RUNP.p, RUNP.l, 'lin'), safe: false, smooth: 2, dof: 3})]},
  {name: 's5', why: 'low hero on the mayor + gate from the open ground south of the cemetery, snap + shake on the slam, MCU for the firm nod',
    keys: [
      K(R.s5, ['preacher', GATEP], 'MS', 0, 0, 44, {path: PATH([[-54.9, 0.55, -16.4], [-55.6, 0.5, -18.4]], [[-57.2, 1.3, -24.0], [-57.1, 1.3, -24.0]]), safe: false, smooth: 3, dof: 2}),
      K(SLAM, ['preacher', GATEP], 'MS', 0, 0, 42, {path: PATH([[-55.6, 0.5, -18.4], [-55.8, 0.5, -19.2]], [[-57.1, 1.25, -24.0], [-57.1, 1.25, -24.0]], 'out'),
        move: 'snap', lead: 0.03, dur: 0.13, snap: 0.04, shake: 1.3, safe: false, smooth: 0, dof: 2}),
      K(at('s5', 'banned', -0.1), 'preacher', 'MCU', 18, 4, 38, {move: 'dolly', lead: 0.12, dur: 0.45, push: 1.05, dof: 4}),
    ]},
  {name: 's6', why: 'LOADING A: 3/4 medium-wide from the door side (lit town + aurora behind), tracking the carriers at their walk speed',
    keys: [K(R.s6, LOADA, 'FS', 0, 0, LOAD_A.fov, {path: PATH(LOAD_A.p, LOAD_A.l, 'lin'), fov1: LOAD_A.fov1, safe: false, smooth: 3, dof: 2})]},
  {name: 's6b', why: 'CUT closer under the wing: front carrier big, the stretcher shoved in through the gull-wing door, the door SLAMS (bounce + kick)',
    keys: [K(s6Real(S6.loadB), LOADB, 'MS', 0, 0, LOAD_B.fov, {path: PATH(LOAD_B.p, LOAD_B.l, 'out'), safe: false, smooth: 3, dof: 3})]},
  {name: 's6c', why: 'CUT: cockpit from OUTSIDE - in front of the nose, through the windscreen: pilot thumbs up + grin, slow push',
    keys: [K(s6Real(S6.cockpit), 'pilot', 'MCU', 0, 0, COCKPIT_CAM.fov, {path: PATH(COCKPIT_CAM.p, COCKPIT_CAM.l, 'out'), safe: false, smooth: 3, dof: 4})]},
  {name: 's6t', why: 'CUT: static camera down the strip - the plane rolls toward it, lifts off with a squash-stretch bounce and climbs away',
    keys: [K(s6Real(S6.cut), PLANE1, 'WS', 0, 0, TAKEOFF_CAM.fov, {path: PATH([TAKEOFF_CAM.p, TAKEOFF_CAM.p], takeoffLook(), 'lin'), safe: false, smooth: 4, dof: 1})]},
  {name: 's6w', why: 'CUT: wide, the plane climbing out over the mountains',
    keys: [K(WIDE6, PLANE2, 'WS', 0, 0, 40, {path: PATH([[136, 22, 66], [142, 23, 66]], [[132, 9, 36], [180, 38, 36], [230, 85, 36]], 'lin'), safe: false, smooth: 3, dof: 1})]},
  {name: 's7', why: 'follow the rifle walk, move to the bear (low angle), push on its head, pull back to man + bear',
    keys: [
      follow(R.s7, 'arctic', 'FS', -1, 4.6, 1.45, {dof: 3}),
      K(at('s7', 'because', -0.15), BEARP, 'FS', 25, -6, 38, {move: 'dolly', lead: 0.05, dur: 0.55, push: 1.04, dof: 3}),
      K(at('s7', 'polar', -0.05), BEARHEAD, 'MS', 22, -4, 36, {move: 'dolly', lead: 0.05, dur: 0.35, push: 1.06, dof: 4}),
      K(at('s7', 'bears', 0.45), ['arctic', BEARP], 'FS', 15, 8, 42, {move: 'dolly', lead: 0.05, dur: 0.6, push: 1.02, dof: 2}),
    ]},
  {name: 's8', why: 'ending from the west side: cop + car + block, then a fixed camera in the open street (block + cop side by side), MS on the frozen face',
    keys: [
      K(R.s8, ['cop2', CARP, BLOCK8], 'FS', -95, 12, 44, {push: 1.02, dof: 3}),
      K(at('s8', 'town', -0.1), ['cop2', BLOCK_UP], 'FS', 0, 0, 42, {path: PATH([[-8.0, 2.2, 0.0], [-7.0, 2.1, 0.1]], [[1.0, 1.0, -0.3], [1.0, 1.0, -0.2]]),
        move: 'dolly', lead: 0.15, dur: 0.5, safe: false, smooth: 3, dof: 3}),
      snapZoom(at('s8', 'allowed', -0.05), FACE8, 'MS', -50, 4, {dof: 3}),
    ]},
];
export const KICKS: Kick[] = [
  {t: R.s0 + 2.4, a: 1.4, z: 0.02},
  {t: T('s4', 'virus'), a: 1.0, z: 0.015},
  {t: SLAM, a: 1.0, z: 0.015},
  {t: s6Real(S6.slam), a: 0.8, z: 0.012},
];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
export const SUBJECTS: {key: string; sub: string[]}[] = TAKES.flatMap((t) => t.keys.map((k: Setup, i) => ({key: t.name + i, sub: k.path ? [] : k.sub})));

