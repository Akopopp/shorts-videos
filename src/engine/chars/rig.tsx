// PATH: code/src/engine/chars/rig.tsx   (REPLACES v11 + kit v1 - v11 + STYLE KIT v2)  -> copy the SAME file to code/src/engine/chars_full/rig.tsx
// Cut-out character RIG (RC v2). Pose maths in pose.ts / pose_acts.ts, turnaround skeleton in solve25.ts; this file RENDERS one
// character as 2D cards in the 3D world. v3 per-character light, v4 faceUnderHat, v5 self-hug sleeves, v7 lying + thumbs-up,
// v9 seated knee corner + depth push, v10 thick seated legs, ground shadow hook, cap-back eyes.
// v11 (06_sun test round 4): day face shade cell (setCharShade), self-hug arms behind only from behind, "[rig v11]" log line.
// STYLE KIT (all opt-in - every old story renders exactly as before):
//  - setFaceK / setFaceStyle: face size, vertical shift, eye spacing, brow length / lift / tilt gain, FEATURE YAW (yawK < 1 keeps both
//    eyes + mouth readable in 3/4 and profile: cartoon cheat), eye ceiling under hats
//  - setEyeTex(fn, ry): custom eye cards (kit: white eye + pupil + lid line; the pupil moves inside the eye with the gaze)
//  - setHands({dot, r, shoe, blob, blobR}): dot hands, shoe size, ground contact blob opacity / size
//  - PersonP.vis forces a mouth shape; EXPR[expr].v = a mouth shape of the expression itself (only while not talking); PersonP.noBlink
//  - CharShade.t0 / t1: soft face shade edge;  Look.hatDy: move the hat up / down (m, head card units)
//  - v2 jiggle: the head follows the top of the body exactly (it drifted off the neck in the walk)
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {solveCard, SOLVE25_VERSION, type P3c} from './solve25';
import {faceMaterial, bodyMaterial, setShadeTint, HAIR_SHINE, type FaceDims} from './faceLight';
import {INK, SK, LOOKS, SHAPES, EXPR, HAIR_YAW_STEP, EYE_X, EYE_Y, BROW_X, BROW_Y, MOUTH_Y, MUSTACHE_Y, RC_EYE_RY, type PartTex, type InkFill, type Who, type Vis,
  headTex, headInkTex, hairTex, hairBackTex, hatYawTex, bodyYawTex, bodyShapeTex, handTex, shoeTex, rcEyeTex, browTex, mouthTex, mustacheTex, rimTex, shadesTex, shadesBridgeTex, bridgeTex, blushTex, cheekTex,
  basketTex, sweatTex, iceTex, stretcherTex, setInkFlip, yawQ, wrapPi, beanOf, shadeHex} from './charparts';
import {PX, FEEL, ARM_W0, ARM_W1, ARM_INK, ARM_BIG_W, ARM_SEGS, LEG_W0, LEG_W1, LEG_INK, LEG_SEGS, FEATURE_HIDE, NEAR_EYE_GROW, EYE_GAZE_X, EYE_GAZE_Y, EYE_WIDE_X,
  CHEEK_MIN, PUPIL_LOOKY, SWEAT_CYCLE_F, type PersonP} from './pose';
export * from './pose';
export * from './pose_acts';
export {solveCard, charPts3d, SOLVE25_VERSION, type CardJ, type ArmJ, type LegJ, type P3c} from './solve25';

