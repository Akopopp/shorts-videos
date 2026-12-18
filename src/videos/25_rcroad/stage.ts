// 25_rcroad staging: the cars (traffic.ts) + RC's two characters, placed and acted from the RC frames (Dec 15):
//   ZAIN = RC's yellow-shirt driver of the red car. POV 5.0-7.0: out of the driver door, stands by the red car's left rear corner
//     holding his neck, then limps a step toward the yellow line. Shoulder 7.0-10.4: sits on the road against the red car's
//     right rear corner, wailing with squeezed eyes and a sweat drop, sneaking a smug look in between (7.3-7.6, 9.7).
//   CHOTU = RC's green-vest guy with orange hair and glasses (the SUV driver): stands left of Zain, talks, then holds a red box.
// Positions are red-car-local (x along the car, + = ahead; z across, + = outer lanes), measured by casting the RC feet / seat
// pixels onto the road through the fitted cameras (frames 200 and 262).
import {AGENT_AT} from './office';
import {ZAIN_POOL} from './pool';
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {seq, type PersonP, type PerfKey} from '../../engine/chars/rig';
import {LOOKS} from '../../engine/chars/cp_core';
import {LOOK_LIGHT, LOOK_FOG} from '../../engine/look/look';
import {SIT_LEGS} from '../../engine/chars/solve25';
import {applyKitFeel} from '../../engine/kit/kit';
import {wear} from '../../engine/kit/cast20';
import {traffic, shRedDx} from './traffic';
import {BED_TOP} from './props';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: any[]; extra: string[]; cars: any[]; meters: any[]; things: any; clock: number; nStoryCars: number};
applyKitFeel();
// RC's two figures stand ~1.28 m (head top) next to the cars: measured by casting RC feet / head pixels through the fitted
// cameras (POV f168: 1.29 m, shoulder f262: 1.27 m, f300: 1.20 m). Our cast stands 2.0 m (zain) / 1.64 m (chotu) -> scale here.
/** RC's two road guys, in his engine's zain / chotu rigs with RC's colours: ZAIN = yellow shirt, brown side-part hair;
 *  CHOTU = green shirt, brown hair, no glasses */
