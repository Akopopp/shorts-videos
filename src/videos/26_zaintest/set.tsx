// 26_zaintest set: the night backyard pool (25_rcroad world D) + a near flower pot + Zain3D.
import React from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {LOOK_LIGHT, LOOK_FOG, LOOK_BG, LOOK_GRADE, LOOK_SKY, LOOK_CHAR_TINT, type Tod} from '../../engine/look/look';
import {applyKitLook, KIT} from '../../engine/kit/kit';
import {setRcCaptions} from '../../engine/render/captions';
import {RoadSky, useRoadMats, type RoadMats} from './road';
import {PoolSet} from './pool';
import {Zain3D} from './zain3d';
import {poseAt, faceAt} from './acting';
import {ZainCard, cardAt, rcAt} from './zaincard';
const CARD = true; const OWN = true;
import type {Stage} from './stage';
// RC night (measured): violet dark band, warm practicals, deep blue sky
LOOK_LIGHT.indoor = {...LOOK_LIGHT.golden, shadowRadius: 10, sun: '#c9bff0', sunI: 0.05, sunOff: [-3, 9, 10], skyFill: '#5a48b0', groundFill: '#3e3476', hemiI: 0.03, amb: '#5a4c96', ambI: 0.02, rim: '#b0a8f0', rimI: 0.3, bounce: '#9a88c0', bounceI: 0.1} as typeof LOOK_LIGHT.indoor;
LOOK_CHAR_TINT.indoor = '#fff1e2';
KIT.cloth.marker[2] = 0.14;   // v2 fix: the blazer gloss streak read as a white smear; kept, but softer   // v2 fix: warm skin under the bulb (the cool tint made the face grey-lavender)
LOOK_FOG.indoor = {color: '#877aea', near: 9, far: 60};
LOOK_BG.indoor = '#0e1a5c';
LOOK_GRADE.indoor = {...LOOK_GRADE.golden, ky: [0.0, 0.12, 0.28, 0.45, 0.63, 0.82, 1.0], sat: [0.95, 0.98, 0.95], tintS: [0, 0], tintM: [0, 0], tintH: [0, 0], vig: [0.3, 0.6]} as typeof LOOK_GRADE.indoor;
LOOK_SKY.indoor = LOOK_SKY.golden;
setRcCaptions();
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const LAMP_GLOWS: [number, number, number][] = [];
export const SHAFTS: [number, number][] = [];
export const STORE_LIGHTS = false;
export const SHADOW_BOX: [number, number, number, number] = [-1000, 1000, -20, 30];
export const DOF_SCALE = 1;
export const useSetData = () => useRoadMats();
type P = {d: RoadMats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const SoftShadows: React.FC = () => { const {gl} = useThree(); if (gl.shadowMap.type !== THREE.VSMShadowMap) { gl.shadowMap.type = THREE.VSMShadowMap; gl.shadowMap.needsUpdate = true; } return null; };
/** terracotta pot with a leafy plant, near the lens (foreground layer; the ring's hiding place later in the story) */
const POT_M = {pot: new THREE.MeshStandardMaterial({color: '#b8562e', roughness: 0.55}), rim: new THREE.MeshStandardMaterial({color: '#c9653a', roughness: 0.5}),
  soil: new THREE.MeshStandardMaterial({color: '#2a1a12', roughness: 1}), leaf: new THREE.MeshStandardMaterial({color: '#2f7a3a', roughness: 0.6}), leaf2: new THREE.MeshStandardMaterial({color: '#3f9446', roughness: 0.6})};
const Pot: React.FC<{p: [number, number, number]}> = ({p}) => <group position={p}>
  <mesh material={POT_M.pot} position={[0, 0.2, 0]} castShadow><cylinderGeometry args={[0.24, 0.17, 0.4, 28]} /></mesh>
  <mesh material={POT_M.rim} position={[0, 0.41, 0]} castShadow><cylinderGeometry args={[0.27, 0.26, 0.07, 28]} /></mesh>
  <mesh material={POT_M.soil} position={[0, 0.435, 0]}><cylinderGeometry args={[0.23, 0.23, 0.02, 24]} /></mesh>
  {Array.from({length: 11}, (_, i) => { const a = i * 2.4, r = 0.08 + (i % 3) * 0.05; return <mesh key={i} material={i % 2 ? POT_M.leaf : POT_M.leaf2} position={[Math.cos(a) * r, 0.62 + (i % 4) * 0.07, Math.sin(a) * r]} rotation={[0.6 * Math.sin(a), a, 0.6 * Math.cos(a)]} scale={[0.07, 0.2, 0.03]} castShadow><sphereGeometry args={[1, 12, 10]} /></mesh>; })}
</group>;
const KEY_T = new THREE.Object3D();
const KeySpot: React.FC = () => { KEY_T.position.set(1.95, 0, 0.05); return <><primitive object={KEY_T} /><spotLight position={[2.55, 2.12, 0.25]} target={KEY_T} angle={0.55} penumbra={0.6} intensity={20} distance={7} decay={1.4} color="#ffd9a8" />
  <mesh position={[2.55, 2.7, 0.25]}><cylinderGeometry args={[0.008, 0.008, 1.0, 6]} /><meshBasicMaterial color="#0c0a0a" /></mesh>
  <mesh position={[2.55, 2.19, 0.25]}><cylinderGeometry args={[0.03, 0.03, 0.06, 12]} /><meshBasicMaterial color="#3a3226" /></mesh>
  <mesh position={[2.55, 2.12, 0.25]} scale={[0.05, 0.065, 0.05]}><sphereGeometry args={[1, 14, 12]} /><meshBasicMaterial color={new THREE.Color(2.6, 2.1, 1.2)} toneMapped={false} /></mesh>
  <pointLight position={[2.55, 2.0, 0.25]} color="#ffd59a" intensity={0.6} distance={4} decay={1.6} />
  <mesh position={[1.5, 2.62, 0.8]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[12, 9]} /><meshBasicMaterial color="#0b0a0d" side={THREE.DoubleSide} /></mesh></>; };
/** wall dressing behind Zain: a warm lit window with blinds, a lit sconce, a hose reel, two stacked chairs, a towel on a hook */
const WD = {frame: new THREE.MeshStandardMaterial({color: '#e9e4da', roughness: 0.6}), glass: new THREE.MeshBasicMaterial({color: new THREE.Color(0.32, 0.22, 0.13), toneMapped: false}),
  slat: new THREE.MeshStandardMaterial({color: '#d9b98a', roughness: 0.7, emissive: '#7a4a1c', emissiveIntensity: 0.12}), black: new THREE.MeshStandardMaterial({color: '#151318', roughness: 0.5}),
  bulb: new THREE.MeshBasicMaterial({color: new THREE.Color(1.6, 1.15, 0.7), toneMapped: false}), hose: new THREE.MeshStandardMaterial({color: '#2f8a3e', roughness: 0.45}),
  reel: new THREE.MeshStandardMaterial({color: '#5a5e66', roughness: 0.5}), chair: new THREE.MeshStandardMaterial({color: '#e2e5ea', roughness: 0.35}), towel: new THREE.MeshStandardMaterial({color: '#b8402e', roughness: 0.85})};
const WallDress: React.FC = () => { const Z = -2.93; return <group>
  <mesh material={WD.glass} position={[2.55, 1.35, Z]}><planeGeometry args={[0.9, 0.85]} /></mesh>
  {Array.from({length: 9}, (_, i) => <mesh key={i} material={WD.slat} position={[2.55, 1.72 - i * 0.085, Z + 0.015]} rotation={[-0.5, 0, 0]}><boxGeometry args={[0.86, 0.045, 0.006]} /></mesh>)}
  {[[2.55, 1.8, 1.04, 0.07], [2.55, 0.9, 1.04, 0.07]].map(([x, y, w, h], i) => <mesh key={'h' + i} material={WD.frame} position={[x, y, Z + 0.03]}><boxGeometry args={[w, h, 0.06]} /></mesh>)}
  {[2.04, 3.06].map((x) => <mesh key={x} material={WD.frame} position={[x, 1.35, Z + 0.03]}><boxGeometry args={[0.07, 0.97, 0.06]} /></mesh>)}
  <pointLight position={[2.55, 1.35, Z + 0.7]} color="#ffb877" intensity={0.08} distance={3.5} decay={1.6} />
  <mesh material={WD.black} position={[1.45, 1.75, Z + 0.07]}><boxGeometry args={[0.14, 0.26, 0.12]} /></mesh>
  <mesh material={WD.reel} position={[3.55, 0.55, Z + 0.12]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.24, 0.24, 0.2, 24]} /></mesh>
  {[0, 1, 2].map((i) => <mesh key={'c' + i} material={WD.hose} position={[3.55, 0.55, Z + 0.12 + (i - 1) * 0.05]}><torusGeometry args={[0.25 + i * 0.012, 0.025, 8, 28]} /></mesh>)}
  {[0, 1].map((i) => <group key={'ch' + i} position={[3.15, 0.06 + i * 0.09, -2.35 + i * 0.03]}>
    <mesh material={WD.chair} position={[0, 0.4, 0]}><boxGeometry args={[0.5, 0.05, 0.48]} /></mesh>
    <mesh material={WD.chair} position={[0, 0.72, -0.22]} rotation={[-0.15, 0, 0]}><boxGeometry args={[0.5, 0.6, 0.04]} /></mesh>
    {[[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]].map(([x, z], k) => <mesh key={k} material={WD.chair} position={[x, 0.2, z]}><boxGeometry args={[0.04, 0.4, 0.04]} /></mesh>)}</group>)}
  <mesh material={WD.towel} position={[1.95, 1.05, Z + 0.05]} scale={[0.26, 0.46, 0.04]} rotation={[0, 0, 0.05]}><boxGeometry /></mesh>
  <mesh material={WD.black} position={[1.95, 1.37, Z + 0.06]}><boxGeometry args={[0.08, 0.05, 0.06]} /></mesh>
</group>; };
export const ZAIN_AT: [number, number, number] = [1.95, 0, 0.05];
export const SetBefore: React.FC<P> = ({d, st, tod, cam}) => { applyKitLook(tod, {shadow: false});
  return <><SoftShadows /><RoadSky cam={[cam.x, cam.y, cam.z]} m={d} night clouds={false} /><PoolSet t={37 + st.things.t * 0.4} /><Pot p={[-0.3, 0, 1.45]} /><WallDress />
    {/* the one key: warm string-light spill from screen left, above */}
    <KeySpot />
    {OWN ? null : CARD ? <ZainCard p={ZAIN_AT} cam={cam} pose={cardAt(st.things.f)} rc={rcAt(st.things.f)} sc={0.95} /> : <Zain3D p={ZAIN_AT} pose={poseAt(st.things.f)} face={faceAt(st.things.f)} />}</>; };
export const SetAfter: React.FC<P> = () => null;
