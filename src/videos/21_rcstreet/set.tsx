// 21_rcstreet set: the RC-measured sunny street (engine/kits/rcworld/street.tsx) + kit v3 cast + RC captions.
import React from 'react';
import * as THREE from 'three';
import {LOOK_LIGHT, LOOK_FOG, LOOK_BG, LOOK_GRADE, LOOK_SKY, LOOK_CHAR_TINT, LOOK_HALO, LOOK_COLOUR, type Tod} from '../../engine/look/look';
/** RC street: hard high sun from the front-left, clean deep-blue sky, almost no haze, punchy colour */
LOOK_SKY.golden = {...LOOK_SKY.golden, stops: [[0, '#2a6fe0'], [0.5, '#4a8cee'], [0.8, '#9cc4f4'], [1, '#d4e4f6']], cap: '#2a6fe0'} as typeof LOOK_SKY.golden;
LOOK_LIGHT.golden = {...LOOK_LIGHT.golden, sun: '#fff4e2', sunI: 6.6, sunOff: [-8, 12, 9], skyFill: '#b0c8f0', groundFill: '#d8d0c4', hemiI: 1.15, ambI: 0.16, rimI: 0.45, bounceI: 0.35};
LOOK_FOG.golden = {color: '#c8d8ee', near: 60, far: 400};
LOOK_BG.golden = '#4a8cee';
// window shot (TOD 'day' from 1.17 s): the same look with the sun low from the left, so the fire-escape railing throws its bars across
// the sill and the grating (RC 29.2-30.6)
for (const T of [LOOK_LIGHT, LOOK_FOG, LOOK_BG, LOOK_GRADE, LOOK_SKY, LOOK_CHAR_TINT, LOOK_HALO] as Record<Tod, unknown>[]) T.day = T.golden;
if (LOOK_COLOUR) LOOK_COLOUR.day = LOOK_COLOUR.golden;
LOOK_LIGHT.day = {...LOOK_LIGHT.golden, sunOff: [-11, 4.5, 3]};
LOOK_GRADE.golden = {...LOOK_GRADE.golden, ky: [0.0, 0.06, 0.22, 0.5, 0.79, 0.94, 1.0], sat: [1.05, 1.3, 1.15], vig: [0.25, 0.3]};
import {applyKitLook} from '../../engine/kit/kit';
import {setRcCaptions} from '../../engine/render/captions';
import {setCharShadow} from '../../engine/chars/rig';
import {StreetSet, useStreetMats, type StreetMats} from '../../engine/kits/rcworld/street';
import {SkyDome} from '../../engine/kits/rcworld/station';
import type {Stage} from './stage';
setRcCaptions();
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const LAMP_GLOWS: [number, number, number][] = [];
export const SHAFTS: [number, number][] = [];
export const STORE_LIGHTS = false;
export const SHADOW_BOX: [number, number, number, number] = [-6, 14, -3, 8];
export const DOF_SCALE = 1;
export const useSetData = () => useStreetMats();
type P = {d: StreetMats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
/** RC: long soft dark silhouettes running from the feet toward the lower left of the yell frame (world +z, a little -x) */
const sunShadow = () => setCharShadow(() => ({dx: -0.25, dz: 0.97, k: 1.25, op: 0.5}));
export const SetBefore: React.FC<P> = ({d, f, tod, cam}) => { applyKitLook(tod, {shadow: false}); sunShadow();
  return <><SkyDome sun={LOOK_LIGHT[tod].sunOff as [number, number, number]} cam={[cam.x, cam.y, cam.z]} /><StreetSet m={d} f={f} /></>; };
export const SetAfter: React.FC<P> = () => null;
