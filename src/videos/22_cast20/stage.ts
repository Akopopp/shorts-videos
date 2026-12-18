// 22_cast20 staging: the CAST 20 sheet. Each page is a still group of figures (noBlink keeps the eyes open on the stills).
import {TOTAL, shotAt} from '../../engine/core/clock';
import type {PersonP} from '../../engine/chars/rig';
import {applyKitFeel, KIT_FACES} from '../../engine/kit/kit';
import {WARDROBE} from '../../engine/kit/cast20';
import {seq} from '../../engine/chars/pose';
import {LINEUP, VIEWS, TURN, FACES, POSES, HEADS, HEAD_YAWS, headSlot, turnSlots, faceSlot, poseSlots, ACT_EXPR, WARD_SLOTS, SCENE, type V3} from './layout';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: any[]; extra: string[]; cars: any[]; meters: any[]; things: any; clock: number; nStoryCars: number};
applyKitFeel();
const P_ = (o: Record<string, unknown>) => o as unknown as PersonP;
/** the acting scene: Zain tells something, the others listen and react (RC rhythm: a beat every ~0.2-0.5 s, holds < 0.8 s) */
const SCENE_ACTS: Record<string, [number, string, string][]> = {
  zain:   [[0, 'idle', 'neutral'], [12, 'present', 'happy'], [58, 'point', 'neutral'], [104, 'shrug', 'worried'], [150, 'idle', 'happy']],
  ayesha: [[0, 'idle', 'neutral'], [40, 'idle', 'happy'], [72, 'idle', 'surprised'], [92, 'think', 'suspicious'], [146, 'idle', 'smug']],
  bhola:  [[0, 'idle', 'neutral'], [64, 'idle', 'happy'], [120, 'laughBig', 'laugh']],
  seth:   [[0, 'idle', 'smug'], [50, 'cross', 'smug'], [116, 'jumpScare', 'shock'], [150, 'idle', 'angry']],
  mahi:   [[0, 'idle', 'happy'], [78, 'idle', 'worried'], [136, 'cheer', 'laugh']],
};
const TALK: Record<string, [number, number][]> = {zain: [[14, 50], [60, 100], [108, 144]], seth: [[152, 170]]};
export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [], L0 = lf + 60, who = TURN[s.name], fw = FACES[s.name], pw = POSES[s.name];
  if (who) turnSlots(who).forEach((q, i) => {
    const fc = VIEWS[q.view].face;
    P.push(P_({who, p: q.p, face: fc, act: 'idle', expr: 'neutral', gaze: [q.p[0] + Math.sin(fc) * 20, q.p[1] + 1.6, q.p[2] + Math.cos(fc) * 20], lf: L0, seed: 3 + i, noBlink: true}));
  });
  else if (HEADS[s.name]) HEAD_YAWS.forEach((deg, i) => { const q = headSlot(i), fc = (deg * Math.PI) / 180;
    P.push(P_({who: HEADS[s.name], p: q, face: fc, act: 'idle', expr: 'neutral', gaze: [q[0] + Math.sin(fc) * 20, q[1] + 1.6, q[2] + Math.cos(fc) * 20], lf: L0, seed: 3, noBlink: true})); });
  else if (fw) KIT_FACES.forEach((x, i) =>
    P.push(P_({who: fw, p: faceSlot(i), face: 0, act: 'idle', expr: x.expr, vis: x.vis, sweat: x.sweat, gaze: 'cam', lf: L0, seed: 3, noBlink: true})));
  else if (pw) poseSlots(pw).forEach((q, i) =>
    P.push(P_({who: pw, p: q.p, face: q.face, act: q.act, expr: ACT_EXPR[q.act] ?? 'neutral', gaze: 'cam', lf: L0 + 7 * i, seed: 5 + i, noBlink: true, talk: q.act === 'point'})));
  else if (s.name === 'lineup') LINEUP.forEach((c, i) =>
    P.push(P_({who: c.who, p: c.p, face: c.face, act: 'idle', expr: c.expr, gaze: 'cam', lf: L0, seed: 7 + i, noBlink: true})));
  else if (s.name === 'wardrobe') WARD_SLOTS.forEach((q, i) =>
    P.push(P_({who: WARDROBE[q.key], p: q.p, face: (q.p[0] < 0 ? 0.12 : -0.12), act: 'idle', expr: i % 2 ? 'smug' : 'happy', gaze: 'cam', lf: L0, seed: 11 + i, noBlink: true})));
  else if (s.name === 'scene') {
    const zz = SCENE[0].p;
    SCENE.forEach((c, i) => {
      const talk = (TALK[c.who] ?? []).some(([a, b]) => lf >= a && lf < b);
      const g: V3 = c.who === 'zain' ? [SCENE[1 + (Math.floor(lf / 45) % 4)].p[0], 1.55, SCENE[1 + (Math.floor(lf / 45) % 4)].p[2]] : [zz[0], 1.6, zz[2]];
      P.push(P_({who: c.who, p: c.p, face: c.face, ...seq(lf, SCENE_ACTS[c.who] as never), gaze: g, seed: 21 + i, talk}));
    });
  }
  return {people: P, carts: [], extra: [s.name], cars: [], meters: [], things: {}, clock: 12, nStoryCars: 0};
}
