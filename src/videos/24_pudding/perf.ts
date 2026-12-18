// 24_pudding PERF v33 (FULL STORY) - acting the way the RC cave copy (23_rcmine) does it, which Abdullah says moves best:
//  * ARMS come from the ACTS (stage.ts seq: idle / present / nod / talk / laughBig / offer / thumbs / eureka / think ...), never keyed here
//  * BODY LIFE = RC's own measured body sway, slide, head roll and head turn (23_rcmine/perf_body.ts, rotoscoped off Rick Clips),
//    re-used window by window: each shot borrows a stretch of a real RC performance, de-meaned and scaled, plus a per-shot base turn
//  * FACE keyed on the words: snap changes (1-2 frames), blinks, mouth flaps on dialogue, eyes that follow the action
import type {PerfKey} from '../../engine/chars/pose';
import * as B from '../23_rcmine/perf_body';
import {at, endOf, shot} from './beats';
import {F, take} from './faces';
type E = Partial<PerfKey>;
type T = [number, number][];
const k = (f: number, o: E, tr = 1): PerfKey => ({f: Math.round(f), tr, ease: 'snap', ...o});
const HAPPY: E = {es: 1, uL: 0, uR: 0, dL: 1, dR: 1};
const OPEN: E = {es: 1, uL: 0, uR: 0, dL: 0, dR: 0};
const WIDE: E = {es: 1.35, uL: 0, uR: 0, dL: 0, dR: 0};
const HALF: E = {es: 1, uL: 0.5, uR: 0.5, dL: 0, dR: 0};
const SQUINT: E = {es: 1, uL: 0.6, uR: 0.6, dL: 0.35, dR: 0.35};
const SHUT: E = {es: 1, uL: 1, uR: 1, dL: 0, dR: 0};
const WINK: E = {es: 1, uL: 0, uR: 1, dL: 0, dR: 0};
const CLOSED: E = {mouth: 'smile', vis: 'M'}, TEETH: E = {mouth: 'teeth', vis: 'M'}, LAUGH: E = {mouth: 'grin', vis: 'A'}, HALFO: E = {mouth: 'grin', vis: 'E'};
const LINE: E = {mouth: 'line', vis: 'M'}, OO: E = {mouth: 'o', vis: 'O'}, SMALLO: E = {mouth: 'o', vis: 'E'}, SMIRK: E = {mouth: 'smirk', vis: 'M'}, WAVY: E = {mouth: 'wavy', vis: 'M'};
/** a blink: shut for 2 frames, then back to `eyes` */
const blink = (f: number, eyes: E): PerfKey[] => [k(f, SHUT), k(f + 2, eyes)];
/** dialogue flaps between f0 and f1 (open / mid / closed every 3 frames, RC talk rhythm) */
const flaps = (f0: number, f1: number, open: E = HALFO, mid: E = SMALLO, rest: E = CLOSED): PerfKey[] => {
  const out: PerfKey[] = []; let i = 0; for (let f = f0; f < f1; f += 3, i++) out.push(k(f, i % 3 === 0 ? open : i % 3 === 1 ? mid : rest)); out.push(k(f1, rest)); return out; };
// ---- BODY LIFE from the measured RC tracks
const SRC: Record<string, Record<string, T>> = {};
for (const who of ['SETH', 'CHOTU', 'USTAD', 'KISAN']) SRC[who] = Object.fromEntries((['TILT', 'X', 'Y', 'HD', 'TURN'] as const).map((c) => [c, (B as unknown as Record<string, T>)[`${who}_${c}`] ?? []]));
const sample = (a: T, f: number) => { if (!a.length) return 0; if (f <= a[0][0]) return a[0][1]; for (let i = 1; i < a.length; i++) if (a[i][0] >= f) {
  const [f0, v0] = a[i - 1], [f1, v1] = a[i]; return v0 + (v1 - v0) * (f - f0) / Math.max(1, f1 - f0); } return a[a.length - 1][1]; };
const AMP: Record<string, number> = {TILT: 0.45, X: 0.35, Y: 0.5, HD: 0.6, TURN: 0.6};
/** borrow RC body motion: source `who` from frame s0, laid onto frames d0..d0+len, de-meaned, scaled by amp; base turn / head roll added */
const life = (who: string, s0: number, d0: number, len: number, o: {amp?: number; turn?: number; hd?: number; span?: number} = {}): PerfKey[] => {
  const out: PerfKey[] = [], src = SRC[who], span = o.span ?? 130;
  for (const c of ['TILT', 'X', 'Y', 'HD', 'TURN'] as const) {
    const a = src[c]; if (!a.length) continue; const a0 = a[0][0], a1 = a[a.length - 1][0];
    const fs = (i: number) => { const n = Math.min(span, a1 - a0), u = ((s0 - a0 + i) % (2 * n) + 2 * n) % (2 * n); return a0 + (u < n ? u : 2 * n - u); }; // ping-pong, never a hard wrap
    let m = 0; for (let i = 0; i < len; i++) m += sample(a, fs(i)); m /= Math.max(1, len);
    const base = c === 'TURN' ? (o.turn ?? 0) : c === 'HD' ? (o.hd ?? 0) : 0, ch = c.toLowerCase() as keyof PerfKey;
    for (let i = 0; i < len; i += 2) out.push({f: d0 + i, tr: 2, ease: 'lin', [ch]: base + (sample(a, fs(i)) - m) * AMP[c] * (o.amp ?? 1)} as PerfKey);
  }
  return out;
};
const sortK = (a: PerfKey[]) => a.sort((x, y) => x.f - y.f);
const S = (n: string) => shot(n);
const end = (n: string, next: string) => S(next) - S(n);

