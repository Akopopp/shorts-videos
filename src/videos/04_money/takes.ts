// 04_money camera: take 'out' (street) and ONE continuous take 'in' (store). Moves travel subject to subject, no hard cuts inside.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {BEAT as B, at} from './timeline';
export const PROPS: Props = {
  loaf: [[-2.65, 1.12, 1.55], 0.22],
  board: [[-1.8, 1.33, 1.3], 0.28],
  door: [[0, 1.3, 3.9], [1.1, 1.3, 0.3]],
};
export const TAKES: Take[] = [
  {name: 'out', why: 'hook on the grocer and his vanishing bill, then drift to the panic on the sidewalk', keys: [
    K(0, 'heroA', 'MCU', 14, 2, 38, {push: 1.07}),
    K(at('and'), 'heroA', 'MCU', -6, 2, 36, {move: 'arc', lead: 0.15, dur: 1.0, push: 1.04}),
    K(B.nine, ['woman'], 'MS', -12, 4, 42, {move: 'pullpush', lead: 0.1, dur: 0.9, push: 1.04}),
    K(at('Banks:'), ['woman', 'heroB'], 'FS', 0, 5, 56, {move: 'arc', lead: 0.2, dur: 0.9, push: 1.05})]},
  {name: 'in', why: 'one take inside the store, shot from the open side of the room (camera never behind the front wall)', keys: [
    K(B.banker, ['heroB', 'heroA'], 'MS', 75, 5, 50, {push: 1.05}),
    K(at('worthless!'), 'heroB', 'MCU', 95, 3, 50, {move: 'dolly', lead: 0.25, dur: 0.8, push: 1.04}),
    K(B.noon + 0.2, ['kid'], 'MS', 82, 10, 58, {move: 'dolly', lead: 0.2, dur: 1.1, push: 1.03}),
    K(at('bread.') + 0.4, ['kid', 'prop:loaf'], 'MS', 48, 24, 66, {move: 'dolly', lead: 0.2, dur: 0.9, push: 1.05}),
    K(B.trade + 0.15, ['shopper2', 'heroA'], 'MS', 76, 5, 56, {move: 'arc', lead: 0.2, dur: 0.9, push: 1.04}),
    K(at('watch,') - 0.25, 'prop:board', 'CU', 115, 3, 46, {move: 'dolly', lead: 0.15, dur: 0.6, push: 1.05}),
    K(at('coat,') - 0.1, ['shopper2', 'heroA'], 'MS', 72, 5, 52, {move: 'arc', lead: 0.2, dur: 0.9, push: 1.04}),
    K(B.owner, ['heroA', 'shopper2'], 'MS', 76, 8, 60, {move: 'pullpush', lead: 0.1, dur: 1.0, push: 1.03}),
    K(B.owner + 1.7, 'heroA', 'MCU', 82, 2, 46, {move: 'dolly', lead: 0.2, dur: 1.0, push: 1.05}),
    K(B.sunset + 1.5, 'heroB', 'MS', 80, 6, 56, {move: 'arc', lead: 0.2, dur: 1.1, push: 1.04}),
    K(B.deal, ['heroB', 'heroA'], 'MS', 84, 4, 54, {move: 'arc', lead: 0.2, dur: 1.1, push: 1.04}),
    K(B.end + 0.2, ['heroA', 'heroB'], 'MS', 80, 12, 66, {move: 'dolly', lead: 0.1, dur: 1.4, push: 1.0})]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
