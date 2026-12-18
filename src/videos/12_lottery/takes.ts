// 12_lottery camera, his spec (2026-12-12): ONE camera that follows the narration, only 3 cuts in 30 s.
// Each take = one continuous camera (a cut only where the world changes: office -> store -> street -> night office).
// Inside a take the camera moves between beats (push to a face, pull back, pan to what is being talked about),
// using the engine's own explicit-path keys (same K/path API 06_sun uses).
import {K, SAFE_DEFAULT, type Take, type Kick, type Whip, type Flash, type Props, type Setup} from '../../engine/camera/takes_api';
import type {V3} from '../../engine/core/clock';
export const ASPECT = 9 / 16;
SAFE_DEFAULT.on = false;
export const PROPS: Props = {printer: [[-1.8, 1.0, -3.6], 0.35], mountain: [[1.7, 0.6, -1.6], 1.4], wall: [[5.9, 1.6, -2.2], 3.0], billboard: [[100, 8.6, -27], 5.5],
  counter: [[-100, 1.0, -0.2], 1.6], stack: [[-100.2, 1.1, -0.15], 0.3], shutter: [[95.5, 1.4, -21], 1.6], tv: [[0.6, 1.08, -3.75], 0.4], cheques: [[1.2, 1.85, 5.35], 2.2]};
/** a beat of the camera: at time t it is at p looking at l (fov). The camera flows through the beats on ONE smooth spline per take
 * (Catmull-Rom through all beats, so it never stops dead at a beat); each beat-to-beat piece is a key whose path is that spline resampled. */
type Beat = {t: number; p: V3; l: V3; fov: number};
const cr = (a: V3, b: V3, c: V3, d: V3, u: number): V3 => [0, 1, 2].map((i) => 0.5 * (2 * b[i] + (c[i] - a[i]) * u + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * u * u + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * u * u * u)) as V3;
const glide = (sub: string[], B: Beat[]): Setup[] => B.slice(0, -1).map((a, i) => {
  const b = B[i + 1], P = (k: number, f: 'p' | 'l') => B[Math.max(0, Math.min(B.length - 1, k))][f], N = 6;
  const seg = (f: 'p' | 'l') => Array.from({length: N + 1}, (_, k) => cr(P(i - 1, f), P(i, f), P(i + 1, f), P(i + 2, f), k / N));
  return K(a.t, sub, 'WS', 0, 0, a.fov, {path: {p: seg('p'), l: seg('l'), ease: 'lin'}, fov1: b.fov, safe: false, smooth: 0, lead: 0, dur: 0.03});
});
export const TAKES: Take[] = [
  {name: 's2', why: 'OFFICE, one camera 0-8.4: trio wide -> push to Ray on "Relax" -> follow him to the combo wall -> crane up to the jackpot sign', keys: glide(['ray', 'inv1', 'inv2'], [
    {t: 0.0, p: [0.95, 1.5, 4.6], l: [0.95, 1.1, 0.2], fov: 56},
    {t: 2.5, p: [0.3, 1.5, 2.3], l: [0.05, 1.35, 0.0], fov: 46},
    {t: 4.9, p: [0.9, 2.25, 3.3], l: [3.3, 1.15, -1.3], fov: 50},
    {t: 6.6, p: [1.7, 1.75, 1.9], l: [4.4, 1.55, -1.8], fov: 54},
    {t: 8.4, p: [2.3, 1.9, 1.4], l: [4.9, 2.3, -2.0], fov: 54},
  ])},
  {name: 's8', why: 'STORE, one camera 8.4-14.85: side track as Ray carries the stack in -> push to the slam -> pan to the clerk laughing -> down to the stack', keys: glide(['ray', 'clerk'], [
    {t: 8.4, p: [-101.4, 1.45, 4.0], l: [-101.5, 1.05, 0.6], fov: 54},
    {t: 10.25, p: [-100.9, 1.5, 3.6], l: [-100.3, 1.05, -0.1], fov: 50},
    {t: 11.4, p: [-99.95, 1.5, 1.7], l: [-99.75, 1.45, -1.05], fov: 44},
    {t: 13.1, p: [-99.4, 1.45, 3.2], l: [-100.15, 1.1, -0.2], fov: 50},
    {t: 14.85, p: [-100.4, 1.5, 3.3], l: [-100.2, 1.15, -0.4], fov: 52},
  ])},
  {name: 's12', why: 'STREET, one camera 14.85-20.5: the shutter comes down -> pan to Ray watching -> slow push to his face', keys: glide(['ray', 'mgr'], [
    {t: 14.85, p: [96.6, 1.5, -14.8], l: [96.5, 1.45, -20.3], fov: 50},
    {t: 16.9, p: [95.7, 1.5, -15.1], l: [95.2, 1.4, -18.6], fov: 46},
    {t: 20.5, p: [95.1, 1.55, -16.2], l: [94.9, 1.5, -18.0], fov: 42},
  ])},
  {name: 's14', why: 'NIGHT OFFICE, one camera 20.5-29.6: high angle on the dig -> crane down to Ray -> push to the slip -> pull back to the team -> swing round to the cheque wall -> over his shoulder as #14 goes up', keys: glide(['ray', 'inv1', 'inv2'], [
    {t: 20.5, p: [1.6, 3.3, 2.1], l: [1.7, 0.4, -0.9], fov: 52},
    {t: 23.2, p: [1.1, 1.75, 1.1], l: [0.85, 1.25, -0.75], fov: 48},
    {t: 24.4, p: [1.1, 1.95, 0.7], l: [0.9, 1.95, -0.6], fov: 44},
    {t: 25.9, p: [1.6, 1.6, 3.0], l: [1.6, 1.15, -0.6], fov: 54},
    {t: 26.35, p: [2.3, 1.6, 2.4], l: [0.8, 1.3, 1.5], fov: 53},
    {t: 27.0, p: [2.6, 1.6, 1.4], l: [1.7, 1.35, 2.9], fov: 52},
    {t: 27.7, p: [2.2, 1.6, 1.6], l: [2.7, 1.7, 5.3], fov: 52},
    {t: 29.6, p: [2.1, 1.7, 2.6], l: [3.0, 2.0, 5.3], fov: 46},
  ])},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
