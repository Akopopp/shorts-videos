// 15_world set: the RC world kit corner store (engine/kits/rcworld) + the kit v3 character look.
import React from 'react';
import * as THREE from 'three';
import {LOOK_PREM, type Tod} from '../../engine/look/look';
/** night store: little outside light, the pendant does the work (RC contrast: bright pool, warm falloff, cool corners) */
LOOK_PREM.interior = {sun: 0.06, sky: 0.12, amb: 0.14, rim: 0.25, lamp: 110, cool: 10};
import {applyKitLook} from '../../engine/kit/kit';
import {setCharShadow} from '../../engine/chars/rig';
import {SHOP_LAMP} from '../../engine/kits/rcworld/shop';
import {ShopSet, useShopMats, type ShopMats} from '../../engine/kits/rcworld/shop';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const LAMP_GLOWS: [number, number, number][] = [];
export const SHAFTS: [number, number][] = [];
export const STORE_LIGHTS = false;
export const SHADOW_BOX: [number, number, number, number] = [-5, 5, -4, 5];
export const DOF_SCALE = 1;
/** the pendant = the engine interior spot: sharp-ish soft shadows (2048 map), wide enough to light the whole counter area */
export const IN_SPOT_OVR = {map: 2048, radius: 5, angle: 1.1, penumbra: 0.75, dist: 10};
export const useSetData = () => useShopMats();
type P = {d: ShopMats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
/** each figure's soft floor shadow points AWAY from the pendant, longer the further it stands from it (the real lamp key) */
const lampShadow = () => setCharShadow((c) => { const dx = c.p[0] - SHOP_LAMP[0], dz = c.p[2] - SHOP_LAMP[2], d = Math.hypot(dx, dz);
  return d < 0.05 ? null : {dx: -dx / d, dz: -dz / d, k: Math.min(1.6, 0.25 + d / SHOP_LAMP[1]), op: 0.38}; });
export const SetBefore: React.FC<P> = ({d, f, tod}) => { applyKitLook(tod, {shadow: false}); return <ShopSet m={d} f={f} />; };
export const SetAfter: React.FC<P> = () => null;
