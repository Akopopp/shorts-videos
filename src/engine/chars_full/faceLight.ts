// PATH: code/src/engine/chars_full/faceLight.ts   (REPLACES the file - part 2 of the Longyearbyen set; = RC v2 faceLight + ARCTIC presets)
// Per-frame PAINTED SHADING of the character cards (2D cards, real light): heads / hair / hats use the ball (or crown-cylinder) shader,
// bodies the bean shader with its shape map. RC v2 tuning: soft highlight on the lit side, gentle far-side / chin shade, thin cool RIM on
// hats, rubbery body sheen. ARCTIC: 'polar' = cool moonlit faces (lilac-blue rim, blue cast shadow), 'polarday' = soft overcast faces.
import * as THREE from 'three';
import {XV, type Tod} from '../look/look';
import {INK} from './charparts';

// ============================================ TUNABLES ============================================
export const SHADE_STRENGTH = 1.0;
export const SHADE_EDGE = 0.2;
export const SHINE_STRENGTH = 0.12;
export const SHINE_SIZE = 0.36;
export const HAT_SHINE = 1.15;
export const HAIR_SHINE = 0.5;
export const HAT_RIM = 0.2;
export const BODY_SHADE = 0.4;
export const BODY_RIM = 0.45;
export const BODY_BOTTOM = 0.32;
export const BODY_SHINE = 0.24;
export const BODY_SHINE_SIZE = 0.32;
export const BODY_SHADE_COL = '#aa9fbd';
export const INK_MASK_LO = 0.035;
export const INK_MASK_HI = 0.1;
// ==================================================================================================

type M3 = [number, number, number];
type FL = {lit: M3; rim: M3; cast: M3; castRim: M3; shape: [number, number, number, number]};
export const FACE_LIGHT: Record<Tod | 'night', FL> = {
  day: {lit: [1.04, 1.03, 0.97], rim: [0.86, 0.85, 0.92], cast: [0.66, 0.66, 0.8], castRim: [0.6, 0.6, 0.76], shape: [-0.55, 0.05, 0.15, 0.5]},
  golden: {lit: [1.018, 0.944, 0.864], rim: [0.74, 0.6, 0.56], cast: [0.76, 0.64, 0.6], castRim: [0.62, 0.5, 0.48], shape: [-0.45, 0.05, 0.5, 0.5]},
  workshop: {lit: [1.0, 0.96, 0.88], rim: [0.84, 0.74, 0.72], cast: [0.74, 0.66, 0.66], castRim: [0.6, 0.52, 0.55], shape: [-0.6, 0.35, 0.45, 0.5]},
  indoor: {lit: [1.02, 1.02, 0.94], rim: [0.7, 0.64, 0.62], cast: [0.78, 0.73, 0.71], castRim: [0.66, 0.6, 0.58], shape: [-0.7, 0.5, 0.5, 0.5]},
  night: {lit: [0.93, 0.92, 0.98], rim: [0.74, 0.72, 0.84], cast: [0.7, 0.68, 0.8], castRim: [0.6, 0.58, 0.72], shape: [-0.7, 0.5, 0.5, 0.5]},
  // ARCTIC: moonlit core stays near white (the cool comes from the character tint), shade side and cast shadows go lilac-blue
  polar: {lit: [0.96, 0.98, 1.04], rim: [0.66, 0.68, 0.88], cast: [0.66, 0.68, 0.86], castRim: [0.56, 0.58, 0.78], shape: [-0.65, 0.45, 0.5, 0.45]},
  blackout: {lit: [1.3, 1.05, 0.72], rim: [0.2, 0.27, 0.58], cast: [0.26, 0.31, 0.52], castRim: [0.32, 0.4, 0.7], shape: [-0.7, 0.5, 0.5, 0.45]},
  polarday: {lit: [1.0, 1.01, 1.03], rim: [0.8, 0.8, 0.88], cast: [0.82, 0.83, 0.9], castRim: [0.74, 0.75, 0.84], shape: [-0.9, 0.7, 0.55, 0.35]},
};
const WORKSHOP_LAMP: M3 = [11.7, 2.3, -0.4];
const v3 = (a: M3) => new THREE.Vector3(...a);
/** kit override: how much received shadow darkens a figure (null = the tod default). The kit sets 0 when cards cast shadows (no self-shadow acne). */
export const FACE_OVR = {castK: null as number | null,
  /** v14 story overrides that survive the per-frame setFaceLight (null = tod default): a practical lamp as the face key, the
   *  directional / form / chin shade gains and the shade shape [t0, t1, minLz, brim] */
  lamp: null as M3 | null, dirK: null as number | null, formK: null as number | null, chinK: null as number | null,
  shape: null as [number, number, number, number] | null};
