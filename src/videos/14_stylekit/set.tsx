// 14_stylekit set: bright lit 3D studio yard - grass ground, a brick wall behind, raised GRASS TERRACES (stone front + grass top) for
// the back rows, so every row stands on its own floor line. The character look comes from the style kit (applyKitLook).
// Overlay = page title + a label under every figure.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {drawBrick} from '../../engine/look/draw';
import {applyKitLook, KIT_FACES} from '../../engine/kit/kit';
import {camAt, applyCam, ASPECT} from '../../engine/camera/camera';
import {shotAt} from '../../engine/core/clock';
import type {Stage} from './stage';
import {RISE, BACK_Z, FACE_DY, FACE_DZ, FACE_LABEL_Y, TURN, VIEWS, turnSlots, faceSlot, POSES, POSE_LABELS, CAST_SLOTS, type V3} from './layout';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const LAMP_GLOWS: [number, number, number][] = [];
export const SHAFTS: [number, number][] = [];
export const STORE_LIGHTS = false;
export const SHADOW_BOX: [number, number, number, number] = [-5, 5, -3, 2];
export const DOF_SCALE = 1;

function grassTex() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d')!;
  g.fillStyle = '#5da83c'; g.fillRect(0, 0, 512, 512);
  let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 26; i++) { const x = r() * 512, y = r() * 512, rad = 40 + r() * 90, gr = g.createRadialGradient(x, y, 0, x, y, rad), lt = r() > 0.5;
    gr.addColorStop(0, lt ? 'rgba(170,220,100,.35)' : 'rgba(40,110,40,.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
  for (let i = 0; i < 3200; i++) { const x = r() * 512, y = r() * 512, lt = r() > 0.45;
    g.strokeStyle = lt ? `rgba(160,220,95,${0.25 + 0.45 * r()})` : `rgba(35,95,30,${0.25 + 0.4 * r()})`; g.lineWidth = 1 + r() * 1.6;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 7, y - 6 - r() * 11); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
function stoneTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')!;
  g.fillStyle = '#b9b0a2'; g.fillRect(0, 0, 256, 256);
  let s = 3; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let row = 0; row < 4; row++) for (let i = -1; i < 3; i++) { const x = i * 112 + (row % 2) * 56, y = row * 64, v = 168 + Math.floor(r() * 30);
    g.fillStyle = `rgb(${v},${v - 6},${v - 16})`; g.fillRect(x + 3, y + 3, 106, 58); g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(x + 3, y + 3, 106, 5); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
const makeMats = () => {
  const grass = grassTex(); grass.repeat.set(26, 26);
  const top = grassTex(); top.repeat.set(3, 1);
  const brick = drawBrick('#b4583a', '#d9cbb0'); brick.repeat.set(36, 7);
  const stone = stoneTex(); stone.repeat.set(4, 2);
  return {
    grass: new THREE.MeshStandardMaterial({map: grass, roughness: 0.95}),
    top: new THREE.MeshStandardMaterial({map: top, roughness: 0.95}),
    wall: new THREE.MeshStandardMaterial({map: brick, roughness: 0.88}),
    cap: new THREE.MeshStandardMaterial({color: '#cdbfa6', roughness: 0.8}),
    stone: new THREE.MeshStandardMaterial({map: stone, roughness: 0.9}),
  };
};
export type Mats = ReturnType<typeof makeMats>;
export const useSetData = () => useMemo(makeMats, []);
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1);
const Bx: React.FC<{p: V3; s: V3; m: THREE.Material}> = ({p, s, m}) => <mesh geometry={BOX} material={m} position={p} scale={s} castShadow receiveShadow />;
/** a raised terrace: stone block from the ground to `h`, a grass slab on top (the floor line of that row) */
const Terrace: React.FC<{x: number; z: number; w: number; dep: number; h: number; d: Mats}> = ({x, z, w, dep, h, d}) => <>
  <Bx p={[x, (h - 0.04) / 2, z]} s={[w, h - 0.04, dep]} m={d.stone} />
  <Bx p={[x, h - 0.02, z + 0.02]} s={[w + 0.06, 0.04, dep + 0.06]} m={d.top} />
</>;

export const SetBefore: React.FC<P> = ({d, st, tod}) => {
  applyKitLook(tod);
  const shot = st.extra[0] ?? '', who = TURN[shot];
  const riser = who || shot === 'cast' ? (who === 'reed' ? 5.0 : 4.2) : 0;
  return (<>
    <mesh geometry={PLANE} material={d.grass} rotation={[-Math.PI / 2, 0, 0]} scale={[90, 90, 1]} receiveShadow />
    <Bx p={[0, 3.5, -4.4]} s={[36, 7, 0.4]} m={d.wall} />
    <Bx p={[0, 7.06, -4.4]} s={[36.2, 0.14, 0.52]} m={d.cap} />
    <Bx p={[0, 0.12, -4.12]} s={[36, 0.24, 0.16]} m={d.cap} />
    {riser > 0 && <Terrace x={0} z={BACK_Z} w={riser} dep={1.1} h={RISE} d={d} />}
    {shot === 'faces' && [1, 2, 3, 4].map((k) => <Terrace key={k} x={0} z={-k * FACE_DZ} w={3.0} dep={FACE_DZ} h={k * FACE_DY} d={d} />)}
  </>);
};
export const SetAfter: React.FC<P> = () => null;

// ---------------- overlay: page title + labels (HTML, projected with the page camera) ----------------
const TITLES: Record<string, string> = {turnMax: 'MAX - the hero', turnGus: 'GUS - older man', turnMae: 'MAE - the woman', turnReed: 'REED - the official',
  faces: 'MAX - expressions', poses: 'MAX - action poses', cast: 'NEW CAST - candidates'};
function labelsOf(page: string): {p: V3; text: string; mid?: boolean}[] {
  const w = TURN[page];
  if (w) return turnSlots(w).map((q) => ({p: [q.p[0], q.p[1], q.p[2] + 0.35] as V3, text: VIEWS[q.view].label}));
  if (page === 'faces') return KIT_FACES.map((x, i) => { const q = faceSlot(i); return {p: [q[0], q[1] + FACE_LABEL_Y, q[2] + 0.3] as V3, text: x.label, mid: true}; });
  if (page === 'poses') return POSES.map((q, i) => ({p: [q[0], 0, 0.35] as V3, text: POSE_LABELS[i]}));
  if (page === 'cast') return CAST_SLOTS.map((c) => ({p: [c.p[0], c.p[1], c.p[2] + 0.35] as V3, text: c.who.toUpperCase()}));
  return [];
}
const _cam = new THREE.PerspectiveCamera(30, ASPECT, 0.05, 450), _v = new THREE.Vector3();
export const Overlay: React.FC<{f: number; width: number; height: number}> = ({f, width, height}) => {
  const page = shotAt(f).name; applyCam(_cam, camAt(f / 30)); _cam.aspect = width / height; _cam.updateProjectionMatrix(); _cam.updateMatrixWorld(true);
  const fs = Math.round(width * 0.024), font = '"Archivo Black", Impact, sans-serif';
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width, height, pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 0, top: height * 0.025, width, textAlign: 'center', fontFamily: font, fontSize: fs * 1.7, color: '#1a1410',
        textShadow: '0 2px 0 rgba(255,255,255,.7)'}}>{TITLES[page] ?? page}</div>
      {labelsOf(page).map((l, i) => { _v.set(l.p[0], l.p[1], l.p[2]).project(_cam); const x = (_v.x * 0.5 + 0.5) * width, y = (-_v.y * 0.5 + 0.5) * height;
        return <div key={i} style={{position: 'absolute', left: x, top: y, transform: l.mid ? 'translate(-50%,-50%)' : 'translate(-50%,0)', fontFamily: font, fontSize: l.mid ? fs * 0.72 : fs,
          color: '#1a1410', background: 'rgba(255,252,244,.85)', padding: '0px 7px', borderRadius: 6, whiteSpace: 'nowrap'}}>{l.text}</div>; })}
    </div>
  );
};
