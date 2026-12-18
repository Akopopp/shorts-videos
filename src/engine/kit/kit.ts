// PATH: code/src/engine/kit/kit.ts   (STYLE KIT v3: RC formula measured on 'How Mine Salting Worked')
// ONE import gives a Short the whole character style:
//   import {applyKitFeel, applyKitLook, KIT_CAST} from '../../engine/kit/kit';
//   - module load: kit PROPORTIONS (longer coat-torso, shorter legs), kit INK (thinner near-black), the cast, outfits and faces
//   - applyKitFeel()      once in stage.ts
//   - applyKitLook(tod)   every frame in set.tsx SetBefore
// Nothing here runs unless a story imports this file -> 01-13 and 06_sun render exactly as before (each render loads ONE story).
// v2 (round 1): egg head (taller than wide), white eyes with pupil + lid line at ~45 % down the head, face group 1.4x and centred,
// features stay readable in 3/4 and profile, ear near the back of the head, open mouths in the expressions, strong brow tilt,
// smooth curly hair, soft face light (no shine blotch), torso +30 % / legs -20 %, bigger shoes, stronger contact shadow,
// high-contrast clothes details, thinner #1a1410 outline, Gus' cap lower.
import {LOOKS, SHAPES, EXPR, SK, INK, INK_IN, OUTFITS, INK_W, INKST, shadeHex, mk, brush, ell, inkS, setInkStyle, type OutfitCtx, type PartTex} from '../chars/charparts';
import {setCharShade, setCharShadow, setInkSide, setFaceStyle, setEyeTex, setHands, setRcFlex, setRigFeel, CARD_SHADOW} from '../chars/rig';
import {FACE_U, FACE_OVR} from '../chars/faceLight';
import {REACT} from '../chars/pose';
import {HAIR27} from '../chars/cp_head';
import {LOOK_LIGHT, RENDER_CAM, type Tod} from '../look/look';

// ============================================ THE STYLE NUMBERS ============================================
export const KIT = {
  /** outline: colour and width multiplier (x the engine's 0.017 / 0.007 m) */
  // v14 (RC pixel scans): the outline is THIN (~0.04 R on the sides, ~0.055 R at the chin) and navy-violet, not brown
  ink: {col: '#1d1a2b', k: 1.0},   // v15c: RC marker outline: thin side 0.03 R, heavy side ~0.085 R on ~40 % of the round (INK_W below)
  /** body proportions (x the engine skeleton): torso / coat longer, legs shorter */
  body: {torso: 1.38, legs: 0.95, coatBelowHip: 0.05},
  /** head size and shape: egg, taller than wide, a little wider at the top (negative jaw) */
  headK: 1.08,
  // v15f RC head is NOT a circle (measured on the sleeper f12-52): flatter on the lower right, fuller lower left, the left side runs straighter up
  head: {w: 1.0, h: 0.98, jaw: 0, sq: 2.05, sk: 0, lean: 0, tilt: 0, // v15i LEFT side measured on RC's outline (aligned on the right side + chin): the side runs straight up from the cap band, then the
    // lower left narrows towards the chin like an EGG (the [145, 22, -0.11] dent) - smooth, no corner
    prof: [[72, 14, -0.035], [112, 16, 0.02], [185, 30, 0.08], [-5, 30, 0.05]] as [number, number, number][]},   // v15h: round chin; the LEFT side rounds up, then runs STRAIGHT up to the cap band (no bulge); right side fuller
  skin: '#fbf8f3',
  /** face: eye / mouth scale, face shift (+ = up, m per headK), eye spacing, brow length / lift / tilt gain, feature yaw, hat eye ceiling */
  // v14 (measured on RC frame crops, head radius R): eyes 0.27 R apart from the centre, brows sit just over the eyes (0.12 R above), mouth 0.22 R wide
  face: {eye: 1.0, mouth: 1.05, dy: 0.0, sp: 0.81, brow: 1.1, by: -0.03, bt: 1.4, yawK: 0.62, ceil: 0.03, my: -0.022, ms: 0.85, bth: 0.55, rcm: 1, ey: -0.013},
  /** white eye: half width / height (m, before eye scale and headK), pupil size (x eye), lid line weight */
  // v14 (RC crops): black eye 0.092 R x 0.11 R (half sizes), WIDE eye a big white disc 0.24 R with a small pupil (0.26 of the eye)
  eye: {rx: 0.046, ry: 0.048, pupil: 0.19, lid: 0.0145, lidW: 0.0495, shutW: 0.042, arc: 0.019, drx: 0.025, dry: 0.036, wideAt: 1.1, ring: 0.012},
  inkSide: {k: 0.004, limb: 0.45, vy: 0.3},
  hands: {dot: true, r: 0.03, shoe: 0.85, blob: 0.36, blobR: 0.3, limbK: 1.5},   // v15d: RC arms are thick black tubes, measured ~0.115 R
  flex: {head: 1.2, jiggle: 0},   // v23 note: RC's head is measured RIGID (width/R +-0.5% f9-53) but Abdullah prefers the livelier v20 look -> kept 1.2
  /** face light: soft one-side shade cell, no hard edge; faceLight shine nearly off */
  shade: {op: 0.3, t0: -0.05, t1: 0.55, col: [0.78, 0.76, 0.9] as [number, number, number]},
  faceLight: {shine: [0.03, 0.6] as [number, number], shape: [-0.95, 0.6] as [number, number], dir: 0.6, form: 0.65, chin: 0.55},
  shadow: 0.32,
  // v26 (Abdullah: "ours moves like shaken jelly, RC like a living being"; measured with tools/headtrack.py): RC moves on smooth eased
  // S-curves between (slowly drifting) holds - no squash pops, no wobble, no fast head bob. Old jelly values: bodyPop 0.11, headPop 0.095,
  // nodPop 0.07, exprPop 0.09, exprSquash 0.1, breathSq 0.02, flex.jiggle 1.0.
  feel: {bodyPop: 0, headPop: 0, nodPop: 0, exprPop: 0, exprSquash: 0, breathSq: 0.008, walkBob: 0.06, faceUnderHat: true, featurePitch: 0.3, legSplay: 0.06, kneeBend: 0.22, smooth: 1, smoothF: 3},   // v26b: 8 was too slow (owner)
  cloth: {lit: [1.0, 0.55] as [number, number], fold: 0.45, body: [0.4, 0.4, 0.28, 0.22] as [number, number, number, number],
    /** v27 marker gloss (Abdullah: RC colours look glossy marker, ours dry): saturation, strokes, gloss streak, edge depth */
    marker: [0.28, 0.07, 0.32, 0.24] as [number, number, number, number]},
  /** v24 RC REACTION RHYTHM, measured on the 4 RC Shorts (rcmatch/react, docs/RC_RULES.md 'Reaction rhythm'): a face beat every ~0.5 s
   *  (1.5-2.2 beats per second of face screen time), holds 0.3-0.7 s, 2-3 face channels per beat, snaps of 2-3 frames.
   *  Idle characters get it automatically (glance every 1.1 s + a layered micro every 0.6-1.0 s = ~2 beats/s); story beats come from perf keys. */
  react: {glanceHoldF: 33, glanceEaseF: 3, microMinF: 18, microRangeF: 12, microInF: 2, microHoldMinF: 8, microHoldRangeF: 7, microOutF: 3, layer: 2},
};
export const KIT_CAST = ['max', 'gus', 'mae', 'reed'] as const;
// ===========================================================================================================