export const FACE_U = {
  fSun: {value: new THREE.Vector3(0.57, 0.59, 0.56)}, fLamp: {value: new THREE.Vector4(0, 0, 0, 0)},
  fLitMul: {value: new THREE.Vector3(1, 1, 1)}, fRimMul: {value: v3(FACE_LIGHT.day.rim)},
  fCastMul: {value: v3(FACE_LIGHT.day.cast)}, fCastRimMul: {value: v3(FACE_LIGHT.day.castRim)},
  fShape: {value: new THREE.Vector4(...FACE_LIGHT.day.shape)},
  fFormK: {value: 0.5}, fDirK: {value: 0.6}, fCastK: {value: 1}, fDbg: {value: 0}, fChinK: {value: 0.8},
  fShine: {value: new THREE.Vector2(SHINE_STRENGTH, SHINE_SIZE)}, fEdge: {value: SHADE_EDGE}, fHatRim: {value: HAT_RIM}, fHatFlat: {value: 0},
  fInkLin: {value: new THREE.Color(INK)}, fInkKeep: {value: 1.0}, fInkMask: {value: new THREE.Vector2(INK_MASK_LO, INK_MASK_HI)},
  fBodyShade: {value: new THREE.Color(BODY_SHADE_COL)}, fBody: {value: new THREE.Vector4(BODY_SHADE, BODY_RIM, BODY_BOTTOM, BODY_SHINE)},
  fBodyShine: {value: BODY_SHINE_SIZE},
  // v12 (opt-in, 0 = old look): x = lit-edge sheen where the light hits the cloth, y = its width; fBodyFold = soft cloth folds
  fBodyLit: {value: new THREE.Vector2(0, 0.5)}, fBodyFold: {value: 0},
  /** v27 MARKER GLOSS (opt-in, 0 = old look): x = extra saturation, y = marker stroke streaks, z = glossy highlight streak, w = deeper edge shade */
  fMarker: {value: new THREE.Vector4(0, 0, 0, 0)},
  // v14 RC face RIM LINE (opt-in, x = 0 = off): a thin warm stroke just inside the head outline on the side facing the key light
  // (x = strength, y = radius as a fraction of the head radius, z = half width, w = how far round the head it reaches: 0 = only the lit side)
  fRimLine: {value: new THREE.Vector4(0, 0.9, 0.03, 0.15)}, fRimCol: {value: new THREE.Color('#ffd8b4')},
  // v14 RC face SHADE TINT (opt-in, x = 0 = off): the shadow side of the face goes lavender instead of grey (x = mix, rgb in yzw)
  fShadeTint: {value: new THREE.Vector4(0, 0.89, 0.83, 0.97)},
  // v14 a fixed light direction IN THE CARD (x right, y up, z to camera; w = 1 = on): the painted look of a key light from one side, whatever the camera does
  fCardL: {value: new THREE.Vector4(0, 0, 1, 0)},
};
export const sunOffset = (sunOff: M3, sw = 0) => new THREE.Vector3((sunOff[0] + sw * 9) * XV('fsx', 1), (sunOff[1] - Math.abs(sw) * 3) * XV('fsy', 1), sunOff[2] * XV('fsz', 1));
export function setFaceLight(tod: Tod, k = 0, sun?: THREE.Vector3) {
  if (sun) FACE_U.fSun.value.copy(sun).normalize();
  const a = FACE_LIGHT[tod] ?? FACE_LIGHT.day, b = FACE_LIGHT.night, L = (x: M3, y: M3) => new THREE.Vector3(...x).lerp(new THREE.Vector3(...y), k);
  FACE_U.fLitMul.value.copy(L(a.lit, b.lit)); FACE_U.fRimMul.value.copy(L(a.rim, b.rim));
  FACE_U.fCastMul.value.copy(L(a.cast, b.cast)); FACE_U.fCastRimMul.value.copy(L(a.castRim, b.castRim));
  const s = a.shape; FACE_U.fShape.value.set(XV('fT0', s[0]), XV('fT1', s[1]), XV('fz', s[2]), XV('fbrim', s[3]));
  FACE_U.fCastK.value = FACE_OVR.castK ?? XV('fcast', tod === 'workshop' ? 0.5 : tod === 'blackout' ? 0 : 1); FACE_U.fChinK.value = XV('fchin', 0.75);
  FACE_U.fFormK.value = XV('fform', 0.7) * SHADE_STRENGTH; FACE_U.fDirK.value = XV('fdir', tod === 'polarday' ? 0.5 : 1.0) * SHADE_STRENGTH; FACE_U.fDbg.value = XV('fdbg', 0);
  FACE_U.fShine.value.set(XV('shine', SHINE_STRENGTH), XV('shinesz', SHINE_SIZE)); FACE_U.fEdge.value = XV('fedge', SHADE_EDGE); FACE_U.fHatRim.value = XV('hatrim', tod === 'polar' ? HAT_RIM * 1.6 : HAT_RIM);
  FACE_U.fBody.value.set(XV('bshade', BODY_SHADE), XV('brim', BODY_RIM), XV('bbot', BODY_BOTTOM), XV('bshine', BODY_SHINE));
  FACE_U.fBodyShine.value = XV('bshinesz', BODY_SHINE_SIZE);
  if (tod === 'workshop') FACE_U.fLamp.value.set(...WORKSHOP_LAMP, 1); else FACE_U.fLamp.value.set(0, 0, 0, 0);
  const O = FACE_OVR;
  if (O.lamp) FACE_U.fLamp.value.set(O.lamp[0], O.lamp[1], O.lamp[2], 1);
  if (O.dirK !== null) FACE_U.fDirK.value = O.dirK; if (O.formK !== null) FACE_U.fFormK.value = O.formK; if (O.chinK !== null) FACE_U.fChinK.value = O.chinK;
  if (O.shape) FACE_U.fShape.value.set(...O.shape);
}
/** a practical lamp as the face key light (kits call it after setFaceLight, e.g. a character under a street lamp); w = 0 switches it off */
export function setFaceLamp(p: M3 | null) { if (p) FACE_U.fLamp.value.set(p[0], p[1], p[2], 1); else FACE_U.fLamp.value.set(0, 0, 0, 0); }
export function setShadeTint(c: THREE.Color) { FACE_U.fBodyShade.value.set(BODY_SHADE_COL).multiply(c); }
export function lightInCard(charPos: M3 | THREE.Vector3, cam: THREE.Vector3, dir = 1, roll = 0, sunW: THREE.Vector3 = FACE_U.fSun.value): THREE.Vector3 {
  const p = Array.isArray(charPos) ? new THREE.Vector3(...charPos) : charPos;
  const yaw = Math.atan2(cam.x - p.x, cam.z - p.z);
  const lw = FACE_U.fLamp.value.w > 0.5 ? new THREE.Vector3(FACE_U.fLamp.value.x, FACE_U.fLamp.value.y, FACE_U.fLamp.value.z).sub(p).normalize() : sunW.clone().normalize();
  let x = dir * (lw.x * Math.cos(yaw) - lw.z * Math.sin(yaw)), y = lw.y;
  const z = lw.x * Math.sin(yaw) + lw.z * Math.cos(yaw);
  if (roll) { const c = Math.cos(-roll), s = Math.sin(-roll); [x, y] = [x * c - y * s, x * s + y * c]; }
  return new THREE.Vector3(x, y, z);
}
export function faceShadeDir(charPos: M3 | THREE.Vector3, cam: THREE.Vector3, dir = 1, roll = 0): THREE.Vector3 {
  const l = lightInCard(charPos, cam, dir, roll); l.z = Math.max(l.z, FACE_U.fShape.value.z); return l.normalize();
}
export type FaceDims = {w: number; h: number; ax: number; ay: number; rx: number; ry: number; kind: 'head' | 'hat'; brim?: {y: number; R: number}; shine?: number};
const VERT_PARS = /* glsl */`
uniform vec3 premSunDir;
uniform vec4 fLamp;
varying vec3 vFL;
`;
const VERT_MAIN = /* glsl */`
  {
    vec3 fwp = (modelMatrix * vec4(transformed, 1.0)).xyz;
    vec3 fLw = normalize(mix(premSunDir, normalize(fLamp.xyz - fwp), fLamp.w));
    vec3 fcX = normalize(modelMatrix[0].xyz), fcY = normalize(modelMatrix[1].xyz), fcZ = normalize(cross(modelMatrix[0].xyz, modelMatrix[1].xyz));
    if (dot(fcZ, normalize(modelMatrix[2].xyz)) < 0.0) fcZ = -fcZ;
    vFL = vec3(dot(fLw, fcX), dot(fLw, fcY), dot(fLw, fcZ));
  }
`;
const SHADOW_VIS = /* glsl */`
    float fVis = 1.0;
    #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
      DirectionalLightShadow fds = directionalLightShadows[ 0 ];
      fVis = getShadow( directionalShadowMap[ 0 ], fds.shadowMapSize, fds.shadowIntensity, fds.shadowBias, fds.shadowRadius, vDirectionalShadowCoord[ 0 ] );
    #endif
    fVis = mix(1.0, fVis, fCastK);
`;
const FRAG_PARS = /* glsl */`
uniform vec3 fLitMul, fRimMul, fCastMul, fCastRimMul, fInkLin;
uniform float fInkKeep;
uniform vec4 fShape, fHead, fR, fBrim;
uniform vec2 fShine, fInkMask;
uniform float fCastK, fChinK, fDbg, fFormK, fDirK, fEdge, fHatRim, fHatFlat;
uniform vec4 fRimLine, fShadeTint, fCardL;
uniform vec3 fRimCol;
varying vec3 vFL;
`;
const FRAG_MAIN = /* glsl */`
  {
    vec2 fcm = vec2(vMapUv.x * fHead.x - fHead.z, (1.0 - vMapUv.y) * fHead.y - fHead.w);
    vec2 fhu = vec2(fcm.x / fR.x, -fcm.y / fR.y);
    vec3 fL = fCardL.w > 0.5 ? normalize(fCardL.xyz) : normalize(vec3(vFL.xy, max(vFL.z, fShape.z)));
    vec3 fn;
    if (fR.z < 0.5) { float r2 = dot(fhu, fhu); fn = r2 < 1.0 ? vec3(fhu, sqrt(1.0 - r2)) : normalize(vec3(fhu, 0.0)); }
    else { float u = clamp(fhu.x / 1.45, -1.0, 1.0); fn = normalize(vec3(u, 0.45, sqrt(max(1.0 - u * u, 0.0)))); }
    float fLit = 1.0 - fDirK * (1.0 - smoothstep(fShape.x, fShape.y, dot(fn, fL)));
    if (fR.z < 0.5) { float fr = length(fhu - vec2(fL.x, fL.y) * 0.22 - vec2(0.0, 0.12)); fLit = min(fLit, 1.0 - fFormK * smoothstep(fEdge, 0.95, fr)); }
    fLit = max(fLit, 0.35);
    if (fR.z > 0.5) fLit = mix(fLit, 1.0, fHatFlat);   // v15 RC: flat-lit hats (no 3D gradient)
    if (fR.z < 0.5) fLit = min(fLit, 1.0 - fChinK * (1.0 - smoothstep(-1.0, -0.05, fn.y)));
`
  + SHADOW_VIS + /* glsl */`
    float fOcc = 0.0;
    if (fBrim.z > 0.5 && fR.z < 0.5 && fhu.y < fBrim.x && fL.y > 0.05) {
      float r2 = dot(fhu, fhu), fz = sqrt(max(1.0 - r2, 0.0));
      float t = (fBrim.x - fhu.y) / fL.y;
      vec2 fh = vec2(fhu.x + t * fL.x, fz + t * fL.z);
      float pen = 0.06 + 0.22 * t;
      fOcc = 1.0 - smoothstep(fBrim.y - pen, fBrim.y + pen * 0.5, length(fh));
    }
    float fAO = 0.0;
    if (fBrim.z > 0.5 && fR.z < 0.5) fAO = 1.0 - smoothstep(0.12, 0.55, fBrim.x - fhu.y);
    float fSun = fVis * (1.0 - fOcc * fShape.w) * (1.0 - fAO * fBrim.w);
    vec3 fInSun = mix(fRimMul, fLitMul, fLit), fInShade = mix(fCastRimMul, fCastMul, fLit);
    // v14 RC: the shade side AND the soft band under a hat brim go lavender (not grey / brown)
    if (fShadeTint.x > 0.0 && fR.z < 0.5) {
      float tAmt = clamp((1.0 - clamp(fLit, 0.0, 1.0)) / 0.65 + fAO * 0.55 + fOcc * 0.4, 0.0, 1.0);
      fInSun = mix(fInSun, fLitMul * fShadeTint.yzw, fShadeTint.x * tAmt);
      fSun = max(fSun, fVis * (1.0 - fShadeTint.x));
    }
    outgoingLight = diffuseColor.rgb * mix(fInShade, fInSun, fSun);
    float fNotInk = smoothstep(fInkMask.x, fInkMask.y, distance(diffuseColor.rgb, fInkLin));
    if (fRimLine.x > 0.0 && fR.z < 0.5) {
      float rr = length(fhu), band = smoothstep(fRimLine.y - fRimLine.z, fRimLine.y, rr) * (1.0 - smoothstep(fRimLine.y, fRimLine.y + fRimLine.z, rr));
      vec2 ld = normalize(vec2(fL.x, fL.y) + vec2(1e-4, 0.0));
      float facing = smoothstep(fRimLine.w - 1.0, 1.0, dot(fhu / max(rr, 1e-4), ld));
      outgoingLight = mix(outgoingLight, fRimCol, clamp(fRimLine.x * band * facing * fNotInk * fSun, 0.0, 1.0));
    }
    vec2 fsc = fhu - vec2(fL.x, fL.y) * 0.42 - vec2(0.0, fR.z > 0.5 ? 0.95 : 0.2);
    outgoingLight += fLitMul * (fShine.x * fR.w * (fR.z > 0.5 ? 1.0 - fHatFlat : 1.0) * exp(-dot(fsc, fsc) / max(1e-4, fShine.y * fShine.y)) * fSun * fNotInk);
    if (fR.z > 0.5) { float side = smoothstep(0.55, 1.0, abs(fn.x)) * step(0.0, -fn.x * fL.x); outgoingLight += vec3(0.85, 0.92, 1.0) * (fHatRim * (1.0 - fHatFlat) * side * fNotInk); }
    // v23 'pakka marker': ink is ink. Light never washes the outline out to grey on the lit side (RC's line is the same dark everywhere).
    outgoingLight = mix(diffuseColor.rgb * fInkKeep, outgoingLight, fNotInk);
    if (fDbg > 0.5) outgoingLight = fDbg > 2.5 ? vec3(fhu * 0.5 + 0.5, 0.0) : fDbg > 1.5 ? normalize(vFL) * 0.5 + 0.5 : vec3(fVis, 1.0 - fOcc, fLit);
  }
`;
export function faceMaterial(map: THREE.Texture, d: FaceDims, toneMapped: boolean): THREE.MeshLambertMaterial {
  const m = new THREE.MeshLambertMaterial({map, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide, toneMapped});
  const own = {
    fHead: {value: new THREE.Vector4(d.w, d.h, d.ax, d.ay)},
    fR: {value: new THREE.Vector4(d.rx, d.ry, d.kind === 'hat' ? 1 : 0, d.shine ?? (d.kind === 'hat' ? HAT_SHINE : 1))},
    fBrim: {value: new THREE.Vector4(d.brim?.y ?? 0, d.brim?.R ?? 0, d.brim ? 1 : 0, XV('fao', 0.3))},
  };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, own, {premSunDir: FACE_U.fSun, fLamp: FACE_U.fLamp, fLitMul: FACE_U.fLitMul, fRimMul: FACE_U.fRimMul,
      fCastMul: FACE_U.fCastMul, fCastRimMul: FACE_U.fCastRimMul, fShape: FACE_U.fShape, fCastK: FACE_U.fCastK, fChinK: FACE_U.fChinK,
      fFormK: FACE_U.fFormK, fDirK: FACE_U.fDirK, fDbg: FACE_U.fDbg, fShine: FACE_U.fShine, fEdge: FACE_U.fEdge, fHatRim: FACE_U.fHatRim, fHatFlat: FACE_U.fHatFlat,
      fInkLin: FACE_U.fInkLin, fInkKeep: FACE_U.fInkKeep, fInkMask: FACE_U.fInkMask, fRimLine: FACE_U.fRimLine, fRimCol: FACE_U.fRimCol, fShadeTint: FACE_U.fShadeTint, fCardL: FACE_U.fCardL});
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VERT_PARS).replace('#include <project_vertex>', '#include <project_vertex>\n' + VERT_MAIN);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG_PARS).replace('#include <opaque_fragment>', FRAG_MAIN + '\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'faceLight7';
  return m;
}
const BODY_PARS = /* glsl */`
uniform sampler2D bShape;
uniform vec3 fLitMul, fCastMul, fBodyShade, fInkLin;
uniform float fInkKeep;
uniform vec4 fBody;
uniform vec2 fInkMask;
uniform float fCastK, fBodyShine, fBodyFold;
uniform vec2 fBodyLit;
uniform vec4 fMarker;
varying vec3 vFL;
`;
const BODY_MAIN = /* glsl */`
  {
    vec4 bs = texture2D(bShape, vMapUv);
    float nx = bs.r * 2.0 - 1.0, vy = bs.g, edge = bs.b * bs.a;
    vec3 fL = normalize(vec3(vFL.xy, max(vFL.z, 0.3)));
    float lx = clamp(fL.x / max(length(fL.xy), 0.25), -1.0, 1.0);
    vec3 n = normalize(vec3(nx, (vy - 0.6) * 0.5, sqrt(max(1.0 - nx * nx, 0.04))));
    float lit = smoothstep(-0.55, 0.75, dot(n, fL));
    float away = clamp(smoothstep(-0.1, 0.6, -nx * lx) + 0.25 * (1.0 - abs(lx)), 0.0, 1.0);
    float light = 1.0 - fBody.x * (1.0 - lit);
    light *= 1.0 - fBody.y * edge * away;
    light *= 1.0 - fBody.z * (1.0 - smoothstep(0.0, 0.32, vy));
    // v12 cloth folds: two soft creases each side running from the armpit in towards the waist, deeper on the shadow side
    float fwin = smoothstep(0.18, 0.34, vy) * (1.0 - smoothstep(0.62, 0.8, vy));
    float fc1 = 1.0 - smoothstep(0.0, 0.07, abs(abs(nx) - (0.32 + 0.42 * vy)));
    float fc2 = 1.0 - smoothstep(0.0, 0.05, abs(abs(nx) - (0.12 + 0.3 * vy)));
    float fside = mix(0.45, 1.0, smoothstep(-0.2, 0.4, -nx * lx));
    light *= 1.0 - fBodyFold * fwin * fside * max(fc1, 0.6 * fc2);
`
  + SHADOW_VIS + /* glsl */`
    vec3 inSun = mix(fBodyShade, vec3(1.0), clamp(light, 0.0, 1.0)) * mix(vec3(1.0), fLitMul, 0.5);
    vec3 inShade = fBodyShade * mix(fCastMul, vec3(1.0), 0.4) * mix(0.85, 1.0, clamp(light, 0.0, 1.0));
    outgoingLight = diffuseColor.rgb * mix(inShade, inSun, fVis);
    float notInk = smoothstep(fInkMask.x, fInkMask.y, distance(diffuseColor.rgb, fInkLin));
    vec2 sp = vec2(nx - lx * 0.45, (vy - 0.8) * 1.3);
    float litEdge = smoothstep(1.0 - fBodyLit.y, 1.0, abs(nx)) * smoothstep(0.05, 0.6, nx * lx) * smoothstep(0.15, 0.4, vy);
    outgoingLight += diffuseColor.rgb * vec3(1.0, 0.97, 0.92) * (fBodyLit.x * litEdge * fVis * notInk * bs.a);
    outgoingLight += vec3(1.0, 0.98, 0.95) * (fBody.w * exp(-dot(sp, sp) / max(1e-4, fBodyShine * fBodyShine)) * fVis * notInk * (1.0 - edge) * bs.a);
    // v27 MARKER GLOSS (RC's cloth = alcohol marker: saturated, deep edge shade, faint stroke streaks, a glossy streak on the lit side)
    if (fMarker.x + fMarker.y + fMarker.z + fMarker.w > 0.0) {
      vec3 c0 = outgoingLight;
      float lum = dot(c0, vec3(0.299, 0.587, 0.114));
      c0 = max(mix(vec3(lum), c0, 1.0 + fMarker.x), 0.0);
      c0 *= mix(1.0 - fMarker.w, 1.0, smoothstep(0.0, 0.85, clamp(light, 0.0, 1.0)) * (1.0 - 0.6 * edge));
      float st = 0.5 + 0.5 * sin(vMapUv.x * 140.0 + 5.0 * sin(vMapUv.y * 9.0 + vMapUv.x * 4.0));
      c0 *= 1.0 - fMarker.y * st * st;
      float band = exp(-pow((nx - 0.42 * sign(lx + 1e-3)) / 0.13, 2.0)) * smoothstep(0.22, 0.5, vy) * (1.0 - smoothstep(0.8, 0.97, vy));
      c0 += (diffuseColor.rgb * 0.6 + 0.4) * fMarker.z * band * fVis * bs.a;
      outgoingLight = mix(outgoingLight, c0, notInk);
    }
    outgoingLight = mix(diffuseColor.rgb * fInkKeep, outgoingLight, notInk);   // v23 pakka marker (see face)
  }
`;
export function bodyMaterial(map: THREE.Texture, shape: THREE.Texture): THREE.MeshLambertMaterial {
  const m = new THREE.MeshLambertMaterial({map, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide});
  const own = {bShape: {value: shape}};
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, own, {premSunDir: FACE_U.fSun, fLamp: FACE_U.fLamp, fLitMul: FACE_U.fLitMul, fCastMul: FACE_U.fCastMul,
      fCastK: FACE_U.fCastK, fBodyShade: FACE_U.fBodyShade, fBody: FACE_U.fBody, fBodyShine: FACE_U.fBodyShine, fInkLin: FACE_U.fInkLin, fInkKeep: FACE_U.fInkKeep, fInkMask: FACE_U.fInkMask,
      fBodyLit: FACE_U.fBodyLit, fBodyFold: FACE_U.fBodyFold, fMarker: FACE_U.fMarker});
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VERT_PARS).replace('#include <project_vertex>', '#include <project_vertex>\n' + VERT_MAIN);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + BODY_PARS).replace('#include <opaque_fragment>', BODY_MAIN + '\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'bodyShade5';
  return m;
}

