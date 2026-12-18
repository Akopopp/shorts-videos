// 15_world camera (RC language): one gliding take (wide -> medium on the clerk) with a whip pan to the jackpot TV inside it,
// then one hard cut to a macro insert of the ticket. Explicit paths for the glide and the macro (exact composition), solver for the TV.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import type {V3} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
import {SHOP_TV, SHOP_TICKET} from '../../engine/kits/rcworld/shop';
export const PROPS: Props = {tv: [SHOP_TV, [0.48, 0.3, 0.15]], ticket: [SHOP_TICKET, [0.17, 0.03, 0.09]], store: [[0, 1.2, -1.2], [2.5, 1.2, 1]]};
const T: V3 = [SHOP_TICKET[0], SHOP_TICKET[1], SHOP_TICKET[2]], TV: V3 = [SHOP_TV[0], SHOP_TV[1], SHOP_TV[2] + 0.2];
export const TAKES: Take[] = [
  {name: 'wide', why: 'low glide from the door to the counter: full store -> the clerk talking; whip to the jackpot TV', keys: [
    K(R.wide, 'prop:store', 'WS', 0, 0, 46, {path: {p: [[1.25, 1.7, 4.4], [1.1, 1.45, 1.0]], l: [[0.05, 1.05, -0.95], [0.3, 1.45, -1.6]], ease: 'io'}, safe: false, smooth: 0, lead: 0, dur: 0.03}),
    K(R.tv, 'prop:tv', 'MS', 0, 0, 36, {path: {p: [[-0.95, 2.1, -0.95], [-1.1, 2.15, -1.25]], l: [TV, TV], ease: 'io'}, move: 'whip', lead: 0.08, dur: 0.28, safe: false})]},
  {name: 'ticket', why: 'cut: macro on the ticket, shallow focus', keys: [
    K(R.ticket, 'prop:ticket', 'CU', 0, 0, 40, {path: {p: [[1.18, 1.72, -0.06], [1.08, 1.62, -0.18]], l: [T, T], ease: 'io'}, safe: false, smooth: 0, lead: 0, dur: 0.03, dof: 26})]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [{t: R.tv, s: 1}];
export const FLASHES: Flash[] = [];
