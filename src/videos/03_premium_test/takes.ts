// TEMPLATE camera: one continuous take per beat; keys name a subject + size + angle, the engine solves the framing.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {};
export const TAKES: Take[] = [
  {name: 'intro', why: 'ONE continuous take: slow two-shot, drift + push to the hero on "vanished", settle on his reaction', keys: [
    K(R.intro, ['heroA', 'heroB'], 'MCU', 18, 4, 40, {push: 1.04}),
    K(T('intro', 'vanished...'), 'heroA', 'MCU', 8, 3, 38, {move: 'arc', lead: 0.25, dur: 1.1, push: 1.04}),
    K(T('intro', 'grocer'), ['heroA', 'heroB'], 'MCU', -6, 4, 40, {move: 'arc', lead: 0.2, dur: 1.2, push: 1.03})]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