// ---------------- module load: ink + proportions (before any texture is painted) ----------------
setInkStyle(KIT.ink.col, KIT.ink.k);
RENDER_CAM.near = 0.3; RENDER_CAM.auto = true;
// v15c RC MARKER outline (measured on RC heads, tools/rcmatch/outlineprof.py): thin ~0.03 R on the lit side, heavy ~0.085 R on the
// shadow side, the heavy arc ~40 % of the round centred ~35° below screen-right, and the heavy part grows INWARD (the fill is not a circle)
Object.assign(INK_W, {ang: 25, min: 0.72, max: 2.3, c0: -0.5, p: 4, inward: 1, out: 0.5, wob: 0, smooth: 14});   // v15g: a SOLID felt marker (no brush wobble, clean smooth edges)   // v15f RC marker (measured): ~0.14 R on the right / lower right, ~0.09 R at the chin, ~0.045 R on the left
CARD_SHADOW.on = true; FACE_OVR.castK = 0;   // v3: real silhouette shadows on the world (RC), no self-shadow on the flat cards   // v3: no stripe artifacts on the stacked character cards in wide shots
{ const t = KIT.body.torso, l = KIT.body.legs;
  Object.assign(SK, {T: 0.468 * l, S: 0.457 * l, NECK: 0.43 * t, SY: 0.31 * t, TOP: 0.49 * t, BOT: KIT.body.coatBelowHip}); }

const PI = Math.PI;
const soft = (a: number) => `rgba(26,20,16,${a})`;
const L_ = LOOKS as unknown as Record<string, object>, S_ = SHAPES as unknown as Record<string, object>;
const add = (who: string, look: object, shape: Partial<typeof KIT.head> = {}) => {
  // v15f RC limbs for EVERY kit character: straight bones + a small rounded elbow (no rubber-hose bow)
  L_[who] = {headK: KIT.headK, skin: KIT.skin, faceCol: KIT.skin, earBack: 0.5, wide: 1.2, armEl: 0, armCorner: 0.42, ...look, shoe: KIT.ink.col}; S_[who] = {...KIT.head, ...shape}; };
/** v24: the cast module (kit/cast20.ts) registers its people through the same door (kit defaults + RC rules) */
export const kitAdd = add;

// ---------------- the cast ----------------
// MAX - the hero: textured dark-brown curls, cobalt quilted coat, tan belt, charcoal trousers, brown boots
add('max', {hair: '#2e1d14', hairStyle: 'part', outfit: 'quilt', main: '#3b6fc4', second: '#f3ead8', accent: '#e8b040', pants: '#3a3f4e', shoe: '#5a3424', wide: 1.2});
// GUS - older man: grey hair, walrus moustache, brown tweed flat cap, mustard tweed waistcoat, red neckerchief
add('gus', {hair: '#cfc9c2', hairStyle: 'part', hat: 'flatcap', hatCol: '#6e5a44', hatBand: '#4e3e2e', hatStripe: '#8c7a62', hatDy: 0.045, mustache: 'walrus', ears: true,
  outfit: 'tweed', main: '#c09a3e', second: '#f4ecdc', accent: '#c8402e', check: '#7a5a1e', pants: '#4a4a56', shoe: '#3a2418', wide: 1.3, scale: 0.92},
  {w: 1.06, h: 1.04, jaw: 0, sq: 2.45});
