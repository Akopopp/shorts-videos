// PATH: code/src/engine/look/look.ts   (REPLACES the old file - part 1 of the Longyearbyen set)
// LOOK: premium light / colour / atmosphere preset (see review_premium/PREMIUM_REPORT.md for v5 and review_look/LOOK_GUIDE.md for v4).
// Everything that sets the "look" of the short lives here so it can be ported to other videos as one file:
// lighting rig, toon ramp, fog/haze, sky, palette harmonisation, character tint, post (bloom, grade, vignette, grain, DOF).
// ARCTIC v1: two new times of day for the Longyearbyen kit (engine/kits/arctic):
//   'polar'    polar night: cool blue-white MOON key from high side (the scene's directional "sun" + its shadows), green-violet aurora fill
//              (the rim light comes from the aurora side), dim blue sky / ambient so shadows are blue not black, blue haze, cool characters.
//              Warm lamp / window pools and the police light bar are real point lights + light decals inside the kit (ArcticLights).
//   'polarday' overcast Arctic day: soft white-blue sky light, very soft shadows, bright snow that does not clip.
//   LOOK_POLAR holds the kit-side values (aurora colours, window warm, pool colours, light budget).
import * as THREE from 'three';
import {getInputProps} from 'remotion';
import type {GradeParams} from './ink';
import {patchToon, type ColourOpts} from './premium';
import {TOD} from '@story/look';

/** A/B switch for look experiments: render with --props='{"exp":"noink+nobloom"}'. X('noink') is true for that render only. */
const _exp = (() => { try { return String((getInputProps() as any)?.exp ?? ''); } catch { return ''; } })().split('+');
export const X = (k: string) => _exp.includes(k);
export const XV = (k: string, def: number) => { const e = _exp.find((s) => s.startsWith(k + '=')); return e ? +e.slice(k.length + 1) : def; };
export const V4 = X('v4');
export const V5 = V4 || X('v5');

/** time of day / light setup per story beat (todAt). ARCTIC v1: + 'polar' (polar night, aurora) and 'polarday' (overcast Arctic day) */
export type Tod = 'day' | 'golden' | 'workshop' | 'indoor' | 'polar' | 'polarday' | 'blackout';
/** true for the two Arctic presets (kits use it to switch their own lights / sky) */
export const isPolar = (t: Tod) => t === 'polar' || t === 'polarday' || t === 'blackout';

