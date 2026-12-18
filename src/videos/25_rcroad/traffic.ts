// 25_rcroad WORLD A traffic, timed on the RC frames (t = seconds of the RC video):
//  1.5-3.3 the red sedan cruises in the middle lane; the white SUV closes from behind in the left lane and drifts in;
//  3.3 the SUV's nose hits the red car's left rear; both brake hard and stop by ~6.4 (POV shot: red car stopped ahead).
//  Background traffic keeps moving in the other lanes.
import {ROAD} from './road';
import type {CarSpec, CarPose} from './cars';
/** TEMP lookdev: candidate models, one per 5 frames in the first shot */
export const LOOKDEV: string[] = [];
export const CAST: CarSpec[] = [
  {id: 'red', kind: 'sleek', col: '#c2000a', glb: 'audi-a6'}, {id: 'suv', kind: 'boxy', col: '#f3f3f0', glb: 'range-rover'},
  ...LOOKDEV.map((m, i) => ({id: 'ld' + i, kind: 'sleek' as const, col: /rover|suv/.test(m) ? '#f3f3f0' : '#d8121c', glb: m})),
  {id: 'grey', kind: 'hatch', col: '#a9c4e0'}, {id: 'silver', kind: 'sleek', col: '#c8ccd2'}, {id: 'dark', kind: 'pickup', col: '#3c4048'},
  {id: 'blue', kind: 'hatch', col: '#4a78c8'}, {id: 'white2', kind: 'sleek', col: '#efefec'}, {id: 'teal', kind: 'hatch', col: '#3fcdb8', glb: 'kia-soul'},
  {id: 'black', kind: 'boxy', col: '#141519', glb: 'range-rover-black'},
  {id: 'lambo', kind: 'sleek', col: '#86cc16', glb: 'gallardo'}, {id: 'van', kind: 'boxy', col: '#ecedef', glb: 'express'},
  // oncoming traffic on the far carriageway (RC 3.6-4.7: a grey pickup and saloons beyond the median)
  {id: 'wagon', kind: 'boxy', col: '#e3dcc4', glb: 'caprice'}, {id: 'whip', kind: 'sleek', col: '#6e0a12', glb: 'audi-a6'},
  {id: 'opp1', kind: 'pickup', col: '#5b5f66'}, {id: 'opp2', kind: 'sleek', col: '#d9dadc'}, {id: 'opp3', kind: 'hatch', col: '#2f4f8a'}, {id: 'opp4', kind: 'sleek', col: '#8c9096'},
];
const V = 25, DEC = 16;
export const T_HIT = 3.0; // RC: contact at 3.0 (frame-fit Dec 15), debris flying by 3.2
const sm = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
/** distance driven by a car doing V then braking at DEC from tb */
const drive = (t: number, tb = Infinity, v = V, d = DEC) => { if (t < tb) return v * t; const u = Math.min(t - tb, v / d); return v * tb + v * u - 0.5 * d * u * u; };
export const redX = (t: number) => drive(t, T_HIT + 0.1);
/** SUV gap behind the red car: ~35 m at 1.5 s, ~20 m at 2.0, ~12 m at 2.4, ~7 m at 2.8, nose on the bumper at 3.3 (RC frames) */
// Dec 15 frame fits on the full RC video: gap 8.1 m at 2.5 s, 4.95 at 3.0 (contact), ~8.4 at 4.2 (the SUV brakes harder)
export const suvX = (t: number) => t < T_HIT ? redX(t) - 4.75 - 3.35 * ((T_HIT - t) / 0.5) ** 2 : redX(t) - 4.75 - 3.5 * sm(T_HIT + 0.1, 4.2, t);
/** red car lateral position: the hit throws it ~0.8 m toward the outer lane (RC POV / road shots: 2.83 m from the yellow line) */
/** piecewise-linear keys */
const pl = (ks: [number, number][], t: number) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) { const [a, va] = ks[i - 1], [b, vb] = ks[i]; const u = (t - a) / (b - a); return va + (vb - va) * u * u * (3 - 2 * u); } return ks[ks.length - 1][1]; };
// Dec 15 frame fits (yellow line vs the red car): +0.36 at 1.5 s, +0.31 at 2.0, +0.06 at 2.5, -0.26 at 3.0 (swerve left into the hit), +0.84 after
/** shoulder shot 7.0-10.4: RC's red car body reaches ~0.35 m further back than our Audi (its rear quarter sits right behind
 *  Zain in RC f215-f300), so the car is drawn that far back in this shot only; camera and people stay where they were fitted */
