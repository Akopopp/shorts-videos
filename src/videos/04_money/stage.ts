// 04_money staging: "What If Money Disappeared?" — two locations (street outside the grocery, inside at the counter).
// Inside is ONE continuous take: people walk in / out instead of popping, so no cuts are needed.
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq, type ActName} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {Expr} from '../../engine/chars/charparts';
import {BEAT as B, at} from './timeline';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};

const F = (s: number) => Math.round(s * 30);                       // seconds -> frames (warp = identity)
const cl = (x: number) => Math.max(0, Math.min(1, x));
const sm = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
/** walk from a to b between t0 and t1 (seconds); returns position + whether walking */
function path(t: number, a: V3, b: V3, t0: number, t1: number): {p: V3; walking: boolean} {
  const u = sm((t - t0) / (t1 - t0));
  return {p: [a[0] + (b[0] - a[0]) * u, 0, a[2] + (b[2] - a[2]) * u], walking: t > t0 && t < t1};
}
/** expression/act list in SECONDS (absolute) -> seq() for this frame */
const S = (f: number, list: [number, ActName, Expr?][]) => seq(f, list.map(([s, a, e]) => [F(s), a, e] as [number, ActName, Expr?]));

// ---- key positions ----
export const COUNTER: V3 = [-2.4, 0, 1.6];
const BEHIND: V3 = [-1.95, 0, 0.7];          // grocer behind the counter
const FRONT: V3 = [-1.5, 0, 2.2];          // customer at the counter
const DOOR_IN: V3 = [0, 0, 3.55], DOOR_OUT: V3 = [0, 0, 5.6];

export function stage(f: number): Stage {
  const s = shotAt(f), t = f / 30, P: PersonP[] = [], K: CarP[] = [], Mt: MeterP[] = [];
  const heroA_head: V3 = [BEHIND[0], 1.45, BEHIND[2]];
  if (s.name === 'out') {
    K.push({p: [6.75, 0, 9.45], ry: Math.PI, col: '#2f4f6a'}, {p: [-6.75, 0, 9.45], ry: Math.PI, col: '#a8443a'});
    // hook: the grocer stares at the bill in his hand -> it vanishes -> knowing smirk to camera
    P.push({who: 'heroA', p: [-0.55, 0, 7.3], ...S(f, [[0, 'present', 'neutral'], [at('vanished...'), 'idle', 'surprised'], [at('and'), 'idle', 'smirk'], [at('rich.'), 'proud', 'smug']]),
      gaze: t < at('and') ? [-0.2, 1.0, 7.6] : 'cam'});
    // nine: a shopper finds her wallet empty, the banker can't believe it
    P.push({who: 'woman', p: [0.75, 0, 7.55], ...S(f, [[0, 'idle', 'neutral'], [at('Wallets:'), 'present', 'worried'], [at('Banks:'), 'shrug', 'sad']]), gaze: t < at('Banks:') ? [0.85, 0.95, 7.85] : [2.0, 1.5, 7.3]});
    P.push({who: 'heroB', p: [2.0, 0, 7.3], ...S(f, [[0, 'idle', 'neutral'], [at('Banks:'), 'shrug', 'surprised']]), gaze: [0.75, 1.4, 7.55], dir: -1});
  } else {
    // ---------- INSIDE (one continuous take) ----------
    // grocer: always behind the counter; calm while others panic
    P.push({who: 'heroA', p: BEHIND, ...S(f, [[B.banker, 'idle', 'smirk'], [at('worthless!') + 0.2, 'cross', 'smug'], [B.noon, 'idle', 'neutral'], [B.trade, 'present', 'happy'],
      [at('coat,'), 'idle', 'smirk'], [B.owner, 'proud', 'proud'], [B.sunset, 'idle', 'neutral'], [at('Because'), 'idle', 'smirk'], [at('promise...'), 'present', 'happy'], [B.end, 'proud', 'smug']]),
      gaze: t > B.end + 0.6 ? 'cam' : undefined});
    // banker: laughs at the grocer, leaves; comes back at sunset holding his gold watch
    const bOut = path(t, [-0.55, 0, 2.05], [1.6, 0, DOOR_OUT[2]], B.noon - 0.2, B.noon + 1.6);
    const bIn = path(t, DOOR_OUT, FRONT, B.sunset + 0.25, B.sunset + 2.0);
    if (t < B.noon + 1.6) P.push({who: 'heroB', p: bOut.p, ...S(f, [[B.banker, 'point', 'happy'], [at('worthless!'), 'point', 'grin'], [B.noon, bOut.walking ? 'walk' : 'idle', 'smug']]), talk: t < at('worthless!') + 0.5, gaze: heroA_head});
    else if (t > B.sunset + 0.25) P.push({who: 'heroB', p: bIn.p, ...S(f, [[B.sunset + 0.25, 'walk', 'sad'], [B.sunset + 2.0, 'slump', 'sad'], [at('watch.') , 'present', 'worried'], [at('promise...'), 'idle', 'surprised'], [B.end, 'idle', 'happy']]),
      gaze: heroA_head});
    // crowd: walks in at noon, stands empty-handed, trades, then leaves before sunset
    const crowd: [any, V3, number, number][] = [['woman', [0.25, 0, 3.35], 0, 0.9], ['kid', [-1.05, 0, 2.45], 1, -0.5], ['shopper2', [-1.45, 0, 1.95], 2, -0.9]];
    crowd.forEach(([who, spot, d, lane]) => {
      // customers are already in the store (no pop-in, no walk-in through the camera)
      const t0 = B.banker, o0 = B.owner + 1.5 + d * 0.45, o1 = o0 + 1.5;
      const inn = {p: spot, walking: false};
      const out = path(t, spot, [lane, 0, DOOR_OUT[2] + 0.6 + d * 0.5], o0, o1);
      if (t < t0 || t > o1) return;
      const q = t < o0 ? inn : out;
      const ex: [number, ActName, Expr?][] = who === 'shopper2'
        ? [[0, 'idle', 'neutral'], [B.noon, 'idle', 'worried'], [at('watch,'), 'present', 'worried'], [at('eggs.'), 'idle', 'happy'], [o0, 'walk', 'happy']]
        : who === 'kid' ? [[0, 'idle', 'neutral'], [B.noon, 'idle', 'sad'], [at('bread.'), 'lookSide', 'sad'], [B.trade + 1, 'idle', 'surprised'], [B.owner, 'cheer', 'happy'], [o0, 'walk', 'happy']]
        : [[0, 'idle', 'neutral'], [B.noon, 'idle', 'worried'], [B.trade, 'idle', 'surprised'], [B.owner, 'idle', 'happy'], [o0, 'walk', 'happy']];
      P.push({who, p: q.p, ...S(f, ex), gaze: q.walking ? undefined : (who === 'kid' && t < B.trade + 1 ? [-2.65, 1.1, 1.55] : heroA_head), dir: -1});
    });
  }
  autoGaze(P, Mt);
  // street clock: 9:00 in the morning beat (outside); inside time is told by light (noon -> sunset)
  const clock = t < B.banker ? 9 : t < B.sunset ? 12 : 6;
  return {people: P, carts: [], extra: [], cars: K, meters: Mt, things: {}, clock, nStoryCars: K.length};
}