// ================= ZAIN =================
export const ZAIN_PERF: PerfKey[] = sortK([
  // v33: the FACES are the v32 RC vocabulary (faces.ts: brows carry the emotion, small mouths), keyed on the words like the cave copy
  // a/b "He bought twelve thousand cups of chocolate" - smug owner of the mountain: eyes on the cart, then to the lens on "cups"
  k(0, {...F.smug, look: -0.55, ly: -0.05}), k(at('twelve'), F.proud), ...blink(at('thousand') + 2, {...F.proud, look: -0.55}),
  k(at('cups') - 3, {look: 0, ly: 0}), k(at('chocolate'), F.smug), k(at('pudding...') - 2, F.smug),
  // d "and didn't eat a single one." - deadpan; eyes follow the falling cup down, slow blink back
  k(S('d'), {...F.deadpan, look: 0, ly: 0}), ...blink(at("didn't") + 2, F.deadpan), k(at('single') + 1, {look: -0.3, ly: -0.25}),
  k(at('one.') - 2, {look: -0.25, ly: -0.75}), k(endOf('one.'), SHUT, 3), k(endOf('one.') + 5, {...F.deadpan, look: 0, ly: 0}, 3),
  // e "You see, in 1999," - the low wide: easy smile
  k(S('e'), F.smile), ...blink(at('see,') + 3, F.smile), k(at('1999,'), F.happy),
  // h "five hundred free airline miles." - the take, then the big laugh
  k(S('h'), F.rest), ...take(at('five') + 3, F.surprise), k(at('free'), F.shock), k(at('airline') + 2, SHUT), k(at('airline') + 4, F.laugh), k(endOf('miles.') + 2, F.grin),
  // i "Mail them in early, and they doubled it." - at the mailbox: pleased, then the take on "doubled"
  k(S('i'), {...F.smug, look: 0.6, ly: -0.2}), k(at('early,'), {look: 0, ly: 0}), ...blink(at('and', 2), F.smug),
  ...take(at('doubled') - 1, F.awe), k(at('it.') + 4, F.joy),
  // j/k the sly maths, then the grin
  k(S('j'), F.smug), k(S('k'), {...F.side, look: 0.4, ly: 0.2}), ...blink(at('quarter') + 4, F.side),
  k(at('got'), {...F.focus, look: 0, ly: 0}), ...take(at('hundred', 2), F.awe, 0.6), k(at('miles.', 2) + 2, F.grin),
  // l-m proud at the end of his aisle of heaped carts
  k(S('l'), F.proud), ...blink(at('cleared') + 6, F.proud), k(at('store,'), F.grin),
  // n he looks at the manager, innocent smile
  k(S('n'), {...F.smile, look: -0.7}), k(at('manager'), {...F.grin, look: -0.7}), k(at('more.'), {...F.smug, look: 0}),
  // o-q checkout: listens, "Never better." to the lens, then the receipt total
  k(S('o'), {...F.deadpan, look: -0.5}), ...blink(at('okay?"') - 2, {...F.deadpan, look: -0.5}),
  k(S('p'), {...F.grin, look: 0}), ...flaps(at('"Never'), endOf('better."'), LAUGH, HALFO, TEETH),
  ...take(at('Three'), {...F.eek, look: 0.3, ly: -0.5}, 0.7), k(at('dollars.') + 4, {...F.sweat, look: 0, ly: 0}),
  // r-t at home: snip one barcode, look up at twelve thousand (worried), then the bright idea: the phone call
  k(S('r'), {...F.focus, look: -0.2, ly: -0.7}), ...blink(at('cut') + 4, {...F.focus, look: -0.2, ly: -0.7}),
  k(at('deadline.'), {...F.surprise, look: 0, ly: 0}), ...take(S('s'), {...F.worried, look: 0.5, ly: 0.2}), k(at('them.'), {...F.eek, look: -0.5}),
  k(S('t'), {...F.side, look: 0, ly: 0}), k(at('Salvation') - 2, F.happy), k(at('Army.') + 4, F.smile),
  // u food bank: he watches the volunteers work, delighted
  k(S('u'), {...F.smile, look: -0.6}), ...blink(at('volunteers') + 4, {...F.smile, look: -0.6}), k(at('barcode', 2), F.grin),
  // v-x: he waits (hopeful), the number lands (the laugh), the write-off (a wink)
  k(S('v'), {...F.rest, look: 0.2, ly: 0.6}), ...blink(at('counted') + 3, {...F.rest, look: 0.2, ly: 0.6}),
  k(S('w'), {...F.awe, look: 0, ly: 0.4}), ...take(at('million,') + 3, F.shock), k(at('fifty-three'), {...F.laugh, ly: 0}), k(at('miles.', 3), F.joy),
  k(S('x'), F.smug), k(at('tax') - 2, {...F.smug, ...WINK}), k(at('write-off.') + 6, F.smug),
  // y-z the flight: relaxed, looks at the attendant, the cup ... the deadpan of shot d, to the lens
  k(S('y'), {...F.happy, look: 0.5}), ...blink(at('attendant') + 2, {...F.smile, look: 0.6}), k(at('"Pudding,') + 2, {...F.surprise, look: 0.6}),
  k(S('z'), {...F.deadpan, look: 0, ly: 0}), ...flaps(at('"No'), endOf('thanks."'), SMALLO, HALFO, LINE),
  // body life (borrowed RC motion), one window per scene, a base turn toward the scene partner
  ...life('SETH', 4, 0, S('c')), ...life('CHOTU', 0, S('d'), end('d', 'f'), {amp: 0.7}), ...life('SETH', 120, S('h'), end('h', 'i')),
  ...life('USTAD', 170, S('i'), end('i', 'j'), {turn: 0.15}), ...life('KISAN', 170, S('k'), end('k', 'l')),
  ...life('SETH', 200, S('l'), end('l', 'o'), {amp: 0.8}), ...life('CHOTU', 40, S('o'), end('o', 'r'), {turn: -0.1}),
  ...life('CHOTU', 80, S('r'), end('r', 'u'), {amp: 0.6}), ...life('SETH', 60, S('u'), end('u', 'v'), {turn: -0.15}),
  ...life('USTAD', 200, S('v'), end('v', 'y')), ...life('KISAN', 200, S('y'), 160, {amp: 0.6, turn: 0.1}),
]);