// MAE - the woman: auburn bun, raspberry polka-dot dress with a lace collar
add('mae', {hair: '#a8452a', hairStyle: 'bun', outfit: 'dress', main: '#c8466e', second: '#f6efe2', accent: '#2f6f73', dots: '#f6dce4', lace: true, shoe: '#5a2a22', scale: 0.96, wide: 1.12},
  {w: 0.98, h: 1.1, jaw: -0.08, sq: 2.2});
// REED - the official: park ranger, tan campaign hat, sage-grey uniform shirt, dark tie, badge, olive trousers
add('reed', {hair: '#2a1f1a', hairStyle: 'part', hat: 'ranger', hatCol: '#b08a52', hatBand: '#5a3e22', ears: true,
  outfit: 'ranger', main: '#9aa58a', second: '#2e2e26', accent: '#d8b040', badge: '#e8c040', pants: '#4d5a40', shoe: '#2a1d1a', wide: 1.12, scale: 1.06},
  {w: 1.02, h: 1.08, jaw: 0.02, sq: 2.45});

// ---------------- v3 NEW CAST candidates (original designs: RC formula, our own faces / clothes / hats) ----------------
add('leo',   {hair: '#d9772b', hairStyle: 'quiff', outfit: 'leoTop', main: '#e0562e', second: '#f4ead6', accent: '#2b4a8a', pants: '#2f3b5c', wide: 1.15});
add('nina',  {hair: '#1d1a22', hairStyle: 'bob', glasses: true, outfit: 'ninaTop', main: '#e8b23a', second: '#2d2d3a', accent: '#c8402e', pants: '#394a7a', scale: 0.95, wide: 1.1});
add('bruno', {hair: '#3a2618', hairStyle: 'shag', hat: 'beanie', hatCol: '#4a4a52', hatBand: '#2e2e34', hatDy: 0.03, mustache: 'brush', outfit: 'brunoTop', main: '#3f7d4a', second: '#a8743c', accent: '#e8b040', pants: '#7a5430', wide: 1.5, scale: 1.0});
add('pip',   {hair: '#f0c040', hairStyle: 'kid', outfit: 'pipTop', main: '#7bc043', second: '#f4ead6', accent: '#e0562e', pants: '#3a4a6a', scale: 0.74, wide: 1.1});
add('doc',   {hair: '#dcd8d0', hairStyle: 'slick', glasses: true, mustache: 'handlebar', ears: true, outfit: 'labcoat', main: '#f2f2ee', second: '#6a8fc8', accent: '#c8402e', pants: '#4a4a56', scale: 0.93, wide: 1.15});
add('vic',   {hair: '#1f1a18', hairStyle: 'slick', hat: 'fedora', hatCol: '#2e4a3a', hatBand: '#1a2a20', outfit: 'suit', main: '#4a4f5c', second: '#f4ead6', accent: '#c8402e', pants: '#3a3e48', scale: 1.08, wide: 1.3});
add('rosa',  {hair: '#e8e4de', hairStyle: 'wave', hat: 'cloche', hatCol: '#8a4a8c', hatBand: '#5a2a5c', glasses: true, outfit: 'dress', main: '#6a3d7a', second: '#f6efe2', accent: '#e8b040', dots: '#e9c8ef', lace: true, scale: 0.86, wide: 1.15});
add('cole',  {hair: '#2a1f1a', hairStyle: 'part', hat: 'police', hatCol: '#1f2c4a', hatBand: '#111a2e', hatDy: 0.05, ears: true, outfit: 'police', main: '#2a3a5e', second: '#f0ece0', accent: '#e8c040', badge: '#e8c040', pants: '#1f2c4a', scale: 1.05, wide: 1.15});

// ---------------- v3 extra cast (train story): the driver + crowd extras ----------------
add('hank',  {hair: '#3a2a1e', hairStyle: 'part', hat: 'cap', hatCol: '#2f4f7f', hatBand: '#1f3456', mustache: 'walrus', ears: true, outfit: 'overalls', main: '#e8e0cc', second: '#2f4f7f', accent: '#c8402e', pants: '#2f4f7f', wide: 1.3, scale: 1.0});
add('tess',  {hair: '#5a3020', hairStyle: 'bun', outfit: 'dress', main: '#2f8f8a', second: '#f6efe2', accent: '#e8b040', dots: '#d8f0ec', lace: true, scale: 0.94, wide: 1.1});
add('omar',  {hair: '#1f1a18', hairStyle: 'quiff', outfit: 'jacket', main: '#5a7a3a', second: '#f0e6d2', accent: '#e8b040', pants: '#3a3e48', scale: 1.02, wide: 1.2});
add('ivy',   {hair: '#c8742a', hairStyle: 'bob', outfit: 'dress', main: '#d8504a', second: '#f6efe2', accent: '#2f6fb0', dots: '#f6d0cc', scale: 0.93, wide: 1.1});
// 18_rcbench / RC trench benchmark: two of OUR soldiers (round steel helmet, field-grey jacket with a belt + pouches)
add('pvt',   {hair: '#2a1f1a', hairStyle: 'part', hat: 'helmet', hatCol: '#6a6e66', hatBand: '#4a4e48', outfit: 'jacket', main: '#7d8274', second: '#e8e2d0', accent: '#3a3a36', pants: '#5a5e56', scale: 0.9, wide: 1.05});
add('cpl',   {hair: '#5a3a22', hairStyle: 'part', hat: 'helmet', hatCol: '#62665e', hatBand: '#44483f', glasses: true, outfit: 'jacket', main: '#767b6e', second: '#e8e2d0', accent: '#3a3a36', pants: '#565a52', scale: 0.92, wide: 1.0});
// 20_rcbell: OUR sleeper (green-and-cream knit nightcap, pale blue pyjama top, sideburns)
add('sleeper', {hair: '#6a4a2e', hairStyle: 'bald', hat: 'beanie', hatFlat: true, hatCol: '#2f7a5a', hatBand: '#f0e6cc', hatDy: 0, outfit: 'pjs', main: '#cfe0f2', second: '#f4f0e6', accent: '#8fa9d6', pants: '#cfe0f2', scale: 1.0, wide: 0.95,
  armZ: 0.09, armZ0: 0.004, armWR: 1.35, handHole: '#e9dcc6',
  hatShade: {c: 0.1, s: 0.38, top: 0.7, colL: '#ded8dc', colR: '#abaec0', w: 0.011}});   // v15e RC: the shade band under the cap (brows sit in it)   // v15e RC: arm tops tuck under the head, forearms + hands lie ON the quilt, right arm heavier (marker), fist dot
