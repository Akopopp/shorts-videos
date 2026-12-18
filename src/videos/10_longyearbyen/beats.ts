// PATH: code/src/videos/10_longyearbyen/beats.ts   (NEW FILE - v7)
// 10_longyearbyen - SHARED BEAT GEOMETRY of the two v7 sections. Pure maths (imports only ./timeline), so stage.ts (staging), takes.ts
// (camera) and solids.ts (checkers / camera collision) read the same numbers and can never drift apart.
//   PANIC RUN (s4)      the run starts 9 frames (0.3 s) after the BOO jump, eased start, 3.2 m/s along RUN_DIR; the runners' midpoint and the
//                       3/4 FRONT tracking camera that dollies BACKWARD in front of them (handheld wobble baked into the path points)
//   STRETCHER -> PLANE  plane / gull-wing door / carry lane, carry + slide-in + door-slam frames, propeller start, the take-off path (same
//                       arc-length maths as CockpitPlane3D), lift-off frame + squash-stretch, and the loading A / loading B / cockpit /
//                       take-off cameras (all explicit paths: no solver, never inside the plane, always the lit town / sky behind)
import {SHOT_REAL, WORDS} from './timeline';

export type V3 = [number, number, number];
export const FPS = 30;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
/** local frame of the first `word` inside `shot` (same rounding as the engine's W()) */
export function wordLf(shot: string, word: string): number {
  const a = SHOT_REAL[shot], w = WORDS.find((q) => q[1] >= a - 0.01 && norm(q[0]) === norm(word));
  if (!w) throw new Error(`word ${word} not in shot ${shot}`);
  return Math.round((w[1] - a) * FPS);
}

// ===================================== PANIC RUN (s4) =====================================
export const DIG: V3 = [-38, 0, -2.5];
export const SCI1_DIG: V3 = [DIG[0] - 0.75, 0, DIG[2] + 0.35];
export const SCI2_DIG: V3 = [DIG[0] + 0.95, 0, DIG[2] + 1.0];
/** local frames in s4: "virus" (the BOO), the jump scare, the run start (0.3 s after the jump), the end of the shot */
export const VIRUS_LF = wordLf('s4', 'virus');
export const JUMP_LF = VIRUS_LF + 2;
export const RUN_LF = JUMP_LF + 9;
export const RUN_T = SHOT_REAL.s4 + RUN_LF / FPS;
export const RUN_END_LF = Math.round((SHOT_REAL.s5 - SHOT_REAL.s4) * FPS);
/** run speed (m/s), acceleration frames, direction (10 deg off -x toward +z: stays in the middle of the street for the whole run) */
export const V_RUN = 3.2;
export const RUN_ACC = 5;
const RA = (10 * Math.PI) / 180;
export const RUN_DIR: [number, number] = [-Math.cos(RA), Math.sin(RA)];
/** distance run (m) at local frame lf (eased over RUN_ACC frames, then constant speed) */
export function runDist(lf: number): number {
  const t = lf - RUN_LF; if (t <= 0) return 0;
  return (V_RUN * (t < RUN_ACC ? (t * t) / (2 * RUN_ACC) : t - RUN_ACC / 2)) / FPS;
}
export const RUN_M0: [number, number] = [(SCI1_DIG[0] + SCI2_DIG[0]) / 2, (SCI1_DIG[2] + SCI2_DIG[2]) / 2];
export function runMid(lf: number): [number, number] { const d = runDist(lf); return [RUN_M0[0] + RUN_DIR[0] * d, RUN_M0[1] + RUN_DIR[1] * d]; }
/** tracking camera frame: it looks NE (lit north houses + aurora behind the runners), 35 deg off their heading = 3/4 FRONT;
 *  from this side the two runners are 1.7 m apart on screen (never overlapping) */
