// 05_motion_test camera: ONE continuous take (no cuts) covering all motion beats from the street side.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {};
export const TAKES: Take[] = [
  {name: 'main', why: 'ONE continuous take: track heroA walking, arc to two-shot, push-in on heroB, two-shot for bounce, pull-back for cheer', keys: [
    K(R.main, 'heroA', 'MS', -16, 4, 42, {push: 1.04, arc: 10}),
    K(2.0, ['heroA', 'heroB'], 'MS', 14, 5, 44, {move: 'arc', lead: 0.25, dur: 1.1, push: 1.04}),
    K(3.0, 'heroB', 'MS', 10, 4, 42, {move: 'dolly', lead: 0.2, dur: 0.85, push: 1.07}),
    K(5.5, ['heroA', 'heroB'], 'MS', -6, 5, 44, {move: 'arc', lead: 0.3, dur: 0.9, push: 1.03}),
    K(8.0, ['heroA', 'heroB'], 'WS', 4, 5, 52, {move: 'dolly', lead: 0.25, dur: 1.0, push: 0.97})]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