add('sam',   {hair: '#2a1f1a', hairStyle: 'kid', hat: 'beanie', hatCol: '#e0702e', hatBand: '#a8501e', hatDy: 0.03, outfit: 'kid', main: '#3a6ab0', second: '#f4ead6', accent: '#e8b040', pants: '#3a4a6a', scale: 0.72, wide: 1.1});

// ---------------- faces: readable, matched to the action, not exaggerated ----------------
type ExprRec = Record<string, {e: string; b: string; m: string; v?: 'A' | 'E' | 'O'; f: typeof EXPR.neutral.f}>;
const EX = EXPR as unknown as ExprRec;
EX.neutral = {...EX.neutral, e: 'dot', f: {...EX.neutral.f, u: [0.24, 0.24], t: [0, 0], ba: [-0.04, -0.04], bh: [0.006, 0.006], ms: 0.25, mt: 0.15}};
EX.happy = {...EX.happy, v: 'E'};                                                   // open smile with a little tongue
EX.laugh = {e: 'closed', b: 'up', m: 'grin', v: 'A', f: {...EX.closed.f, bh: [0.014, 0.014], ba: [-0.12, -0.12], mt: 1, nod: 0.08}};   // ^ ^ + big open mouth, teeth
EX.surprised = {...EX.surprised, f: {...EX.surprised.f, es: 1.2, bh: [0.03, 0.03]}};
EX.scared = {...EX.scared, m: 'scream', v: 'O', f: {...EX.scared.f, es: 1.2, bh: [0.03, 0.03]}};
EX.shock = {...EX.shock, m: 'scream', v: 'A', f: {...EX.shock.f, es: 1.3}};
/** the expression set of the character sheet (talking = forced visemes A / E / O on the resting face) */
export const KIT_FACES: {label: string; expr: string; vis?: 'A' | 'E' | 'O'; sweat?: boolean}[] = [
  {label: 'neutral', expr: 'neutral'}, {label: 'smug', expr: 'smug'}, {label: 'happy', expr: 'happy'},
  {label: 'big laugh', expr: 'laugh'}, {label: 'surprised', expr: 'surprised'}, {label: 'scared', expr: 'scared'},
  {label: 'worried', expr: 'worried', sweat: true}, {label: 'angry', expr: 'angry'}, {label: 'sad', expr: 'sad'},
  {label: 'suspicious', expr: 'suspicious'}, {label: 'talk A', expr: 'neutral', vis: 'A'}, {label: 'talk E', expr: 'neutral', vis: 'E'},
  {label: 'talk O', expr: 'neutral', vis: 'O'}, {label: 'shocked', expr: 'shock'}, {label: 'grin', expr: 'grin'},
];

