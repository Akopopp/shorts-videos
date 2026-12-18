// RC CAMERA MOVES (v25) - the camera grammar measured on Rick Clips with rcmatch/react/camtrack.py (2D similarity per frame,
// integrated over "How Mine Salting Worked" 35.67-45.33 s and the bench / bell / tree scenes). Use these to build a take's
// per-frame path instead of hand-keying; every number below is a measured RC value (see docs/RC_WORLD.md "Camera").
//
//   still  : RC really does hold DEAD STILL (0.000 drift) for 1-3 s while a line plays (ms 37.2-40.0 = 2.8 s).
//   push   : a quick eased push-in on a beat (a laugh, a reveal): +15..+18 % in 0.7-0.9 s, smoothstep, the frame rises
//            with the head. Then still.
//   pan    : a pan to the next speaker: ~1 frame width in 1.2-1.3 s (peak 0.037 frame widths / frame at the middle),
//            smoothstep, and it LANDS ~12 % WIDER than it started (zoom 1.185 -> 1.036, measured; it stays wide) - give
//            `to` the wider framing (widen(c, 1.14)). Optional `back` adds a mid-move breath-out that returns.
//   creep  : a slow push on a held 2-/3-shot: +5..+8 % over 2 s, smoothstep or linear.
//   cut    : hard cuts are rare (0-5 per minute in bell/tree/spike, ms 16); when RC cuts it is to a WIDER shot of the same
//            space, static or creeping.
//
//   const cam = rcChain([0.2, 1.5, 5.65], [0.3, 1.05, 0.55])
//     .still(0.73).push(0.8, 1.176, {lift: 0.13}).still(2.8)
//     .pan(1.23, {p: [2.72, 1.42, 4.95], l: [2.62, 1.16, -0.38]}).still(0.07).creep(1.9, 1.075);
//   K(0, 'prop:x', 'MS', 0, 0, 40, {fov1: 40, path: rcPath(cam.at, 0, cam.end), safe: false, smooth: 0, lead: 0, dur: 0.03})
import type {V3} from '../core/clock';

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
/** smoothstep ease between a and b */
export const io = (a: number, b: number, t: number) => { const u = clamp01((t - a) / (b - a)); return u * u * (3 - 2 * u); };
export const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** dolly the camera toward its look-at point by a zoom factor z (> 1 = closer, the RC "push") */
export const dolly = (p: V3, l: V3, z: number): V3 => lerp3(l, p, 1 / z);
export type Cam = {p: V3; l: V3};
type Ease = 'io' | 'out' | 'in' | 'lin';
type Seg = {t0: number; t1: number; from: Cam; to: Cam; kind: 'still' | 'push' | 'pan' | 'creep'; z?: number; back?: number; lin?: boolean; e?: Ease};
/** v29: per-move ease. 'out' = starts at full speed and settles (RC's fast pull-back on "You see"), 'in' = accelerates */
const easeOf = (e: Ease, t0: number, t1: number, t: number) => { const u = clamp01((t - t0) / (t1 - t0));
  return e === 'lin' ? u : e === 'out' ? 1 - (1 - u) * (1 - u) * (1 - u) : e === 'in' ? u * u * u : u * u * (3 - 2 * u); };

/** a chain of RC moves; .at(t) gives the camera at time t (seconds from the chain start) */
export function rcChain(p: V3, l: V3, t0 = 0) {
  const segs: Seg[] = []; let cur: Cam = {p, l}, t = t0;
  const api = {
    /** hold dead still for d seconds */
    still(d: number) { segs.push({t0: t, t1: t + d, from: cur, to: cur, kind: 'still'}); t += d; return api; },
    /** eased push-in by zoom z over d seconds; lift raises the look-at (the frame rises with the head) */
    push(d: number, z: number, o: {lift?: number; to?: Partial<Cam>; e?: Ease} = {}) {
      const l2: V3 = o.to?.l ?? [cur.l[0], cur.l[1] + (o.lift ?? 0), cur.l[2]];
      const p2: V3 = o.to?.p ?? dolly([cur.p[0], cur.p[1] + (o.lift ?? 0) * 0.5, cur.p[2]], l2, z);
      const to = {p: p2, l: l2}; segs.push({t0: t, t1: t + d, from: cur, to, kind: 'push', z, e: o.e}); cur = to; t += d; return api;
    },
    /** eased pan / travel to a new framing over d seconds (`back` > 0 = an extra breath-out in the middle that returns) */
    pan(d: number, to: Cam, back = 0, e: Ease = 'io') { segs.push({t0: t, t1: t + d, from: cur, to, kind: 'pan', back, e}); cur = to; t += d; return api; },
    /** slow push by zoom z over d seconds (lin = linear instead of smoothstep) */
    creep(d: number, z: number, lin = false) {
      const to = {p: dolly(cur.p, cur.l, z), l: cur.l}; segs.push({t0: t, t1: t + d, from: cur, to, kind: 'creep', z, lin}); cur = to; t += d; return api;
    },
    get end() { return t; },
    at(tt: number): Cam {
      if (!segs.length) return cur;
      const s = segs.find((g) => tt < g.t1) ?? segs[segs.length - 1];
      const k = s.lin ? clamp01((tt - s.t0) / (s.t1 - s.t0)) : s.e ? easeOf(s.e, s.t0, s.t1, tt) : io(s.t0, s.t1, tt);
      let P = lerp3(s.from.p, s.to.p, k); const L = lerp3(s.from.l, s.to.l, k);
      if (s.kind === 'pan' && s.back) P = dolly(P, L, 1 / (1 + s.back * Math.sin(Math.PI * k)));
      return {p: P, l: L};
    },
  };
  return api;
}

/** the same framing pulled back by zoom z (> 1 = wider) - RC pans land ~1.14 wider */
export const widen = (c: Cam, z: number): Cam => ({p: dolly(c.p, c.l, 1 / z), l: c.l});

/** sample a camera function into a per-frame path for takes_api K(..., {path}) */
export function rcPath(fn: (t: number) => Cam, t0: number, t1: number, fps = 30) {
  const N = Math.max(1, Math.round((t1 - t0) * fps)), P: V3[] = [], L: V3[] = [];
  for (let i = 0; i <= N; i++) { const c = fn(t0 + ((t1 - t0) * i) / N); P.push(c.p); L.push(c.l); }
  return {p: P, l: L, ease: 'lin' as const};
}
