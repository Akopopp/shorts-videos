// 18_rcbench set: the RC-measured mine side room (engine/kits/rcworld/mine.tsx) + kit v3 characters + RC captions.
import React from 'react';
import * as THREE from 'three';
import {LOOK_PREM, type Tod} from '../../engine/look/look';
/** RC interior balance: a strong warm key pool, warm bounce everywhere (sand + rock), no cold corners */
LOOK_PREM.interior = {sun: 0.0, sky: 0.3, amb: 0.26, rim: 0.3, lamp: 190, cool: 2};
import {applyKitLook} from '../../engine/kit/kit';
import {setCharShadow} from '../../engine/chars/rig';
import {INTERIOR} from './look';
import {setRcCaptions, CAP} from '../../engine/render/captions';
import {MineRoom, useMineMats, type MineMats} from '../../engine/kits/rcworld/mine';
import type {Stage} from './stage';
setRcCaptions(); CAP.maxWords = 3;
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const LAMP_GLOWS: [number, number, number][] = [];
export const SHAFTS: [number, number][] = [];
export const STORE_LIGHTS = false;
export const SHADOW_BOX: [number, number, number, number] = [-6, 6, -5, 6];
export const DOF_SCALE = 1;
export const IN_SPOT_OVR = {map: 2048, radius: 3, angle: 0.8, penumbra: 0.6, dist: 10, col: '#ffd59a'};
export const useSetData = () => useMineMats();
type P = {d: MineMats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
/** RC: every figure throws a long dark silhouette shadow across the sand, away from the overhead key */
const keyShadow = () => setCharShadow((c) => { const dx = c.p[0] - INTERIOR.lamp[0], dz = c.p[2] - INTERIOR.lamp[2], d = Math.hypot(dx, dz);
  return d < 0.05 ? null : {dx: dx / d, dz: dz / d, k: Math.min(1.5, d / INTERIOR.lamp[1]), op: 0.5}; });
export const SetBefore: React.FC<P> = ({d, f, tod}) => { applyKitLook(tod, {shadow: false}); keyShadow(); return <MineRoom m={d} f={f} scale={1} />; };
export const SetAfter: React.FC<P> = () => null;