// RC 13-14.4: the doctor by the bed wears a white coat and has grey hair
export const DOC = wear('hakeem', 'rcdoc', {hairStyle: 'shag', outfit: 'labcoat', main: '#f6f6f4', second: '#e9eef2', accent: '#9aa7b4', pants: '#4a4f5c', hair: '#cdcac4'});
// RC 21.6: a kid at the wheel of the white car; RC 24-28: the buddy driving the black truck beside Chotu
export const KID = wear('chotu', 'rckid', {hairStyle: 'kid', outfit: 'kid', main: '#3a7bd5', second: '#f4ead6', accent: '#2a4f90', pants: '#3b3f52', hair: '#3a2414'});
export const BUDDY = wear('bilal', 'rcbuddy', {hairStyle: 'quiff', outfit: 'jacket', glasses: false, main: '#b8322a', second: '#f4ead6', accent: '#3a3a3a', pants: '#2e3240', hair: '#2a1d14'});
// RC 38.7-43.7: the ranger (grey uniform, campaign hat); RC 43.7+: the wagon's driver in a maroon sweater
export const RANGER = wear('bilal', 'rcranger', {hairStyle: 'part', outfit: 'police', glasses: false, main: '#8e908a', second: '#d6d6cf', accent: '#4a4c48', pants: '#55574f', hair: '#3a2a1c', hat: 'cowboy', hatCol: '#6e5232'});
export const DRIVER = wear('bilal', 'rcdriver', {hairStyle: 'shag', outfit: 'sweater', glasses: false, main: '#6a1e2c', second: '#f4ead6', accent: '#3a1a20', pants: '#2e3240', hair: '#4a2c1a'});
export const ZAIN = wear('zain', 'rcroad', {hairStyle: 'part', outfit: 'sweater', main: '#f7d634', second: '#f4ead6', accent: '#3a3a3a', pants: '#3a4258', hair: '#5a321a'});
export const CHOTU = wear('chotu', 'rcroad', {hairStyle: 'shag', outfit: 'sweater', main: '#45a63a', second: '#f4ead6', accent: '#2c6a24', pants: '#3b3f52', hair: '#7a4a24'});
// Dec 16 measured on RC 7.4 (f222): RC heads match ours in pixels but RC bodies are ~1.2x taller and wider -> bigger body, smaller headK
(LOOKS as any)[ZAIN].scale = 0.76; (LOOKS as any)[KID].scale = 0.6; (LOOKS as any)[KID].headK = 1.25; (LOOKS as any)[BUDDY].scale = 0.74; (LOOKS as any)[BUDDY].headK = 1.2; (LOOKS as any)[DOC].scale = 0.74; (LOOKS as any)[RANGER].scale = 0.78; (LOOKS as any)[RANGER].headK = 1.2; (LOOKS as any)[DRIVER].scale = 0.76; (LOOKS as any)[DRIVER].headK = 1.25; (LOOKS as any)[DOC].headK = 1.2; (LOOKS as any)[CHOTU].scale = 0.76;
// RC draws both with very big heads (head ~40 % of the standing height, ~1.6x our rig's)
(LOOKS as any)[ZAIN].headK = 1.2; (LOOKS as any)[CHOTU].headK = 1.25;
/** suburb cast (RC 10.4-16.2): the insurance man (black suit, slick black hair) and the doctor, both about Zain's size */
export const AGENT = wear('bilal', 'agent', {outfit: 'suit', glasses: false, main: '#1d1e26', second: '#f4f2ec', accent: '#c0141c', pants: '#1d1e26', hairStyle: 'slick'});
(LOOKS as any)[AGENT].scale = 0.72;
/** RC 32.4-36.7: in the office close-ups RC draws the agent much bigger against his desk */
export const AGENT_OFF = wear('bilal', 'agentoff', {outfit: 'suit', glasses: false, main: '#1d1e26', second: '#f4f2ec', accent: '#c0141c', pants: '#1d1e26', hairStyle: 'part', hair: '#15151a'}); (LOOKS as any)[AGENT_OFF].scale = 0.82; (LOOKS as any).hakeem.scale = 0.64;
// Dec 16: RC's cast has no mustaches; the zain base carries one and it sat under the mouth in close-ups (pool 37 s)
for (const w of [ZAIN, CHOTU, KID, BUDDY, DOC, RANGER, DRIVER, AGENT_OFF, 'hakeem']) (LOOKS as any)[w].mustache = false;
/** RC 28.25-32.4 the money hill in front of the garage (suburb world): ~1.9 m inside the door, sloping out to the driveway's end */
/** the 'indoor' slot is RC's night: the vault close-up keeps the rig set.tsx gives it, the 29.5-32.4 street view goes darker
 *  and bluer (RC: deep blue sky, silhouette trees, the yard lit warm from the house) */
let NIGHT0: any = null, FOG0: any = null;
function nightRig(t: number) {
  NIGHT0 ??= {...LOOK_LIGHT.indoor}; FOG0 ??= {...LOOK_FOG.indoor};
  const drive = t >= 29.5 && t < 32.4;
  LOOK_LIGHT.indoor = drive ? {...NIGHT0, sun: '#c8c4f0', sunI: 0.75, sunOff: [6, 10, 4], skyFill: '#2a3c9c', groundFill: '#2a2a50', hemiI: 0.55, amb: '#30388a', ambI: 0.18, rimI: 0.2, bounceI: 0.05} : NIGHT0;
  LOOK_FOG.indoor = drive ? {color: '#101c66', near: 14, far: 90} : FOG0;
}
export const PILE_T0 = 28.2, PILE_SRC: V3 = [3.7, 1.0, 0.6], PILE_BOX: [number, number, number, number] = [-1.0, 7.0, -1.5, 7.4];
/** RC f849-f884: a wall of bundles fills the door, then a mound falls off toward the camera (2 m at the door, ~0.4 m where Zain
 *  stands at z 4, gone by z 7) and narrows to the right so the concrete shows there */
