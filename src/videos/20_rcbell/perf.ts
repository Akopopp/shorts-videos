// 20_rcbell PERF track - the sleeper's face, head and arms keyed FRAME BY FRAME on RC "What the Grave Bell Really Meant" 13.4-15.2 s
// (frame 0 here = RC 13.400 s). Read off 30 fps frames with tools/rcmatch (facegeo.py = head circle + features in head radii R,
// rcall contact sheet = the eye state of every frame). L / R = screen-left / screen-right.
// v15 RC eye language (kit eye v7): a solid black OVAL + a separate thick LID LINE.
//   WIDE  = white circle, thick ring, small pupil            ALMOND = white lens (lids closed onto the white), pupils to one side
//   SUSP  = lid line cutting the top of a tall oval            TIRED  = lid line FLOATING over a small flat oval (thin gap)
//   OPEN  = lid line resting on a tall oval                    SHUT   = thick flat dash (a 1-frame BLINK between expressions)
//   HAPPY = thick ︵ arcs
// RC switches eye / brow / mouth states on ONE frame (no tweening), while the head (roll / nod / turn) moves continuously.
import type {PerfKey} from '../../engine/chars/pose';
type E = Partial<PerfKey>;
const WIDE: E = {es: 1.3, uL: 0, uR: 0, dL: 0, dR: 0};   // v15e: RC's startled eyes are ~0.38 R across
const ALMOND: E = {es: 1.3, uL: 0.375, uR: 0.375, dL: 0.25, dR: 0.25};
const SHUT: E = {es: 1, uL: 1, uR: 1, dL: 0, dR: 0};
const TIRED: E = {es: 1, uL: 0.5, uR: 0.5, dL: 0.5, dR: 0.5};
const SUSP: E = {es: 1, uL: 0.25, uR: 0.25, dL: 0, dR: 0};
const OPEN: E = {es: 1, uL: 0.125, uR: 0.125, dL: 0, dR: 0};
const HAPPY: E = {es: 1, uL: 0, uR: 0, dL: 1, dR: 1};
const HIDE = 0.14, PEEK = 0.04, UP = -0.015;   // v15e brow heights for the new cap: under the band / INSIDE the shade band (RC's resting brows) / below its line, just over the eyes
const k = (f: number, o: E): PerfKey => ({f, tr: 1, ease: 'lin', ...o});
const FACE: PerfKey[] = [
  // startled awake (far, small in frame): wide white eyes, centred pupils, brows under the band, a little hooked frown
  k(0, {...WIDE, tL: 0, tR: 0, look: 0, ly: 0, bhL: HIDE, bhR: HIDE, baL: 0, baR: 0, bc: 0, mouth: 'frown', vis: 'M', mt: -0.4, ms: 0,
    hL: 'open', hR: 'open', sh: 0.135, shx: 0.85, hy: -0.081, hx: -0.029}),   // v15f: RC's arm tops tuck under the head's lower edge (~0.9 R down, 0.5 R out); the head sits 0.1 R left of the body centre
  // the lids drop onto the white (almond), pupils hard right; mouth a slanted leaf
  k(6, {...ALMOND, look: 1.3, mouth: 'line', mt: 0, ms: 0.6}),
  k(7, {...SHUT, look: 0, mt: 0.3, ms: 0.3}),                                  // blink
  k(8, {...TIRED, mt: 0.2, ms: 0.6, bhR: PEEK}),                               // flat tired look
  // suspicious: lid lines cut tall ovals that look left; both brows peek under the band, then the left brow comes down, arched + angled in
  k(9, {...SUSP, look: -0.8, bhL: UP, bhR: UP, mt: 0.3, ms: 0.5}),   // RC f9: both brows flat right over the eyes, under the shade line
  k(11, {bhL: UP, baL: 0.14, bc: 2}),
  k(18, {mouth: 'o', mt: 0, ms: 0}),
  k(20, {bhL: UP + 0.004}),
  k(23, {es: 1, uL: 0.5, uR: 0.5, dL: 0.3, dR: 0.3}),                          // eyes sag on the way to closing
  k(24, {...SHUT, bhL: HIDE, bhR: HIDE}),                                      // head rolled over, eyes shut
  // suspicious again, head still rolled: left brow angled down, right brow raised in an arc
  k(26, {...SUSP, look: -0.9, bhL: UP, baL: 0.16, bhR: UP + 0.012, baR: 0.18, bc: 2}),
  k(36, {...TIRED, bhL: PEEK, bhR: HIDE, baL: 0, baR: 0, bc: 0}),
  k(37, {...SHUT}),                                                            // blink
  k(38, {...TIRED, look: -0.2, mouth: 'line', mt: 0.5, ms: 0.35}),
  // 'probably...': eyes open (lid resting on the oval), brows under the band, a lifted leaf of a mouth
  k(39, {...OPEN, look: 0.1, bhL: PEEK, bhR: HIDE, mt: 0.6, ms: 0.35}),   // RC f38-42: only the left brow shows, inside the shade band
  k(42, {...TIRED, mouth: 'smile', mt: 0.4, ms: 0.3}),
  // '...the wind.': happy closed arcs, crescent smile, both brows just peeking under the band; the hand comes up to scratch
  k(43, {...HAPPY, bhL: PEEK, bhR: PEEK, baL: -0.06, baR: -0.06, mt: 0.8, ms: 0.3}),
];
// ---- arms (v15): hands PLANTED on the quilt like RC (thin arms, elbows out), solved with tools/rcmatch/armik.py from RC hand positions
// relative to the hip and the frame's torso tilt: the left hand slides out across the quilt as he leans (f22-36), comes back (f40-47),
// then the left arm goes up and scratches the side of the cap (f49-53, arm stretched 1.35 so the hand reaches the band like RC).
const ARMS: PerfKey[] = [
  {f: 0, sync: 1, tr: 1, ease: 'io', aL: [0.204, -0.48, 0], aR: [0.327, -0.421, 0], stL: 1.03, stR: 1.03},
  {f: 9, tr: 3, ease: 'io', aL: [0.574, -0.94, 0], aR: [0.179, -0.421, 0], stL: 1.03, stR: 1.03},
  {f: 19, tr: 3, ease: 'io', aL: [0.437, -0.945, 0], aR: [0.373, -0.507, 0], stL: 1.03, stR: 1.03},
  {f: 22, tr: 3, ease: 'io', aL: [-0.093, 1.471, 0], aR: [0.231, -0.768, 0], stL: 1.03, stR: 1.03},
  {f: 25, tr: 3, ease: 'io', aL: [0.365, 1.661, 0], aR: [0.194, -1.066, 0], stL: 1.03, stR: 1.03},
  {f: 36, tr: 3, ease: 'io', aL: [0.471, 1.651, 0], aR: [0.13, -0.999, 0], stL: 1.03, stR: 1.03},
  {f: 40, tr: 4, ease: 'io', aL: [-0.05, 1.229, 0], aR: [0.219, -0.581, 0], stL: 1.03, stR: 1.03},
  {f: 44, tr: 4, ease: 'io', aL: [0.402, -0.658, 0], aR: [0.039, -0.041, 0], stL: 1.03, stR: 1.03},
  {f: 47, tr: 3, ease: 'io', aL: [0.854, -1.537, 0], aR: [0.624, -0.981, 0], stL: 1.03, stR: 1.03},
  {f: 48, tr: 1, ease: 'snap', aL: [0.85, 0, 0], aR: [0.565, -0.965, 0], stL: 0.5, stR: 1.03},
  {f: 49, tr: 1, ease: 'io', aL: [1.553, 2.105, 0], aR: [0.57, -0.986, 0], stL: 1.25, stR: 1.03},
  {f: 50, tr: 1, ease: 'io', aL: [1.662, 1.77, 0], aR: [0.556, -1.005, 0], stL: 1.35, stR: 1.03},
  {f: 51, tr: 1, ease: 'io', aL: [2.022, 1.333, 0], aR: [0.553, -1.02, 0], stL: 1.35, stR: 1.03},
  {f: 52, tr: 1, ease: 'io', aL: [1.817, 1.57, 0], aR: [0.571, -1.037, 0], stL: 1.35, stR: 1.03},
  {f: 53, tr: 1, ease: 'io', aL: [1.54, 1.712, 0], aR: [0.592, -1.054, 0], stL: 1.35, stR: 1.03}
];
// ---- head, measured per frame on RC (facegeo): roll of the eye line (deg), yaw shift of the features (R), nod ----
// v15 body track: RC's head moves against the (matched) camera = the sleeper SWAYS: a small left sway f7-12, a forward lean f20-23 (head
// grows ~12 %), then the whole upper body rolls ~22° to screen-left f23-37 (the head counter-rolls ~7° so the eye line reads 15°), back up f38-42.
// tilt = torso roll (rad), HD = the head's own roll on top (rad, solver input), Y = extra rise (m); the forward lean is a z move in stage.ts.
const TILT: [number, number][] = [[0, 0], [6, 0], [7, 0.0585], [8, 0.0939], [9, 0.1094], [10, 0.1024], [11, 0.084], [12, 0.0629], [13, 0.0411], [14, 0.0192], [15, 0.0033], [16, -0.0013], [17, 0.0017], [18, 0.0055], [19, 0.0155], [20, 0.0477], [21, 0.11], [22, 0.1937], [23, 0.2749], [24, 0.3311], [25, 0.3562], [26, 0.3626], [27, 0.3672], [28, 0.3738], [29, 0.3809], [30, 0.3898], [31, 0.3992], [32, 0.4076], [33, 0.4132], [34, 0.4195], [35, 0.4282], [36, 0.4274], [37, 0.4021], [38, 0.3463], [39, 0.2706], [40, 0.1978], [41, 0.1479], [42, 0.1252], [43, 0.1161], [44, 0.1054], [45, 0.0899], [46, 0.0755], [47, 0.0629], [48, 0.0509], [49, 0.043], [50, 0.0384], [51, 0.0309], [52, 0.0192], [53, 0.0071]];
const HD: [number, number][] = [[0, 0], [6, 0], [7, -0.0456], [8, -0.0894], [9, -0.114], [10, -0.1101], [11, -0.0749], [12, -0.0654], [13, -0.0456], [14, -0.0204], [15, -0.0035], [16, 0.0014], [17, -0.0036], [18, -0.0096], [19, -0.0165], [20, -0.0303], [21, -0.0485], [22, -0.069], [23, -0.0851], [24, -0.0949], [25, -0.1033], [26, -0.1084], [27, -0.1115], [28, -0.1149], [29, -0.1209], [30, -0.1327], [31, -0.1433], [32, -0.1469], [33, -0.1551], [34, -0.1603], [35, -0.1683], [36, -0.1634], [37, -0.1544], [38, -0.1446], [39, -0.1263], [40, -0.1019], [41, -0.0779], [42, -0.0836], [43, -0.0719], [44, -0.0848], [45, -0.1156], [46, -0.1248], [47, -0.1109], [48, -0.0958], [49, -0.0645], [50, -0.0148], [51, 0.0228], [52, 0.0391], [53, 0.052]];
const BODY_Y: [number, number][] = [[0, 0.033], [6, 0.033], [7, 0.0379], [8, 0.033], [9, 0.026], [10, 0.016], [11, 0.002], [12, -0.0142], [13, -0.0164], [14, -0.014], [15, -0.0106], [16, -0.008], [17, -0.0037], [18, 0.0025], [19, 0.0091], [20, 0.0185], [21, 0.0252], [22, 0.0242], [23, 0.0159], [24, 0.0033], [25, -0.0078], [26, -0.0164], [27, -0.0165], [28, -0.0129], [29, -0.011], [30, -0.0074], [31, -0.0095], [32, -0.0102], [33, -0.0148], [34, -0.0199], [35, -0.0175], [36, -0.0181], [37, -0.0207], [38, -0.0191], [39, -0.0196], [40, -0.0248], [41, -0.0314], [42, -0.0399], [43, -0.0411], [44, -0.0358], [45, -0.0324], [46, -0.0336], [47, -0.0346], [48, -0.0355], [49, -0.0353], [50, -0.0333], [51, -0.0292], [52, -0.0253], [53, -0.0267]];
const BODY_X: [number, number][] = [[0, 0.038], [6, 0.038], [12, 0.044], [18, 0.0465], [24, 0.049], [30, 0.049], [36, 0.0442], [40, 0.041], [43, 0.015], [46, -0.011], [49, -0.0125], [52, -0.014], [53, -0.014]];   // v15 residual sideways offsets (m) after the tilt; v15e +0.029 = the head's hx shift back
export const BODY_Z: [number, number][] = [[0, 0], [6, 0], [7, -0.0043], [8, 0.0375], [9, 0.0598], [10, 0.0598], [11, 0.0385], [12, 0.0071], [13, -0.0111], [14, -0.0094], [15, 0.0015], [16, 0.0128], [17, 0.0314], [18, 0.0588], [19, 0.1009], [20, 0.1692], [21, 0.225], [22, 0.237], [23, 0.2103], [24, 0.1592], [25, 0.0995], [26, 0.0442], [27, 0.0243], [28, 0.0288], [29, 0.0314], [30, 0.0367], [31, 0.0389], [32, 0.0429], [33, 0.0348], [34, 0.0248], [35, 0.0371], [36, 0.0396], [37, 0.0492], [38, 0.0851], [39, 0.092], [40, 0.0498], [41, -0.0229], [42, -0.0929], [43, -0.0967], [44, -0.0295], [45, 0.038], [46, 0.0646], [47, 0.059], [48, 0.0389], [49, 0.0112], [50, -0.014], [51, -0.0201], [52, -0.0105], [53, -0.0035]];
const SHIFT: [number, number][] = [[0, 0.35], [5, 0.35], [6, 0.01], [7, 0.0], [8, -0.08], [9, -0.07], [19, -0.07], [20, -0.06], [36, -0.06],
  [37, -0.02], [42, -0.02], [43, 0.03], [53, 0.03]];
