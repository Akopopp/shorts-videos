// 17_nobrakes staging, per shot (only who is in frame is built): HANK the driver (yanks the dead brake, then flails out of the window),
// the happy CROWD (cheer -> scream), little PIP and his ball, LEO (the save), DOC the station master, OMAR (runs the aisle, cranks the
// handbrake) and five scared PASSENGERS in the last coach.
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import type {PersonP} from '../../engine/chars/rig';
import {applyKitFeel} from '../../engine/kit/kit';
import {X} from '../../engine/look/look';
import {CAB} from '../../engine/kits/rcworld/train3d';
import {seatAt} from '../../engine/kits/rcworld/brakes';
import {PLATFORM} from '../../engine/kits/rcworld/station';
import {shotOf, frontX, TR, CO, X_PIP, T_LIFT0, T_LIFT1} from './motion';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: any[]; extra: string[]; cars: any[]; meters: any[]; things: any; clock: number; nStoryCars: number};
applyKitFeel();
const P_ = (o: Record<string, unknown>) => o as unknown as PersonP;
const H = PLATFORM.h;
const yaw = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
/** the crowd on the platform: who, x, z, cheer act, scream act */
export const CROWD: [string, number, number, string, string][] = [
  ['bruno', 8.0, 3.4, 'wave', 'panicRun'], ['sam', 9.2, 4.7, 'bounce', 'jumpScare'], ['tess', 10.6, 3.2, 'cheer', 'panicRun'], ['ivy', 11.4, 5.0, 'wave', 'jumpScare'],
  ['max', 12.7, 3.8, 'cheer', 'panicRun'], ['reed', 13.9, 5.0, 'wave', 'jumpScare'], ['nina', 15.0, 3.6, 'bounce', 'jumpScare'], ['leo', 9.6, 2.9, 'cheer', 'panicRun']];
