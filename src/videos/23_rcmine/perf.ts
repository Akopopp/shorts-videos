// 23_rcmine PERF (v26): every character keyed FRAME BY FRAME on RC "How Mine Salting Worked" 35.67-45.33 s.
// Face (eyes / lids / mouth) read off per-frame RC face contact sheets (tools/facesheet.py); body sway, head roll and head turn
// measured per frame (tools/headtrack.py -> check/roto.ts -> gen/perf_body.py = perf_body.ts). Arms stay with the acts (stage.ts).
import type {PerfKey} from '../../engine/chars/pose';
import * as B from './perf_body';
type E = Partial<PerfKey>;
const HAPPY: E = {es: 1, uL: 0, uR: 0, dL: 1, dR: 1};
const OPEN: E = {es: 1, uL: 0, uR: 0, dL: 0, dR: 0};
const WIDE: E = {es: 1.3, uL: 0, uR: 0, dL: 0, dR: 0};
const HALF: E = {es: 1, uL: 0.45, uR: 0.45, dL: 0, dR: 0};
const SQUINT: E = {es: 1, uL: 0.6, uR: 0.6, dL: 0.35, dR: 0.35};
const SHUT: E = {es: 1, uL: 1, uR: 1, dL: 0, dR: 0};
const k = (f: number, o: E): PerfKey => ({f, tr: 1, ease: 'snap', ...o});
// mouths
const CLOSED: E = {mouth: 'smile', vis: 'M'}, TEETH: E = {mouth: 'teeth', vis: 'M'}, LAUGH: E = {mouth: 'grin', vis: 'A'}, HALFO: E = {mouth: 'grin', vis: 'E'};
const LINE: E = {mouth: 'line', vis: 'M'}, OO: E = {mouth: 'o', vis: 'O'}, SMALLO: E = {mouth: 'o', vis: 'E'}, WAVY: E = {mouth: 'wavy', vis: 'M'};
const GRIM: E = {mouth: 'grit', vis: 'M'}, SMIRK: E = {mouth: 'smirk', vis: 'M'};
// mouth runs [from, state] (the state holds to the next run)
const runs = (eyes: E, list: [number, E][]): PerfKey[] => list.map(([f, m], i) => k(f, i === 0 ? {...eyes, ...m} : m));
const track = (a: [number, number][], ch: keyof PerfKey): PerfKey[] => a.map(([f, v]) => ({f, tr: 1, ease: 'lin', [ch]: v} as PerfKey));
const body = (p: string) => (['TILT', 'X', 'Y', 'HD', 'TURN'] as const).flatMap((c) =>
  track((B as unknown as Record<string, [number, number][]>)[`${p}_${c}`] ?? [], c.toLowerCase() as keyof PerfKey));
const sortK = (a: PerfKey[]) => a.sort((x, y) => x.f - y.f);

// SETH = RC's rich guy: laughs with closed happy eyes the whole scene; mouth per RC frame (open laugh / talk flaps)
export const SETH_PERF = sortK([...runs(HAPPY, [[0, CLOSED], [18, TEETH], [22, HALFO], [27, LAUGH], [46, HALFO], [50, LAUGH], [53, CLOSED],
  [68, LAUGH], [70, CLOSED], [84, HALFO], [91, CLOSED], [96, HALFO], [100, LAUGH], [103, HALFO], [106, LAUGH], [111, HALFO], [114, CLOSED],
  [117, LAUGH], [119, HALFO], [125, CLOSED], [132, HALFO], [134, CLOSED],
  [226, HALFO], [253, CLOSED], [258, HALFO], [266, CLOSED]]), ...body('SETH')]);

// CHOTU = RC's small guy: deadpan half-lids, a blink, nervous grin -> squeeze -> wide eyes + "o" (startled), squint + wavy mouth,
// skeptical half-lids, blinks, then he speaks (eyes open, "o" flaps) and smirks
export const CHOTU_PERF = sortK([
  k(0, {...HALF, ...LINE, look: 0, ly: -0.1}), k(4, SHUT), k(6, HALF), k(18, {look: -0.8}), k(19, {...HALF, ...GRIM, look: 0}), k(20, {...SQUINT}),
  k(21, {...SHUT, ...SMALLO}), k(22, {...WIDE, ...OO, ly: 0}), k(34, {hat: 0.35}), k(37, {...SQUINT, ...LINE, hat: 0}), k(39, WAVY), k(41, HALF),
  k(42, {...HALF, ...LINE, look: 0.3}), k(61, SQUINT), k(62, SHUT), k(63, HALF), k(70, {look: -0.4, ly: -0.15}), k(80, {look: 0, ly: 0}),
  k(96, SQUINT), k(97, SHUT), k(99, HALF), k(112, SQUINT), k(113, {...SHUT, ...SMIRK}), k(115, {...SHUT, ...SMALLO}),
  k(116, {...OPEN, ...OO}), k(119, SMALLO), k(122, OO), k(123, LINE), k(124, SMALLO), k(126, {...HALF, ...OO}),
  k(127, {...SHUT, ...SMIRK}), k(128, {...HALF, ...SMIRK}), k(129, {...HALF, ...LINE}),
  ...body('CHOTU')]);

// USTAD = RC's miner 1: plain black oval eyes, clenched-teeth grimace, a nod with squeezed eyes, then "Completely insane." (O, grins),
// a wink + squeeze; wide shot: wide amazed eyes, small mouth -> grins, laughs with happy eyes, runs grinning
export const USTAD_PERF = sortK([...runs(OPEN, [[140, GRIM]]), k(166, SHUT), k(169, OPEN), k(179, CLOSED), k(181, LINE), k(182, OO), k(184, SMALLO),
  k(185, CLOSED), k(191, TEETH), k(193, HALFO), k(195, TEETH), k(203, CLOSED), k(204, TEETH), k(206, {uL: 1, uR: 0}), k(207, SHUT),
  k(209, {uL: 0, uR: 1}), k(210, {...OPEN, ...HALFO}), k(217, TEETH), k(220, LINE), k(222, TEETH),
  k(226, {...WIDE, ...SMALLO}), k(230, TEETH), k(243, SMALLO), k(250, TEETH), k(256, SMALLO), k(267, {...HAPPY, ...LAUGH}), k(276, {...WIDE, ...OO}),
  k(279, CLOSED), k(282, {...WIDE, mouth: 'grin', vis: 'E'}), ...body('USTAD')]);

// KISAN = RC's miner 2: oval eyes, a tiny dot mouth, nods (eyes shut, smile) then the teeth grimace, a blink; wide shot: wide eyes,
// blank mouth, money in his face (happy eyes), then a wide grin as he runs
export const KISAN_PERF = sortK([...runs(OPEN, [[150, SMALLO]]), k(168, SHUT), k(169, CLOSED), k(170, TEETH), k(171, SQUINT), k(172, {...OPEN, ...GRIM}),
  k(196, SQUINT), k(197, SHUT), k(199, OPEN),
  k(226, {...WIDE, ...LINE}), k(262, {...HAPPY, ...CLOSED}), k(274, {...HALF, ...SMIRK}), k(276, {...WIDE, ...OO}), k(278, {...WIDE, mouth: 'grin', vis: 'E'}),
  ...body('KISAN')]);
