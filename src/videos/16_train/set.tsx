// 16_train set: landscape + station + track + the steam train (RC world kit) with the kit v3 character look. Golden sun, real shadows.
import React from 'react';
import * as THREE from 'three';
import {LOOK_SKY, LOOK_FOG, LOOK_LIGHT, LOOK_BG, LOOK_GRADE, type Tod} from '../../engine/look/look';
import {Countryside, useCountryMats, type CountryMats} from '../../engine/kits/rcworld/country';
/** golden hour without the pink haze: clear blue overhead, warm gold at the horizon, light far fog (RC: vivid, clean colours) */
LOOK_SKY.golden = {...LOOK_SKY.golden, stops: [[0, '#3a74d0'], [0.42, '#6fa6e6'], [0.7, '#b4d2ee'], [0.84, '#f2dcb8'], [0.92, '#ffd394'], [1, '#f2c48c']], cap: '#3a74d0'} as typeof LOOK_SKY.golden;
LOOK_FOG.golden = {color: '#cbd6e2', near: 60, far: 380};
/** RC contrast: strong warm sun, much less flat sky fill (the frames were milky), deeper blacks, richer colour */
LOOK_LIGHT.golden = {...LOOK_LIGHT.golden, sun: '#ffbf7a', sunI: 8.2, hemiI: 0.88, ambI: 0.1, rimI: 1.0, bounceI: 0.28};
LOOK_GRADE.golden = {...LOOK_GRADE.golden, ky: [0.0, 0.045, 0.19, 0.48, 0.78, 0.93, 1.0], sat: [1.05, 1.32, 1.18], vig: [0.42, 0.42]};
LOOK_BG.golden = '#7fb0e6';
import {applyKitLook} from '../../engine/kit/kit';
import {Track, useTrainMats, type TrainMats} from '../../engine/kits/rcworld/train';
import {Train3D, Steam3D, TrainEnv} from '../../engine/kits/rcworld/train3d';
import {Station, Landscape, SkyDome, useStationMats, type StationMats} from '../../engine/kits/rcworld/station';
import {frontX, X_START, doorsOpen} from './motion';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const LAMP_GLOWS: [number, number, number][] = [];
export const SHAFTS: [number, number][] = [];
export const STORE_LIGHTS = false;
export const SHADOW_BOX: [number, number, number, number] = [-40, 40, -10, 14];
export const DOF_SCALE = 1;
type D = {t: TrainMats; s: StationMats; c: CountryMats};
export const useSetData = (): D => ({t: useTrainMats(), s: useStationMats(), c: useCountryMats()});
type P = {d: D; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({d, f, tod, cam}) => {
  applyKitLook(tod, {shadow: false});
  const t = f / 30, xf = frontX(t);
  return <>
    <SkyDome sun={LOOK_LIGHT[tod].sunOff as [number, number, number]} cam={[cam.x, cam.y, cam.z]} />
    <Landscape m={d.s} />
    <Countryside m={d.c} f={f} />
    <Station m={d.s} f={f} />
    <Track m={d.t} x0={-130} x1={50} />
    <TrainEnv k={0.6} />
    {<Train3D front={xf} dist={xf - X_START} f={f} cars={3} open={doorsOpen(t)} />}
    <Steam3D f={f} frontAt={frontX} cam={[cam.x, cam.y, cam.z]} rate={t < 7.8 ? 9 : 4} />
  </>;
};
export const SetAfter: React.FC<P> = () => null;
