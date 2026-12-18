// 06_sun camera v14 (REAL CUT): 19 segments timed to the voice (timeline.ts). Every key is an explicit camera path (filmy, slow,
// few cuts): crane down to the bench, ride the last sunlight from the dead Sun to the Earth, tilt from the noon Sun into the stars,
// orbit diagram where the gravity string snaps. Wide 16:9 -> no Shorts safe area.
import {K, SAFE_DEFAULT, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import type {V3} from '../../engine/core/clock';
import {BENCH, SPACE_P, ORBIT_P, orbEarth, spAt, SP_MOON_W} from './layout';
import {SHOT_REAL as R, sS, sE, wS} from './timeline';
SAFE_DEFAULT.on = false;
export const PROPS: Props = {earth: [SPACE_P, 1.0], bench: [[BENCH[0], 0.62, BENCH[2]], [0.95, 0.62, 0.4]], street: [[22, 3.4, 40], [6, 3, 2]], sky: [[31.78, 30.69, 49.01], 3],
  orbit: [ORBIT_P, 4], sandwich: [[0.42, 0.92, 7.45], 0.16]};
type Ease = 'io' | 'lin' | 'out' | 'in';
/** one camera path from `at` to the next key: positions + look-at points (Catmull-Rom), eased; hard cut in */
const PK = (at: number, sub: string | string[], p: V3[], l: V3[], fov = 40, ease: Ease = 'io', fov1?: number) =>
  K(at, sub, 'WS', 0, 0, fov, {path: {p, l, ease}, fov1, safe: false, smooth: 0, lead: 0, dur: 0.03});
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const RAY_H: V3 = [0, 1.02, 7.32], RAY_C: V3 = [0.02, 0.92, 7.35], HANDS: V3 = [0.12, 0.8, 7.62];
const SKY_C: V3 = [3.2, 1.6, 5.0], SKY_C2: V3 = [3.18, 1.6, 5.03], SKY_L: V3[] = [[35.6, 9.43, 54.89], [34.28, 20.14, 52.86], [24.21, 47.56, 37.35]];
const E0 = SPACE_P;
const SNAP = wS(31, 3);
const oe = (t: number) => orbEarth(t, t > SNAP + 1 ? SNAP : undefined);
export const TAKES: Take[] = [
  {name: 'park', why: 'P01 noon: crane down from above the street onto Ray eating his sandwich on the bench', keys: [
    PK(0, ['ray', 'prop:bench'], [[11, 6.5, 17.5], [6.6, 3.1, 13.2], [3.2, 1.35, 10.3]], [[-1, 1.4, 6.2], [0, 1.0, 7.0], RAY_C], 40, 'out')]},
  {name: 'space', why: 'P01 "the Sun switches off": behind the Sun, the Earth a dot at the end of its light; the Sun goes out, the light keeps flowing', keys: [
    PK(R.space, 'prop:earth', [spAt(124, 7, -5.5), spAt(119, 6, -5), spAt(108, 4, -3.5)], [spAt(95), spAt(75), spAt(30)], 34, 'io')]},
  {name: 'park2', why: 'P01-P02 "why is the sky still blue?": over Ray\'s shoulder, then up to the Sun still shining in the sky', keys: [
    PK(R.park2, 'ray', [[1.0, 1.12, 5.75], [1.35, 1.18, 5.7]], [RAY_H, [0.2, 1.22, 8.8]], 44, 'in'),
    PK(R.park2 + 2.6, 'prop:sky', [[1.35, 1.18, 5.7], [2.0, 1.3, 5.5], [2.6, 1.45, 5.25]], [[0.2, 1.22, 8.8], [8, 5, 20], SKY_L[1]], 44, 'out')]},
  {name: 'space2', why: 'P02 "sunlight takes 8 min 20 s": ride with the last light from the dead Sun to the Earth', keys: [
    PK(R.space2, 'prop:earth', [spAt(90, 4.5, -3), spAt(52, 3.6, -2.2), spAt(9.5, 2.1, -1.2)], [spAt(40), spAt(0), spAt(0)], 36, 'io')]},
  {name: 'orbit', why: 'P03 gravity: the orbit diagram, the Earth keeps circling an empty point; light + gravity ring on its way', keys: [
    PK(R.orbit, 'prop:orbit', [add(ORBIT_P, [10, 38, 50]), add(ORBIT_P, [9, 22, 30]), add(oe(sE(12)), [7, 5, 10])], [add(ORBIT_P, [2, 0, -8]), add(ORBIT_P, [4, 0, -14]), oe(sE(12))], 42, 'io')]},
  {name: 'park3', why: 'P04 countdown 8:20 -> 0:00: push in on Ray eating, then tilt up to the noon Sun; it is switched off on zero (cut)', keys: [
    PK(R.park3, 'ray', [[2.07, 1.16, 10.3], [1.78, 1.22, 9.94], [1.61, 1.28, 9.24]], [RAY_C, RAY_C, [0.8, 1.4, 8.4]], 40, 'in'),
    PK(sS(15) - 0.6, 'prop:sky', [[1.61, 1.28, 9.24], [2.9, 1.4, 8.2], SKY_C], [[0.8, 1.4, 8.4], [6, 5, 14], SKY_L[1]], 40, 'out')]},
  {name: 'dark', why: 'P05 blackout: same tilt into a black sky full of stars over the lit city, pan across the sky: no Moon', keys: [
    PK(R.dark, 'prop:sky', [SKY_C, SKY_C2, [3.0, 1.7, 5.2], [2.9, 1.75, 5.3]], [SKY_L[1], SKY_L[2], [-6, 22, 62], [-48, 34, 44]], 50, 'io', 46)]},
  {name: 'space3', why: 'P06 the Moon was only a mirror: the dark Moon, then the Earth\'s night side in total darkness', keys: [
    PK(R.space3, 'prop:earth', [add(SP_MOON_W, [1.6, 0.6, 2.1]), add(SP_MOON_W, [2.6, 1.0, 4.0]), spAt(-4.8, 1.6, -1.3)], [SP_MOON_W, add(SP_MOON_W, [3, 1, 2]), E0], 34, 'io')]},
  {name: 'streetN', why: 'P07 what people do: lamps flicker on, headlights, phones, a plane; tilt up to the sky', keys: [
    PK(R.streetN, 'prop:street', [[1.4, 2.3, 5.3], [4.2, 2.8, 5.2], [5.6, 3.1, 5.6]], [[22, 7.0, 40], [24, 8.6, 40], [30, 30, 50]], 48, 'io')]},
  {name: 'orbit2', why: 'P08-P09 the string is cut: the Earth leaves on a straight line; twist: it stays on its path (close)', keys: [
    PK(R.orbit2, 'prop:orbit', [add(ORBIT_P, [-6, 26, 24]), add(oe(SNAP), [6, 9, 15])], [add(ORBIT_P, [-6, 0, -14]), oe(SNAP)], 42, 'io'),
    PK(SNAP + 1.2, 'prop:orbit', [add(oe(SNAP + 1.2), [6, 8, 14]), add(oe(sS(33)), [7, 6, 12])], [oe(SNAP + 1.2), oe(sS(33))], 42, 'io'),
    PK(sS(34) - 0.3, 'prop:orbit', [add(oe(sS(34)), [7, 6, 12]), add(oe(sS(35)), [3.4, 2.0, 5.2]), add(oe(R.dark2), [2.4, 1.5, 4.2])], [oe(sS(34)), oe(sS(35) + 0.5), oe(R.dark2)], 42, 'io', 36)]},
  {name: 'dark2', why: 'P10 nothing to feel: Ray alone under the lamp at noon-midnight, a slow, quiet push in', keys: [
    PK(R.dark2, ['ray', 'prop:bench'], [[2.0, 1.25, 11.4], [1.6, 1.17, 10.5], [1.34, 1.1, 9.6]], [RAY_C, RAY_C, RAY_C], 38, 'io')]},
  {name: 'space4', why: 'P11 the Earth keeps its heat: night side with city lights, slow arc', keys: [
    PK(R.space4, 'prop:earth', [spAt(-3.9, -2.2, -0.6), spAt(-4.3, 0, -1.2), spAt(-3.9, 2.2, -1.6)], [E0, E0, E0], 34, 'lin')]},
  {name: 'streetN2', why: 'P12 solar power: crane up from the street over the rooftops (dead solar panels), lights blink, up to the sky', keys: [
    PK(R.streetN2, 'prop:street', [[2.0, 2.2, 6.0], [3.5, 8.5, 8.0], [5.5, 22, 12], [6.2, 24, 12.6]], [[20, 6, 40], [20, 12, 40], [24, 15, 42], [22, 60, 72]], 48, 'io')]},
  {name: 'space5', why: 'P13 the Sun is already back: it relights; ride back to the Earth, still dark, the new light on its way', keys: [
    PK(R.space5, 'prop:earth', [spAt(123, 6.5, -5), spAt(117, 9, -4.5), spAt(62, 5, -2.2), spAt(-6.2, 2.0, -1.6)], [spAt(95), spAt(88), spAt(28), E0], 34, 'io')]},
  {name: 'dark3', why: 'P14 countdown to the light: looking up at the stars where the Sun will be', keys: [
    PK(R.dark3, 'prop:sky', [SKY_C2, SKY_C], [SKY_L[2], SKY_L[1]], 46, 'io')]},
  {name: 'park4', why: 'P14 the sky blazes again (same frame as the stars), the camera comes down to Ray and pushes in: what does he understand?', keys: [
    PK(R.park4, 'prop:sky', [SKY_C, SKY_C2, [3.1, 1.7, 5.4]], [SKY_L[1], SKY_L[1], [20, 8, 40]], 44, 'in'),
    PK(R.park4 + 3.4, 'ray', [[2.62, 1.52, 10.84], [1.68, 1.34, 10.22], [1.13, 1.08, 9.53]], [[0.8, 1.45, 7.4], RAY_C, RAY_H], 42, 'out', 38)]},
  {name: 'space6', why: 'P15 every sunrise is a message from 8 minutes ago: the light reaches the Earth, sunrise over the limb', keys: [
    PK(R.space6, 'prop:earth', [spAt(-2.7, 1.9, 0.2), spAt(-2.5, 2.2, -0.5)], [spAt(8, -0.6, -0.4), spAt(10, -0.4, -0.6)], 40, 'io')]},
  {name: 'park5', why: 'P15 the sky is blue, the sandwich is cold, he looks at the Sun: close on the hands, his face, crane up', keys: [
    PK(R.park5, 'prop:sandwich', [[0.9, 1.0, 8.75], [1.2, 1.1, 9.2]], [[0.42, 0.92, 7.45], [0.1, 0.97, 7.4]], 36, 'in'),
    PK(R.park5 + 2.6, 'ray', [[1.2, 1.1, 9.2], [2.0, 1.7, 10.6], [3.4, 3.6, 13.4]], [[0.1, 0.97, 7.4], RAY_C, [0, 1.0, 7.0]], 36, 'out', 42)]},
  {name: 'space7', why: 'P16 if it never came back: the Sun fades out for good, the Earth goes dark, slow push in, fade to black', keys: [
    PK(R.space7, 'prop:earth', [add(E0, [3.0, 0.9, 6.2]), add(E0, [2.2, 0.7, 4.6])], [spAt(32), spAt(6)], 32, 'lin')]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [{t: R.park4, a: 0.75}];