export const RUN_FWD: [number, number] = [Math.SQRT1_2, -Math.SQRT1_2];
export const RUN_RIGHT: [number, number] = [Math.SQRT1_2, Math.SQRT1_2];
export const RUN_CAM = {dist: 5.4, y: 1.3, lookAhead: 1.0, lookY: 0.78, lookX: 0.06, fov: 54, shake: 1};
/** camera position + look-at at local frame lf (shake = handheld wobble amount) */
export function runCam(lf: number, shake = RUN_CAM.shake): {p: V3; l: V3} {
  const [mx, mz] = runMid(lf), C = RUN_CAM, k = Math.floor(lf);
  const j = (n: number, a: number) => (hash(k * 1.731 + n * 17.13) - 0.5) * 2 * a * shake;
  const sx = j(1, 0.035), sy = j(2, 0.03), lx = C.lookX + j(3, 0.05), ly = C.lookY + j(4, 0.04);
  return {
    p: [mx - RUN_FWD[0] * C.dist + RUN_RIGHT[0] * sx, C.y + sy, mz - RUN_FWD[1] * C.dist + RUN_RIGHT[1] * sx],
    l: [mx + RUN_FWD[0] * C.lookAhead + RUN_RIGHT[0] * lx, ly, mz + RUN_FWD[1] * C.lookAhead + RUN_RIGHT[1] * lx],
  };
}
/** path points of the s4r take (uniform in time from the run start to the end of s4: the take's 'lin' path maps onto them exactly) */
export function runCamPath(n = 20): {p: V3[]; l: V3[]} {
  const p: V3[] = [], l: V3[] = [];
  for (let i = 0; i <= n; i++) { const c = runCam(RUN_LF + ((RUN_END_LF - RUN_LF) * i) / n, i === 0 || i === n ? 0 : 1); p.push(c.p); l.push(c.l); }
  return {p, l};
}

// ===================================== STRETCHER -> PLANE (s6) =====================================
export const PLANE_AT: V3 = [80, 0, 36];
/** plane local (nose +x, door side +z) -> world (the plane is parked with ry 0) */
export const planeW = (x: number, y: number, z: number): V3 => [PLANE_AT[0] + x, PLANE_AT[1] + y, PLANE_AT[2] + z];
/** gull-wing cargo door on the +z side (plane-local x range) - MUST match engine/props/arcticV4.tsx PLANE_DOOR; cabin half width */
export const DOOR_X0 = -2.22, DOOR_X1 = 0.6, DOOR_XC = (DOOR_X0 + DOOR_X1) / 2, CABIN_HALF = 0.6;
/** carry lane beside the plane: under the wing, 0.25 m outside the open door's edge, clear of the tailplane tip */
export const LANE_Z = PLANE_AT[2] + 2.4;
/** stretcher centre at the door, walk speed (m/s), carrier offset along x (at the stretcher handles) */
export const STRETCH_END_X = PLANE_AT[0] + DOOR_XC;
export const CARRY_V = 1.3, CARRY_DX = 1.45;
/** local frames in s6: cut to loading B, arrive at the door, shove, slide in, door drops, SLAM, cut to the cockpit, propeller start,
 *  cut to take-off, plane path end, cut to the aurora wide (takes.ts WIDE6 = s6 + 4.5 s) */