export const LOOK_RAMP = (() => {
  const d = new Uint8Array([74, 76, 102, 255, 128, 128, 150, 255, 198, 196, 204, 255, 240, 238, 238, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 5, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
})();

type Rig = {sun: string; sunI: number; sunOff: [number, number, number]; skyFill: string; groundFill: string; hemiI: number; amb: string; ambI: number;
  rim: string; rimI: number; bounce: string; bounceI: number; shadowRadius: number};
const DAY_V4: Rig = {sun: '#fff0da', sunI: 4.6, sunOff: [8, 9, 7], skyFill: '#9dbef2', groundFill: '#c9a983', hemiI: 0.8, amb: '#c9cfe6', ambI: 0.12,
  rim: '#d8e8ff', rimI: 0.9, bounce: '#ffc890', bounceI: 0.28, shadowRadius: XV('shr', 12)};
const DAY_PREM: Rig = {sun: '#fff0da', sunI: 6.4, sunOff: [8, 8.2, 7.8], skyFill: '#c2bcc8', groundFill: '#d6aa8a', hemiI: 1.57, amb: '#c9c2cf', ambI: 0.235,
  rim: '#e4e2ee', rimI: 0.9, bounce: '#ffc890', bounceI: 0.39, shadowRadius: XV('shr', 12)};
const DAY_C2: Rig = {sun: '#fff3e2', sunI: 6.4 * XV('sun2', 0.88), sunOff: [9.2, 9.9, 3.4], skyFill: '#b4b8dc', groundFill: '#c8ae9a', hemiI: 1.57, amb: '#c0c2dc', ambI: 0.235,
  rim: '#e4e6f4', rimI: 0.9, bounce: '#ffd8b0', bounceI: 0.3, shadowRadius: XV('shr', 12)};
const GOLDEN_V4: Rig = {sun: '#ffc27a', sunI: 3.6, sunOff: [12, 4.5, -6], skyFill: '#8f9ee0', groundFill: '#d49a6a', hemiI: 1.15, amb: '#b8a8d8', ambI: 0.14,
  rim: '#ffd0a0', rimI: 1.3, bounce: '#ffb070', bounceI: 0.35, shadowRadius: XV('shr', 12)};
const GOLDEN_C2: Rig = {sun: '#ffb46c', sunI: 6.0, sunOff: [12, 5, 4.5], skyFill: '#9a9ccc', groundFill: '#c89478', hemiI: 1.35, amb: '#b8a6cc', ambI: 0.18,
  rim: '#ffd6b0', rimI: 0.8, bounce: '#ffb880', bounceI: 0.34, shadowRadius: XV('shr', 12)};
/** ARCTIC polar night. "sun" = the MOON: cool blue-white key from high side, the only shadow caster; hemisphere = dark blue sky over bright
 *  snow (snow bounce lifts the undersides blue); rim = the aurora fill (green-teal, from the far side of the valley); no warm bounce */
const POLAR: Rig = {sun: '#b9cdfa', sunI: XV('moon', 2.7), sunOff: [-7, 10, 6], skyFill: '#3e4c94', groundFill: '#8ea0d8', hemiI: XV('pfill', 1.0),
  amb: '#3a4682', ambI: 0.2, rim: '#7fe6c0', rimI: XV('aur', 0.75), bounce: '#a8b8ff', bounceI: 0.12, shadowRadius: XV('shr', 8)};
/** ARCTIC overcast day: a weak high key (very soft shadows) and a strong white-blue sky; snow lands at ~0.85 luma, never paper white */
const POLARDAY: Rig = {sun: '#eef3fb', sunI: XV('pdsun', 1.9), sunOff: [3, 12, 6], skyFill: '#d2dcec', groundFill: '#e6ecf6', hemiI: XV('pdfill', 2.1),
  amb: '#c4cee2', ambI: 0.3, rim: '#e6ecf8', rimI: 0.35, bounce: '#eef2ff', bounceI: 0.25, shadowRadius: XV('shr', 22)};
/** WHAT-IF-SUN blackout: Sun off, Moon gone: no key light, a dim cool ambient floor; streetlights / windows / headlights are practicals */
const BLACKOUT: Rig = {sun: '#4a5c98', sunI: XV('boKey', 0.0), sunOff: [-7, 10, 6], skyFill: '#16204a', groundFill: '#141a30', hemiI: XV('boHemi', 0.5), amb: '#27316a', ambI: XV('boAmb', 0.28),
  rim: '#6f86c8', rimI: XV('boRim', 0.3), bounce: '#222c5c', bounceI: 0.05, shadowRadius: 8};
export const LOOK_LIGHT: Record<Tod, Rig> = {
  blackout: BLACKOUT,
  day: V4 ? DAY_V4 : V5 ? DAY_PREM : DAY_C2,
  golden: V5 ? GOLDEN_V4 : GOLDEN_C2,
  indoor: V4 ? DAY_V4 : V5 ? DAY_PREM : DAY_C2,
  workshop: V4 ? DAY_V4 : V5 ? DAY_PREM : DAY_C2,
  polar: POLAR,
  polarday: POLARDAY,
};

type Fog = {color: string; near: number; far: number};
/** atmospheric perspective. ARCTIC: deep blue haze at night (mountain layers separate), pale blue-white haze by day */
export const LOOK_FOG: Record<Tod, Fog> = V5 ? {
  blackout: {color: '#070b1c', near: 30, far: 200},
  day: {color: '#c3d6ec', near: 26, far: 175}, golden: {color: '#f2c6a8', near: 22, far: 150}, workshop: {color: '#c3d6ec', near: 26, far: 175}, indoor: {color: '#c3d6ec', near: 26, far: 175},
  polar: {color: '#26305c', near: 30, far: 260}, polarday: {color: '#cfd8e6', near: 24, far: 230},
} : {
  blackout: {color: '#070b1c', near: 30, far: 200},
  day: {color: '#bcd2ee', near: 16, far: 120}, golden: {color: '#e8b49c', near: 30, far: 170}, workshop: {color: '#bcd2ee', near: 26, far: 175}, indoor: {color: '#bcd2ee', near: 16, far: 120},
  polar: {color: '#26305c', near: XV('pfn', 30), far: XV('pff', 260)}, polarday: {color: '#cfd8e6', near: 24, far: 230},
};

type Sky = {stops: [number, string][]; cap: string; skyline: [string, string]; cloud: string; cloudShade: string; glow?: [number, string]};
const SKY_V5: Sky = {stops: [[0, '#3c7fd6'], [0.42, '#7fb2e8'], [0.74, '#c9dff2'], [0.9, '#e9eef2'], [1, '#f6ead8']], cap: '#3c7fd6',
  skyline: ['rgba(150,172,206,.55)', 'rgba(132,150,190,.62)'], cloud: 'rgba(255,255,255,.95)', cloudShade: 'rgba(170,182,220,.45)'};
const SKY_DAY: Sky = {stops: [[0, '#2f6fd0'], [0.4, '#5f9ae2'], [0.7, '#a9cdf0'], [0.84, '#d8e8f6'], [0.9, '#e8eff4'], [1, '#dfe6ee']], cap: '#2f6fd0',
  skyline: ['rgba(158,184,222,.75)', 'rgba(138,164,208,.8)'], cloud: 'rgba(255,255,255,.96)', cloudShade: 'rgba(160,178,222,.5)'};
const SKY_GOLD: Sky = {stops: [[0, '#3f52b0'], [0.38, '#7a74c0'], [0.62, '#d08aa4'], [0.78, '#f6a070'], [0.88, '#ffc884'], [1, '#eaa888']], cap: '#4f62b8',
  skyline: ['rgba(186,128,150,.55)', 'rgba(150,104,140,.62)'], cloud: 'rgba(255,214,186,.95)', cloudShade: 'rgba(196,128,150,.5)', glow: [0.86, 'rgba(255,226,170,.85)']};
/** ARCTIC skies are drawn by the kit (engine/kits/arctic/sky.tsx: aurora shader + stars); these stops are its base gradient */
const SKY_POLAR: Sky = {stops: [[0, '#070a24'], [0.35, '#141a4a'], [0.65, '#2a2c6e'], [0.85, '#3a3c7a'], [1, '#4a4a84']], cap: '#060820',
  skyline: ['rgba(40,50,96,.8)', 'rgba(30,38,80,.85)'], cloud: 'rgba(120,130,190,.25)', cloudShade: 'rgba(20,24,60,.3)'};
const SKY_POLARDAY: Sky = {stops: [[0, '#9fb2d2'], [0.4, '#bccadf'], [0.75, '#d6deea'], [0.9, '#e4e9f0'], [1, '#e8ecf2']], cap: '#9fb2d2',
  skyline: ['rgba(170,184,208,.7)', 'rgba(150,166,196,.75)'], cloud: 'rgba(240,244,250,.9)', cloudShade: 'rgba(170,182,206,.5)'};
const SKY_BLACKOUT: Sky = {stops: [[0, '#02030a'], [0.5, '#060a1c'], [0.85, '#0c1230'], [1, '#141a3c']], cap: '#02030a',
  skyline: ['rgba(14,20,44,.9)', 'rgba(10,14,34,.95)'], cloud: 'rgba(0,0,0,0)', cloudShade: 'rgba(0,0,0,0)'};
export const LOOK_SKY: Record<Tod, Sky> = V5 ? {day: SKY_V5, golden: SKY_V5, workshop: SKY_V5, indoor: SKY_V5, polar: SKY_POLAR, polarday: SKY_POLARDAY, blackout: SKY_BLACKOUT}
  : {blackout: SKY_BLACKOUT, day: SKY_DAY, golden: SKY_GOLD, workshop: SKY_DAY, indoor: SKY_DAY, polar: SKY_POLAR, polarday: SKY_POLARDAY};

/** characters are painted cards: give them the light colour. ARCTIC: cool moonlight blue at night (warm pools / police lights add their own
 *  colour through the kit's point lights and the face light), clean white-blue by day */
export const LOOK_CHAR_TINT: Record<Tod, string> = {day: '#fffdf9', golden: V5 ? '#fff1e2' : '#fff2e6', workshop: V5 ? '#fffdf9' : '#fff6ec', indoor: '#fffdf9',
  polar: '#b4c2ea', polarday: '#f2f6fc', blackout: '#8d9bc8'};
export const LOOK_HALO: Record<Tod, {color: string; opacity: number}> = {day: {color: '#e6f0ff', opacity: 0.16}, golden: {color: '#ffd7a8', opacity: 0.22},
  workshop: {color: '#ffe2b8', opacity: 0.16}, indoor: {color: '#e6f0ff', opacity: 0.16}, polar: {color: '#8fb0ff', opacity: 0.13}, polarday: {color: '#ffffff', opacity: 0.1}, blackout: {color: '#7f98d8', opacity: 0.08}};

export const LOOK_PALETTE: Record<string, string> = V5 ? {} : {
  '#e9b0a0': '#e39a6e', '#a8d0b8': '#6fb0bc', '#f2d27a': '#e8b040', '#efe0c0': '#e8c49a', '#d8cdb4': '#c4ccd4', '#d0607a': '#2f7f86', '#8a3a5a': '#2a5f9a', '#5b8fb5': '#2f6f9a',
  '#e8c8a8': '#d6c2b6', '#d8dce4': '#b6c6da', '#c8a890': '#c2b2ac', '#e4d8c0': '#c6d0dc', '#b8c4cc': '#a6b8cc', '#c9b48e': '#b4ac9c', '#b8ad98': '#b2aca2',
};
export const lookPal = (c: string) => LOOK_PALETTE[c.toLowerCase()] ?? c;
const _h = {h: 0, s: 0, l: 0};
export function lookColor(c: THREE.ColorRepresentation): THREE.Color {
  const col = new THREE.Color(typeof c === 'string' ? lookPal(c) : c); col.getHSL(_h); let {h, s, l} = _h; const deg = h * 360;
  if (l > 0.82) s *= 0.55;
  else if (deg > 15 && deg < 60 && s < 0.6 && l < 0.6) { s *= 0.82; l = Math.max(l, 0.3); }
  else if (deg >= 60 && deg < 100 && s < 0.5) { h += 20 / 360; s *= 0.8; }
  else if (s > 0.45) s = Math.min(1, s * (V5 ? 1.08 : 1.14));
  if (l < 0.16) l = 0.16 + (l - 0.16) * 0.4;
  return col.setHSL(h, s, l);
}
export const lookHex = (c: string) => '#' + lookColor(c).getHexString();
export const lookToon = (o: THREE.MeshToonMaterialParameters, gloss = 0): THREE.MeshToonMaterial => {
  const col = o.color !== undefined ? {color: lookColor(o.color as THREE.ColorRepresentation)} : {};
  if (X('pbr')) { const {gradientMap: _g, ...r} = o as any; return patchToon(new THREE.MeshStandardMaterial({...r, ...col, roughness: gloss > 0 ? 0.35 : 0.8, metalness: 0}), 0) as any; }
  return patchToon(new THREE.MeshToonMaterial({...o, gradientMap: LOOK_RAMP, ...col}), V4 ? 0 : gloss);
};

const GRADE_V5: Record<'day' | 'golden', GradeParams> = {
  day: V4 ? {ky: [0.0, 0.085, 0.255, 0.56, 0.84, 0.955, 1], sat: [1.15, 1.38, 1.0], tintS: [0.032, 0.012], tintM: [0.004, 0.0], tintH: [-0.004, 0.002], vig: [0.4, 0.42]}
    : {ky: [0.0, 0.085, 0.255, 0.56, 0.84, 0.955, 1], sat: [0.95, 1.38, 1.2], tintS: [0.0, 0.014], tintM: [0.004, 0.0], tintH: [-0.004, 0.002], vig: [0.32, 0.42]},
  golden: {ky: [0.0, 0.12, 0.3, 0.58, 0.83, 0.95, 1], sat: [1.0, 1.12, 1.05], tintS: [0.04, 0.012], tintM: [-0.006, 0.01], tintH: [-0.03, 0.022], vig: [0.34, 0.45]},
};
/** ARCTIC grades. polar: lifted blue-violet shadows (+Cb), neutral mids, highlights roll off early so snow never clips, a heavier vignette.
 *  polarday: low saturation, cool-neutral, highlights roll off at 0.9 (bright but not paper-white snow) */
const GRADE_POLAR: GradeParams = {ky: [0.02, 0.1, 0.24, 0.48, 0.72, 0.87, 0.96], sat: [1.08, 1.12, 0.92], tintS: [XV('ptsb', 0.034), 0.006], tintM: [0.012, 0.002], tintH: [0.004, -0.002], vig: [0.44, 0.4]};
const GRADE_POLARDAY: GradeParams = {ky: [0.02, 0.1, 0.25, 0.5, 0.74, 0.88, 0.95], sat: [0.96, 1.02, 0.86], tintS: [0.016, 0.004], tintM: [0.006, 0.0], tintH: [0.002, 0.0], vig: [0.3, 0.42]};
export const LOOK_GRADE: Record<Tod, GradeParams> = V5 ? {...GRADE_V5, workshop: GRADE_V5.day, indoor: GRADE_V5.day, polar: GRADE_POLAR, polarday: GRADE_POLARDAY, blackout: GRADE_POLAR} : {
  blackout: GRADE_POLAR,
  day: {ky: [0.0, 0.1, 0.25, 0.5, 0.76, 0.905, 0.985], sat: [1.05, 1.4, 1.22], tintS: [XV('tsb', 0.006), 0.01], tintM: [XV('tmb', 0.01), 0.002], tintH: [XV('thb', 0.006), 0.0], vig: [0.32, 0.42]},
  golden: {ky: [0.0, 0.1, 0.26, 0.51, 0.76, 0.905, 0.985], sat: [1.02, 1.3, 1.15], tintS: [0.014, 0.012], tintM: [0.0, 0.01], tintH: [-0.01, 0.012], vig: [0.34, 0.44]},
  workshop: {ky: [0.0, 0.08, 0.24, 0.53, 0.82, 0.95, 1], sat: [0.95, 1.05, 1.0], tintS: [0.028, 0.006], tintM: [0.008, 0.002], tintH: [-0.006, 0.006], vig: [0.46, 0.38]},
  indoor: {ky: [0.0, 0.1, 0.25, 0.5, 0.76, 0.905, 0.985], sat: [XV('isat0', 1.0), XV('isat1', 1.12), XV('isat2', 0.88)], tintS: [XV('tsb', 0.006), 0.01], tintM: [XV('tmb', 0.01), 0.002], tintH: [XV('thb', 0.006), 0.0], vig: [0.32, 0.42]},
  polar: GRADE_POLAR, polarday: GRADE_POLARDAY,
};
/** hue-aware vibrance. ARCTIC polar: a green lift for the aurora, cool family kept dense, warm windows a touch punchier */
export const LOOK_COLOUR: Record<Tod, ColourOpts> | null = V5 ? null : {
  day: {vib: [XV('vib', 0.3), 0.08, 0.3, 0.5], hue: [XV('cool', 0.55), XV('warm', 0.05), XV('red', 0.0), XV('pink', -0.45)], hue2: [0.0, XV('hlf', 0.93)]},
  golden: {vib: [0.0, 0.08, 0.3, 0.5], hue: [0.4, -0.12, 0.0, -0.15], hue2: [-0.1, 0.82]},
  workshop: {vib: [0.0, 0.08, 0.3, 0.5], hue: [0.4, -0.42, -0.15, -0.2], hue2: [0.0, 0.84]},
  indoor: {vib: [XV('ivib', 0.0), 0.08, 0.3, 0.5], hue: [XV('icool', 0.0), 0.0, 0.0, -0.45], hue2: [0.0, 0.85]},
  polar: {vib: [0.15, 0.08, 0.3, 0.5], hue: [0.3, 0.15, 0.05, -0.1], hue2: [XV('pgreen', 0.25), 0.88]},
  polarday: {vib: [0.05, 0.08, 0.3, 0.5], hue: [0.15, 0.0, 0.0, -0.3], hue2: [0.0, 0.86]},
  blackout: {vib: [0.15, 0.08, 0.3, 0.5], hue: [0.3, 0.15, 0.05, -0.1], hue2: [0.0, 0.88]},
};
export const LOOK_BLACK: [number, number, number] = [10 / 255, 9 / 255, 20 / 255];
/** bloom only on real highlights; ARCTIC emissive bulbs / windows / aurora are authored above 1.0 so they bloom, snow (< 0.88) does not */
export const LOOK_BLOOM = V4 ? {intensity: 0.55, threshold: 0.82, smoothing: 0.25, radius: 0.75} : {intensity: 0.33, threshold: 0.92, smoothing: 0.25, radius: 0.75};
export const LOOK_NOISE = 0.035;
export const LOOK_DOF = {cInfScale: V5 ? 0.6 : XV('dof', 0.05)};
export const LOOK_BG: Record<Tod, string> = {day: '#c3d6ec', golden: '#f2c6a8', workshop: '#c3d6ec', indoor: '#c3d6ec', polar: '#0c1236', polarday: '#cfd8e6', blackout: '#02030a'};

export const LOOK_PREM = V4 ? {
  shadow: {extent: 11, mapSize: 2048, dist: 0, far: 30}, cookie: {strength: 0, tile: 34}, macro: 0, ground: 0,
  ao: {strength: 0, radius: 0.9, gain: 6, color: '#2a2440', scale: 0.5}, pool: {gain: 0, edge: 0, radius: 0.45},
  ink: {farOpacity: 0.85, fadeNear: 18, fadeFar: 30}, interior: null as null | {sun: number; sky: number; amb: number; rim: number; lamp: number; cool: number}, asphalt: '#5c5e6c', sidewalk: '#b9b3a8', macroGround: 1,
} : {
  shadow: {extent: 26, mapSize: 4096, dist: 60, far: 110}, cookie: {strength: 0.3, tile: 34}, macro: 0.1, ground: 0.2,
  ao: {strength: 0.0, radius: 0.9, gain: 6, color: '#2a2440', scale: 0.5}, pool: {gain: 0.08, edge: 0.0, radius: 0.45},
  ink: {farOpacity: 0.5, fadeNear: 9, fadeFar: 26}, interior: (V5 ? {sun: 0.45, sky: 0.45, amb: 0.6, rim: 0.4, lamp: 60, cool: 0} : {sun: 0.28, sky: 0.24, amb: 0.34, rim: 0.3, lamp: 70, cool: 24}) as null | {sun: number; sky: number; amb: number; rim: number; lamp: number; cool: number},
  asphalt: V5 ? '#67616a' : '#5d5862', sidewalk: V5 ? '#b4ada0' : '#a59c92', macroGround: 1.6,
};

/** ARCTIC kit-side look values (engine/kits/arctic reads them; tune here) */
export const LOOK_POLAR = {
  /** aurora curtain colours (bottom -> top) and strength; star brightness; sky emissive above 1.0 blooms */
  aurora: {low: '#3dffa8', mid: '#2fd6c8', high: '#9a5cff', strength: XV('aurs', 1.35), speed: 1.0},
  stars: {count: 900, bright: 1.6},
  /** warm practical light: window glass emissive (x bloom), lamp bulb emissive, pool decal colour / opacity on snow */
  window: '#ffb45e', windowGlow: 1.7, bulb: '#ffd08a', bulbGlow: 2.2, pool: '#ff9a48', poolOpacity: XV('pool2', 0.42),
  /** snow albedo (stays < 0.88 luma), shaded lilac, sparkle density / strength, ice tint */
  snow: '#e8eef8', snowShade: '#9aa2d8', sparkle: 0.55, ice: '#9fd4f0',
  /** real lights allowed per shot (shadow-free point lights) - the rest are emissive + decals */
  maxPointLights: 4,
  /** police light bar colours */
  police: ['#ff2a3a', '#2a6aff'] as [string, string],
};

/** story-driven time of day ('@story/look' TOD). X('allday') day throughout, X('allgold') golden except interiors / Arctic presets */
export const todAt = (f: number): Tod => {
  if (V5 || X('allday')) return 'day';
  const t = f / 30 + 1e-6; let r: Tod = 'day';
  for (const [a, k] of TOD) if (t >= a) r = k;
  if (r === 'workshop' || isPolar(r)) return r;
  return X('allgold') ? 'golden' : r;
};


/** render camera near plane (m). 0.05 = engine default (old stories). The style kit raises it: a bigger near plane keeps the depth
 *  precision that separates the stacked character cards (face / hair / hat ~0.4 mm apart) - otherwise wide shots show stripe artifacts. */
export const RENDER_CAM = {near: 0.05, auto: false};