// ---------------- the kit eye: white oval + black pupil (+ catch light) + upper-lid line; lids cut the eye (the face shows through) ----------------
function kitEyeTex(u: number, d: number, t: number, s: 1 | -1, px: number, py: number, es = 1): PartTex {
  // v15 RC eye vocabulary (measured on RC crops, R = head radius):
  //  - normal: a SOLID BLACK OVAL (0.19R x 0.26R) + a separate thick LID LINE above it (0.375R long, 0.055R thick, round ends).
  //    u = where the lid line sits (0 = no line, 1/8 = resting on the oval top, more = it comes down and CUTS the oval top flat: RC suspicious);
  //    d = the oval FLATTENS from the top (RC tired / heavy: a small flat oval with the lid line floating just above it, a thin gap between);
  //    px / py = the oval slides under the line (gaze).
  //  - u + d >= 1 = shut: a thick straight dash (sleepy / upper closed) or a thick ︵ arc (happy / lower closed).
  //  - wide (surprise / shock / scared): a white lens with one thick ring and a small pupil (es >= wideAt).
  const N = 8, c01 = (x: number) => Math.min(1, Math.max(0, x)), ui = Math.round(c01(u) * N), di = Math.round(c01(d) * N), ti = Math.max(-10, Math.min(10, Math.round(t / 0.08)));
  const wide = es >= KIT.eye.wideAt;
  return mk(`eyes-kit10:${wide ? 1 : 0}:${ui}:${di}:${ti}:${s}:${px}:${py}`, 0.17, 0.17, 0.085, 0.085, 1500, (g) => {
    const rx = wide ? KIT.eye.rx : KIT.eye.drx, ry = wide ? KIT.eye.ry : KIT.eye.dry, U = ui / N, D = di / N, k = -s * Math.tan(ti * 0.08), X = rx * 1.15;
    const th = KIT.eye.lid, LW = KIT.eye.lidW;
    // shut (black eye): the lid line all the way down (u = 1) = a thick flat dash; the oval flattened away (d >= 7/8) = a thick ︵ arc (happy).
    // (u and d are independent here: tired = lid line floating over a flat oval, never 'shut' by their sum)
    const topO = -ry + 2.45 * ry * D, botO = ry - 0.35 * ry * D, ylo = -ry + 2 * ry * (U - 1 / N) * 1.15;
    if (!wide && (di >= N - 1 || ui >= N || ylo >= botO - 0.002 || botO - topO < 0.004)) {
      const happy = di >= N - 1 || (D >= 0.5 && D > U), W = KIT.eye.shutW, rise = happy ? KIT.eye.arc : 0, ym = ry * 0.3 - rise * 0.35;
      brush(g, [-W, ym + rise - k * W], [0, ym - rise], [W, ym + rise + k * W], th * 0.8, th, th * 0.8); return;
    }
    if (wide) {   // v14 RC: the white eye is the ellipse MINUS the lids (a lens / almond when they close), filled white, ONE thick ring round
      const flat = U + D >= 0.5 ? 0.3 : 1, bowU = 0.45 * ry * Math.min(1, 2.5 * U) * flat, bowD = 0.4 * ry * Math.min(1, 2.5 * D) * flat;
      const yU = (x: number) => -ry + 2 * ry * U + k * x - bowU * (1 - (x / rx) ** 2) + bowU;
      const yD = (x: number) => ry - 2 * ry * D + 0.5 * k * x + bowD * (1 - (x / rx) ** 2) - bowD;
      if (ui + di >= N) { brush(g, [-rx, 0], [0, -0.01 * (D - U)], [rx, 0], th * 0.8, th, th * 0.8); return; }
      if (U + D >= 0.5) {   // v15 ALMOND (RC f6): lids closed onto the white = a wide flat lens with POINTED ends, ring round, pupil slid to the side
        const o = 1 - U - D, W = rx * 1.06, hT = 0.65 * ry * o + 0.004, hB = 0.65 * ry * o + 0.004, yc = ry * (U - D) * 0.35, kk = k * 0.6;
        const lens = () => { g.beginPath(); g.moveTo(-W, yc - kk * W); g.quadraticCurveTo(0, yc - 2 * hT, W, yc + kk * W); g.quadraticCurveTo(0, yc + 2 * hB, -W, yc - kk * W); g.closePath(); };
        lens(); g.fillStyle = '#ffffff'; g.fill();
        const cx = (px / 2) * W * 0.62, cy = yc + py * hT * 0.3, pr = KIT.eye.pupil;
        g.save(); lens(); g.clip(); g.beginPath(); ell(g, cx, cy, rx * pr, rx * pr); g.fillStyle = INK; g.fill(); g.restore();
        INKST.raw++; lens(); g.strokeStyle = INK; g.lineWidth = KIT.eye.ring; g.lineJoin = 'round'; g.stroke(); INKST.raw--; return;
      }
      const M = 40, top: [number, number][] = [], bot: [number, number][] = [];
      for (let i = 0; i <= M; i++) {
        const x = -rx + (2 * rx * i) / M, e = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2)), t0 = Math.max(-e, ui > 0 ? yU(x) : -e), b0 = Math.min(e, di > 0 ? yD(x) : e);
        if (b0 > t0 + 1e-4) { top.push([x, t0]); bot.push([x, b0]); }
      }
      if (top.length > 1) {
        const path = () => { g.beginPath(); top.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); for (let i = bot.length - 1; i >= 0; i--) g.lineTo(bot[i][0], bot[i][1]); g.closePath(); };
        path(); g.fillStyle = '#ffffff'; g.fill();
        const cx = px * rx * 0.25, cy = py * ry * 0.2 + ry * 0.05, pr = KIT.eye.pupil;
        g.save(); path(); g.clip(); g.beginPath(); ell(g, cx, cy, rx * pr, ry * pr); g.fillStyle = INK; g.fill(); g.restore();
        INKST.raw++; path(); g.strokeStyle = INK; g.lineWidth = KIT.eye.ring; g.lineJoin = 'round'; g.stroke(); INKST.raw--;
      }
      return;
    }
    // the oval (flattened from the top by d, a little from the bottom too; flat ovals are a touch wider, RC)
    const top = topO, bot = botO, hh = Math.max(0.0045, (bot - top) / 2), yc = (top + bot) / 2 + py * ry * 0.12, ox = px * rx * 0.32;
    g.beginPath(); ell(g, ox, yc, rx * (1 + 0.18 * D), hh); g.fillStyle = INK; g.fill();
    if (ui > 0) {   // the lid line: lower edge at yl; where it is below the oval top it cuts the oval flat (destination-out above it)
      const yl = ylo, arch = 0.0016;
      g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
      g.beginPath(); g.moveTo(-X * 2, -ry * 3); g.lineTo(X * 2, -ry * 3); g.lineTo(X * 2, yl + k * X * 2); g.lineTo(-X * 2, yl - k * X * 2); g.closePath(); g.fill(); g.restore();
      const yc0 = yl - th * 0.45;
      brush(g, [-LW, yc0 - k * LW], [0, yc0 - 2 * arch], [LW, yc0 + k * LW], th * 0.85, th, th * 0.85);
    }
  });
}

