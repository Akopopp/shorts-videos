// 24_pudding staging v33 (FULL STORY a-z). Zain (main-character look) is in every scene; new people only where the story needs a
// reaction (RC: every scene has a second character): the manager (n), the cashier (o-q), three food-bank volunteers (u), the airline
// clerk in the office window (v) and the flight attendant (y-z). Nobody loops: legs from the act, everything else from PERF keys.
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {seq, type PersonP} from '../../engine/chars/rig';
import {applyKitFeel} from '../../engine/kit/kit';
import {CAST} from './cast';
import {ZAIN_PERF, CASHIER_PERF, MANAGER_PERF, VOL_PERF, CLERK_PERF, ATT_PERF} from './perf';
import {shot, at} from './beats';
import {NOW, setNow} from './now';
import {STREET} from '../../engine/kits/rcworld/street';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: any[]; extra: string[]; cars: any[]; meters: any[]; things: any; clock: number; nStoryCars: number};
applyKitFeel();
const P_ = (o: Record<string, unknown>) => o as unknown as PersonP;
// v33: the v32 CAST (cast.ts: heroBlazer Zain, clerk vest, manager shirt, volunteer aprons, airline agent, attendant)
export const {HERO, CLERK: CASHIER, MANAGER, VOL1, VOL2, VOL3, AGENT: CLERK, ATTENDANT} = CAST;
// ---- market (a-h, j-n)
export const ZAIN: V3 = [0.55, 0, -1.2];
export const CART: V3 = [-0.12, 0, -1.05];
export const PROMO: V3 = [-0.62, 0, -3.4];
export const MGR: V3 = [-0.62, 0, -1.55];
// ---- street (i, u-x): x = along the teal facade, z = out from the wall (sidewalk 0..3.4)
export const MAILBOX: V3 = [3.35, 0, 1.55];
export const ZAIN_MAIL: V3 = [2.75, 0, 1.75];
export const TABLES: V3[] = [[1.55, 0, 1.15], [2.65, 0, 1.15], [3.75, 0, 1.15]];
export const VOLS: V3[] = [[1.55, 0, 0.62], [2.65, 0, 0.62], [3.75, 0, 0.62]];
export const ZAIN_FB: V3 = [4.15, 0, 1.95];
export const CLERK_P: V3 = [STREET.win.x - 0.05, STREET.win.deck, -0.55];
export const ZAIN_WIN: V3 = [STREET.win.x + 0.35, 0, 2.55];
// ---- shop (o-q): counter along x at z = -0.95
export const ZAIN_SHOP: V3 = [0.62, 0, -0.18];
export const CASH_P: V3 = [-0.55, 0, -1.6];
// ---- attic (r-t)
export const ZAIN_HOME: V3 = [-0.5, 0, 0.3];
// ---- cabin (y-z): he sits in the window seat (x < 0), the attendant stands in the aisle
export const ZAIN_SEAT: V3 = [-0.62, 0, -0.35];
export const ATT_P: V3 = [0.38, 0, -0.85];
export const zainAt = (f: number): V3 => {
  const n = shotAt(f).name, s = setNow();
  if (s === 'street') return n === 'i' ? ZAIN_MAIL : n === 'u' ? ZAIN_FB : ZAIN_WIN;
  if (s === 'shop') return ZAIN_SHOP;
  if (s === 'attic') return ZAIN_HOME;
  if (s === 'cabin') return ZAIN_SEAT;
  return ZAIN;
};
const S = (n: string) => shot(n);
/** Zain's ACTS (the arms + legs, cave-copy style): every change lands on a beat word */
const ZAIN_ACTS = (): [number, string, string][] => [[0, 'present', 'smug'], [S('b'), 'idle', 'smug'], [S('d'), 'idle', 'deadpan'], [S('e'), 'hips', 'happy'],
  [S('h'), 'idle', 'surprised'], [at('airline'), 'laughBig', 'grin'], [S('i'), 'offer', 'happy'], [at('early,') + 4, 'idle', 'happy'], [at('doubled'), 'eureka', 'excited'],
  [S('j'), 'idle', 'smug'], [S('k'), 'think', 'smug'], [at('hundred', 2), 'thumbs', 'grin'], [S('l'), 'hips', 'proud'], [S('n'), 'idle', 'happy'],
  [S('o'), 'idle', 'neutral'], [S('p'), 'thumbs', 'grin'], [at('Three'), 'idle', 'shock'], [S('r'), 'idle', 'neutral'], [S('s'), 'scratch', 'worried'],
  [S('t'), 'eureka', 'happy'], [S('u'), 'present', 'happy'], [S('v'), 'idle', 'neutral'], [S('w'), 'laughBig', 'grin'], [S('x'), 'wink', 'smug'],
  [S('y'), 'idle', 'happy'], [S('z'), 'idle', 'deadpan']];