export const S6 = {loadB: 35, arrive: 38, shove: 40, slide0: 42, slide1: 56, door0: 58, slam: 63, cockpit: 71, propOn: 86, cut: 96, end: 168, wide: 135};
export const PILOT_LOCAL: V3 = [1.15, 0.42, 0];
export const PILOT_AT: V3 = planeW(PILOT_LOCAL[0], PILOT_LOCAL[1], PILOT_LOCAL[2]);
export const stretcherX = (lf: number) => STRETCH_END_X - (CARRY_V * Math.max(0, S6.arrive - lf)) / FPS;
export const slideK = (lf: number) => sm((lf - S6.slide0) / (S6.slide1 - S6.slide0));
export const stretcherZ = (lf: number) => lerp(LANE_Z, PLANE_AT[2], slideK(lf));
/** door opening 0..1 (1 = up): open until door0, drops with gravity, SLAM, two small rebounds */
export function doorOpen(lf: number): number {
  if (lf < S6.door0) return 1;
  if (lf < S6.slam) { const u = (lf - S6.door0) / (S6.slam - S6.door0); return 1 - u * u; }
  const t = lf - S6.slam; return 0.09 * Math.exp(-t / 3.2) * Math.abs(Math.sin(t * 0.95));
}
/** propeller angle: parked horizontal (the pilot stays visible through the windscreen) until propOn, then spins up */
export function propSpin(lf: number): number {
  const x = lf - S6.propOn; if (x <= 0) return Math.PI / 2;
  return Math.PI / 2 + 1.4 * (x < 18 ? (x * x) / 36 : x - 9);
}
export const PLANE_PATH: V3[] = [[80, 0, 36], [100, 0, 36], [122, 3, 36], [150, 18, 36], [190, 45, 36], [230, 85, 36]];
/** point at arc-length fraction u along pts (identical to CockpitPlane3D's along) */
export function pathAlong(pts: V3[], u: number): {p: V3; yaw: number; pitch: number} {
  const segs = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1], q[2] - pts[i][2])), tot = segs.reduce((a, b) => a + b, 0) || 1;
  let d = cl(u) * tot, i = 0; while (i < segs.length - 1 && d > segs[i]) { d -= segs[i]; i++; }
  const a = pts[i], b = pts[i + 1] ?? pts[i], k = segs[i] ? d / segs[i] : 0, dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  return {p: [a[0] + dx * k, a[1] + dy * k, a[2] + dz * k], yaw: Math.atan2(dx, dz) - Math.PI / 2, pitch: Math.atan2(dy, Math.hypot(dx, dz))};
}
const SEGS = PLANE_PATH.slice(1).map((q, i) => Math.hypot(q[0] - PLANE_PATH[i][0], q[1] - PLANE_PATH[i][1], q[2] - PLANE_PATH[i][2]));
const SEG_TOT = SEGS.reduce((a, b) => a + b, 0);
export const planeU = (lf: number) => cl((lf - S6.cut) / (S6.end - S6.cut));
/** plane position at local frame lf (the component eases the path with u * u); before the cut = the parking spot */
export const planePos = (lf: number): V3 => pathAlong(PLANE_PATH, planeU(lf) * planeU(lf)).p;
/** local frame at which the skis leave the snow (end of the flat first path segment) */
export const LIFT_LF = S6.cut + Math.sqrt(SEGS[0] / SEG_TOT) * (S6.end - S6.cut);
/** vertical squash-stretch of the whole plane round lift-off: crouch, pop up, two wobbles */
export function planeSq(lf: number): number {
  const x = lf - LIFT_LF;
  return 1 - 0.09 * Math.exp(-(((x + 3) / 2.6) ** 2)) + (x > 0 ? 0.1 * Math.exp(-x / 5) * Math.sin(x * 0.55) : 0);
}
export const s6Real = (lf: number) => SHOT_REAL.s6 + lf / FPS;
/** LOADING A (0 -> loadB): 3/4 medium-wide from the door side (SE), looking NW at the lit town, tracking the carriers along the lane */
export const LOAD_A = {
  p: [[82.25, 1.75, 43.35], [83.1, 1.74, 43.35], [83.95, 1.72, 43.35]] as V3[],
  l: [[77.7, 0.95, 38.3], [78.55, 0.95, 38.3], [79.4, 0.95, 38.3]] as V3[],
  fov: 50, fov1: 48, sub: [78.6, 0.95, 38.3] as V3,
};
/** LOADING B (loadB -> cockpit): closer, under the wing - front carrier big, the stretcher shoved in, the gull-wing door SLAMS */
export const LOAD_B = {
  p: [[81.81, 1.45, 42.03], [81.6, 1.43, 41.62]] as V3[],
  l: [[79.7, 1.1, 37.5], [79.62, 1.12, 37.45]] as V3[],
  fov: 48, sub: [79.6, 1.1, 37.6] as V3,
};
/** COCKPIT from OUTSIDE: in front of the nose, above the cowling and outside the propeller disc, looking through the windscreen */
export const COCKPIT_CAM = {
  p: [planeW(4.9, 2.25, 1.45), planeW(4.6, 2.2, 1.34)] as V3[],
  l: [planeW(1.15, 1.55, 0.02), planeW(1.15, 1.55, 0.02)] as V3[],
  fov: 32,
};
/** TAKE-OFF: static camera at the runway edge, down the strip; the look follows the real plane path (town WNW first, then the sky ENE) */
export const TAKEOFF_CAM = {p: [107, 1.4, 44.8] as V3, fov: 50};
export function takeoffLook(n = 13): V3[] {
  const out: V3[] = [];
  for (let i = 0; i <= n; i++) {
    const lf = S6.cut + ((S6.wide - S6.cut) * i) / n, q = planePos(lf), lead = Math.min(3, (lf - S6.cut) * 0.08);
    out.push([q[0] + lead, q[1] + 1.15, q[2]]);
  }
  return out;
}