// ---------------- outfits (placed on the bean by fractions, so they follow the kit proportions; readable details) ----------------
const ob = OUTFITS as unknown as Record<string, {inside: (o: OutfitCtx) => void; over?: (o: OutfitCtx) => void}>;
/** height on the bean: 0 = top, 1 = bottom */
const Yf = (o: OutfitCtx) => (t: number) => o.top + t * (o.bot - o.top);
/** just under the chin (everything above is hidden behind the big head) */
const chinY = (o: OutfitCtx) => { const hk = o.L.headK ?? 1, h = (SHAPES as unknown as Record<string, {h: number}>)[o.who]?.h ?? 1; return -(SK.NECK + (SK.HC - SK.RY * h) * hk) + 0.008; };
function collar(o: OutfitCtx, c: number, fill: string) { for (const s of [-1, 1]) o.patch([[s * 0.03, c], [s * 0.36, c - 0.01], [s * 0.3, c + 0.07], [s * 0.08, c + 0.06]], fill, INK_IN); }
function badge(o: OutfitCtx, lon: number, y: number, col: string) {
  if (o.vis(lon) < 0.15) return;
  const [x] = o.px(lon, y), cv = Math.max(0.25, o.vis(lon)), g = o.g, w = 0.03 * cv;
  g.beginPath(); g.moveTo(x - w, y - 0.026); g.lineTo(x + w, y - 0.026); g.lineTo(x + w, y + 0.008); g.quadraticCurveTo(x, y + 0.04, x - w, y + 0.008); g.closePath();
  g.fillStyle = col; g.fill(); g.lineWidth = INK_IN; g.strokeStyle = INK; g.stroke();
  g.beginPath(); ell(g, x, y - 0.004, w * 0.35, 0.01); g.fillStyle = 'rgba(255,255,255,.55)'; g.fill();
}
/** v15 SLEEPER: plain pyjama top - pale blue with thin vertical stripes, a button placket, no collar (RC-style flat, our colours) */
ob.pjs = {inside: (o) => {
  const {L} = o, Y = Yf(o), c = chinY(o), st = L.accent ?? shadeHex(L.main, 0.7);
  for (let lon = -PI; lon < PI - 1e-3; lon += 0.26) o.line([[lon, c], [lon, o.bot + 0.02]], 0.0085, st);   // v15e RC: wider, sparser stripes
  o.line([[0.0, c + 0.005], [0.0, Y(0.95)]], INK_IN * 0.7, soft(0.55));
  for (const t of [0.16, 0.3, 0.44]) o.dot(0.045, Y(t), 0.011, L.second ?? '#f4f0e6', INK_IN * 0.75);
}};
/** MAX: quilted coat to the upper thigh - strong diamond stitching, stand collar + shirt points, zip, belt + buckle, pocket flaps, ribbed hem */
ob.quilt = {inside: (o) => {
  const {L} = o, Y = Yf(o), c = chinY(o), dk = shadeHex(L.main, 0.66), hem = Y(0.88);
  o.band(hem, o.bot + 0.02, L.pants ?? '#3a3f4e');
  for (let k = -9; k <= 9; k++) { const a = k * 0.42;
    o.line([[a, c], [a + 1.45, Y(0.8)]], 0.0065, soft(0.55)); o.line([[a, c], [a - 1.45, Y(0.8)]], 0.0065, soft(0.55));
    o.line([[a + 0.07, c + 0.012], [a + 1.52, Y(0.8)]], 0.004, 'rgba(255,255,255,.26)'); }
  o.band(Y(0.8), hem, dk); for (let lon = -PI + 0.05; lon < PI; lon += 0.1) o.line([[lon, Y(0.805)], [lon, hem - 0.004]], 0.003, soft(0.35));
  o.band(Y(0.6), Y(0.665), '#6e4224');
  o.patch(o.rect(-0.1, 0.1, Y(0.585), Y(0.68)), L.accent, INK_IN); o.patch(o.rect(-0.06, 0.06, Y(0.61), Y(0.655)), '#6e4224', INK_IN * 0.7);
  o.line([[0, c + 0.04], [0, hem]], 0.014, '#23232a'); o.line([[0, c + 0.04], [0, hem]], 0.006, '#dcd8d0');
  o.dot(0.045, c + 0.08, 0.015, L.accent, INK_IN);
  o.patch(o.rect(-PI, PI, c - 0.012, c + 0.045), dk, 0); o.line([[-PI, c + 0.045], [PI, c + 0.045]], INK_IN, soft(0.7));
  collar(o, c, L.second);
  for (const s of [-1, 1]) { o.patch(o.rect(s * 0.56 - 0.18, s * 0.56 + 0.18, Y(0.69), Y(0.76)), dk, INK_IN); o.dot(s * 0.56, Y(0.725), 0.013, L.accent, INK_IN * 0.8); }
  o.line([[PI - 0.65, c + 0.14], [PI + 0.65, c + 0.14]], INK_IN, soft(0.55));
  o.line([[PI, c + 0.05], [PI, hem]], INK_IN, soft(0.55));
}};
/** GUS: tweed waistcoat - bold check, cream shirt V, red neckerchief, 4 brass buttons, watch chain, pocket flaps, satin back + strap */
ob.tweed = {inside: (o) => {
  const {L} = o, Y = Yf(o), c = chinY(o), ck = (L.check ?? shadeHex(L.main, 0.6)) + 'aa', dk = shadeHex(L.main, 0.74), hem = Y(0.86), brass = '#e0b84a';
  for (let lon = -PI; lon < PI; lon += 0.18) o.line([[lon, c], [lon, hem]], 0.0045, ck);
  for (let y = c + 0.03; y < hem; y += 0.055) o.band(y, y + 0.005, ck, false);
  o.band(hem, o.bot + 0.02, L.pants ?? '#4a4a56');
  o.patch(o.rect(PI - 1.05, PI + 1.05, c + 0.04, hem), shadeHex(L.main, 0.62), INK_IN);
  o.patch(o.rect(PI - 0.45, PI + 0.45, Y(0.64), Y(0.69)), dk, INK_IN); o.dot(PI, Y(0.665), 0.015, brass, INK_IN * 0.8);
  o.patch([[-0.38, c - 0.02], [0.38, c - 0.02], [0, Y(0.46)]], L.second, INK_IN);
  collar(o, c, L.second);
  o.patch([[-0.12, c + 0.005], [0.12, c + 0.005], [0, c + 0.09]], L.accent, INK_IN); o.dot(0, c + 0.015, 0.02, L.accent, INK_IN);
  for (const s of [-1, 1]) o.line([[s * 0.38, c - 0.02], [s * 0.03, Y(0.46)], [s * 0.06, hem], [s * 0.2, hem + 0.025]], INK_IN * 1.3, INK);
  for (const t of [0.5, 0.58, 0.66, 0.74]) o.dot(0.05, Y(t), 0.016, brass, INK_IN * 0.8);
  o.line([[0.09, Y(0.62)], [0.32, Y(0.59)], [0.55, Y(0.62)]], 0.006, brass); o.dot(0.56, Y(0.625), 0.016, brass, INK_IN * 0.8);
  for (const s of [-1, 1]) o.patch(o.rect(s * 0.58 - 0.16, s * 0.58 + 0.16, Y(0.68), Y(0.725)), dk, INK_IN);
}};
/** REED: ranger shirt - epaulettes, pockets + flaps with buttons, placket + buttons, wide dark tie, shield badge, shoulder patch, belt + buckle */
ob.ranger = {inside: (o) => {
  const {L} = o, Y = Yf(o), c = chinY(o), dk = shadeHex(L.main, 0.72), brass = L.accent, belt = Y(0.8), tr = Y(0.855);
  o.band(tr, o.bot + 0.02, L.pants ?? '#4d5a40');
  o.band(belt, tr, '#3a2a1c'); o.patch(o.rect(-0.09, 0.09, belt - 0.006, tr + 0.006), brass, INK_IN);
  o.line([[0.035, c + 0.03], [0.035, belt]], INK_IN, soft(0.65));
  for (const t of [0.42, 0.52, 0.62, 0.72]) o.dot(0.075, Y(t), 0.012, '#ece6d0', INK_IN * 0.7);
  for (const s of [-1, 1]) {
    o.patch(o.rect(s * 0.56 - 0.16, s * 0.56 + 0.16, Y(0.33), Y(0.47)), L.main, INK_IN);
    o.patch(o.rect(s * 0.56 - 0.17, s * 0.56 + 0.17, Y(0.3), Y(0.35)), dk, INK_IN);
    o.dot(s * 0.56, Y(0.33), 0.011, '#ece6d0', INK_IN * 0.7);
    o.patch(o.rect(s * PI / 2 - 0.34, s * PI / 2 + 0.34, c - 0.005, c + 0.04), dk, INK_IN);
    o.dot(s * (PI / 2 - 0.27), c + 0.018, 0.01, brass, INK_IN * 0.7);
    o.dot(s * PI / 2, Y(0.4), 0.04, '#6a5a3a', INK_IN); o.dot(s * PI / 2, Y(0.4), 0.022, brass, 0);
  }
  collar(o, c, L.main);
  o.patch([[-0.05, c + 0.005], [0.05, c + 0.005], [0.07, Y(0.6)], [0, Y(0.64)], [-0.07, Y(0.6)]], L.second, INK_IN);
  badge(o, -0.6, Y(0.27), L.badge ?? '#e8c040');
  o.line([[PI - 0.65, c + 0.13], [PI + 0.65, c + 0.13]], INK_IN, soft(0.55));
  o.line([[PI, c + 0.05], [PI, belt]], INK_IN, soft(0.55));
}};

