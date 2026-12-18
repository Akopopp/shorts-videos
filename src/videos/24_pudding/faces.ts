// 24_pudding FACES + BODY BEATS v32 - the RC acting vocabulary as perf-key building blocks (measured on the RC face sheets in
// rcmatch/ms/hooktrk/sheets and the strips in rcmatch/react/strips):
//  - eyes are SOLID BLACK OVALS almost all the time (es 1.0, the lid line does the mood); white eyes with a small pupil only for a
//    shock / surprise take (es 1.25-1.3), never as the resting look
//  - the BROWS carry the emotion (angry V, worried /\, one brow up = skeptical), mouths are SMALL (line, smirk, small o); big open
//    mouths only for a laugh / scream / shout
//  - the body HOLDS a pose and changes it on a beat: anticipation (small opposite move, 2-3 f) -> action (snap) -> overshoot -> settle
//  - a reaction = a 2-3 frame squash (head drops, torso squashes) + a 4-6 frame settle; blinks every 2-4 s
import type {PerfKey} from '../../engine/chars/pose';
import {PX} from '../../engine/chars/pose';
export type E = Partial<PerfKey>;
export const k = (f: number, o: E, tr = 2, ease: PerfKey['ease'] = 'io'): PerfKey => ({f: Math.round(f), tr, ease, ...o});
export const ik = (x: number, y: number) => PX.armIK(x, y, 1);
const lids = (u: number, d = 0, es = 1): E => ({es, uL: u, uR: u, dL: d, dR: d});
/** brows: h = lift (m), a = angle (+ inner end down = angry, - = worried) */
const brows = (h: number, a: number, h2 = h, a2 = a): E => ({bhL: h, bhR: h2, baL: a, baR: a2});