const NOD: [number, number][] = [[0, 0], [6, 0], [7, 0.062], [8, -0.000], [9, -0.023], [10, -0.012], [11, 0.020], [12, 0.056], [13, 0.083], [14, 0.100], [15, 0.109], [16, 0.115], [17, 0.108], [18, 0.089], [19, 0.066], [20, 0.031], [21, -0.004], [22, -0.016], [23, -0.004], [24, 0.024], [25, 0.061], [26, 0.099], [27, 0.105], [28, 0.092], [29, 0.087], [30, 0.079], [31, 0.068], [32, 0.051], [33, 0.041], [34, 0.027], [35, -0.010], [36, -0.031], [37, -0.045], [38, -0.060], [39, -0.047], [40, -0.002], [41, 0.078], [42, 0.154], [43, 0.160], [44, 0.105], [45, 0.047], [46, 0.021], [47, 0.020], [48, 0.031], [49, 0.070], [50, 0.121], [51, 0.152], [52, 0.170], [53, 0.203]];   // from RC mouth height vs our nod-0 baseline
const YAW_GAIN = 1.25 * 0.62;
const track = (a: [number, number][], ch: 'hd' | 'turn' | 'nod' | 'tilt' | 'y' | 'x', fn: (v: number) => number): PerfKey[] =>
  a.map(([f, v], i) => ({f, tr: i ? Math.max(1, f - a[i - 1][0]) : 1, ease: 'lin', [ch]: fn(v)} as PerfKey));
export const SLEEPER_PERF: PerfKey[] = [...FACE, ...ARMS, ...track(HD, 'hd', (v) => v), ...track(TILT, 'tilt', (v) => v), ...track(BODY_Y, 'y', (v) => v), ...track(BODY_X, 'x', (v) => v),
  ...track(SHIFT, 'turn', (s) => Math.asin(s) / YAW_GAIN), ...track(NOD, 'nod', (v) => v)];
/** the forward lean (m toward the lens) at frame f, linear between keys */
const lerpT = (a: [number, number][], f: number) => { if (f <= a[0][0]) return a[0][1]; for (let i = 1; i < a.length; i++) if (f <= a[i][0]) { const [f0, v0] = a[i - 1], [f1, v1] = a[i]; return v0 + ((v1 - v0) * (f - f0)) / (f1 - f0); } return a[a.length - 1][1]; };
export const bodyZ = (f: number) => lerpT(BODY_Z, f);
/** v15e the quilt is ATTACHED to him (RC): bed-local x / z of his body card and the hip rise, per frame */
export const blanketAt = (f: number) => ({x: lerpT(BODY_X, f), z: -0.15 + bodyZ(f), y: lerpT(BODY_Y, f)});