// ---------------- v3 new-cast outfits: the engine outfit + extra readable detail (depth: hem bands, stripes, pockets, stitching) ----------------
const wrap = (name: string, base: string, more: (o: OutfitCtx) => void) => { const b = ob[base]; ob[name] = {inside: (o) => { b.inside(o); more(o); }, over: b.over}; };
const hemBand = (o: OutfitCtx, t0: number, t1: number, col: string, ribs = true) => { const Y = Yf(o); o.band(Y(t0), Y(t1), col);
  if (ribs) for (let lon = -PI + 0.04; lon < PI; lon += 0.09) o.line([[lon, Y(t0) + 0.004], [lon, Y(t1) - 0.004]], 0.0028, soft(0.35)); o.line([[-PI, Y(t0)], [PI, Y(t0)]], INK_IN * 0.8, soft(0.7)); };
const pocket = (o: OutfitCtx, lon: number, t0: number, t1: number, col: string, btn?: string) => { const Y = Yf(o), dk = shadeHex(col, 0.7);
  o.patch(o.rect(lon - 0.17, lon + 0.17, Y(t0), Y(t1)), col, INK_IN); o.patch(o.rect(lon - 0.18, lon + 0.18, Y(t0) - 0.004, Y(t0) + 0.035), dk, INK_IN);
  if (btn) o.dot(lon, Y(t0) + 0.018, 0.011, btn, INK_IN * 0.7); };
