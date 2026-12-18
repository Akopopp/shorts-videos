// 14_stylekit staging: the CHARACTER SHEET of the style kit (engine/kit/kit.ts). Each page is a still group of figures.
// face = world yaw (0 = toward the camera on +z). noBlink keeps the eyes open on the stills; vis forces a talking mouth shape.
// v2: the walker looks where he walks (no off-axis head turn).
import {TOTAL, shotAt} from '../../engine/core/clock';
import type {PersonP} from '../../engine/chars/rig';
import {applyKitFeel, KIT_FACES} from '../../engine/kit/kit';
import {VIEWS, TURN, turnSlots, faceSlot, POSES, CAST_SLOTS} from './layout';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: any[]; extra: string[]; cars: any[]; meters: any[]; things: any; clock: number; nStoryCars: number};
applyKitFeel();
const P_ = (o: Record<string, unknown>) => o as unknown as PersonP;
export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [], L0 = lf + 60, who = TURN[s.name];
  if (who) turnSlots(who).forEach((q, i) => {
    const fc = VIEWS[q.view].face;
    P.push(P_({who, p: q.p, face: fc, act: 'idle', expr: 'neutral', gaze: [q.p[0] + Math.sin(fc) * 20, q.p[1] + 1.6, q.p[2] + Math.cos(fc) * 20], lf: L0, seed: 3 + i, noBlink: true}));
  });
  else if (s.name === 'faces') KIT_FACES.forEach((x, i) =>
    P.push(P_({who: 'max', p: faceSlot(i), face: 0, act: 'idle', expr: x.expr, vis: x.vis, sweat: x.sweat, gaze: 'cam', lf: L0, seed: 3, noBlink: true})));
  else if (s.name === 'poses') {
    const w = POSES[0];
    P.push(P_({who: 'max', p: w, face: Math.PI / 2, act: 'walk', expr: 'happy', gaze: [w[0] + 20, 1.5, w[2]], lf: L0, seed: 4, noBlink: true}));
    P.push(P_({who: 'max', p: POSES[1], face: 0.3, act: 'point', talk: true, expr: 'neutral', gaze: 'cam', lf: L0, seed: 5, noBlink: true}));
    P.push(P_({who: 'max', p: POSES[2], face: -0.35, act: 'idle', basket: true, expr: 'smug', gaze: 'cam', lf: L0, seed: 6, noBlink: true}));
  } else if (s.name === 'cast') CAST_SLOTS.forEach((c, i) =>
    P.push(P_({who: c.who, p: c.p, face: c.face, act: c.act, expr: c.expr, gaze: 'cam', lf: L0, seed: 7 + i, noBlink: true})));
  return {people: P, carts: [], extra: [s.name], cars: [], meters: [], things: {}, clock: 12, nStoryCars: 0};
}


