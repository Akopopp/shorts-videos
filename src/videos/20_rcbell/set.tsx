// 20_rcbell set: the RC-measured attic bedroom at night (engine/kits/rcworld/attic.tsx) + kit v3 sleeper + RC captions.
import React from 'react';
import * as THREE from 'three';
import {LOOK_PREM, LOOK_GRADE, LOOK_BG, type Tod} from '../../engine/look/look';
/** RC night interior: the candle does the work, deep blue-violet everywhere else (no grey) */
LOOK_PREM.interior = {sun: 0.0, sky: 0.26, amb: 0.17, rim: 0.2, lamp: 9, cool: 9};
LOOK_GRADE.golden = {...LOOK_GRADE.golden, ky: [0.0, 0.05, 0.2, 0.5, 0.8, 0.94, 1.0], sat: [0.95, 1.08, 1.0], vig: [0.55, 0.5]};
LOOK_BG.golden = '#1a2050';
import {applyKitLook} from '../../engine/kit/kit';
import {setRcCaptions} from '../../engine/render/captions';
import {AtticRoom, useAtticMats, ATTIC, type AtticMats} from '../../engine/kits/rcworld/attic';
import {FACE_U, FACE_OVR} from '../../engine/chars/faceLight';
import type {Stage} from './stage';
import {blanketAt} from './perf';
setRcCaptions();
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const LAMP_GLOWS: [number, number, number][] = [];
export const SHAFTS: [number, number][] = [];
export const STORE_LIGHTS = false;
export const SHADOW_BOX: [number, number, number, number] = [-3, 3, -2, 3];
export const DOF_SCALE = 1;
export const IN_SPOT_OVR = {map: 1024, radius: 4, angle: 0.9, penumbra: 0.9, dist: 7, col: '#ffbf78'};
export const useSetData = () => useAtticMats();
type P = {d: AtticMats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
/** RC face light (measured on 13.4-15.2 s crops): the CANDLE is the face key - warm thin rim line just inside the outline on the
 *  candle side (#ffd8b4), base skin #f3e1da, the far side goes lavender (#d9bbd4 at the edge = base x 0.89 / 0.83 / 0.97) */
const C0 = ATTIC.candle;
// set once: these survive the per-frame setFaceLight (FACE_OVR) - flat base over most of the face, lavender only across the far ~30 %,
// no all-round form darkening, no darker chin
Object.assign(FACE_OVR, {lamp: [C0[0], C0[1] + 0.2, C0[2] + 0.5], dirK: 1.0, formK: 0.08, chinK: 0.1, shape: [-0.55, 0.12, 0.35, 0.5]});   // v15c: smoothstep(T0, T1, n.L) - RC's face is near-flat white, lavender only at the far edge
const faceCandle = () => {
  FACE_U.fRimLine.value.set(1.0, 0.9, 0.034, 0.1);   // v15i: a thin warm edge right inside the outline (RC), not a wide 3D-ball rim band FACE_U.fRimCol.value.set('#ffc99a');
  FACE_U.fShadeTint.value.set(0.75, 0.78, 0.66, 0.92);
  FACE_U.fCardL.value.set(-0.75, 0.15, 0.55, 1);
  FACE_U.fHatFlat.value = 1;   // v15: the cap is flat 2D like RC's (no gradient / shine / rim)
  FACE_U.fBody.value.z = 0;   // v15: no dark 'under the head' band on the pyjama top (RC has none)   // the candle is screen-left of the sleeper in every RC frame
  FACE_U.fLitMul.value.multiply(new THREE.Vector3(0.956, 0.929, 0.91));   // v15: measured RC skin (242,225,217) vs ours (248,233,227) -> warmer + a touch darker
  // applyKitLook (called just before) sets the kit's soft all-round form shade; RC has none - re-apply the story values
  const O = FACE_OVR; FACE_U.fDirK.value = O.dirK!; FACE_U.fFormK.value = O.formK!; FACE_U.fChinK.value = O.chinK!; FACE_U.fShape.value.set(...O.shape!);
};
export const SetBefore: React.FC<P> = ({d, f, tod}) => { applyKitLook(tod, {shadow: false}); faceCandle(); return <AtticRoom m={d} f={f} bl={blanketAt(f)} />; };
export const SetAfter: React.FC<P> = () => null;