/** Pip on the platform edge (before he hops down) and on the track */
export const PIP_EDGE: V3 = [X_PIP, H, 2.6], PIP_TRACK: V3 = [X_PIP, 0.1, 0.35];
/** where Pip and Leo end up (on their backs on the platform) */
export const PIP_SAFE: V3 = [X_PIP + 0.5, H, 3.05], LEO_SAFE: V3 = [X_PIP + 1.4, H, 3.2];
/** Pip during the ball shot: on the edge bouncing the ball, the hop down (arc) at 10.0-10.5 s, a step to the ball, crouch */
export function pipBall(t: number): {p: V3; act: string; lf0: number} {
  if (t < 10.0) return {p: PIP_EDGE, act: 'idle', lf0: 0};
  if (t < 10.5) { const u = (t - 10.0) / 0.5; return {p: [X_PIP, H * (1 - u) + 0.1 * u + 0.35 * Math.sin(Math.PI * u), 2.6 - 1.8 * u], act: 'jumpScare', lf0: 10.0}; }
  if (t < 10.85) { const u = (t - 10.5) / 0.35; return {p: [X_PIP, 0.1, 0.8 - 0.45 * u], act: 'walk', lf0: 10.5}; }
  return {p: PIP_TRACK, act: 'crouch', lf0: 10.85};
}
/** Pip in the save: on the track -> lifted onto the platform -> on his back */
export function pipSave(t: number): V3 {
  if (t < T_LIFT0) return PIP_TRACK; const u = sm((t - T_LIFT0) / (T_LIFT1 - T_LIFT0));
  return [X_PIP + 0.5 * u, PIP_TRACK[1] + (H - PIP_TRACK[1]) * u + 0.45 * Math.sin(Math.PI * u), PIP_TRACK[2] + (PIP_SAFE[2] - PIP_TRACK[2]) * u];
}
export function stage(f: number): Stage {
  const t = f / 30, s = shotOf(t), lf = Math.round(s.lt * 30), P: PersonP[] = [], add = (o: Record<string, unknown>) => P.push(P_(o));
  const loco: V3 = TR(t, -4, 2.6, 0);
  switch (s.name) {
    case 'lever': add({who: 'hank', p: TR(t, CAB.dx - 0.5, CAB.floor, -0.25), face: Math.PI / 2 + 0.45, act: 'yank', expr: 'shock', gaze: 'cam', lf: lf + 30, seed: 2}); break;
    case 'hankwave': add({who: 'hank', p: TR(t, CAB.dx + 0.05, CAB.floor + 0.1, 1.66), face: 0.35, act: 'flail', expr: 'shock', gaze: 'cam', lf: lf + 30, seed: 2}); break;
    case 'crowd': case 'scream': {
      const scared = s.name === 'scream', camC: V3 = [17, 2.4, 3.7];
      CROWD.forEach(([who, x, z, a0, a1], i) => {
        let p: V3 = [x, H, z], act = scared ? a1 : a0, face = scared ? yaw(p, camC) : yaw(p, [-20, 2, 2]) * 0.55, look: V3 | 'cam' = scared ? loco : 'cam';
        if (who === 'leo' && scared) { const u = sm((t - 20.8) / 0.9); p = [x + (X_PIP + 0.4 - x) * u, H, z + (2.05 - z) * u]; face = yaw([x, 0, z], [X_PIP + 0.4, 0, 2.05]); look = PIP_TRACK; act = u < 1 ? 'panicRun' : 'heave'; }
        else if (act === 'panicRun') { const d = Math.min(1.8, Math.max(0, t - 20.85) * 2.6); p = [x + d, H, z + d * 0.12]; face = yaw([0, 0, 0], [1, 0, 0.12]); look = 'cam'; }
        add({who, p, face, act, expr: scared ? 'scared' : (i % 2 ? 'laugh' : 'happy'), gaze: look, lf: lf + 11 * i + (scared ? 0 : 40), seed: 5 + i, pace: act === 'panicRun' ? 1.3 : undefined});
      });
      if (!scared) add({who: 'pip', p: PIP_EDGE, face: 0.6, act: 'idle', expr: 'happy', gaze: [X_PIP + 0.1, 1.3, 2.3], lf: lf + 7, seed: 41});
      else add({who: 'pip', p: PIP_TRACK, face: -1.2, act: 'jumpScare', expr: 'scared', gaze: loco, lf: 30, seed: 41});
      break; }
    case 'ball': { const b = pipBall(t); add({who: 'pip', p: b.p, face: t < 10.0 ? 0.9 : t < 10.85 ? Math.PI : 1.2, act: b.act, expr: t < 10.0 ? 'happy' : 'surprised', gaze: t < 10.0 ? [X_PIP + 0.3, 0.5, 1.2] : [X_PIP, 0.1, 0.25],
      lf: Math.round((t - b.lf0) * 30), seed: 41, pace: 1.2});
      add({who: 'leo', p: [9.6, H, 2.9], face: -0.6, act: 'cheer', expr: 'laugh', gaze: [-20, 2.4, 1], lf: lf + 50, seed: 12}); break; }
    case 'pipsees': { const turn = sm((t - 17.45) / 0.35);
      add({who: 'pip', p: PIP_TRACK, face: 1.5 - 0.6 * turn, act: t < 17.8 ? 'idle' : 'jumpScare', expr: t < 17.5 ? 'happy' : 'shock', gaze: t < 17.4 ? 'cam' : loco, lf: Math.round((t - 17.8) * 30), seed: 41}); break; }
    case 'save': {
      const pp = pipSave(t), up = t >= T_LIFT0, down = t > T_LIFT1 + 0.12;
      add({who: 'pip', p: down ? PIP_SAFE : pp, face: up ? 0.6 : -1.0, act: down ? 'jumpScare' : 'jumpScare', sit: false, expr: 'scared', gaze: loco, lf: Math.round((t - 22.0) * 30), seed: 41});
      const k = sm((t - T_LIFT1) / 0.3), leoP: V3 = t < T_LIFT1 ? [X_PIP + 0.4, H, 2.05] : [X_PIP + 0.4 + 0.95 * k, H, 2.05 + 1.2 * k];
      add({who: 'leo', p: leoP, face: t < T_LIFT1 ? Math.PI - 0.5 : 0.5, act: t < T_LIFT1 + 0.25 ? 'heave' : 'tired', sit: false, expr: 'scared', gaze: up ? loco : PIP_TRACK, lf: Math.round((t - (T_LIFT0 - 0.3)) * 30), seed: 12});
      break; }
    case 'slide':
      add({who: 'pip', p: PIP_SAFE, face: 0.35, act: 'selfhug', expr: 'shock', gaze: loco, lf: lf + 40, seed: 41});
      add({who: 'leo', p: LEO_SAFE, face: 0.2, act: 'tired', expr: 'scared', gaze: [X_PIP, 2, 0], lf: lf + 40, seed: 12}); break;
    case 'end': {
      add({who: 'pip', p: PIP_SAFE, face: 0.05, act: t < 27.3 ? 'idle' : 'jumpScare', expr: t < 27.2 ? 'happy' : 'shock', gaze: t < 27.2 ? [X_PIP + 0.7, 1.6, 3.4] : t < 28.0 ? [X_PIP + 0.3, 1.0, 1.6] : 'cam', lf: t < 27.3 ? lf + 40 : Math.round((t - 27.3) * 30), seed: 41});
      add({who: 'leo', p: LEO_SAFE, face: -0.25, act: t < 27.6 ? 'tired' : 'facepalm', expr: t < 27.6 ? 'tired' : 'deadpan', gaze: [X_PIP + 0.5, 1.5, 3.0], lf: Math.round((t - 27.6) * 30), seed: 12}); break; }
    case 'doc': { const see = sm((t - 14.25) / 0.25);
      add({who: 'doc', p: [-22.2, H, 2.75], face: 1.35 - 0.35 * see, act: t < 14.3 ? 'wave' : 'jumpScare', expr: t < 14.3 ? 'happy' : 'shock', gaze: t < 14.2 ? 'cam' : loco, lf: Math.round((t - 14.3) * 30) + (t < 14.3 ? 60 : 0), seed: 22}); break; }
    case 'aisle': {
      const u = cl((t - 11.35) / 2.1), lx = -1.4 - 9.0 * u;
      add({who: 'omar', p: CO(t, lx, 1.12, 0.0), face: -Math.PI / 2, act: 'panicRun', expr: 'scared', gaze: 'cam', lf, seed: 9, pace: 1.35});
      const om = CO(t, lx, 2.4, 0);
      ([['mae', 8, 1], ['gus', 8, -1], ['rosa', 6, 1], ['vic', 4, -1], ['cole', 2, 1]] as [string, number, 1 | -1][]).forEach(([who, b, sd], i) => {
        const q = seatAt(b, sd); const p = CO(t, q.x + 0.05, 1.12, sd * 0.66);
        add({who, p, face: yaw(p, om) * 0.5 - Math.PI / 4 * 0, act: i % 2 ? 'jumpScare' : 'selfhug', expr: i % 2 ? 'scared' : 'shock', gaze: om, lf: 40 + i * 5, seed: 60 + i});
      }); break; }
    case 'crank': add({who: 'omar', p: CO(t, -13.17, 1.04, 0.85), face: -Math.PI / 2 + 0.25, act: 'crank', expr: t < 20.2 ? 'angry' : 'rage', gaze: 'cam', lf, seed: 9}); break;
    default: break;
  }
  void frontX;
  return {people: X('nopeople') ? [] : P, carts: [], extra: [shotAt(f).name], cars: [], meters: [], things: {}, clock: 17, nStoryCars: 0};
}