// ---------------- FACES (RC) ----------------
export const F: Record<string, E> = {
  rest:     {...lids(0.22), tL: 0, tR: 0, ...brows(0.006, -0.04), mouth: 'line', vis: 'M', mt: 0.12, ms: 0.2, ck: 0},
  smile:    {...lids(0.24, 0.1), tL: 0, tR: 0, ...brows(0.01, -0.08), mouth: 'smile', vis: 'M', mt: 0.7, ms: 0},
  smug:     {es: 1, uL: 0.5, uR: 0.42, dL: 0.16, dR: 0.2, tL: 0.06, tR: 0.06, ...brows(0.002, 0.08, 0.018, -0.14), mouth: 'smirk', vis: 'M', mt: 0.45, ms: 0.7, ck: 0.4},
  deadpan:  {...lids(0.52, 0.06, 0.97), tL: 0, tR: 0, ...brows(-0.002, 0.03), mouth: 'line', vis: 'M', mt: 0, ms: 0.1},
  focus:    {...lids(0.36, 0.12), tL: 0.1, tR: 0.1, ...brows(-0.004, 0.18), mouth: 'line', vis: 'M', mt: -0.25, ms: 0.9},
  happy:    {es: 1, uL: 0.3, uR: 0.3, dL: 0.85, dR: 0.85, tL: -0.04, tR: -0.04, ...brows(0.014, -0.12), mouth: 'smile', vis: 'E', mt: 1, ms: 0},
  laugh:    {es: 1, uL: 0.3, uR: 0.3, dL: 0.85, dR: 0.85, tL: 0, tR: 0, ...brows(0.016, -0.12), mouth: 'grin', vis: 'A', mt: 1, ms: 0},
  worried:  {...lids(0.06, 0.05, 1.02), tL: -0.18, tR: -0.18, ...brows(0.018, -0.32), mouth: 'wavy', vis: 'M', mt: -0.5, ms: 0},
  eek:      {...lids(0.0, 0.0, 1.04), tL: -0.16, tR: -0.16, ...brows(0.022, -0.34), mouth: 'grit', vis: 'E', mt: -0.3, ms: 0},
  shock:    {...lids(0, 0, 1.28), tL: 0, tR: 0, ...brows(0.032, -0.14), mouth: 'o', vis: 'O', mt: 0, ms: 0},
  surprise: {...lids(0, 0, 1.22), tL: 0, tR: 0, ...brows(0.03, -0.1), mouth: 'o', vis: 'E', mt: 0, ms: 0},
  scream:   {...lids(0.08, 0, 1.3), tL: -0.14, tR: -0.14, ...brows(0.03, -0.3), mouth: 'scream', vis: 'A', mt: 0, ms: 0},
  wince:    {es: 1, uL: 0.6, uR: 0.6, dL: 0.5, dR: 0.5, tL: 0.2, tR: 0.2, ...brows(-0.006, 0.3), mouth: 'grit', vis: 'E', mt: -0.6, ms: 0},
  annoyed:  {...lids(0.5, 0.12), tL: 0.18, tR: 0.18, ...brows(-0.006, 0.26), mouth: 'frown', vis: 'M', mt: -0.5, ms: 0.3},
  angry:    {...lids(0.34, 0.08), tL: 0.32, tR: 0.32, ...brows(-0.008, 0.4), mouth: 'teeth', vis: 'E', mt: -0.8, ms: 0},
  evil:     {...lids(0.4, 0.22), tL: 0.16, tR: 0.16, ...brows(-0.004, 0.24), mouth: 'grin', vis: 'E', mt: 1, ms: 0.2},
  joy:      {...lids(0, 0.12, 1.26), tL: -0.04, tR: -0.04, ...brows(0.03, -0.12), mouth: 'grin', vis: 'A', mt: 1, ms: 0},
  awe:      {...lids(0, 0, 1.24), tL: 0, tR: 0, ...brows(0.028, -0.12), mouth: 'o', vis: 'E', mt: 0.2, ms: 0},
  side:     {...lids(0.5, 0.14), tL: 0.1, tR: 0.1, ...brows(0.0, 0.1, 0.014, -0.1), mouth: 'line', vis: 'M', mt: -0.2, ms: -0.6},
  proud:    {...lids(0.36, 0.22), tL: 0.02, tR: 0.02, ...brows(0.012, -0.08), mouth: 'smirk', vis: 'M', mt: 0.6, ms: 0.4},
  sweat:    {...lids(0.2, 0.05), tL: -0.1, tR: -0.1, ...brows(0.014, -0.24), mouth: 'smile', vis: 'M', mt: 0.3, ms: 0.2},
  grin:     {...lids(0.1, 0.3), tL: -0.04, tR: -0.04, ...brows(0.016, -0.1), mouth: 'grin', vis: 'E', mt: 1, ms: 0},
};
export const SHUT: E = {uL: 1, uR: 1, dL: 0, dR: 0};
/** the neutral body (kills every procedural loop: RC holds) */
export const STILL: E = {x: 0, y: 0, tilt: 0, lean: 0, tsy: 1, sq: 1, sh: 0, hy: 0, nod: 0, hd: 0, turn: 0, look: 0, ly: 0};

// ---------------- ARMS (body units from the hip centre: x out from the body, y up; shoulder at (0.17, 0.43)) ----------------
// every target is >= 0.3 from the shoulder -> the arm reads as an arm (straight when reaching, a soft elbow otherwise), never a noodle
export const A = {
  down: [0.12, 0.1, 0] as PerfKey['aL'],          // hanging, a little away from the body
  relax: ik(0.24, 0.0), hip: ik(0.24, 0.03),
  out: ik(0.6, 0.36), wide: ik(0.48, 0.74), up: ik(0.28, 0.86), cheer: ik(0.36, 0.84),
  head: ik(0.26, 0.74), cheek: ik(0.2, 0.7), chest: ik(-0.06, 0.3), front: ik(0.48, 0.5),
  reach: ik(0.56, 0.62), reachHi: ik(0.42, 0.82), reachLo: ik(0.5, 0.12), point: ik(0.6, 0.52),
  thumb: ik(0.44, 0.66), shrug: ik(0.42, 0.24), stop: ik(0.44, 0.72), holdUp: ik(0.36, 0.72), holdLow: ik(0.36, 0.14), phone: ik(0.18, 0.7),
};
/** shoulder (body units) and the arm reach - for checks: keep targets >= 0.3 away unless the hand must touch the head / chest */
export const SHOULDER: [number, number] = [0.17, 0.428];
export const armDist = (x: number, y: number) => Math.hypot(x - SHOULDER[0], y - SHOULDER[1]);

