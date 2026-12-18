// 13_charkit set: a bright studio (cream floor, soft teal cyclorama) so the characters are judged on their own. His light rules:
// no dark rooms, shadow sides stay fairly lit, bright eye-pleasing colours. Character light = the scene's own sun direction.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {LOOK_LIGHT, type Tod} from '../../engine/look/look';
import type {Stage} from './stage';
import {setCharShade, setCharShadow, setInkSide, setFaceK} from '../../engine/chars/rig';
import {FACE_U} from '../../engine/chars/faceLight';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const LAMP_GLOWS: [number, number, number][] = [];
export const SHAFTS: [number, number][] = [];
export const STORE_LIGHTS = false;
export const SHADOW_BOX: [number, number, number, number] = [-6, 6, -6, 6];
export const DOF_SCALE = 1;
const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.85, metalness: 0, ...o});
function cycTex() {
  const c = document.createElement('canvas'); c.width = 8; c.height = 256; const g = c.getContext('2d')!;
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#7fcfc6'); gr.addColorStop(0.7, '#c4ece4'); gr.addColorStop(1, '#fbecd2');
  g.fillStyle = gr; g.fillRect(0, 0, 8, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const makeMats = () => ({floor: std({color: '#f1e2c8'}), wall: std({map: cycTex()}), mark: std({color: '#f2b234'})});
export type Mats = ReturnType<typeof makeMats>;
export const useSetData = () => useMemo(makeMats, []);
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
/** the RC character look as ONE call (the reusable style kit uses exactly this) */
export function rcCharacterLook(tod: Tod) {
  const so = LOOK_LIGHT[tod].sunOff;
  // face shade: lighter and warmer than before so the dark side is never dark (his rule)
  setCharShade(() => ({lx: so[0], ly: so[1], lz: so[2], op: 0.3, col: [0.74, 0.72, 0.9]}));
  setInkSide({k: 0.014, limb: 0.45, vy: 0.3});
  setFaceK(1.0, 0.84);
  FACE_U.fBodyLit.value.set(0.7, 0.5); FACE_U.fBodyFold.value = 0.3;
  FACE_U.fBody.value.set(0.26, 0.3, 0.2, 0.3);
  setCharShadow(null);
}
export const SetBefore: React.FC<P> = ({d, tod}) => {
  rcCharacterLook(tod);
  return (<>
    <mesh geometry={useMemo(() => new THREE.PlaneGeometry(40, 40), [])} material={d.floor} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
    <mesh geometry={useMemo(() => new THREE.PlaneGeometry(40, 14), [])} material={d.wall} position={[0, 7, -4]} receiveShadow />
  </>);
};
export const SetAfter: React.FC<P> = () => null;
