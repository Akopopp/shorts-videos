// Zain as a 2D card (the cartoon-shorts skill's toon.ts drawing system: bean head, thick-thin plum ink, painted
// crescent, 14-expression face library) dressed in the owner's Zain look (blue blazer, white shirt, red tie, glasses, dark hair).
// Camera-facing billboard on NOINK so the world ink pass never outlines it.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Pen, bodyFront, type Outfit, type Expr, type Prop} from './toon';
import {drawRcZain, type RcPose} from './rczain';

const NOINK = 3;
export const ZAIN_OUTFIT: Outfit = {jacket: '#2160c4', pants: '#2b2f3a', boots: '#1b1618', hat: 'hair', hair: '#2b1d16',
  shirt: '#f7f4ee', tie: '#e63946', lapel: true, glasses: '#241726', skin: '#fff4ea', buttons: '#173f86'};
const SU = 0.00216, K = 1.4;   // metres per design unit; canvas pixels per design unit
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();

export type CardPose = {expr: Expr; look: number; blink: number; headTilt: number; tilt: number; prop: Prop; facing: -1 | 0 | 1};
export function cardAt(f: number): CardPose {
  const blink = [22, 23, 60, 61, 92, 93, 143, 144].includes(f) ? 1 : 0;
  if (f < 30) return {expr: 'neutral', look: -0.6, blink, headTilt: 6, tilt: 1, prop: null, facing: -1};
  if (f < 62) return {expr: 'nervous', look: 0.4, blink, headTilt: 9, tilt: 2, prop: 'hand', facing: -1};
  if (f < 112) return {expr: 'stern', look: 0, blink, headTilt: 2, tilt: 0, prop: 'hand', facing: -1};
  if (f < 128) return {expr: 'shock', look: 0, blink: 0, headTilt: -3, tilt: -2, prop: null, facing: -1};
  return {expr: 'pained', look: 0, blink, headTilt: -1, tilt: -1, prop: null, facing: -1};
}

export function rcAt(f: number): RcPose {
  const blink = [22, 23, 60, 61, 92, 93, 143, 144].includes(f) ? 1 : 0;
  if (f < 30) return {expr: 'smug', blink, look: 0, tilt: 2, lArm: 'hang', rArm: 'raise'};
  if (f < 62) return {expr: 'worry', blink, look: 0.3, tilt: 5, lArm: 'hang', rArm: 'scratch', sweat: true};
  if (f < 112) return {expr: 'stern', blink, look: 0, tilt: 1, lArm: 'hang', rArm: 'hips'};
  if (f < 128) return {expr: 'shock', blink: 0, look: 0, tilt: -3, lArm: 'up', rArm: 'up', bob: -6};
  return {expr: 'worry', blink, look: 0, tilt: -1, lArm: 'hang', rArm: 'hang', sweat: true};
}
export const ZainCard: React.FC<{p: [number, number, number]; cam: THREE.Vector3; pose: CardPose; rc?: RcPose; sc?: number}> = ({p, cam, pose, rc, sc = 1}) => {
  const {cv, tex} = useMemo(() => { const c = document.createElement('canvas'); c.width = 600 * K; c.height = 1000 * K;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return {cv: c, tex: t}; }, []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({map: tex, transparent: true, alphaTest: 0.02, depthWrite: true, toneMapped: false, color: '#ffffff'}), [tex]);
  const blob = useMemo(() => new THREE.MeshBasicMaterial({color: '#05030f', transparent: true, opacity: 0.5, depthWrite: false}), []);
  const key = JSON.stringify(rc ?? pose);
  useMemo(() => { const g = cv.getContext('2d')!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(K, 0, 0, K, 0, 0);
    const pen = new Pen(g); pen.ol = 12;
    if (rc) drawRcZain(pen, rc); else bodyFront(pen, ZAIN_OUTFIT, {mode: 'stand', expr: pose.expr, look: pose.look, blink: pose.blink, headTilt: pose.headTilt, tilt: pose.tilt, prop: pose.prop, facing: pose.facing, seed: 5});
    tex.needsUpdate = true; }, [key]);
  const yaw = Math.atan2(cam.x - p[0], cam.z - p[2]);
  return <group position={p}>
    <mesh geometry={BODY} material={mat} rotation={[0, yaw, 0]} scale={sc} layers={NOINK} renderOrder={2} />
    <mesh material={blob} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]} scale={[0.3, 0.14, 1]} renderOrder={1} layers={NOINK}><circleGeometry args={[1, 32]} /></mesh>
  </group>;
};