export const shRedDx = (t: number) => t < 7.0 || t >= 10.4 ? 0 : -0.35 - 0.45 * (1 - sm(7.3, 8.3, t));
export const redZ = (t: number) => ROAD.lane(0) + pl([[1.17, 0.36], [2.0, 0.31], [2.5, 0.06], [3.0, -0.26], [4.2, 0.84]], t);
/** SUV relative to the red car through the hit (frame fits 3.33 / 3.9 s, telephoto): it drops back and noses toward the median */
export const suvRel = (t: number): [number, number, number] => [pl([[3.0, -4.95], [3.33, -8.1], [3.9, -9.45], [4.85, -9.6]], t), pl([[3.0, 0.22], [3.9, 0.28]], t), pl([[3.0, 0], [3.9, 0.17]], t)];
/** after the POV cut both cars are stopped: SUV 14 m behind, 0.55 m toward the yellow line, creeping 1 m in the POV shot */
export const SUV_GAP = 14.0;
/** the hit shoves the red car 0.45 m forward (the cameras follow the shoved car: RC frames are fitted relative to it) */
export const redShove = (t: number) => t > T_HIT ? 0.45 * (1 - Math.exp(-(t - T_HIT) * 7)) : 0;
/** RC 10.4-16.2: the red car parked nose-in on the suburb driveway (suburb.tsx), centre x / z */
export const PARK: [number, number] = [2.25, 10.4];
export function traffic(t: number): CarPose[] {
  const L = ROAD.lane, out: CarPose[] = [];
  // RC 10.4-13.0: the car stands on the driveway apron across the sidewalk, rear three-quarter to the lawn camera; 13.0-16.2 nose-in on the driveway
  if (t >= 10.4 && t < 13.0) return [{id: 'red', p: [1.8, 0, 5.4], yaw: Math.PI / 2}];
  if (t >= 13.0 && t < 16.2) return [{id: 'red', p: [PARK[0], 0, PARK[1]], yaw: Math.PI / 2}];
  if (t >= 16.2 && t < 18.6) return tealScene(t);
  if (t >= 18.6 && t < 27.7) return duskScene(t);
  if (t >= 29.5 && t < 32.4) return driveScene(t);
  if (t >= 27.7 && t < 29.5) return [];
  if (t >= 32.4 && t < 36.7) return []; // the office
  if (t >= 36.7 && t < 38.7) return [{id: 'lambo', p: [-5.0, 0, -3.7], yaw: 0.36, door: 1}]; // the pool: the lime car parked half out of frame on the left
  // RC 38.7-43.7 yard2 (night): the lime car parked nose-in at the money-filled garage, scissor door up
  if (t >= 38.7 && t < 43.7) return [{id: 'lambo', p: [YARD2_LAMBO[0], 0, YARD2_LAMBO[1]], yaw: 1.10, door: 1}];
  if (t >= 43.7) return endScene(t);
  const hit = Math.max(0, Math.min(1, (t - T_HIT) / 0.25)), jolt = Math.sin(Math.min(1, (t - T_HIT) / 0.6) * Math.PI) * (t > T_HIT ? 1 : 0);
  // the hit: a hard kick that settles in two bounces (suspension), the red car's rear thrown away from the SUV
  const k = t > T_HIT ? t - T_HIT : -1, bounce = k < 0 ? 0 : Math.exp(-k * 4.5) * Math.sin(k * 26), shove = k < 0 ? 0 : 1 - Math.exp(-k * 7);
  out.push({id: 'red', p: [redX(t) + 0.45 * shove + shRedDx(t), 0.02 * Math.abs(bounce), redZ(t)], yaw: -0.025 * jolt, roll: 0.02 * bounce, pitch: -0.035 * bounce});
  const sz = t < 2.5 ? L(1) - (L(1) - (redZ(2.5) + 0.62)) * sm(1.9, 2.5, t) : redZ(t) + 0.62 - 0.4 * sm(2.5, T_HIT, t);
  // from the POV cut (4.9 s) on, the cars have stopped apart: SUV ~11 m behind the red car, hugging the yellow (median-side) edge
  // POV 4.85-7.0: the SUV carries the fitted POV camera (driver's eye 0.1 m behind its centre, 0.37 m toward the median), creeping 1 m;
  // shoulder 7.0+: frame fit at 8.73 s puts it 14.2 m behind, 0.68 m toward the yellow line, nosed 0.19 rad toward the median
  if (t >= 4.85) out.push(t < 7 ? {id: 'suv', p: [redX(t) + redShove(t) - 13.12 - 1.0 * (1 - sm(4.85, 6.2, t)), 0, redZ(t) - 0.53], yaw: 0} : {id: 'suv', p: [redX(t) + redShove(t) - 14.18, 0, redZ(t) - 0.68], yaw: 0.19}); else if (t >= T_HIT) { const [dx, dz, dy] = suvRel(t); out.push({id: 'suv', p: [redX(t) + 0.45 * shove + dx, 0, redZ(t) + dz], yaw: dy, pitch: -0.05 * bounce - 0.025 * hit * (1 - sm(3.6, 4.4, t)), roll: -0.015 * bounce}); } else out.push({id: 'suv', p: [suvX(t), 0, sz], yaw: 0.1 * (sm(2.5, 2.9, t) - sm(2.9, T_HIT, t)) - 0.04 * hit * (1 - sm(4, 5, t)), pitch: -0.05 * bounce - 0.025 * hit * (1 - sm(3.6, 4.4, t)), roll: -0.015 * bounce});
  // background traffic: steady speeds in the free lanes, they slow past the crash
  const bg: [string, number, number, number][] = [['grey', 1, -70, 23], ['silver', 2, -95, 22], ['dark', 2, 60, 21], ['blue', 1, -150, 24], ['white2', 2, 30, 26]];
  // the light-blue hatch idles in past the stopped cars on the shoulder shot and stops in front of the SUV (RC 9.8)
  // far carriageway, driving -x (z mirrored beyond the median)
  const OZ = (i: number) => ROAD.MED - 0.3 - L(i);
  for (const [id, lane, x0, v] of [['opp1', 0, 160, 22], ['opp2', 1, 120, 25], ['opp3', 0, 260, 24], ['opp4', 2, 210, 21]] as [string, number, number, number][]) out.push({id, p: [x0 - v * t, 0, OZ(lane)], yaw: Math.PI});
  // RC 9.07-9.8: the light-blue hatch rolls up and stops ahead-left of the SUV (frame fit at 10.0 s)
  for (const [id, lane, x0, v] of bg) out.push(id === 'grey' && t >= 7 ? {id, p: [redX(t) + redShove(t) - 9.5 - 32 * (1 - sm(8.5, 9.9, t)), 0, redZ(t) + 2.15], yaw: 0.05} : {id, p: [x0 + drive(t, 6.5, v, 4), 0, L(lane)], yaw: 0});
  return out;
}