export const PILE_H = (x: number, z: number) => { const lump = 0.07 * Math.sin(x * 3.1) * Math.sin(z * 2.7);
  if (z < 1.2) { const w = Math.max(0, 1 - ((x - 3.7) / 2.7) ** 2) ** 0.5; return x > 1.15 && x < 6.25 ? 2.0 * Math.max(0.7, w) + lump : 0; }
  const s = Math.min(1, (z - 1.2) / 6.0), cx = 2.9 - 1.8 * s, hw = 3.3 - 2.6 * s, w = Math.max(0, 1 - ((x - cx) / hw) ** 2) ** 0.5;
  return Math.max(0, (2.1 * (1 - s) ** 2.6 + lump) * w); };
/** RC 29.5-32.4 street view: the money has slumped out of the door into a ~1.3 m bank along the garage front, fanning out
 *  over the driveway toward the street */
export const SPILL_BOX: [number, number, number, number] = [0.0, 7.9, 0.6, 5.2];
/** RC 29.5-32.4 (frame-fit Dec 15 on f888/f940): a ~1.1 m bank along the garage front, ~1.4 m deep under the door and ending
 *  short of Zain at x 7.4, widening near the house corner into a tongue that runs out toward the street (seen after the pan) */
export const SPILL_H = (x: number, z: number) => { const D = 1.85 + 0.35 * Math.min(1, Math.max(0, (4.6 - x) / 3.4)) + 0.12 * Math.sin(x * 1.7), s = (z - 0.6) / D,
    wx = Math.min(1, Math.max(0, (x - 0.35) / 0.6), Math.max(0, (7.5 - x) / 1.0));
  if (s >= 1 || s < 0) return 0; return Math.max(0, (1.25 * (1 - s) ** 1.1 + 0.06 * Math.sin(x * 3.1) * Math.sin(z * 2.7)) * wx); };
