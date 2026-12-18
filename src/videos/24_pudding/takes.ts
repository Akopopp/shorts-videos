// 24_pudding cameras v29 (hook a-h) - RC grammar, FEWER HARD CUTS (v28: 7 cuts in 10.6 s = 40/min; RC 0-5/min). Every move is
// anchored to a WORD (beats.ts), so the real voice re-times the camera by itself. Takes:
//  a  (a+b, ONE move, no cut) hero wide, dead still 0.3 s on "He bought", accelerating push ('in') then settle ('out') onto the
//     smug low-angle MCU by "cups" - the push does not cut (v28 cut it)
//  c  macro insert: cups RAIN into the cart (streaks), basket rim in the lower third, slow creep
//  d  (d+e, ONE move) deadpan MEDIUM: Zain + the mound top beside him (the top cup falls past him on "single", plops on "one.");
//     "You see" = fast PULL-BACK ('out' ease) + drop to a LOW WIDE of the whole aisle; push on "1999" ("1999" pops in the air)
//  f  macro push onto the hero cup's lid (teaser stand: the deal is NOT on screen until "deal")
//  g  front-on row of the ten barcode cups (fov 52 so all ten fit 9:16); they punch up 1..10 on "ten barcodes", linear creep
//  h  WHIP into the reaction MCU square to the lens, push on "hundred", "+500 MILES" pops beside his head
import {K, SAFE_DEFAULT, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import type {V3} from '../../engine/core/clock';
import {rcChain, rcPath} from '../../engine/camera/rcmoves';
import {SHOT_REAL as S, END_REAL} from './timeline';
import {sAt} from './beats';
SAFE_DEFAULT.on = false;
export const PROPS: Props = {room: [[0, 1.2, 0], [2, 1.2, 2]]};
type Ch = {at: (t: number) => {p: V3; l: V3}};
const A = rcChain([0.25, 1.1, 2.9], [0.2, 1.2, -1.2], 0).still(0.3)
  .push(0.62, 1.9, {e: 'in', to: {l: [0.33, 1.4, -1.2]}})
  .push(Math.max(0.3, sAt('cups') + 0.12 - 0.92), 1, {e: 'out', to: {p: [0.9, 1.45, 0.25], l: [0.42, 1.6, -1.2]}})
  .still(3);
const C = rcChain([-0.2, 1.26, -0.12], [-0.12, 1.25, -1.05], S.c).creep(0.75, 1.06);
const dYou = sAt('You'), d99 = sAt('1999,');
const D = rcChain([0.66, 1.4, 1.05], [0.38, 1.45, -1.15], S.d).still(0.9).creep(Math.max(0.2, dYou - S.d - 0.9), 1.03, true)
  .pan(0.42, {p: [0.15, 0.36, 2.7], l: [0.2, 1.25, -1.6]}, 0, 'out')
  .still(Math.max(0.05, d99 - dYou - 0.42)).push(0.55, 1.2).still(3);
const F = rcChain([-0.62, 1.12, -3.08], [-0.62, 0.86, -3.52], S.f).still(0.2).push(0.85, 1.3).still(3);
const G = rcChain([-0.62, 0.95, -1.45], [-0.62, 0.5, -3.24], S.g).creep(S.h - S.g, 1.06, true);
const H = rcChain([0.6, 1.55, 0.35], [0.55, 1.6, -1.2], S.h).still(Math.max(0.05, sAt('hundred') - S.h - 0.1)).push(0.6, 1.12, {lift: 0.03}).still(3);
// ---- v33: the rest of the story. One take per scene, the cut only where the SET changes (RC: the move carries the beat) ----
const I = rcChain([1.75, 1.3, 5.0], [3.0, 1.3, 1.55], S.i).still(0.3).creep(Math.max(0.3, sAt('doubled') - S.i - 0.3), 1.04, true).push(0.5, 1.1, {e: 'out'}).still(3);
const J = rcChain([0.95, 1.35, 1.6], [0.4, 1.35, -1.2], S.j).creep(Math.max(0.3, sAt('quarter') - S.j), 1.05, true)
  .push(Math.max(0.3, sAt('hundred', 2) - sAt('quarter')), 1.35, {e: 'out', to: {l: [0.5, 1.55, -1.2]}}).still(3);
const Lm = rcChain([0.85, 1.25, 1.6], [0.1, 1.1, -5.5], S.l).creep(Math.max(0.3, sAt('manager') - S.l - 0.4), 1.08, true)
  .pan(0.5, {p: [0.25, 1.45, 1.4], l: [-0.05, 1.5, -1.35]}, 0, 'out').still(3);
const O = rcChain([1.55, 1.5, 1.7], [-0.15, 1.3, -1.0], S.o).still(0.4).creep(Math.max(0.3, sAt('Three') - S.o - 0.4), 1.05, true)
  .push(0.6, 1.3, {e: 'out', to: {l: [0.6, 1.6, -0.2]}}).still(3);
const R = rcChain([0.55, 1.45, 2.4], [-0.4, 1.3, -0.1], S.r).creep(Math.max(0.3, sAt('called') - S.r), 1.07, true)
  .push(0.6, 1.25, {e: 'out', to: {l: [-0.45, 1.45, 0.3]}}).still(3);
const U = rcChain([5.8, 1.5, 5.2], [3.0, 1.0, 1.0], S.u).pan(Math.max(0.5, sAt('volunteers') - S.u), {p: [3.9, 1.45, 5.1], l: [2.9, 1.0, 0.9]}, 0, 'io').still(3);
const Vv = rcChain([10.0, 1.3, 5.8], [8.4, 1.45, 1.8], S.v).still(0.3).creep(Math.max(0.3, sAt('million,') - S.v - 0.3), 1.04, true)
  .push(0.55, 1.15, {e: 'out', to: {l: [8.55, 1.5, 2.2]}}).still(3);
const Y = rcChain([0.3, 1.85, 3.6], [-0.15, 1.2, -0.5], S.y).creep(Math.max(0.3, sAt('"Pudding,') - S.y), 1.05, true)
  .push(Math.max(0.3, sAt('"No') - sAt('"Pudding,')), 1.3, {e: 'out', to: {l: [-0.5, 1.3, -0.4]}}).still(3);
const opt = {safe: false, smooth: 0, lead: 0, dur: 0.03};
const ORDER: [string, Ch, number, number, string][] = [
  ['a', A, 40, 6, 'a+b one move: RC hero wide still, accelerating push that lands on the smug MCU (no cut)'],
  ['c', C, 40, 2, 'macro insert: cups rain into the cart'],
  ['d', D, 40, 6, 'd+e one move: deadpan medium, then the "You see" pull-back to the low wide, push on 1999'],
  ['f', F, 40, 2, 'macro push onto the hero lid (teaser until "deal")'],
  ['g', G, 52, 3, 'front-on row of ten barcode cups, count 1..10'],
  ['h', H, 40, 6, 'whip into the reaction MCU, push on "hundred"'],
  ['i', I, 40, 4, 'street: Zain at the mailbox, push on "doubled"'],
  ['j', J, 40, 5, 'j+k one move: Zain + cart, creep, push to MCU on the second "hundred"'],
  ['l', Lm, 44, 4, 'l+m+n one move: low wide down the aisle of heaped carts, pan to the manager on "manager"'],
  ['o', O, 42, 4, 'o+p+q one move: checkout over-shoulder, pan down onto the receipt on "Three"'],
  ['r', R, 44, 4, 'r+s+t one move: attic at night among the cup towers, push to MCU on "called"'],
  ['u', U, 46, 3, 'food bank: slow pan along the volunteers\' tables'],
  ['v', Vv, 40, 5, 'v+w+x one move: airline window, push on "million"'],
  ['y', Y, 34, 4, 'y+z one move: cabin aisle, push onto Zain for "No thanks."']];
export const TAKES: Take[] = ORDER.map(([n, ch, fov, dof, why], i) => {
  const t0 = S[n], t1 = i + 1 < ORDER.length ? S[ORDER[i + 1][0]] : END_REAL;
  return {name: n, why, keys: [K(t0, 'prop:room', 'MS', 0, 0, fov, {fov1: fov, path: rcPath(ch.at, t0, t1), ...opt, dof})]};
});
export const KICKS: Kick[] = [{t: sAt('deal'), a: 0.6, z: 0.012}];
export const WHIPS: Whip[] = [{t: S.h, s: 1}];
export const FLASHES: Flash[] = [];