/** 16.2-19.3 "the next week": the red car drives in the middle lane between dense trees; the teal car closes from behind
 *  in the same lane and runs into the red car's rear at T_TEAL (RC 18.4-19.3). */
export const T_TEAL = 18.45, X2 = 100;
export const red2X = (t: number) => X2 + drive(t - 16.2, T_TEAL - 16.2 + 0.05, V, DEC);
export function tealScene(t: number): CarPose[] {
  const L = ROAD.lane, r = red2X(t), u = t - 16.2;
  const gap = t < T_TEAL ? 4.6 + 13 * ((T_TEAL - t) / 2.75) ** 1.6 : 4.6 + 0.15 * Math.max(0, 1 - (t - T_TEAL) / 0.2);
  const hit = t > T_TEAL ? Math.sin(Math.min(1, (t - T_TEAL) / 0.5) * Math.PI) : 0;
  const tz = L(1) - 0.35 + 0.25 * sm(17.9, T_TEAL, t);
  return [
    {id: 'red', p: [r + 0.2 * hit, 0, L(1) + 0.15 * hit], yaw: 0.05 * hit},
    {id: 'teal', p: [r - gap, 0, tz], yaw: 0.03 * hit},
    {id: 'grey', p: [X2 - 60 + 22 * u, 0, L(2)], yaw: 0}, {id: 'silver', p: [X2 + 40 + 21 * u, 0, L(2)], yaw: 0},
  ];
}

/** 19.3-27.7 DUSK. 19.3-23.0: open highway, the red car in the middle lane with headlights on, a silver sedan creeping past on
 *  its left (+z), traffic with lights behind, the teal car behind on the right (RC 22.1).
 *  23.0-27.7: slow road beside the suburb houses: red (inner lane), teal (middle, half a length behind), black SUV (outer lane, level
 *  with the teal) all rolling at the same slow speed. */
export const X3 = 150, X4 = 330;
export const red3X = (t: number) => X3 + 22 * (t - 18.6);
/** 23-27.7 the three cars come toward the camera along -x (RC: fronts to lower-left, farther lanes to the right) */
export const red4X = (t: number) => X4 + 9 * (t - 23.0);
export function duskScene(t: number): CarPose[] {
  const L = ROAD.lane;
  if (t < 23) { const r = red3X(t), u = t - 18.6;
    return [{id: 'red', p: [r, 0, L(1)], yaw: 0}, {id: 'silver', p: [r - 7.5 + 1.75 * u, 0, L(2) - 0.2], yaw: 0},
      {id: 'teal', p: [r - 13 + 0.8 * u, 0, L(0)], yaw: 0}, {id: 'grey', p: [r - 19, 0, L(2)], yaw: 0}, {id: 'white2', p: [r - 27, 0, L(1)], yaw: 0},
      {id: 'blue', p: [r - 34, 0, L(0)], yaw: 0}, {id: 'dark', p: [r - 41, 0, L(2)], yaw: 0}, {id: 'black', p: [r - 50, 0, L(1)], yaw: 0}]; }
  const r = red4X(t);
  return [{id: 'red', p: [r, 0, L(1)], yaw: 0}, {id: 'teal', p: [r - 6, 0, L(1)], yaw: 0}, {id: 'black', p: [r - 13, 0, L(2)], yaw: 0},
    {id: 'grey', p: [r - 20, 0, L(1)], yaw: 0}, {id: 'white2', p: [r - 24, 0, L(0)], yaw: 0}];
}

