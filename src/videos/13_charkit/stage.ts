// 13_charkit staging: the character sheet. Turnarounds use the engine's own facing (face = world yaw; 0 = toward the camera on +z).
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {setRigFeel, setRcFlex, seq, type PersonP} from '../../engine/chars/rig';
import type {Expr} from '../../engine/chars/charparts';
import './cast';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: any[]; extra: string[]; cars: any[]; meters: any[]; things: any; clock: number; nStoryCars: number};
// RC feel: rubbery pops + his new head flex and body jiggle (engine v13, opt-in)
setRigFeel({bodyPop: 0.07, headPop: 0.06, nodPop: 0.05, exprPop: 0.08, exprSquash: 0.08, breathSq: 0.014, walkBob: 0.035, faceUnderHat: true, featurePitch: 0.3});
setRcFlex(1, 1);
const P_ = (o: Record<string, unknown>) => o as unknown as PersonP;
/** turnaround slots (8 frames each): front, right, left, back, 3/4 front, 3/4 back */
export const VIEWS = [0, Math.PI / 2, -Math.PI / 2, Math.PI, Math.PI / 4, -Math.PI * 0.75];
export const FACES: Expr[] = ['neutral', 'happy', 'surprised', 'angry', 'sad', 'smug', 'worried', 'excited', 'suspicious', 'grin'];
export const O: V3 = [0, 0, 0];
export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [];
  switch (s.name) {
    case 'nova': case 'bea': case 'otto': case 'remy':
    { const fc = VIEWS[Math.min(5, Math.floor(lf / 8))];   // true profiles: the eyes look where the body faces, not at the lens
      P.push(P_({who: s.name, p: O, act: 'idle', expr: 'neutral', face: fc, gaze: [Math.sin(fc) * 20, 1.5, Math.cos(fc) * 20], lf: lf % 8 + 40, seed: 3})); break; }
    case 'exN': case 'exO':
      P.push(P_({who: s.name === 'exN' ? 'nova' : 'otto', p: O, face: 0.14, gaze: 'cam', seed: 5,
        ...seq(lf, FACES.map((e, i) => [i * 10, 'idle', e] as [number, 'idle', Expr]), 5)})); break;
    case 'cast': {
      const row: [string, V3, number, string, Expr][] = [['remy', [-0.95, 0, -0.1], 0.45, 'cross', 'smug'], ['nova', [-0.32, 0, 0.15], 0.2, 'present', 'happy'],
        ['bea', [0.3, 0, 0.15], -0.25, 'idle', 'grin'], ['otto', [0.97, 0, -0.1], -0.45, 'think', 'suspicious']];
      row.forEach(([who, p, fc, act, ex], i) => P.push(P_({who, p, face: fc, act, expr: ex, lf: lf + 40, seed: i})));
      break;
    }
    case 'jig':
      P.push(P_({who: 'nova', p: O, face: 0.25, seed: 7, ...seq(lf, [[0, 'idle', 'neutral'], [8, 'bounce', 'excited'], [36, 'cheer', 'grin']])})); break;
  }
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 12, nStoryCars: 0};
}