console.warn('[rig v11] solve25 ' + SOLVE25_VERSION + ' (+style kit v2)');
const {cl, lerp, pos, frac, s5} = PX;
const NOINK = 3;
const unit = new THREE.PlaneGeometry(1, 1);
const blobGeo = new THREE.CircleGeometry(1, 28);
const capGeo = new THREE.CircleGeometry(0.5, 14);
const dotGeo = new THREE.CircleGeometry(0.5, 24);
const LIMB_HEX = '#2a2224';
export const ICE_TINT = new THREE.Color(0.74, 0.88, 1.1);
export const LIE_BED = 0.6;
export const HUG_W0 = 0.038;
export const HUG_W1 = 0.033;
export const HUG_INK = 0.0068;
export const LIE_MIN = 0.55;
export const LIE_EXP = 0.6;
export const THUMB_SCALE = 1.2;
export const SIT_LEG_W = 1.3;
export const FEATURE_SY_MIN = 0.72;
const blobMat = new THREE.MeshBasicMaterial({color: '#000', transparent: true, opacity: 0.26, depthWrite: false});
const mats = new Map<string, THREE.MeshBasicMaterial>();
const TINT = new THREE.Color('#ffffff');
const FAR = 0.8, FACE_LIT = 0.2, WHITE = new THREE.Color('#ffffff');
const _lt = new THREE.Color();
const isFace = (k: string) => /^(head|eyes|brows|mouth|acc|rceye|cheek)/.test(k);
const tintOf = (m: THREE.MeshBasicMaterial, k0: string) => {
  let k = k0, light: THREE.Color = TINT;
  const lm = /#c([0-9a-f]{6})$/.exec(k); if (lm) { light = _lt.set('#' + lm[1]); k = k.slice(0, -8); }
  const ice = k.endsWith('#ice'); if (ice) k = k.slice(0, -4);
  const far = k.endsWith('#far');
  if (k.startsWith('ice:') || k.startsWith('stretcher')) { m.color.set('#ffffff'); return; }
  if (k.startsWith('hoseInk')) m.color.set(INK);
  else if (k.startsWith('hoseFill:')) m.color.set(k.slice(9).replace(/#far$/, '')).multiply(light).multiplyScalar(far ? FAR : 1);
  else if (k.startsWith('hoseFill')) m.color.set(LIMB_HEX).multiply(light).multiplyScalar(far ? FAR : 1);
  else if (isFace(k)) m.color.copy(WHITE).lerp(light, FACE_LIT * (lm ? 1.6 : 1)).multiplyScalar(far ? 0.93 : 1);
  else m.color.copy(light).multiplyScalar(far ? FAR : 1);
  if (ice) m.color.multiply(ICE_TINT);
};
export function setCharTint(c: THREE.Color) { TINT.copy(c); mats.forEach((m, k) => tintOf(m, k)); setShadeTint(c); }
type LightFn = (c: PersonP, f: number) => THREE.Color | null;
let CHAR_LIGHT: LightFn | null = null;
export function setCharLight(fn: LightFn | null) { CHAR_LIGHT = fn; }

// ---------- ground shadow hook (v10; 06_sun draws its own in set.tsx and passes null) ----------
export type CharShadow = {dx: number; dz: number; k: number; op: number};
type ShadowFn = (c: PersonP) => CharShadow | null;
let CHAR_SHADOW: ShadowFn | null = null;
export function setCharShadow(fn: ShadowFn | null) { CHAR_SHADOW = fn; }
let SHADOW_TEX: THREE.Texture | null = null;
const shadowTex = () => {
  if (SHADOW_TEX) return SHADOW_TEX;
  const c = document.createElement('canvas'); c.width = 128; c.height = 512; const g = c.getContext('2d')!;
  g.filter = 'blur(6px)'; g.fillStyle = '#fff';
  g.beginPath(); g.ellipse(64, 470, 30, 26, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.moveTo(40, 470); g.lineTo(88, 470); g.lineTo(80, 170); g.lineTo(48, 170); g.closePath(); g.fill();
  g.beginPath(); g.ellipse(64, 160, 34, 60, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(64, 62, 30, 34, 0, 0, Math.PI * 2); g.fill();
  SHADOW_TEX = new THREE.CanvasTexture(c); return SHADOW_TEX;
};
const shadowMats = new Map<number, THREE.MeshBasicMaterial>();
const shadowMat = (op: number) => { const q = Math.round(op * 20); let m = shadowMats.get(q);
  if (!m) { m = new THREE.MeshBasicMaterial({map: shadowTex(), color: '#1a2034', transparent: true, opacity: q / 20, depthWrite: false, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4}); shadowMats.set(q, m); }
  return m; };

// ---------- v11 face shade hook: world direction TOWARDS the light (null = off); t0 / t1 = soft edge (kit) ----------
export type CharShade = {lx: number; ly: number; lz: number; col?: [number, number, number]; op?: number; t0?: number; t1?: number};
type ShadeFn = (c: PersonP) => CharShade | null;
let CHAR_SHADE: ShadeFn | null = null;
export function setCharShade(fn: ShadeFn | null) { CHAR_SHADE = fn; }
/** the cell edge sits where n.L crosses SHADE_T0..T1; the light is kept at least SHADE_MIN_ANG off the view axis */
export const SHADE_T0 = 0.18, SHADE_T1 = 0.34, SHADE_MIN_ANG = 0.9, SHADE_OP = 0.46;
const SHADE_VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }';
const SHADE_FS = `varying vec2 vUv; uniform vec3 L; uniform vec3 col; uniform float op; uniform float t0; uniform float t1;
void main(){ vec2 p=vUv*2.0-1.0; float r2=dot(p,p); if(r2>1.0) discard; vec3 n=vec3(p,sqrt(1.0-r2));
 float s=1.0-smoothstep(t0,t1,dot(n,normalize(L))); float edge=1.0-smoothstep(0.9,1.0,sqrt(r2));
 float a=s*op*edge; if(a<=0.0) discard; gl_FragColor=vec4(col, a); }`;

const q24 = (x: number) => Math.round(Math.min(1, Math.max(0, x)) * 24) / 24;
const lightKey = (c: THREE.Color | null) => (c ? '#c' + new THREE.Color(q24(c.r), q24(c.g), q24(c.b)).getHexString() : '');
function hoseMat(ink: boolean, far: boolean, sfx: string, col?: string) {
  const k = (ink ? 'hoseInk' : col ? 'hoseFill:' + col : 'hoseFill') + (far ? '#far' : '') + sfx; let m = mats.get(k);
  if (!m) { m = new THREE.MeshBasicMaterial({side: THREE.DoubleSide}); tintOf(m, k); mats.set(k, m); }
  return m;
}
const BRIM: Partial<Record<string, {y: number; R: number}>> = {fedora: {y: 0.58, R: 1.42}, cowboy: {y: 0.56, R: 1.62}, tophat: {y: 0.6, R: 1.16}, bowler: {y: 0.52, R: 1.14},
  boater: {y: 0.58, R: 1.34}, miner: {y: 0.5, R: 1.26}, cap: {y: 0.36, R: 1.28}, police: {y: 0.5, R: 1.3}, cloche: {y: 0.32, R: 1.15},
  ranger: {y: 0.55, R: 1.74}, flatcap: {y: 0.4, R: 1.2}, beanie: {y: 0.36, R: 1.06}};
const HAT_CEIL: Partial<Record<string, [number, 0 | 1]>> = {fedora: [0.062, 0], cowboy: [0.064, 0], tophat: [0.103, 0], bowler: [0.084, 0], boater: [0.096, 0],
  cloche: [0.03, 0], cap: [-0.003, 1], police: [0.032, 1], beanie: [0.042, 0], miner: [0.074, 0], ushanka: [0.056, 0], pilot: [0.052, 0],
  ranger: [0.066, 0], flatcap: [-0.012, 1]};
const CAP_BACK_CEIL: [number, 0 | 1] = [0.13, 0];
function faceDims(p: PartTex): FaceDims | null {
  const m = /^(head|hatv|hair|cheek):([a-z0-9]+):/.exec(p.key); if (!m) return null;
  const tag = m[1], who = m[2] as Who, L = LOOKS[who], k = L.headK ?? 1, S = SHAPES[who], ball = tag !== 'hatv';
  return {w: p.w, h: p.h, ax: p.ax, ay: p.ay, rx: SK.RX * k * S.w, ry: SK.RY * k * S.h, kind: ball ? 'head' : 'hat',
    // v14: the brim (and its soft shadow band on the forehead) moves with the hat's own lift (hatDy)
    brim: tag === 'head' && L.hat && BRIM[L.hat] && !(L as {hatFlat?: boolean}).hatFlat ? {y: BRIM[L.hat]!.y + ((L as {hatDy?: number}).hatDy ?? 0) / (SK.RY * k * S.h), R: BRIM[L.hat]!.R} : undefined, shine: tag === 'hair' ? ((L as {hatShade?: object}).hatShade ? 0 : HAIR_SHINE) : undefined};   // v15e: no shine on the cap's shade band
}
function mat(p: PartTex, far = false, sfx = '') {
  const k = p.key + (far ? '#far' : '') + sfx; let m = mats.get(k);
  if (!m) {
    if (p.key.startsWith('ice:')) m = new THREE.MeshBasicMaterial({map: p.tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false});
    else {
      const bm = /^body:([a-z0-9]+):/.exec(p.key), fd = bm ? null : faceDims(p);
      m = bm ? bodyMaterial(p.tex, bodyShapeTex(bm[1] as Who).tex) as unknown as THREE.MeshBasicMaterial
        : fd ? faceMaterial(p.tex, fd, !isFace(k)) as unknown as THREE.MeshBasicMaterial
        : new THREE.MeshBasicMaterial({map: p.tex, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide, toneMapped: !isFace(k)});
    }
    tintOf(m, k); mats.set(k, m);
  }
  return m;
}
type PartP = {p: PartTex; x?: number; y?: number; z?: number; sx?: number; sy?: number; far?: boolean; ice?: string};
const Part: React.FC<PartP & {wp?: Warp | null}> = ({p, x = 0, y = 0, z = 0, sx = 1, sy = 1, far, ice = '', wp}) => wp
  ? <mesh geometry={warpGeo(p.key + '|' + wp.k + '|' + f3(x) + f3(y) + f3(sx) + f3(sy), (p.w / 2 - p.ax) * sx + x, (p.ay - p.h / 2) * sy + y, p.w * sx, p.h * sy, wp.fn)} material={mat(p, far, ice)} castShadow={CARD_SHADOW.on} position={[0, 0, z]} layers={NOINK} />
  : <mesh geometry={unit} material={mat(p, far, ice)} castShadow={CARD_SHADOW.on} position={[(p.w / 2 - p.ax) * sx + x, (p.ay - p.h / 2) * sy + y, z]} scale={[p.w * sx, p.h * sy, 1]} layers={NOINK} />;
const IF: React.FC<{t: InkFill; s: number; far?: boolean; z?: number; ice: string}> = ({t, s, far, z = 0, ice}) =>
  <><Part p={t.ink} sx={s} sy={s} far={far} z={z} ice={ice} /><Part p={t.fill} sx={s} sy={s} far={far} z={z + 0.0015} ice={ice} /></>;
// ---------- v12 SIDE INK (opt-in): a second ink silhouette pushed to the SHADOW side of the head, hat, body and limbs
export type InkSide = {k: number; limb?: number; vy?: number};
let INK_SIDE: InkSide | null = null;
export function setInkSide(v: InkSide | null) { INK_SIDE = v; }
/** face style (opt-in; defaults = the old look): eye / mouth scale, vertical shift of the face (m per headK, + = up), eye + brow spacing,
 *  brow length, brow lift (m per headK), brow tilt gain, feature yaw factor (< 1 = features stay readable when the head turns),
 *  extra eye ceiling under hats (m per headK) */
/** v15: how much of the face's nod displacement the hat band follows (RC ~0.7) */
export const HAT_PITCH_K = 0.7;
export const FACE_K = {eye: 1, mouth: 1, dy: 0, sp: 1, brow: 1, by: 0, bt: 1, yawK: 1, ceil: 0, my: 0, ms: 1, bth: 1, rcm: 0, ey: 0};
export function setFaceK(eye: number, mouth: number, dy = 0, sp = 1, brow = 1) { Object.assign(FACE_K, {eye, mouth, dy, sp, brow, by: 0, bt: 1, yawK: 1, ceil: 0}); }
export function setFaceStyle(o: Partial<typeof FACE_K>) { Object.assign(FACE_K, {eye: 1, mouth: 1, dy: 0, sp: 1, brow: 1, by: 0, bt: 1, yawK: 1, ceil: 0, my: 0, ms: 1, bth: 1, rcm: 0, ey: 0}, o); }
/** custom eye card (kit): (upper lid, lower lid, tilt, side, pupil x step -2..2, pupil y step -1..1 (+ = down)) and the eye's half height (m) */
export type EyeTexFn = (u: number, d: number, t: number, s: 1 | -1, px: number, py: number, es?: number) => PartTex;
let EYE_TEX: EyeTexFn | null = null, EYE_TEX_RY = RC_EYE_RY;
export function setEyeTex(fn: EyeTexFn | null, ry = RC_EYE_RY) { EYE_TEX = fn; EYE_TEX_RY = ry; }
/** hands / feet / ground contact (opt-in; defaults = old look) */
export const HANDS = {dot: false, r: 0.027, shoe: 1, blob: 0.26, blobR: 0.27, limbK: 1};
/** kit v3: character cards cast REAL shadow-map shadows (alpha-cut silhouettes) from the scene's shadow lights. Off = old look. */
export const CARD_SHADOW = {on: false};
export function setDotHands(on: boolean, r = 0.027) { HANDS.dot = on; HANDS.r = r; }
export function setHands(o: Partial<typeof HANDS>) { Object.assign(HANDS, {dot: false, r: 0.027, shoe: 1, blob: 0.26, blobR: 0.27, limbK: 1}, o); }
// ---------- v13 RC FLEX (opt-in; 0 = off = old look): head silhouette flexes with the face, body jiggle
export const FLEX = {head: 0, jiggle: 0};
export function setRcFlex(head: number, jiggle: number) { FLEX.head = head; FLEX.jiggle = jiggle; }
const wGeos = new Map<string, THREE.BufferGeometry>();
/** a card rect (centre cx, cy, size w, h) as a 4x16 grid with every vertex run through fn (cached by key) */
function warpGeo(key: string, cx: number, cy: number, w: number, h: number, fn: (x: number, y: number) => [number, number]) {
  let g = wGeos.get(key); if (g) return g;
  g = new THREE.PlaneGeometry(1, 1, 4, 16); const pa = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pa.count; i++) { const r = fn(cx + pa.getX(i) * w, cy + pa.getY(i) * h); pa.setXYZ(i, r[0], r[1], 0); }
  pa.needsUpdate = true; g.computeBoundingSphere(); if (wGeos.size > 6000) wGeos.clear(); wGeos.set(key, g); return g;
}
type Warp = {k: string; fn: (x: number, y: number) => [number, number]};
const f3 = (v: number) => v.toFixed(4);
const SIL_VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }';
const SIL_FS = 'varying vec2 vUv; uniform sampler2D map; uniform vec3 col; void main(){ if(texture2D(map,vUv).a<0.5) discard; gl_FragColor=vec4(col,1.0); }';
const silMats = new Map<THREE.Texture, THREE.ShaderMaterial>();
const silMat = (t: THREE.Texture) => { let m = silMats.get(t);
  if (!m) { const c = new THREE.Color(INK); m = new THREE.ShaderMaterial({vertexShader: SIL_VS, fragmentShader: SIL_FS, side: THREE.DoubleSide, toneMapped: false,
    uniforms: {map: {value: t}, col: {value: new THREE.Vector3(c.r, c.g, c.b)}}}); silMats.set(t, m); }
  return m; };
/** mix style: RIM light = a bright silhouette pushed TOWARDS the light, drawn behind the card, so a thin crescent shows OUTSIDE the outline.
 *  col is shared by every rim material (HDR, not tone mapped, so it blooms a little). Off = old look. */
export const RIM = {on: false, k: 0.0055, col: new THREE.Vector3(0.95, 0.9, 1.5), limb: false};
const RIM_HOSE = new THREE.MeshBasicMaterial({color: new THREE.Color(1, 1, 1), toneMapped: false, side: THREE.DoubleSide});
const rimMats = new Map<THREE.Texture, THREE.ShaderMaterial>();
const rimMat = (t: THREE.Texture) => { let m = rimMats.get(t);
  if (!m) { m = new THREE.ShaderMaterial({vertexShader: SIL_VS, fragmentShader: SIL_FS, side: THREE.DoubleSide, toneMapped: false,
    uniforms: {map: {value: t}, col: {value: RIM.col}}}); rimMats.set(t, m); }
  return m; };
const Sil: React.FC<PartP & {o: [number, number]; wp?: Warp | null; rim?: boolean}> = ({p, x = 0, y = 0, z = 0, sx = 1, sy = 1, o, wp, rim}) => wp
  ? <mesh geometry={warpGeo(p.key + '|sil|' + wp.k + '|' + f3(x) + f3(y) + f3(sx) + f3(sy) + f3(o[0]) + f3(o[1]), (p.w / 2 - p.ax) * sx + x + o[0], (p.ay - p.h / 2) * sy + y + o[1], p.w * sx, p.h * sy, wp.fn)} material={rim ? rimMat(p.tex) : silMat(p.tex)} position={[0, 0, z - (rim ? 0.0009 : 0.0003)]} layers={NOINK} />
  : <mesh geometry={unit} material={rim ? rimMat(p.tex) : silMat(p.tex)} position={[(p.w / 2 - p.ax) * sx + x + o[0], (p.ay - p.h / 2) * sy + y + o[1], z - (rim ? 0.0009 : 0.0003)]} scale={[p.w * sx, p.h * sy, 1]} layers={NOINK} />;
/** v15f RC limb: two STRAIGHT bones with a rounded elbow (corner = radius as a share of the shorter bone), resampled evenly by length */
function cornerPts(a: P3c, c: P3c, b: P3c, segs: number, corner: number): [number, number, number][] {
  const L1 = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1e-6, L2 = Math.hypot(b[0] - c[0], b[1] - c[1]) || 1e-6;
  // a sharply folded arm (scratching the head) reads as a soft ARC in RC, a nearly straight one keeps a small elbow
  const th = Math.acos(Math.max(-1, Math.min(1, ((a[0] - c[0]) * (b[0] - c[0]) + (a[1] - c[1]) * (b[1] - c[1])) / (L1 * L2)))), r = Math.min(0.95, corner * (1 + 0.9 * Math.max(0, Math.min(1, (2.6 - th) / 1.4)))) * Math.min(L1, L2);
  const q0 = [c[0] + ((a[0] - c[0]) * r) / L1, c[1] + ((a[1] - c[1]) * r) / L1], q1 = [c[0] + ((b[0] - c[0]) * r) / L2, c[1] + ((b[1] - c[1]) * r) / L2], d: number[][] = [];
  for (let i = 0; i < 8; i++) d.push([a[0] + ((q0[0] - a[0]) * i) / 8, a[1] + ((q0[1] - a[1]) * i) / 8]);
  for (let i = 0; i < 12; i++) { const u = i / 12, v = 1 - u; d.push([v * v * q0[0] + 2 * v * u * c[0] + u * u * q1[0], v * v * q0[1] + 2 * v * u * c[1] + u * u * q1[1]]); }
  for (let i = 0; i <= 8; i++) d.push([q1[0] + ((b[0] - q1[0]) * i) / 8, q1[1] + ((b[1] - q1[1]) * i) / 8]);
  const cum = [0]; for (let i = 1; i < d.length; i++) cum.push(cum[i - 1] + Math.hypot(d[i][0] - d[i - 1][0], d[i][1] - d[i - 1][1]));
  const T = cum[cum.length - 1] || 1e-6, out: [number, number, number][] = []; let j = 0;
  for (let i = 0; i <= segs; i++) { const t = (T * i) / segs; while (j < d.length - 2 && cum[j + 1] < t) j++; const f = (t - cum[j]) / Math.max(1e-9, cum[j + 1] - cum[j]);
    out.push([d[j][0] + (d[j + 1][0] - d[j][0]) * f, d[j][1] + (d[j + 1][1] - d[j][1]) * f, i / segs]); }
  return out;
}
function Hose({a, c, b, w0, w1, inkW, segs, z, z1, far, ice, k, col, io, ro, corner}: {a: P3c; c: P3c; b: P3c; w0: number; w1: number; inkW: number; segs: number; z: number; z1?: number; far: boolean; ice: string; k: string; col?: string; io?: [number, number]; ro?: [number, number]; corner?: number}) {
  const pts: [number, number, number][] = [];
  if (corner !== undefined) for (const q of cornerPts(a, c, b, segs, corner)) pts.push([q[0], q[1], lerp(w0, w1, q[2])]);
  else for (let i = 0; i <= segs; i++) { const u = i / segs, v = 1 - u; pts.push([v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1], lerp(w0, w1, u)]); }
  // v15e: z1 = the wrist end's layer (RC: the arm top tucks UNDER the head, the forearm + hand lie on top of the quilt)
  const zAt = (i: number) => { if (z1 === undefined) return z; const t = Math.min(1, Math.max(0, (i / segs - 0.22) / 0.45)); return lerp(z, z1, t * t * (3 - 2 * t)); };
  const run = (ink: boolean) => pts.map((q, i) => {
    const w = q[2] + (ink ? 2 * inkW : 0), m = hoseMat(ink, far, ice, col), zz = zAt(i) + (ink ? 0 : 0.0015), ox = ink && io ? io[0] : 0, oy = ink && io ? io[1] : 0;
    const seg = i < segs ? (() => { const n = pts[i + 1], dx = n[0] - q[0], dy = n[1] - q[1];
      return <mesh key={'s' + i} geometry={unit} material={m} castShadow={CARD_SHADOW.on && !ink} position={[(q[0] + n[0]) / 2 + ox, (q[1] + n[1]) / 2 + oy, (zAt(i) + zAt(i + 1)) / 2 + (ink ? 0 : 0.0015)]} rotation={[0, 0, Math.atan2(dy, dx)]} scale={[Math.hypot(dx, dy) + 1e-4, w, 1]} layers={NOINK} />; })() : null;
    return <React.Fragment key={k + (ink ? 'i' : 'f') + i}><mesh geometry={capGeo} material={m} castShadow={CARD_SHADOW.on && !ink} position={[q[0] + ox, q[1] + oy, zz]} scale={[w, w, 1]} layers={NOINK} />{seg}</React.Fragment>;
  });
  // mix style: the limb's rim (a light copy pushed towards the light, behind the ink)
  const rim = ro ? pts.map((q, i) => { const w = q[2] + 2 * inkW, n = pts[i + 1], zr = zAt(i) - 0.0009;
    return <React.Fragment key={k + 'r' + i}><mesh geometry={capGeo} material={RIM_HOSE} position={[q[0] + ro[0], q[1] + ro[1], zr]} scale={[w, w, 1]} layers={NOINK} />
      {n && <mesh geometry={unit} material={RIM_HOSE} position={[(q[0] + n[0]) / 2 + ro[0], (q[1] + n[1]) / 2 + ro[1], zr]} rotation={[0, 0, Math.atan2(n[1] - q[1], n[0] - q[0])]} scale={[Math.hypot(n[0] - q[0], n[1] - q[1]) + 1e-4, w, 1]} layers={NOINK} />}</React.Fragment>; }) : null;
  return <>{rim}{run(true)}{run(false)}</>;
}
const Z = {legFar: -0.03, legNear: -0.026, armFar: -0.02, body: 0, hatBack: 0.008, head: 0.01, armNear: 0.024, ice: 0.06};
const bulge = (a: P3c, b: P3c, away: P3c, k: number): P3c => {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = mx - away[0], dy = my - away[1], n = Math.hypot(dx, dy) || 1, L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [mx + (dx / n) * L * k, my + (dy / n) * L * k, 0];
};