let ACTS: [number, string, string][] | null = null;
export function stage(f: number): Stage {
  const sh = shotAt(f); NOW.shot = sh.name;
  const n = sh.name, s = setNow(), P: PersonP[] = [], zp = zainAt(f);
  ACTS ??= ZAIN_ACTS();
  const zain: Record<string, unknown> = {who: HERO, p: zp, face: -0.12, ...seq(f, ACTS as never, 4), gaze: 'cam', seed: 5, perf: ZAIN_PERF};
  if (s === 'street' && n === 'i') zain.face = 0.45;
  if (s === 'street' && n === 'u') zain.face = -0.45;
  if (s === 'shop') { zain.face = -0.5; zain.gaze = f < S('p') ? [CASH_P[0], 1.55, CASH_P[2]] : 'cam'; }
  if (s === 'cabin') { zain.sit = true; zain.face = 0.25; zain.gaze = f < S('z') ? [ATT_P[0], 1.55, ATT_P[2]] : 'cam'; }
  if (n === 'n') zain.gaze = [MGR[0], 1.6, MGR[2]];
  P.push(P_(zain));
  if (n === 'n') P.push(P_({who: MANAGER, p: MGR, face: 0.45, ...seq(f, [[0, 'scratch', 'worried'], [at('order'), 'talk', 'worried']] as never, 4), gaze: 'cam', seed: 9, perf: MANAGER_PERF, sweat: true}));
  if (s === 'shop') P.push(P_({who: CASHIER, p: CASH_P, face: 0.35, ...seq(f, [[0, 'idle', 'deadpan'], [at('"Are'), 'talk', 'deadpan'], [at('"Never'), 'cross', 'deadpan']] as never, 4), gaze: f < shot('p') + 10 ? [ZAIN_SHOP[0], 1.5, ZAIN_SHOP[2]] : 'cam', seed: 4, perf: CASHIER_PERF, talk: f >= shot('o') + 20 && f < shot('p')}));
  if (n === 'u') [VOL1, VOL2, VOL3].forEach((w, i) => P.push(P_({who: w, p: VOLS[i], face: 0.2 - i * 0.2, ...seq(f, [[0, 'nod', 'happy'], [at('volunteers') + 2 * i, 'cheer', 'happy'], [at('barcode', 2) + 3 * i, 'nod', 'happy']] as never, 4), gaze: 'cam', seed: 20 + i, perf: VOL_PERF[i]})));
  if (n === 'v') P.push(P_({who: CLERK, p: CLERK_P, face: 0, ...seq(f, [[0, 'idle', 'neutral'], [at('up.'), 'eureka', 'surprised']] as never, 4), gaze: 'cam', seed: 7, perf: CLERK_PERF}));
  if (s === 'cabin') P.push(P_({who: ATTENDANT, p: ATT_P, face: -0.7, ...seq(f, [[0, 'idle', 'happy'], [at('"Pudding,') - 10, 'offer', 'happy']] as never, 4), gaze: [ZAIN_SEAT[0], 1.1, ZAIN_SEAT[2]], seed: 6, perf: ATT_PERF, talk: f >= shot('y') + 72 && f < shot('z')}));
  return {people: P, carts: [], extra: [n], cars: [], meters: [], things: {}, clock: 12, nStoryCars: 0};
}
