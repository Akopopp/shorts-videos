// 19_rctrench set: the RC-measured WWI trench (engine/kits/rcworld/trench.tsx) + kit v3 characters + RC captions. Bright sun.
import React from 'react';
import * as THREE from 'three';
import {LOOK_LIGHT, LOOK_FOG, LOOK_BG, LOOK_GRADE, type Tod} from '../../engine/look/look';
/** RC trench daylight: white-warm high sun from the front-right, blue sky fill, light haze far away, punchy saturated grade */
LOOK_LIGHT.golden = {...LOOK_LIGHT.golden, sun: '#fff0d8', sunI: 6.2, sunOff: [7, 10, 9], skyFill: '#a8c4f0', groundFill: '#c8987a', hemiI: 1.1, ambI: 0.16, rimI: 0.5, bounceI: 0.3};
LOOK_FOG.golden = {color: '#e2d6cc', near: 45, far: 330};
LOOK_BG.golden = '#2f78e6';
LOOK_GRADE.golden = {...LOOK_GRADE.golden, ky: [0.0, 0.06, 0.22, 0.5, 0.78, 0.93, 1.0], sat: [1.05, 1.28, 1.15], vig: [0.3, 0.36]};
import {applyKitLook} from '../../engine/kit/kit';
import {setRcCaptions} from '../../engine/render/captions';
import {TrenchSet, useTrenchMats, type TrenchMats} from '../../engine/kits/rcworld/trench';
import type {Stage} from './stage';
import {TREE} from './takes';
setRcCaptions();
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const LAMP_GLOWS: [number, number, number][] = [];
export const SHAFTS: [number, number][] = [];
export const STORE_LIGHTS = false;
export const SHADOW_BOX: [number, number, number, number] = [-6, 12, -6, 6];
export const DOF_SCALE = 1;
export const useSetData = () => useTrenchMats();
type P = {d: TrenchMats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({d, f, tod, cam}) => { applyKitLook(tod, {shadow: false}); return <TrenchSet m={d} f={f} cam={[cam.x, cam.y, cam.z]} tree={TREE} />; };
export const SetAfter: React.FC<P> = () => null;
