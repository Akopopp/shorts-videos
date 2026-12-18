// PATH: code/src/videos/10_longyearbyen/solids.ts   (REPLACES the file - v7)
// 10_longyearbyen - solids for the logic + framing checkers and the camera collision.
//   SOLIDS          occlusion / framing checker (houses, stilts, steps, lamps, poles, snowmobiles, church, cemetery, hangar, plane, signs)
//                   v7: + PLANE_SOLIDS = the real rendered plane at PLANE_AT (fuselage, nose, wing, tail, fin, tailplane, skis; matches
//                   engine/props/arcticV4.tsx CockpitPlane3D v7) -> CAMIN now covers the plane mesh: a camera inside it fails the gates
//   CAMERA_SOLIDS   camera collision + CAMIN: SOLIDS (house boxes reach down to the snow) + the GROUND CUT walls + v7 the propeller disc
//                   (keep-out only - not an occluder, the cockpit shot looks past it)
//   GROUND(x, z)    the snow surface; inside the GROUND CUT pit it is the pit floor (-CUT.D)
//   CUT             the cut-away pit (west end of the street, clear of both house rows and of every lamp / sign / pole)
// LOGIC_SOLIDS is unchanged (people stand next to / sit inside the plane).
import {arcticSolids, groundH, snowBump} from '../../engine/kits/arctic/arcticData';
import {PLANE_AT} from './beats';

type Box = [number, number, number, number, number, number, string];
/** ground cut-away: cut face at z = zf (facing +z), width W along x, depth D, pit length L in front of the face */
export const CUT = {x: -80, zf: -1.5, W: 6, D: 4.2, L: 11};
const X0 = CUT.x - CUT.W / 2, X1 = CUT.x + CUT.W / 2, Z1 = CUT.zf + CUT.L, YB = -CUT.D - 1, YT = -0.6;
const inPit = (x: number, z: number) => x > X0 && x < X1 && z > CUT.zf && z < Z1;
const PIT: Box[] = [
  [X0 - 2, X1 + 2, YB, YT, CUT.zf - 6, CUT.zf, 'cut face (earth)'],
  [X0 - 0.5, X0, YB, YT, CUT.zf, Z1 + 0.5, 'pit wall W'], [X1, X1 + 0.5, YB, YT, CUT.zf, Z1 + 0.5, 'pit wall E'], [X0, X1, YB, YT, Z1, Z1 + 0.5, 'pit wall S'],
];
/** plane-local box (nose +x, parked with ry 0) -> world box */
const PW = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, n: string): Box =>
  [PLANE_AT[0] + x0, PLANE_AT[0] + x1, PLANE_AT[1] + y0, PLANE_AT[1] + y1, PLANE_AT[2] + z0, PLANE_AT[2] + z1, n];
/** the parked plane (arcticV4 CockpitPlane3D v7 dimensions) */
export const PLANE_SOLIDS: Box[] = [
  PW(-2.36, 1.8, 0.05, 2.08, -0.62, 0.62, 'plane fuselage'),
  PW(1.75, 2.38, 0.5, 1.5, -0.5, 0.5, 'plane nose'),
  PW(-0.12, 1.32, 2.03, 2.25, -4.6, 4.6, 'plane wing'),
  PW(-4.45, -2.3, 0.75, 1.95, -0.6, 0.6, 'plane tail'),
  PW(-4.7, -3.3, 1.3, 2.75, -0.07, 0.07, 'plane fin'),
  PW(-4.45, -3.65, 1.4, 1.5, -1.4, 1.4, 'plane tailplane'),
  PW(-1.0, 1.75, 0.06, 0.26, -1.0, 1.0, 'plane skis'),
];
const PLANE_PROP: Box = PW(2.38, 2.88, 0.08, 1.92, -0.92, 0.92, 'plane propeller');
export const SOLIDS: Box[] = [...arcticSolids(), ...PLANE_SOLIDS];
export const CAMERA_SOLIDS: Box[] = [...SOLIDS.map((b): Box => (b[6] === 'house' ? [b[0], b[1], 0, b[3], b[4], b[5], b[6]] : b)), ...PIT, PLANE_PROP];
export const LOGIC_SOLIDS: Box[] = arcticSolids().filter((b) => b[2] < 1.0);
export const GROUND = (x: number, z: number) => (inPit(x, z) ? -CUT.D : groundH(x, z) + snowBump(x, z));

const W = (keys: string[], kind: string, why: string) => keys.flatMap((k) => [{key: k, kind, why}, {key: k + '~', kind, why}]);
const ks = (t: string, n: number) => Array.from({length: n}, (_, i) => t + i);
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  ...W(ks('s3', 4), 'FLOOR', 'magee lies frozen in the coffin inside the permafrost of the ground cut-away (under the snow on purpose)'),
  ...W([...ks('s6', 3), 's6b0'], 'FLOOR', 'the patient lies on the carried stretcher (on the mattress, not on the snow) until it slides into the plane'),
  ...W(['s10', 's11'], 'CROP', 'sky-drop path keys: the camera looks up into the aurora and dives; the man is the subject of the landing key s12'),
  ...W(['s6t0', 's6w0'], 'CROP', 'take-off path keys: the camera follows the moving plane (approximate look-at points)'),
  ...W(['s6t0', 's6w0'], 'OCCL', 'take-off path keys: the plane passing the look-at point is the shot'),
  ...W(['s81'], 'CROP', 'last 0.3 s of the ending arc: the cop at the frame edge while the camera swings to the frozen face (loop cut)'),
];

