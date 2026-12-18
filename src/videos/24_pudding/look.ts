// 24_pudding light v33 (full story). Every interior set has ONE motivated key: market = the warm store spot over Zain + cart,
// shop = the pendant over the checkout counter, attic = a warm bedside key at night, cabin = the overhead reading light.
// The street (mailbox, food-bank tables, the airline office window) is an EXTERIOR in daylight sun (TOD 'day'), like RC's street.
import type {Tod} from '../../engine/look/look';
import type {MoodName, Practical} from '../../engine/look/premium';
import {SHOT_START} from './timeline';
import {NOW, SET_OF, setNow, type SetName} from './now';
type V = [number, number, number];
const s = (k: string) => SHOT_START[k] / 30;
export const TOD: [number, Tod][] = [[0, 'golden'], [s('i'), 'day'], [s('j'), 'golden'], [s('u'), 'day'], [s('y'), 'golden']];
const L: Record<Exclude<SetName, 'street'>, {centre: [number, number]; pool: V; lamp: V; lampPt: V; cool: V; warm: V}> = {
  market: {centre: [0, -3], pool: [0.3, 0, -1.15], lamp: [0.45, 3.7, -0.85], lampPt: [0.3, 3.4, -0.9], cool: [-2.0, 2.2, 3.0], warm: [0, 3.0, -4]},
  shop: {centre: [0, -0.5], pool: [0.1, 0, -0.55], lamp: [0.25, 3.05, -0.35], lampPt: [-0.1, 2.7, -0.75], cool: [3.0, 2.0, 1.5], warm: [-1.5, 2.6, -2.0]},
  attic: {centre: [0, -0.4], pool: [0.15, 0, -0.2], lamp: [-0.9, 2.45, 0.6], lampPt: [-0.654, 1.05, -0.75], cool: [1.5, 2.0, 1.8], warm: [-0.654, 1.05, -0.75]},
  cabin: {centre: [0, -0.3], pool: [0.1, 0, -0.1], lamp: [0.35, 2.15, 0.5], lampPt: [0.2, 2.0, 0.0], cool: [-1.2, 1.4, -0.2], warm: [0.5, 2.0, -1.5]},
};
const cur = () => { const n = setNow(); return L[n === 'street' ? 'market' : n]; };
export const INTERIOR = {
  shots: Object.keys(SET_OF).filter((k) => SET_OF[k] !== 'street'),
  get centre() { return cur().centre; }, get pool() { return cur().pool; }, get lamp() { return cur().lamp; },
  get lampPt() { return cur().lampPt; }, get cool() { return cur().cool; }, get warm() { return cur().warm; },
};
export {NOW};
export const MOOD = (_f: number) => 0;
export const GRADE: [number, MoodName][] = [[0, 'golden']];
export const PRACTICALS = (_f: number): Practical[] => [];
export const PFX = {dof: true, bloom: true, dust: false, grain: false};