const pileGrow = (t: number) => sm(PILE_T0, PILE_T0 + 0.35, t);
/** suburb positions (world = suburb.tsx): bed on the lawn left of the driveway, head toward the house */
export const BED = {p: [-0.25, 0, 10.55] as V3, ry: 0.08};
const bedAt = (lx: number, lz: number): [number, number] => { const c = Math.cos(BED.ry), s = Math.sin(BED.ry); return [BED.p[0] + lx * c + lz * s, BED.p[2] - lx * s + lz * c]; };
// RC's Zain sits ON the road with his legs stretched out (not on a chair): long, nearly straight legs; the figure is lowered by
// its seat height (SIT_DROP) so the hips touch the asphalt
SIT_LEGS.L = [1.4, -0.1, 0, 0]; SIT_LEGS.R = [1.42, -0.25, 0, 0];
const SIT_DROP = 0.06;
/** RC positions, red-car-local: chotu feet / zain seat at f262 + f300 (ray casts); zain's POV walk at f168 / f185 / f200 */
export const SPOT = {chotu: [-3.74, 1.55] as [number, number], zain: [-2.45, 1.25] as [number, number]};
const kp = (ks: [number, number][], x: number) => { if (x <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (x <= ks[i][0]) { const a = ks[i - 1], b = ks[i]; return a[1] + (b[1] - a[1]) * sm(a[0], b[0], x); } return ks[ks.length - 1][1]; };
export type {V3};
const P_ = (o: Record<string, unknown>) => o as unknown as PersonP;
const cl = (x: number) => Math.max(0, Math.min(1, x));
const sm = (a: number, b: number, x: number) => { const u = cl((x - a) / (b - a)); return u * u * (3 - 2 * u); };
type E = Partial<PerfKey>;
const k = (f: number, o: E): PerfKey => ({f, tr: 2, ease: 'snap', ...o});
// faces
const WAIL: E = {lean: 0.2, es: 1, uL: 1, uR: 1, dL: 0.55, dR: 0.55, brow: -1, mouth: 'scream', vis: 'A'};
const WAIL2: E = {lean: 0.2, es: 1, uL: 1, uR: 1, dL: 0.55, dR: 0.55, brow: -1, mouth: 'scream', vis: 'O'};
const PAIN: E = {es: 1, uL: 0.85, uR: 0.85, dL: 0.4, dR: 0.4, brow: -1, mouth: 'wavy', vis: 'M'};
const SMUG: E = {lean: 0.2, es: 1, uL: 0.45, uR: 0.45, dL: 0, dR: 0, brow: 0.3, mouth: 'smirk', vis: 'M'};
const PEEK: E = {lean: 0.2, es: 1, uL: 1, uR: 0.35, dL: 0.55, dR: 0, brow: 0, mouth: 'scream', vis: 'E'};
const TALK: E = {es: 1, uL: 0.1, uR: 0.1, dL: 0, dR: 0, brow: -0.6, mouth: 'grin', vis: 'A'};
const TALKC: E = {mouth: 'line', vis: 'M'};
// RC 7.0-7.6: Chotu asks, puzzled: brows up, small round mouth
const ASK: E = {es: 1.1, uL: 0, uR: 0, dL: 0, dR: 0, brow: 0.75, mouth: 'o', vis: 'O'};
const ASKC: E = {es: 1.1, uL: 0, uR: 0, dL: 0, dR: 0, brow: 0.6, mouth: 'line', vis: 'M'};
const MAD: E = {turn: 0, look: 0, es: 1, uL: 0.3, uR: 0.3, dL: 0.1, dR: 0.1, tL: 0.35, tR: 0.35, brow: -1, mouth: 'line', mt: -0.4, vis: 'M'};
const MADT: E = {turn: 0, look: 0, es: 1, uL: 0.3, uR: 0.3, dL: 0.1, dR: 0.1, tL: 0.35, tR: 0.35, brow: -1, mouth: 'o', mt: -0.4, vis: 'A'};
const TIRT: E = {es: 1, uL: 0.5, uR: 0.5, mouth: 'o', vis: 'O'};
const TIRC: E = {es: 1, uL: 0.5, uR: 0.5, mouth: 'line', vis: 'M'};
const STERN: E = {turn: 0, look: 0, es: 1, uL: 0.48, uR: 0.48, dL: 0, dR: 0, brow: -0.35, mouth: 'line', mt: -0.15, vis: 'M'};
const STERNS: E = {turn: 0, look: 0, es: 1, uL: 0.6, uR: 0.6, dL: 0.15, dR: 0.15, brow: -0.6, mouth: 'line', mt: -0.25, vis: 'M'};
const FLAT: E = {es: 1, uL: 0.35, uR: 0.35, dL: 0, dR: 0, brow: -0.3, mouth: 'line', vis: 'M'};
const WORRY: E = {es: 1.15, uL: 0, uR: 0, dL: 0, dR: 0, brow: 0.8, mouth: 'wavy', vis: 'M'};
// Zain: POV 150-209 pain (mouth working), shoulder 210-312 wail / smug peeks (RC frames)
const ZAIN_PERF: PerfKey[] = [k(150, PAIN), k(160, {mouth: 'grit'}), k(170, {mouth: 'wavy'}), k(182, {mouth: 'grit'}), k(194, {mouth: 'wavy'}),
  k(210, WAIL), k(214, WAIL2), k(218, SMUG), k(233, WAIL), k(238, WAIL2), k(244, WAIL), k(252, WAIL2), k(258, WAIL), k(266, WAIL2), k(274, WAIL),
  k(282, WAIL2), k(288, WAIL), k(292, PEEK), k(298, WAIL), k(306, WAIL2)];
// Chotu: talks at Zain 210-236, looks down at the box, then holds it, worried; talks again at 300
const CHOTU_PERF: PerfKey[] = [k(210, ASKC), k(214, ASK), k(217, ASKC), k(220, ASK), k(224, ASKC), k(227, ASK), k(231, ASKC), k(236, FLAT),
  k(246, WORRY), k(300, TALK), k(303, TALKC), k(306, TALK)];
/** red-car-local -> world (after the hit the red car stands square to the road) */
const at = (red: {p: number[]}, lx: number, lz: number): V3 => [red.p[0] + lx, 0, red.p[2] + lz];
/** the red box Chotu carries (set.tsx draws it): on the road 7.75-8.15 s, then held at his chest */
export const BOX = {ground: [-3.3, 1.4] as [number, number], pick: 244};
export function stage(f: number): Stage {
  // RC: Zain wears black sunglasses from 'the next week' (16.2) through the rich-life montage
  (LOOKS as any)[ZAIN].shades = f / 30 >= 16.2 && f / 30 < 36.7;
  // Dec 16: in the wide suburb (10.4-13) and night street (29.5-32.4) shots RC's Zain stands about car-roof high: smaller body there
  { const tt = f / 30; (LOOKS as any)[ZAIN].scale = (tt >= 10.4 && tt < 13) || (tt >= 29.5 && tt < 32.4) ? 0.57 : tt >= 36.7 && tt < 38.7 ? 1.0 : 0.76; } (LOOKS as any)[DRIVER].scale = 0.76; // Dec 16: adult size again (0.6 read as a small child)
  nightRig(f / 30);
  const t = f / 30, poses = traffic(t), red0 = poses.find((p) => p.id === 'red') ?? {id: 'red', p: [0, 0, 0] as V3, yaw: 0}, P: PersonP[] = [];
  const red = {...red0, p: [red0.p[0] - shRedDx(t), red0.p[1], red0.p[2]] as V3};
  if (t >= 4.95 && t < 7.0) {
    // POV: steps out of the driver door (5.0), holds his neck by the left rear corner, limps a step toward the yellow line (6.1-6.8)
    const w = sm(6.0, 6.9, t);
    const p = at(red, kp([[150, -0.55], [168, -1.59], [185, -3.45], [200, -3.35]], f), kp([[150, -1.0], [168, -1.06], [185, -1.23], [200, -1.25]], f));
    P.push(P_({who: ZAIN, p, faceCam: 0.25 - 0.35 * w, ...seq(f, [[148, 'walk', 'worried'], [160, 'scratch', 'sad'], [183, 'tiredWalk', 'sad'], [205, 'scratch', 'sad']] as never, 5),
      pace: 0.45, perf: ZAIN_PERF, sweat: true, seed: 3}));
  } else if (t >= 7.0 && t < 10.4) {
    P.push(P_({who: ZAIN, p: [red.p[0] + SPOT.zain[0], -SIT_DROP, red.p[2] + SPOT.zain[1]], faceCam: -0.15, sit: true, ...seq(f, [[210, 'scratch', 'sad'], [218, 'idle', 'smug'], [233, 'scratch', 'sad']] as never, 4),
      perf: ZAIN_PERF, sweat: true, seed: 3}));
    P.push(P_({who: CHOTU, p: at(red, SPOT.chotu[0], SPOT.chotu[1]), faceCam: -0.3, ...seq(f, [[210, 'talk', 'worried'], [219, 'point', 'worried'], [232, 'idle', 'sad'], [BOX.pick, 'clutch', 'worried'], [300, 'clutch', 'worried']] as never, 4),
      perf: CHOTU_PERF, gaze: f < 240 ? at(red, SPOT.zain[0], SPOT.zain[1]).map((v, i) => i === 1 ? 0.45 : v) as V3 : 'cam', seed: 7}));
  }
  const sub: Record<string, unknown> = {};
  if (t >= 10.4 && t < 13.0) {
    // house: Zain stands by the parked car looking pleased; the insurance man walks in (RC 11.9) and holds up the PAID stamp (12.3-12.9)
    P.push(P_({who: ZAIN, p: [-2.6, 0, 8.6], faceCam: 0.7, ...seq(f, [[312, 'idle', 'smug'], [350, 'proud', 'smug']] as never, 4), perf: [k(312, SMUG)], seed: 3}));
    if (f >= 330) { const w = sm(330, 347, f), ap: V3 = [1.6 - 2.85 * w, 0, 10.6 - 1.0 * w]; sub.agent = ap; sub.stamp = f >= 345;
      P.push(P_({who: AGENT, p: ap, faceCam: f < 347 ? -0.2 : 0.4, ...seq(f, [[330, 'walk', 'happy'], [347, 'present', 'smug']] as never, 4), pace: 0.8, perf: [k(330, SMUG)], seed: 11})); }
  } else if (t >= 13.0 && t < 16.2) {
    // yard: doctor left of the bed, Zain sits up in bed, the insurance man holds out the open case of cash (RC 14.0-15.2);
    // money: the bed erupts into a hill of bills and Zain rises on top of it, laughing (RC 15.33-16.2)
    const [zx, zz] = bedAt(0, -0.45), rise = sm(15.3, 15.75, t);
    if (t < 14.4) P.push(P_({who: DOC, p: [-1.0, 0, 10.6], faceCam: 0.5, ...seq(f, [[390, 'talk', 'happy'], [410, 'nod', 'happy']] as never, 4), perf: [k(390, TALK), k(396, TALKC), k(402, TALK), k(408, FLAT)], seed: 13}));
    P.push(P_({who: ZAIN, p: [zx, BED_TOP - SIT_DROP + rise * 0.95, zz], faceCam: 0.9, sit: t < 15.4, ...seq(f, t < 15.4 ? [[390, 'idle', 'happy'], [430, 'offer', 'happy']] as never : [[465, 'cheer', 'happy']] as never, 4),
      perf: [k(390, SMUG), k(440, {mouth: 'grin', vis: 'A'}), k(465, {es: 1, uL: 1, uR: 1, dL: 0.6, dR: 0.6, brow: 0.6, mouth: 'grin', vis: 'A'})], seed: 3}));
    // RC 15.0: Zain takes the open case and holds it up over the bed
    const ap: V3 = t < 15.22 ? [0.77, 0, 9.52] : [0.95, 0, 10.2]; sub.agent = ap; sub.case = f < 450; if (f >= 450 && f < 465) sub.zcase = [zx, BED_TOP + 0.55, zz];
    P.push(P_({who: AGENT, p: ap, faceCam: 0.35, ...seq(f, t < 15.22 ? [[390, 'caseHold', 'smug']] as never : [[460, 'idle', 'smug']] as never, 4), perf: [k(390, SMUG)], seed: 11}));
  }
  // RC 27.7-29.5 vault: Zain in sunglasses by the closed garage door (28.17), then on top of the money hill, arms up (28.67-29.47)
  if (t >= 27.7 && t < 29.5) {
    // RC 28.67: mid-jump on the front of the hill (bigger, nearer); 29.47 higher up it, waving
    const on = sm(28.25, 28.55, t), up = sm(28.6, 29.4, t), zx = 2.72 + 0.74 * on, zz = 4.78 - 0.78 * on, zp: V3 = [zx, PILE_H(zx, zz) * pileGrow(t) * on + 0.12 * Math.max(0, Math.sin((t - 28.55) * 9)) * on * (1 - up), zz];
    P.push(P_({who: ZAIN, p: zp, faceCam: 0.6, ...seq(f, [[831, 'walk', 'smug'], [850, 'present', 'happy']] as never, 4),
      perf: [k(831, SMUG), k(858, {es: 1, uL: 0.45, uR: 0.45, dL: 0, dR: 0, brow: 0.3, mouth: 'grin', vis: 'A'})], seed: 3}));
  }
  // RC 29.5-32.4: Zain at the end of the money bank (29.6), at the lime car's near door (29.8-30.3), in its right seat for the
  // drive and the hit, then out by the bent nose (31.2-32.4)
  if (t >= 29.5 && t < 32.4) { const c = poses.find((q) => q.id === 'lambo');
    if (t < 29.75) P.push(P_({who: ZAIN, p: [7.4, 0, 2.3], faceCam: 0.15, ...seq(f, [[885, 'idle', 'happy']] as never, 4), perf: [k(885, SMUG)], seed: 3}));
    else if (t < 30.3 || !c) P.push(P_({who: ZAIN, p: [7.8, 0, 2.7], faceCam: 0.55, ...seq(f, [[893, 'idle', 'happy'], [899, 'point', 'happy']] as never, 4), perf: [k(893, SMUG)], seed: 3}));
    else if (t < 31.15) { const y = c.yaw, lx = -0.35, lz = 0.36, cs = Math.cos(y), sn = Math.sin(y);
      P.push(P_({who: ZAIN, p: [c.p[0] + lx * cs + lz * sn, 0.4 - SIT_DROP, c.p[2] - lx * sn + lz * cs], faceCam: 0.3, sit: true, ...seq(f, [[909, 'idle', 'happy']] as never, 4), perf: [k(909, SMUG), k(925, WORRY)], seed: 3})); }
    else P.push(P_({who: ZAIN, p: [7.9, 0, c.p[2] + 0.9], faceCam: 0.7, ...seq(f, [[935, 'idle', 'sad']] as never, 4), perf: [k(935, WORRY)], seed: 3}));
  }
  // RC 32.4-36.7 office: the insurance man in his big chair, smug and still for the push-in, the handset up to his ear from ~33.9, calm and smug; he speaks from 34.3 ('Sir, this is your fifth neck injury this year')
  // RC 36.7-38.7 pool: Zain chest-deep by the duck, phone at his ear, complaining about his neck
  if (t >= 36.7 && t < 38.7) P.push(P_({who: ZAIN, p: ZAIN_POOL, faceCam: 0.1, ...seq(f, [[1101, 'phoneHi', 'neutral']] as never, 4), perf: [k(1101, TIRC), k(1106, TIRT), k(1112, TIRC), k(1118, TIRT), k(1124, TIRC), k(1132, TIRT), k(1140, TIRC)], sweat: true, seed: 3}));
  // RC 38.7-43.7 yard2: Zain by the lime car's open door beside the ranger; Chotu (glasses) comes to count the money with them
  if (t >= 38.7 && t < 43.7) {
    P.push(P_({who: ZAIN, p: [5.7, 0, 6.75], faceCam: 0.15, ...seq(f, [[1161, 'idle', 'worried']] as never, 4), perf: [k(1161, ASK), k(1168, ASKC), k(1174, ASK), k(1180, ASKC), k(1186, PAIN), k(1196, ASK)], seed: 3}));
    P.push(P_({who: RANGER, p: [6.37, 0, 6.4], faceCam: 0.05, ...seq(f, [[1161, 'idle', 'neutral']] as never, 4), perf: [k(1161, STERN), k(1186, STERNS)], seed: 41}));
    if (t >= 40.2) P.push(P_({who: CHOTU, p: [4.47, 0, 8.98], faceCam: 0, ...seq(f, [[1182, 'idle', 'worried']] as never, 4), perf: [k(1182, WORRY)], seed: 7}));
  }
  if (t >= 32.4 && t < 36.7) P.push(P_({who: AGENT_OFF, p: [AGENT_AT[0], AGENT_AT[1] + 0.2 - SIT_DROP, AGENT_AT[2]], faceCam: 0.1, sit: true, ...seq(f, [[972, 'idle', 'happy'], [1018, 'phone', 'neutral']] as never, 4),
    perf: [k(972, SMUG), k(1024, SMUG), k(1028, FLAT), k(1031, FLAT), k(1034, MADT), k(1040, MAD), k(1046, MADT), k(1052, MAD), k(1058, MADT), k(1064, MAD), k(1072, MADT), k(1080, MAD), k(1088, MADT), k(1096, SMUG)], seed: 11}));
  // 16.2-27.7 the drivers sit in their cars (RC: Zain smug behind the wheel of the red car, a worried driver in the teal car)
  if (t < 4.95 || (t >= 16.2 && t < 27.7) || t >= 43.7) {
    const seat = (id: string, who: string, perf: PerfKey[], fc: number, seed: number, mood = 'happy') => { const c = poses.find((q) => q.id === id); if (!c) return;
      const y = c.yaw ?? 0, lx = id === 'teal' ? 0.3 : id === 'wagon' ? 0.25 : -0.2, lz = -0.38, lift = id === 'teal' ? -0.3 : id === 'red' || id === 'whip' ? -0.2 : id === 'suv' ? 0.18 : id === 'black' ? 0.15 : id === 'silver' ? -0.15 : id === 'white2' ? 0.08 : id === 'wagon' ? -0.2 : 0, cs = Math.cos(y), sn = Math.sin(y);
      const px = c.p[0] + lx * cs + lz * sn, pz = c.p[2] - lx * sn + lz * cs, WY = 0.95, sc = WY / 0.65;
      // Dec 16: the wagon driver's fists on the wheel (grip IK: wheel ~0.4 m ahead along the car, bar across it)
      const hold = who === DRIVER ? {p: [px + 0.4 * cs + 0.3 * sc * 0, 0, pz - 0.4 * sn] as V3, ry: y, sc} : undefined;
      P.push(P_({who, p: [px, 0.58 + lift - SIT_DROP + (c.p[1] ?? 0), pz], faceCam: fc, sit: true, ...seq(f, [[486, who === DRIVER ? 'drive' : 'idle', mood]] as never, 4), perf, seed})); };
    if (t < 4.95) {
      // RC 0-1.17: Zain at the wheel, smug, then grits his teeth as he floors it (0.33-0.8) and grins (1.0); RC 1.33-2.67 he sits
      // smug behind the windshield; RC 3.33-4.67: the SUV driver (Chotu, glasses) stares wide-eyed over his wheel after the hit
      seat('red', ZAIN, [k(0, SMUG), k(9, {es: 1, uL: 0.3, uR: 0.3, dL: 0, dR: 0, brow: -0.8, mouth: 'grit', vis: 'E'}), k(28, {es: 1, uL: 0.15, uR: 0.15, dL: 0, dR: 0, brow: 0.2, mouth: 'grin', vis: 'A'}), k(40, SMUG)], 0.15, 3, 'smug');
      if (t >= 2.6) seat('suv', CHOTU, [k(78, FLAT), k(100, WORRY)], 0.1, 17, 'worried');
    } else seat('red', ZAIN, [k(486, SMUG)], 0.25, 3);
    seat('teal', CHOTU, [k(486, FLAT), k(553, WORRY)], 0.2, 17);
    if (t >= 18.6 && t < 23) seat('silver', 'hakeem', [k(558, WORRY)], 0.2, 23);
    if (t >= 20.8 && t < 23) seat('white2', KID, [k(624, SMUG)], 0.3, 29, 'smug');
    if (t >= 23 && t < 27.7) seat('black', BUDDY, [k(690, TALK), k(700, TALKC), k(712, TALK), k(724, FLAT)], 0.25, 31);
    if (t >= 43.7) {
      // RC 43.7-62.26: the wagon's driver (maroon sweater) sits calm behind the wheel; smug at the end (RC 60.4+)
      if (t < 46.8 || t >= 50) seat('wagon', DRIVER, [k(1311, FLAT), k(1810, SMUG)], 0.3, 37, 'neutral');
      // Zain drives the dark red car until he slams the brakes and gets out (RC 47.6); in the replay (56.45-60.2) he is back in it
      const rt = t >= 56.45 && t < 60.2;
      if (t < 47.6 || rt) seat('whip', ZAIN, [k(1311, SMUG)], 0.2, 3, 'smug');
      const wp = poses.find((q) => q.id === 'wagon'), hp = poses.find((q) => q.id === 'whip');
      if (!rt && t >= 47.6 && t < 50 && hp) P.push(P_({who: ZAIN, p: [hp.p[0] - 0.55 - 0.3 * sm(47.6, 49.6, t), 0, hp.p[2] - 0.9], faceCam: 0.8, ...seq(f, [[1428, 'tiredWalk', 'sad'], [1480, 'scratch', 'sad']] as never, 4), pace: 0.4, perf: [k(1428, PAIN)], sweat: true, seed: 3}));
      // RC 50-55.3: at the wagon's driver window, holding his neck, wailing at the driver; 55.3-56.45 his sweaty face at the windshield
      if (t >= 50 && t < 55.3 && wp) P.push(P_({who: ZAIN, p: [wp.p[0] + 1.15, 0, wp.p[2] - 1.35], faceCam: 0.5, ...seq(f, [[1500, 'scratch', 'sad']] as never, 4), perf: [k(1500, PAIN), k(1530, WAIL), k(1560, PAIN), k(1600, WAIL)], sweat: true, seed: 3}));
      if (t >= 55.3 && t < 56.45 && wp) P.push(P_({who: ZAIN, p: [wp.p[0] + 1.55, -0.1, wp.p[2]], faceCam: 1, ...seq(f, [[1659, 'idle', 'worried']] as never, 4), perf: [k(1659, WORRY)], sweat: true, seed: 3}));
    }
  }
  return {people: P, carts: [], extra: [shotAt(f).name], cars: [], meters: [], things: {poses, t, red: red.p, sub}, clock: 12, nStoryCars: 0};
}
