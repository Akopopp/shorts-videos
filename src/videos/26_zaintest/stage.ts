// 26_zaintest staging: the owner's own engine Zain (WARDROBE 'zain:engineer', his rig, his face system) by the pool.
import {TOTAL, shotAt} from '../../engine/core/clock';
import {seq, type PersonP, type PerfKey} from '../../engine/chars/rig';
import {applyKitFeel} from '../../engine/kit/kit';
import {WARDROBE} from '../../engine/kit/cast20';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: any[]; extra: string[]; cars: any[]; meters: any[]; things: any; clock: number; nStoryCars: number};
applyKitFeel();
export const ZAIN = WARDROBE['zain:engineer'];
export const ZAIN_AT: [number, number, number] = [1.95, 0, 0.05];
const P_ = (o: Record<string, unknown>) => o as unknown as PersonP;
type E = Partial<PerfKey>;
const k = (f: number, o: E): PerfKey => ({f, tr: 2, ease: 'snap', ...o});
// v2 fix: perf brow is in head units (engine acts use 0.008-0.024); the old -0.2..1 values pushed both brows down onto the mouth
const FLAT: E = {es: 1, uL: 0.4, uR: 0.4, dL: 0, dR: 0, brow: 0, mouth: 'line', vis: 'M'};
const WORRY: E = {es: 1.15, uL: 0, uR: 0, dL: 0, dR: 0, brow: 0.008, bhL: 0.006, bhR: 0.006, baL: -0.28, baR: -0.28, mouth: 'wavy', vis: 'M'};
const STERN: E = {es: 1, uL: 0.48, uR: 0.48, dL: 0, dR: 0, brow: -0.006, baL: 0.22, baR: 0.22, mouth: 'line', mt: -0.15, vis: 'M'};
const SHOCK: E = {es: 1.35, uL: 0, uR: 0, dL: 0, dR: 0, brow: 0.024, baL: -0.1, baR: -0.1, mouth: 'o', vis: 'O'};
export function stage(f: number): Stage {
  const P: PersonP[] = []; P.push(P_({who: ZAIN, p: ZAIN_AT, faceCam: 0.7,
    ...seq(f, [[0, 'idle', 'neutral'], [26, 'scratch', 'worried'], [62, 'idle', 'worried'], [112, 'jumpScare', 'worried'], [130, 'idle', 'worried']] as never, 4),
    perf: [k(0, FLAT), k(30, WORRY), k(62, STERN), k(112, SHOCK), k(128, WORRY)], seed: 3}));
  return {people: P, carts: [], extra: [shotAt(f).name], cars: [], meters: [], things: {t: f / 30, f}, clock: 22, nStoryCars: 0};
}