// ================= the others =================
/** the manager: phone to his ear, worried, sweating; a blink, a gulp */
export const MANAGER_PERF = sortK([k(S('n'), {...F.worried, look: 0.4}), ...blink(at('dry,'), {...F.worried, look: 0.4}), ...take(at('manager') + 2, {...F.eek, look: 0}),
  ...flaps(at('order'), endOf('more.'), SMALLO, HALFO, WAVY), ...life('CHOTU', 10, S('n'), end('n', 'o'), {amp: 0.8})]);
/** the cashier: flat deadpan, "Are you okay?", a slow blink at "Never better." */
export const CASHIER_PERF = sortK([k(S('o'), {...F.deadpan, look: 0.5}), ...flaps(at('"Are'), endOf('okay?"'), SMALLO, HALFO, LINE),
  k(S('p') + 6, SHUT, 3), k(S('p') + 14, {...HALF, look: 0.5}, 3), ...take(at('Three'), {...F.surprise, look: 0, ly: -0.6}), k(at('dollars.') + 3, {...F.annoyed, ly: 0}),
  ...life('KISAN', 180, S('o'), end('o', 'r'), {amp: 0.7})]);
/** three food-bank volunteers: busy, cheerful, staggered blinks */
export const VOL_PERF: PerfKey[][] = [0, 1, 2].map((i) => sortK([k(S('u'), {...F.happy, ly: -0.6}), ...blink(S('u') + 20 + 11 * i, {...OPEN, ...CLOSED, ly: -0.6}),
  k(at('volunteers') + 2 * i, {...F.grin, ly: 0}), k(at('barcode', 2) + 3 * i, {...OPEN, ...CLOSED, ly: -0.6}),
  ...life(['SETH', 'KISAN', 'USTAD'][i], 30 + 40 * i, S('u'), end('u', 'v'), {amp: 0.7})]));
/** the airline clerk in the office window: counting, then the double take */
export const CLERK_PERF = sortK([k(S('v'), {...F.focus, ly: -0.6}), ...blink(at('counted') + 2, {...HALF, ly: -0.6}), ...take(at('up.'), {...F.shock, ly: 0}),
  ...life('CHOTU', 60, S('v'), end('v', 'w'), {amp: 0.6})]);
/** the flight attendant: the polite smile, "Pudding, sir?" */
export const ATT_PERF = sortK([k(S('y'), {...F.smile, look: -0.5}), ...blink(at('smiled.') - 4, {...HAPPY, look: -0.5}),
  ...flaps(at('"Pudding,'), endOf('sir?"'), HALFO, SMALLO, CLOSED), k(endOf('thanks."') - 4, {...OPEN, ...LINE}), ...life('SETH', 150, S('y'), 160, {amp: 0.6})]);