export function prewarmCharacters(whos: Who[]) {
  for (const w of whos) {
    for (let q = -12; q <= 12; q++) { bodyYawTex(w, q); hatYawTex(w, q, 'front'); hatYawTex(w, q, 'back'); }
    for (let q = -31; q <= 31; q++) { hairTex(w, q); hairBackTex(w, q); }
    headTex(w); headInkTex(w);
  }
}

const j0S = (c: PersonP) => (LOOKS[c.who].scale ?? 1);
type KitP = PersonP & {vis?: Vis; noBlink?: boolean};
export const Character: React.FC<{c: PersonP; f: number; cam: THREE.Vector3; vel?: THREE.Vector3 | null}> = ({c, f, cam, vel}) => {
  setInkFlip(1);
  const shadeMat = useMemo(() => new THREE.ShaderMaterial({vertexShader: SHADE_VS, fragmentShader: SHADE_FS, transparent: true, depthWrite: false, toneMapped: false,
    uniforms: {L: {value: new THREE.Vector3(1, 0, 1)}, col: {value: new THREE.Vector3(0.52, 0.58, 0.78)}, op: {value: SHADE_OP}, t0: {value: SHADE_T0}, t1: {value: SHADE_T1}}}), []);
  const L = LOOKS[c.who], j = solveCard(c, f, cam, vel), p = j.pose, S = j.S, hk = L.headK ?? 1, big = !!L.bigArms;
  const ev = (EXPR[p.expr] as {v?: Vis}).v;
  const vis: Vis = (c as KitP).vis ?? (p.vis === 'M' && ev ? ev : p.vis), lidK = (c as KitP).noBlink ? 0 : p.lidK;
  const hatDy = (L as {hatDy?: number}).hatDy ?? 0;
  blobMat.opacity = HANDS.blob;
  const yaw = Math.atan2(cam.x - c.p[0], cam.z - c.p[2]), lying = c.act === 'lie';
  // v13 jiggle: the bean's top lags behind the hips (damped spring over the last 7 frames of the pose), and squashes / stretches with bounce
  let jg = 0, jy = 1;
  if (FLEX.jiggle > 0 && !lying) {
    let ax = 0, ay = 0;
    for (let i = 1; i <= 7; i++) { const q = solveCard(c, f - i, cam, vel), w = Math.exp(-i / 2.8) * Math.cos(i * 0.72); ax += w * (j.hip[0] - q.hip[0]); ay += w * (j.hip[1] - q.hip[1]); }
    jg = Math.round(cl(-FLEX.jiggle * ax, -0.03, 0.03) / 0.0015) * 0.0015; jy = Math.round((1 + cl(FLEX.jiggle * ay * 0.9, -0.045, 0.045)) / 0.003) * 0.003;
  }
  const jgUp = (y: number) => Math.max(0, y - j.hip[1]) / 0.45;
  const jWarp: Warp | null = jg || jy !== 1 ? {k: 'jg' + f3(jg) + f3(jy), fn: (x, y) => [x + jg * Math.max(0, y) / 0.45, y > 0 ? y * jy : y]} : null;
  const jsh = (q: P3c): P3c => (jWarp ? [q[0] + jg * jgUp(q[1]), j.hip[1] + (q[1] - j.hip[1]) * (q[1] > j.hip[1] ? jy : 1), q[2]] : q);
  const sdL = INK_SIDE && CHAR_SHADE ? CHAR_SHADE(c) : null;
  let io: [number, number] = [0, 0], ioL: [number, number] | undefined;
  if (sdL && INK_SIDE) { const ux = sdL.lx * Math.cos(yaw) - sdL.lz * Math.sin(yaw), uy = sdL.ly * (INK_SIDE.vy ?? 0.55), n = Math.hypot(ux, uy) || 1;
    io = [(-ux / n) * INK_SIDE.k * j0S(c), (-uy / n) * INK_SIDE.k * j0S(c)]; const lk = INK_SIDE.limb ?? 0.5; ioL = [io[0] * lk, io[1] * lk]; }
  const ro: [number, number] = sdL && INK_SIDE && RIM.on ? [-io[0] / INK_SIDE.k * RIM.k, -io[1] / INK_SIDE.k * RIM.k] : [0, 0], rimOn = RIM.on && !!sdL; RIM_HOSE.color.setRGB(RIM.col.x, RIM.col.y, RIM.col.z);
  const roL: [number, number] | undefined = rimOn && RIM.limb ? [ro[0] * 0.75, ro[1] * 0.75] : undefined;
  const ice = ((c.frozen ?? 0) > 0.01 ? '#ice' : '') + lightKey(CHAR_LIGHT ? CHAR_LIGHT(c, f) : null);
  const frozen = (c.frozen ?? 0) > 0.01;
  const sb = Math.sin(j.beta), qB = yawQ(j.beta), psi = j.psi, sY = Math.sin(psi * FACE_K.yawK), backCam = Math.cos(j.beta) < -0.3;
  const skin = L.glove ?? L.skin, shoe = L.shoe ?? '#2a1d1a', small = L.outfit === 'dress';
  const hug = c.act === 'selfhug', sleeve = hug ? shadeHex(L.main, 0.86) : undefined;
  const legs = j.legs.map((l, i) => {
    const far = j.legs[i].an[2] < j.legs[1 - i].an[2] - 1e-4, z = far ? Z.legFar : Z.legNear, sh = shoeTex(shoe, qB, small), fz = far && Math.abs(sb) > 0.5 && !l.kn;
    const LK = HANDS.limbK, w0 = LEG_W0 * SIT_LEG_W * LK, w1 = LEG_W1 * SIT_LEG_W * LK, wm = (w0 + w1) / 2;
    const hose = l.kn
      ? <>
        <Hose a={l.hip} c={bulge(l.hip, l.kn, l.an, 0.04)} b={l.kn} w0={w0 * S} w1={wm * S} inkW={LEG_INK * S * LK} segs={6} z={z} far={far} ice={ice} k={'L' + i + 'a'} io={ioL} ro={roL} />
        <Hose a={l.kn} c={bulge(l.kn, l.an, l.hip, 0.03)} b={l.an} w0={wm * S} w1={w1 * S} inkW={LEG_INK * S * LK} segs={6} z={z} far={far} ice={ice} k={'L' + i + 'b'} io={ioL} ro={roL} />
      </>
      : <Hose a={l.hip} c={l.c} b={l.an} w0={LEG_W0 * S * LK} w1={LEG_W1 * S * LK} inkW={LEG_INK * S * LK} segs={LEG_SEGS} z={z} far={fz} ice={ice} k={'L' + i} io={ioL} ro={roL} />;
    return <group key={'leg' + i}>
      {hose}
      <group position={[l.an[0], l.an[1], z + 0.0004]} rotation={[0, 0, l.ang * Math.sign(sb || 1) * (l.kn ? 1 : j.move)]}><IF t={sh} s={S * HANDS.shoe} far={false} ice={ice} /></group>
    </group>;
  });
  const arms = j.arms.map((a, i) => {
    const far = hug ? backCam : a.sh[2] < -0.02 * S, z = hug && !backCam ? Z.armNear + 0.003 * i : far ? Z.armFar : Z.armNear, thumb = (a.side * (Math.cos(j.beta) >= 0 ? -1 : 1)) as 1 | -1;
    const up = c.act === 'thumbs' && a.kind === 'thumb' && a.dir[1] > 0.2;
    const ht = handTex(a.kind, big || hug || up, skin, thumb), rotH = Math.atan2(a.dir[0], -a.dir[1]) + (up ? Math.PI : 0);
    const LA = L as {armZ?: number; armZ0?: number; armWR?: number; handHole?: string; armCorner?: number}, lay = LA.armZ !== undefined && !far && !hug;
    const AK = (hug || big ? 1 : HANDS.limbK) * (i === 1 && LA.armWR && !hug ? LA.armWR : 1), w1 = (hug ? HUG_W1 : big ? ARM_BIG_W : ARM_W1) * S * AK, iw = (hug ? HUG_INK : ARM_INK) * S * AK;
    const w0 = LA.armCorner !== undefined && !hug && !big ? w1 : (hug ? HUG_W0 : big ? ARM_BIG_W : ARM_W0) * S * AK;   // v15f RC: an even tube (no fat shoulder end)
    const za = lay ? LA.armZ0 ?? 0.004 : z, zb = lay ? za + LA.armZ! : z;
    const dr = HANDS.r * S, dIn = ARM_INK * S;
    const hand = HANDS.dot && !up
      ? <>
        <mesh geometry={dotGeo} material={hoseMat(true, false, ice)} position={[0, dr * 0.55, 0]} scale={[2 * (dr + dIn), 2 * (dr + dIn), 1]} layers={NOINK} />
        <mesh geometry={dotGeo} material={hoseMat(false, false, ice)} castShadow={CARD_SHADOW.on} position={[0, dr * 0.55, 0.0015]} scale={[2 * dr, 2 * dr, 1]} layers={NOINK} />
        {LA.handHole && <mesh geometry={dotGeo} material={hoseMat(false, false, ice, LA.handHole)} position={[dr * 0.12 * (i ? 1 : -1), dr * 0.6, 0.0025]} scale={[dr * 0.34, dr * 0.34, 1]} layers={NOINK} />}
      </>
      : <IF t={ht} s={S * (up ? THUMB_SCALE : 1)} far={false} ice={ice} />;
    return <group key={'arm' + i}>
      <Hose a={jsh(a.sh)} c={jsh(a.c)} b={a.wr} w0={w0} w1={w1} inkW={iw} segs={ARM_SEGS} z={za} z1={lay ? zb : undefined} far={far} ice={ice} k={'A' + i} col={sleeve} io={ioL} ro={roL} corner={hug || big ? undefined : LA.armCorner} />
      <group position={[a.wr[0], a.wr[1], zb + 0.0004]} rotation={[0, 0, rotH]}>
        {hand}
        {i === 1 && c.basket && <group rotation={[0, 0, -rotH + p.swing]}><Part p={basketTex()} sx={S} sy={S} z={-0.0012} ice={ice} /></group>}
      </group>
    </group>;
  });
  const SH = SHAPES[c.who], RX = SK.RX * hk * SH.w, RY = SK.RY * hk * SH.h;
  // v13 head flex: width / height / jaw taper follow the (smoothly blended) face channels; the taper bends every head card the same way
  let fw = 1, fh = 1, tq = 0;
  if (FLEX.head > 0) {
    const ba = (p.baL + p.baR) / 2, smile = cl(p.mt, 0, 1), ang = cl(ba / 0.36, 0, 1), sur = cl((p.es - 1) / 0.25, 0, 1), sad = cl(-p.mt, 0, 1) * (1 - ang);
    const open = vis === 'A' || vis === 'O' ? 1 : vis === 'E' ? 0.5 : 0, K = FLEX.head;
    fw = 1 + K * (0.035 * smile + 0.03 * ang - 0.03 * sur - 0.012 * sad);
    fh = 1 + K * (-0.025 * smile - 0.03 * ang + 0.05 * sur + 0.022 * sad + 0.014 * open);
    tq = Math.round((K * (0.055 * smile + 0.06 * ang - 0.06 * sur + 0.025 * sad - 0.02 * open)) / 0.004) * 0.004;
  }
  const hW: Warp | null = tq ? {k: 'tq' + f3(tq), fn: (x, y) => [x * (1 + tq * cl(-y / RY, -1, 1)), y]} : null;
  const tX = (x: number, y: number) => (tq ? x * (1 + tq * cl(-y / RY, -1, 1)) : x);
  const pit = FEEL.faceUnderHat ? cl(j.pitch, -FEEL.featurePitch, FEEL.featurePitch) : j.pitch;
  const psiF = psi * FACE_K.yawK;
  const proj = (x0: number, y0: number) => {
    const lam = Math.asin(cl(y0 / RY, -0.97, 0.97)), cL = Math.cos(lam), a = Math.asin(cl(x0 / (RX * cL), -0.97, 0.97)) + psiF;
    const x1 = cL * Math.sin(a), y1 = Math.sin(lam), z1 = cL * Math.cos(a), y2 = y1 * Math.cos(pit) + z1 * Math.sin(pit), z2 = -y1 * Math.sin(pit) + z1 * Math.cos(pit);
    return {x: x1 * RX, y: y2 * RY, sx: Math.max(0.05, Math.cos(a)), sy: Math.max(FEATURE_SY_MIN, Math.cos(lam + pit) / Math.max(0.3, cL)), z: z2};
  };
  const fade = (z: number) => cl((z - FEATURE_HIDE) / 0.12);
  const FY = FACE_K.dy, FX = FACE_K.sp, EY = FACE_K.ey;
  const eyeSc = Math.max(0.6, Math.min(p.es * lerp(1, p.ps, 0.35), L.glasses ? 1.1 : 1.4)), wide = 1 + EYE_WIDE_X * pos(p.es - 1);
  const gx = EYE_TEX ? 0 : cl(p.look, -1.3, 1.3) * EYE_GAZE_X * hk, gyy = EYE_TEX ? 0 : cl(p.lookY / PUPIL_LOOKY, -1.5, 1.5) * EYE_GAZE_Y * hk;
  const capBack = L.hat === 'cap' && !!(L as {capBack?: boolean}).capBack;
  const hc = FEEL.faceUnderHat && L.hat ? (capBack ? CAP_BACK_CEIL : HAT_CEIL[L.hat]) : undefined, visor = !!hc && hc[1] === 1;
  // v15 (RC): the hat band rides with the face when the head nods (RC's cap band moves ~70% with the features), so the forehead gap holds
  const brimY0 = hc ? (hc[0] + FACE_K.ceil) * hk + hatDy : 0, hatPy = hc ? (proj(0, brimY0).y - brimY0) * HAT_PITCH_K : 0, ceil = hc ? brimY0 + hatPy : 1e9;
  const eh = EYE_TEX ? EYE_TEX_RY * eyeSc * hk * FACE_K.eye * 1.08 : RC_EYE_RY * eyeSc * hk * 1.12, qe = proj(gx, (EYE_Y + FY + EY) * hk + gyy).y;
  const eyeMax = visor ? ceil - 0.004 * hk - eh : ceil - 0.037 * hk - eh, eyeShift = hc ? Math.max(0, qe - eyeMax) : 0;
  const browMax = visor ? ceil + 0.008 * hk : ceil - 0.017 * hk, browMin = qe - eyeShift + eh + 0.012 * hk;
  // v14: a brow raised hard (bh > 0.015) may slide up UNDER the hat brim (the hat front card hides it, RC); otherwise it stops at the brim
  const browFree = !!c.perf && c.perf.length > 0;
  const browY = (y: number, up = 0) => (hc ? Math.max(browMin, browFree || up > 0.015 ? y - eyeShift : Math.min(y - eyeShift, browMax)) : y);
  const eye = (s: 1 | -1) => {
    const u0 = cl(s < 0 ? p.luL : p.luR), d0 = cl(s < 0 ? p.ldL : p.ldR), t0 = s < 0 ? p.ltL : p.ltR, u = EYE_TEX ? u0 + (1 - u0) * cl(lidK) : u0 + pos(1 - u0 - d0) * cl(lidK);
    const q = proj(s * EYE_X * FX * hk + gx, (EYE_Y + FY + EY) * hk + gyy), v = fade(q.z); if (v <= 0) return null;
    const kk = eyeSc * hk * (1 - s * NEAR_EYE_GROW * sY) * v * FACE_K.eye;
    if (EYE_TEX) {
      const px = Math.round((cl(p.look, -1.3, 1.3) / 1.3) * 2), py = -Math.round(cl(p.lookY / PUPIL_LOOKY, -1.5, 1.5) / 1.5);
      return <Part key={'eye' + s} p={EYE_TEX(u, d0, t0, s, px, py, p.es)} x={tX(q.x, q.y)} y={q.y - eyeShift} z={0.002} sx={kk * q.sx} sy={kk * q.sy} ice={ice} />;
    }
    return <Part key={'eye' + s} p={rcEyeTex(u, d0, t0, s)} x={tX(q.x, q.y)} y={q.y - eyeShift} z={0.002} sx={kk * wide * q.sx} sy={kk * q.sy} ice={ice} />;
  };
  const brow = (s: 1 | -1) => {
    const q = proj(s * BROW_X * FX * hk + p.look * 0.01 * hk, (BROW_Y + FY * 0.85 + FACE_K.by + EY + p.brow + (s < 0 ? p.bhL : p.bhR)) * hk), v = fade(q.z); if (v <= 0) return null;
    return <group key={'brow' + s} position={[tX(q.x, q.y), browY(q.y, (s < 0 ? p.bhL : p.bhR) + p.brow), 0.0025]} rotation={[0, 0, s * (s < 0 ? p.baL : p.baR) * FACE_K.bt]}><Part p={browTex(p.bc, s)} sx={hk * q.sx * v * FACE_K.brow * (1 - s * NEAR_EYE_GROW * 0.5 * sY)} sy={hk * q.sy * v * FACE_K.bth} ice={ice} /></group>;
  };
  const acc = (x0: number, y0: number, tex: PartTex, z: number, key: string, extra = 1, dy = 0) => {
    const q = proj(x0 * hk, y0 * hk), v = fade(q.z); if (v <= 0) return null;
    return <Part key={key} p={tex} x={tX(q.x, q.y)} y={q.y - dy} z={z} sx={hk * q.sx * v * extra} sy={hk * q.sy * v} ice={ice} />;
  };
  const mq = proj(p.look * 0.012 * hk, (MOUTH_Y + FY) * hk), mv = fade(mq.z), press = vis === 'M' ? 1 - 0.1 * cl(-p.mt) : 1;
  const ckS = p.ck >= 0 ? 1 : -1, ckA = Math.abs(p.ck), cheekOn = ckA > CHEEK_MIN && proj(ckS * 0.06 * hk, MOUTH_Y * hk).z > 0.15;
  const hairQ = Math.round(wrapPi(psi) / HAIR_YAW_STEP), hatQ = yawQ(psi), hatB = hatYawTex(c.who, hatQ, 'back'), hatF = hatYawTex(c.who, hatQ, 'front');
  const hairB = hairBackTex(c.who, hairQ);   // v24: long hanging hair (behind the body from the front, over the back from behind)
  const dph = frac(f / SWEAT_CYCLE_F), drip = dph * 0.09, dsc = Math.max(1e-3, Math.min(1, 1.6 * Math.sin(Math.PI * dph)));
  const hs = 1 + (Math.max(0.6, p.hsq) - 1) * ((L as {headHsq?: number}).headHsq ?? 1), bw = 1 / Math.sqrt(Math.max(0.5, p.tsy)), sqx = 1 / Math.sqrt(p.sq);
  // v23 RC: the head does not breathe / squash with the body (RC's head keeps its shape frame to frame); Look.headSq = share of the body sq
  const sqH = 1 + (p.sq - 1) * ((L as {headSq?: number}).headSq ?? 1), sqxH = 1 / Math.sqrt(sqH);
  const face = Math.cos(psiF) > -0.15 && Math.cos(psi) > -0.35;
  // v11 face shade: world light -> card space (x right, y up, z to camera) -> head roll -> keep >= SHADE_MIN_ANG off the view axis
  const sh0 = face && CHAR_SHADE ? CHAR_SHADE(c) : null;
  if (sh0) {
    const rx0 = Math.cos(yaw), rz0 = -Math.sin(yaw), fx0 = Math.sin(yaw), fz0 = Math.cos(yaw), n0 = Math.hypot(sh0.lx, sh0.ly, sh0.lz) || 1;
    let lx = (sh0.lx * rx0 + sh0.lz * rz0) / n0, ly = sh0.ly / n0, lz = (sh0.lx * fx0 + sh0.lz * fz0) / n0;
    const cr = Math.cos(-j.headRoll), sr = Math.sin(-j.headRoll); [lx, ly] = [lx * cr - ly * sr, lx * sr + ly * cr];
    let pl = Math.hypot(lx, ly); if (pl < 1e-3) { lx = 1; ly = 0.3; pl = Math.hypot(lx, ly); }
    const ang = Math.max(Math.acos(cl(lz, -1, 1)), SHADE_MIN_ANG);
    shadeMat.uniforms.L.value.set((lx / pl) * Math.sin(ang), (ly / pl) * Math.sin(ang), Math.cos(ang));
    if (sh0.col) shadeMat.uniforms.col.value.set(sh0.col[0], sh0.col[1], sh0.col[2]);
    shadeMat.uniforms.op.value = sh0.op ?? SHADE_OP;
    shadeMat.uniforms.t0.value = sh0.t0 ?? SHADE_T0; shadeMat.uniforms.t1.value = sh0.t1 ?? SHADE_T1;
  }
  const ioH: [number, number] = [io[0] / Math.max(1e-3, S * sqxH / Math.sqrt(hs) * fw), io[1] / Math.max(1e-3, S * sqH * hs * fh)];
  const roH: [number, number] = [ro[0] / Math.max(1e-3, S * sqxH / Math.sqrt(hs) * fw), ro[1] / Math.max(1e-3, S * sqH * hs * fh)];
  // v2: the head rides on the top of the (jiggling) body - same shift as the body warp at the neck height
  const neckUp = Math.max(0, j.neck[1] - j.hip[1]);
  const hOff: [number, number] = jWarp ? [jg * neckUp / 0.45, neckUp * (jy - 1)] : [0, 0];
  const head = (
    <group position={[j.head[0] + hOff[0], j.head[1] + hOff[1], Z.head]} rotation={[0, 0, j.headRoll]} scale={[S * sqxH / Math.sqrt(hs) * fw, S * sqH * hs * fh, 1]}>
      {hatB && <Part p={hatB} y={p.hat + hatDy + hatPy} z={-0.002 - Z.head + Z.hatBack} ice={ice} wp={hW} />}
      {hairB && <Part p={hairB} z={Math.cos(psi) < -0.2 ? 0.0011 : -0.006 - Z.head} ice={ice} wp={hW} />}   {/* from behind the hanging hair covers the nape (over the ball, under the cap) */}
      {rimOn && <Sil p={headTex(c.who)} o={roH} wp={hW} rim />}
      {sdL && <Sil p={headTex(c.who)} o={ioH} wp={hW} />}
      <Part p={headTex(c.who)} ice={ice} wp={hW} />
      {sh0 && (hW ? <mesh geometry={warpGeo('shade|' + hW.k + f3(RX) + f3(RY), 0, 0, 2 * RX * 0.985, 2 * RY * 0.985, hW.fn)} material={shadeMat} position={[0, 0, 0.0006]} layers={NOINK} />
        : <mesh geometry={unit} material={shadeMat} position={[0, 0, 0.0006]} scale={[2 * RX * 0.985, 2 * RY * 0.985, 1]} layers={NOINK} />)}
      {sh0 && <Part p={headInkTex(c.who)} z={0.0007} ice={ice} wp={hW} />}
      {cheekOn && <Part p={cheekTex(c.who, ckS as 1 | -1, ckA > 0.75 ? 3 : ckA > 0.45 ? 2 : 1)} z={0.0008} ice={ice} wp={hW} />}
      <Part p={hairTex(c.who, hairQ)} z={0.0012} ice={ice} wp={hW} />
      {face && <>
        {acc(-0.128 * FX, -0.058 + FY, blushTex(), 0.0015, 'blushL')}{acc(0.128 * FX, -0.058 + FY, blushTex(), 0.0015, 'blushR')}
        {eye(-1)}{eye(1)}{brow(-1)}{brow(1)}
        {mv > 0 && <Part p={mouthTex(p.mouth ?? EXPR[p.expr].m, vis, p.mt, p.ms, FACE_K.rcm)} x={tX(mq.x, mq.y)} y={mq.y} z={0.0022} sx={hk * mq.sx * mv * press * FACE_K.mouth} sy={hk * mq.sy * mv * FACE_K.mouth} ice={ice} />}
        {L.mustache && acc(0, MUSTACHE_Y + FY + FACE_K.my, mustacheTex(c.who), 0.0024, 'must', FACE_K.mouth * FACE_K.ms)}
        {(L.glasses || (L as any).shades) && <>{acc(-EYE_X * FX, EYE_Y + FY + EY, (L as any).shades ? shadesTex() : rimTex(), 0.0026, 'rimL', 1 + NEAR_EYE_GROW * sY, eyeShift)}{acc(EYE_X * FX, EYE_Y + FY + EY, (L as any).shades ? shadesTex() : rimTex(), 0.0026, 'rimR', 1 - NEAR_EYE_GROW * sY, eyeShift)}{acc(0, EYE_Y + FY + EY + 0.004, (L as any).shades ? shadesBridgeTex() : bridgeTex(), 0.0026, 'bridge', 1, eyeShift)}</>}
      </>}
      {hatF && rimOn && <Sil p={hatF} y={p.hat + hatDy + hatPy} z={0} o={roH} wp={hW} rim />}
      {hatF && sdL && <Sil p={hatF} y={p.hat + hatDy + hatPy} z={0.006} o={ioH} wp={hW} />}
      {hatF && <Part p={hatF} y={p.hat + hatDy + hatPy} z={0.006} ice={ice} wp={hW} />}
      {p.sweat > 0.5 && face && <Part p={sweatTex()} x={RX * 0.92} y={RY * 0.45 - drip} z={0.008} sx={dsc} sy={dsc} ice={ice} />}
    </group>
  );
  const iceCard = frozen && (c.frozen ?? 0) > 0.5 && !lying && !c.iceProp ? <Part p={iceTex(c.who)} sx={S} sy={S} z={Z.ice} /> : null;
  const figure = (
    <>
      {legs}
      {arms}
      <group position={[j.hip[0], j.hip[1], Z.body]} rotation={[0, 0, j.bodyRoll]}>
        {rimOn && <Sil p={bodyYawTex(c.who, qB)} sx={S * sqx * bw} sy={S * p.sq * p.tsy} o={ro} wp={jWarp} rim />}
        {sdL && <Sil p={bodyYawTex(c.who, qB)} sx={S * sqx * bw} sy={S * p.sq * p.tsy} o={io} wp={jWarp} />}
        <Part p={bodyYawTex(c.who, qB)} sx={S * sqx * bw} sy={S * p.sq * p.tsy} ice={ice} wp={jWarp} />
      </group>
      {head}
      {iceCard}
    </>
  );
  const tip = s5(c.tip ?? 0) * (Math.PI / 2), tdir = c.tipDir ?? 1, edge = tdir * Math.max(0.42 * S, beanOf(L).wb * S * 1.15);
  const upright = tip > 1e-4 ? <group position={[edge, 0, 0]} rotation={[0, 0, -tdir * tip]}><group position={[-edge, 0, 0]}>{figure}</group></group> : figure;
  const card2D = lying && c.stretcher !== false && (c.stretcher || c.who === 'patient');
  const lieYaw = (c as PersonP & {lieYaw?: number}).lieYaw;
  let lieK = 1;
  if (lying && lieYaw !== undefined) { const d = Math.cos(yaw - lieYaw); lieK = (d < 0 ? -1 : 1) * Math.max(LIE_MIN, Math.pow(Math.abs(d), LIE_EXP)); }
  const body = lying
    ? <group position={[0, (LIE_BED + 0.2) * S, 0]} scale={[lieK, 1, 1]}><group rotation={[0, 0, -Math.PI / 2]}><group position={[-j.hip[0], -j.hip[1], 0]}>{figure}</group></group></group>
    : upright;
  const push = j.push ?? 0;
  let hom: {pos: [number, number, number]; s: number} | null = null;
  if (push > 1e-3) { const D = Math.hypot(cam.x - c.p[0], cam.z - c.p[2]), cy = cam.y - c.p[1], dist = Math.hypot(D, cy), s = 1 - push / Math.max(dist, push * 3); hom = {pos: [0, cy * (1 - s), D * (1 - s)], s}; }
  const shd = !lying && CHAR_SHADOW ? CHAR_SHADOW(c) : null;
  let shadow: React.ReactNode = null;
  if (shd && shd.op > 0.01) {
    const H = (c.sit ? 1.3 : 1.75) * S, len = Math.min(4, H * shd.k), ang = Math.atan2(shd.dx, shd.dz);
    shadow = <group position={[c.p[0], c.p[1] + 0.012, c.p[2]]} rotation={[0, ang, 0]}>
      <mesh geometry={unit} material={shadowMat(shd.op)} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, len / 2 - 0.12 * S]} scale={[0.62 * S, len + 0.24 * S, 1]} layers={NOINK} />
    </group>;
  }
  const bR = HANDS.blobR;
  return (
    <>
      {shadow}
      <group position={c.p} rotation={[0, yaw, 0]}>
        <mesh geometry={blobGeo} material={blobMat} rotation={[-Math.PI / 2, 0, 0]} position={[tdir * Math.sin(tip) * 0.9 * S, 0.006, 0]} scale={[(lying || tip > 0.8 ? 0.9 * Math.abs(lieK) : bR) * S, 0.15 * S * (bR / 0.27), 1]} />
        {card2D && <Part p={stretcherTex()} z={-0.05} />}
        {hom ? <group position={hom.pos} scale={hom.s}>{body}</group> : body}
      </group>
    </>
  );
};