/** LEO: rugby sweater - two navy chest stripes, white collar points, 3-button placket, ribbed hem + stripe at the back */
wrap('leoTop', 'sweater', (o) => { const {L} = o, Y = Yf(o), c = chinY(o), nv = L.accent ?? '#2b4a8a';
  o.band(Y(0.38), Y(0.44), nv); o.band(Y(0.47), Y(0.5), L.second);
  hemBand(o, 0.84, 0.92, shadeHex(L.main, 0.72));
  o.patch(o.rect(-0.07, 0.07, c + 0.01, Y(0.34)), shadeHex(L.main, 0.85), INK_IN);
  for (const t of [0.2, 0.27]) o.dot(0, Y(t), 0.012, L.second, INK_IN * 0.7);
  collar(o, c, L.second); });
/** NINA: work jacket - 2 flap pockets with buttons, button column, darker cuff-coloured hem, contrast stitching */
wrap('ninaTop', 'jacket', (o) => { const {L} = o, Y = Yf(o), st = 'rgba(255,248,230,.55)';
  pocket(o, -0.6, 0.6, 0.74, L.main, '#2d2d3a'); pocket(o, 0.6, 0.6, 0.74, L.main, '#2d2d3a');
  hemBand(o, 0.84, 0.9, shadeHex(L.main, 0.7), false);
  for (const lon of [-0.95, 0.95]) o.line([[lon, Y(0.25)], [lon, Y(0.84)]], 0.003, st); });
/** BRUNO: green flannel shirt (check lines) under tan canvas work overalls - light stitching */
wrap('brunoTop', 'overalls', (o) => { const Y = Yf(o), st = 'rgba(240,220,170,.7)';
  for (const lon of [-1.25, 1.25]) o.line([[lon, Y(0.4)], [lon, Y(0.95)]], 0.003, st);
  for (const lon of [-0.45, 0.45]) o.line([[lon, Y(0.55)], [lon, Y(0.95)]], 0.003, st);
  for (let lon = -PI; lon < PI; lon += 0.32) o.line([[lon, Y(0.05)], [lon, Y(0.5)]], 0.004, 'rgba(20,40,24,.35)');
  for (const t of [0.12, 0.22, 0.32, 0.42]) o.line([[-PI, Y(t)], [PI, Y(t)]], 0.004, 'rgba(20,40,24,.3)'); });
/** v24: outfit helpers for the cast module */
export const kitOutfit = {ob, wrap, hemBand, pocket, collar, badge, Yf, chinY, soft};
/** PIP: striped tee + ribbed hem */
wrap('pipTop', 'kid', (o) => { const {L} = o; hemBand(o, 0.86, 0.93, shadeHex(L.main, 0.72)); });

// ---------------- switches ----------------
export function applyKitFeel() {
  HAIR27.on = true; setRigFeel(KIT.feel); Object.assign(REACT, KIT.react); }
/** the kit character look for this frame (call in set.tsx SetBefore). shadow: draw the soft sun shadow of each figure */
export function applyKitLook(tod: Tod, o: {shadow?: boolean} = {}) {
  const so = LOOK_LIGHT[tod].sunOff, S = KIT.shade;
  setCharShade(() => ({lx: so[0], ly: so[1], lz: so[2], op: S.op, col: S.col, t0: S.t0, t1: S.t1}));
  setInkSide(KIT.inkSide);
  setFaceStyle(KIT.face);
  setEyeTex(kitEyeTex, KIT.eye.dry);
  setHands(KIT.hands);
  setRcFlex(KIT.flex.head, KIT.flex.jiggle);
  const F = KIT.faceLight;
  FACE_U.fShine.value.set(F.shine[0], F.shine[1]); FACE_U.fShape.value.x = F.shape[0]; FACE_U.fShape.value.y = F.shape[1];
  FACE_U.fDirK.value = F.dir; FACE_U.fFormK.value = F.form; FACE_U.fChinK.value = F.chin; FACE_U.fInkLin.value.set(INK);
  FACE_U.fBodyLit.value.set(KIT.cloth.lit[0], KIT.cloth.lit[1]); FACE_U.fBodyFold.value = KIT.cloth.fold; FACE_U.fMarker.value.set(...KIT.cloth.marker);
  FACE_U.fBody.value.set(...KIT.cloth.body);
  setCharShadow(o.shadow === false ? null : () => ({dx: -so[0], dz: -so[2], k: Math.hypot(so[0], so[2]) / Math.max(0.5, so[1]), op: KIT.shadow}));
}