/** RC 29.5-32.4 (suburb world, night): the bow-topped lime car waits on the apron (29.8), Zain climbs in (30.0-30.35), it pulls
 *  away toward the street (30.4) and meets the white van turning in, head-on at 30.83; both rock back and stop */
/** RC 38.7-43.7: where the lime car stands in front of the garage (x, z) */
export const YARD2_LAMBO: [number, number] = [5.4, 4.8];
export const T_HIT2 = 30.83, LAMBO_X = 9.2, LAMBO_Z0 = 2.4, LAMBO_ZHIT = 3.1;
export function driveScene(t: number): CarPose[] {
  const out: CarPose[] = [], kick = Math.max(0, t - T_HIT2), back = 0.15 * (1 - Math.exp(-kick * 9)), rock = 0.05 * Math.exp(-kick * 6) * Math.sin(kick * 26) * (kick > 0 ? 1 : 0);
  // lime car: still till 30.4, then speeds up (constant push) to the hit point
  const u = Math.max(0, Math.min(1, (t - 30.4) / (T_HIT2 - 30.4))), z = LAMBO_Z0 + (LAMBO_ZHIT - LAMBO_Z0) * u * u - back;
  const door = sm(30.0, 30.2, t) * (1 - sm(30.32, 30.42, t)) + sm(31.05, 31.25, t);
  if (t >= 29.75) out.push({id: 'lambo', p: [LAMBO_X, 0, z], yaw: -Math.PI / 2, pitch: rock, door});
  // white van: parked on the street heading -x, then a quarter turn in off the street and a short run up the apron to the hit
  const R = 2.6, PZ = 14.5, hitZ = LAMBO_ZHIT + 2.18 + 2.86, arc = Math.PI * R / 2, run = PZ - R - hitZ;
  const vs = Math.max(0, Math.min(1, (t - 29.95) / (T_HIT2 - 29.95))), d = (arc + run) * vs ** 2.2 - back * 0.7;
  let vx: number, vz: number, vy: number;
  if (d < arc) { const f = d / R; vx = LAMBO_X + R - R * Math.sin(f); vz = PZ - R + R * Math.cos(f); vy = Math.PI - f; }
  else { vx = LAMBO_X; vz = PZ - R - (d - arc); vy = Math.PI / 2; }
  out.push({id: 'van', p: [vx, 0, vz], yaw: vy, pitch: -rock * 0.6, lamps: true});
  return out;
}

/** RC 43.7-62.26 (rain): the cream wagon cruises in the middle lane; a dark red sedan alongside in the outer lane drifts ahead,
 *  cuts in front (45.3-46.2) and stamps on the brakes (46.2); the wagon brakes at 46.3 and stops ~1.3 m off its bumper;
 *  the sedan's driver door opens at 47.6 and Zain climbs out holding his neck. The dashcam replay (57.1-60.2) runs this again. */
export const X5 = 520, T_WB = 46.0, W_DEC = 13, T_SB = 45.9;
const W_V = 24, S_V = 25.5, S_DEC = 14;
export const wagonX = (t: number) => X5 + drive(t - 43.7, T_WB - 43.7, W_V, W_DEC);
export const whipX = (t: number) => X5 + 3.75 + drive(t - 43.7, T_SB - 43.7, S_V, S_DEC);
/** the dashcam replay (56.45-60.2) shows 44.15-47.9 again */
export const replayT = (t: number) => t >= 56.45 && t < 60.2 ? 44.15 + (t - 56.45) : t;
export function endScene(t0: number): CarPose[] {
  const L = ROAD.lane, t = replayT(t0), lz = L(2) + (L(1) - 0.45 - L(2)) * sm(45.0, 45.9, t);
  return [{id: 'wagon', p: [wagonX(t), 0, L(1)], yaw: 0}, {id: 'whip', p: [whipX(t), 0, lz], yaw: 0.05 * Math.sin(Math.PI * sm(45.0, 45.9, t))},
    {id: 'opp2', p: [X5 + 300 - 26 * (t - 43.7), 0, ROAD.MED - 0.3 - L(1)], yaw: Math.PI}, {id: 'opp4', p: [X5 + 420 - 23 * (t - 43.7), 0, ROAD.MED - 0.3 - L(0)], yaw: Math.PI}];
}