// ---------------- BODY BEATS ----------------
/** an RC beat: the pose `o` lands ON frame f (snap), with an anticipation `ant` frames before (small opposite move), an overshoot
 *  2-3 frames after and a settle ~7 frames after. `amp` scales the body accents (0 = no accents, only the pose). */
export function beat(f: number, o: E, amp = 1, ant = 3): PerfKey[] {
  const a = amp, up = (o.y ?? 0) > 0.005;
  return [
    k(f - ant, {tsy: 1 - 0.035 * a, hy: -0.012 * a, nod: -0.05 * a}, 2),
    k(f, {...o, tsy: 1 + 0.04 * a, hy: 0.01 * a, nod: (o.nod ?? 0) + 0.05 * a}, Math.max(1, ant - 1), 'snap'),
    k(f + 3, {tsy: 1 - 0.02 * a, hy: -0.004 * a, nod: (o.nod ?? 0) - 0.015 * a, ...(up ? {y: (o.y ?? 0) * 1.1} : {})}, 3),
    k(f + 8, {tsy: 1, hy: 0, nod: o.nod ?? 0, ...(up ? {y: o.y} : {})}, 5),
  ];
}
/** a reaction take: 2-3 frame squash (head sinks, torso squashes) then a 4-6 frame settle into the new face / pose */
export function take(f: number, o: E, amp = 1): PerfKey[] {
  return [
    k(f, {...o, tsy: 1 - 0.07 * amp, hy: -0.03 * amp}, 2, 'snap'),
    k(f + 3, {tsy: 1 + 0.03 * amp, hy: 0.008 * amp}, 3),
    k(f + 8, {tsy: 1, hy: 0}, 5),
  ];
}
/** a small hold accent (life, not a loop): a head tilt / turn change of a few degrees */
export const drift = (f: number, hd: number, turn = 0, tr = 8): PerfKey => k(f, {hd, turn}, tr, 'io');

// ---------------- BLINKS (RC: every 2-4 s, 1 frame shut, 2-3 frames to open) ----------------
type LidSet = {uL: number; uR: number; dL: number; dR: number};
function lidsAt(keys: PerfKey[], f: number): LidSet {
  const o: LidSet = {uL: 0, uR: 0, dL: 0, dR: 0};
  for (const c of ['uL', 'uR', 'dL', 'dR'] as const) { let v: number | undefined; for (const q of [...keys].sort((x, y) => x.f - y.f)) if (q.f <= f && q[c] !== undefined) v = q[c]; if (v !== undefined) o[c] = v; }
  return o;
}
/** insert blinks at the given frames (skipped where a key changes the lids within 5 frames, or the eyes are already shut) */
export function withBlinks(keys: PerfKey[], at: number[]): PerfKey[] {
  const out = [...keys];
  for (const b of at) {
    if (keys.some((q) => Math.abs(q.f - b) <= 5 && (q.uL !== undefined || q.dL !== undefined))) continue;
    const L = lidsAt(keys, b); if (L.uL + L.dL >= 0.95) continue;
    out.push(k(b, SHUT, 1, 'snap'), k(b + 3, L, 2));
  }
  return out.sort((x, y) => x.f - y.f);
}
/** dialogue lip sync: one mouth shape per syllable-ish beat (RC: ~3-4 frames each), closing at the end */
export function talk(f0: number, f1: number, text: string, mouth: PerfKey['mouth'] = 'line'): PerfKey[] {
  const vow = text.toLowerCase().replace(/[^aeiouy]/g, '') || 'a', n = Math.max(2, Math.round((f1 - f0) / 3.5)), out: PerfKey[] = [];
  for (let i = 0; i < n; i++) { const ch = vow[i % vow.length], v: PerfKey['vis'] = ch === 'o' || ch === 'u' ? 'O' : ch === 'e' || ch === 'i' || ch === 'y' ? 'E' : 'A';
    out.push(k(f0 + ((f1 - f0) * i) / n, {mouth, vis: i % 3 === 2 ? 'E' : v}, 1, 'snap')); }
  out.push(k(f1, {mouth, vis: 'M'}, 2));
  return out;
}
