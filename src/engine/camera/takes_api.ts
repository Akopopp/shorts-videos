// PATH: code/src/engine/camera/takes_api.ts   (REPLACES the file - part 1 of the Longyearbyen video)
// ENGINE camera/takes_api: the types a story uses to write its camera TAKES (see camera.ts for how they run).
// RC CAMERA v5 (Ricks Clips camera language) - every old field / key keeps working (09_story unchanged). New optional fields:
//   safe      frame inside the 9:16 Shorts SAFE AREA (right 12 % buttons, bottom 20 % title / channel, top 8 % search bar); default true
//   snap      overshoot of a SNAP move (move 'snap': fast push on a word, 4-6 frames, ease-out with overshoot)
//   shake     handheld micro-shake for this key (impacts only; 0.5 .. 1.5)
//   orbit     degrees the camera orbits round the subject over this key's hold (sign = direction)
//   spin      overhead (god view): degrees of slow rotation round the vertical over the hold
//   path      raw camera path for the hold of this key (SKY DROP / fly-overs): positions + look-at points, eased; the solver is skipped
//   follow    TRACKING shot: the camera rides beside the moving subject (side of its motion, distance, height)
//   fg        FOREGROUND PASS: a snow clump / lamp post / sign card crosses close to the lens during this key (depth)
//   minH      minimum camera height above the terrain (default 0.35 m); the camera is also pushed out of every solid
// Named moves (low-angle hero, crane reveal, sky drop, overhead, dolly zoom, snap zoom, whip, orbit, dutch, impact, follow, fg pass)
// are builders in camera/moves.ts that return ready keys.
import type {V3} from '../core/clock';
export type Size = 'ECU' | 'CU' | 'MCU' | 'MS' | 'FS' | 'WS' | 'EWS';
export type Move = 'arc' | 'pullpush' | 'pan' | 'dolly' | 'whip' | 'snap' | 'crane';
export type FgKind = 'snow' | 'post' | 'sign';
export type Setup = {
  at: number;            // real seconds (absolute) of the cut into this setup; 0 / first = shot start
  sub: string[]; size: Size;
  az: number; el: number; fov: number;   // camera direction from the subject (deg; az 0 = camera on +z looking -z), vertical fov
  push?: number;         // subject scale at the end of the setup (1.1 = 10 % bigger)
  arc?: number; crane?: number; fov1?: number; roll?: number; roll1?: number;
  ease?: 'io' | 'lin' | 'out' | 'in';
  settle?: [number, number];
  sx?: number; sy?: number;
  pan?: boolean;
  ecu?: boolean;
  occOK?: boolean;
  dof?: number;
  track?: number;
  smooth?: number;
  why?: string;
  move?: Move; lead?: number; dur?: number; bump?: number; blur?: number;
  // ---- RC CAMERA v5 ----
  safe?: boolean;
  snap?: number;
  shake?: number;
  orbit?: number;
  spin?: number;
  /** raw camera path; fov (optional, same length as p) = per-sample vertical fov, overrides fov/fov1 */
  path?: {p: V3[]; l: V3[]; fov?: number[]; ease?: 'io' | 'lin' | 'out' | 'in' | 'drop'};
  follow?: {side: 1 | -1; dist: number; h: number; ahead?: number};
  fg?: {kind: FgKind; side?: 1 | -1; t?: [number, number]};
  minH?: number;
};
const U = (at: number, sub: string | string[], size: Size, az: number, el: number, fov: number, o: Partial<Setup> = {}): Setup =>
  ({at, sub: Array.isArray(sub) ? sub : [sub], size, az, el, fov, ...o});
export const K = U;
export {U};
export type Take = {name: string; keys: Setup[]; why?: string};
export type Kick = {t: number; a: number; z: number};
export type Whip = {t: number; s: number};
export type Flash = {t: number; a: number};
export type Props = Record<string, [V3, number | V3]>;
/** 9:16 Shorts safe area (fractions of the frame): the framing rects are mapped into it when Setup.safe !== false */
export const SAFE_AREA = {right: 0.12, bottom: 0.2, top: 0.08, left: 0.0};
/** default for Setup.safe (a story can turn it off for a whole video with SAFE_DEFAULT.on = false in its takes.ts) */
export const SAFE_DEFAULT = {on: true};

