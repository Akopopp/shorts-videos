// PATH: code/src/engine/kits/arctic/groundCut.tsx   (NEW FILE - v4 part D)
// GROUND CUT-AWAY (cartoon cross-section, RC style): an open pit under the snow in front of a vertical CUT FACE. The terrain / street
// planes are single-sided, so from above the pit is just snow; when the camera moves DOWN THROUGH THE GROUND LINE it is in the open
// pit and sees the cut face: lumpy snow on top, a dark soil band with stones, then thick icy-blue PERMAFROST bands with ice lenses and
// crystals - and an old wooden COFFIN in the permafrost, sliced open by the cut (we look into it through a thin frost glaze), lid
// lifting slightly (lid 0..1). Four walls + floor, all lit toon (no camera inside any geometry: the story GROUND / CAMERA_SOLIDS give the
// pit to the camera solver). A cool fill light lives in the pit. Character in the coffin = the story stages it (act 'lie').
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {cv, texOf, R, iceMaterial} from './arcticMats';

export type GroundCutSpec = {x: number; zf: number; W: number; D: number; L: number};
const SNOW_T = 0.42, SOIL_T = 0.38, INK = '#241726';
/** coffin geometry (m): centre height, length, height, how far it sticks out of the cut face */
export const COFFIN = {yc: -2.62, L: 2.15, H: 0.62, D: 0.4};
function strataTex(wM: number, hM: number, seed: number): THREE.Texture {
  const ppm = 160, w = Math.min(2048, Math.round(wM * ppm)), h = Math.min(1024, Math.round(hM * ppm)), c = cv(w, h), g = c.getContext('2d')!, r = R(seed);
  const Y = (m: number) => (m / hM) * h, s0 = Y(SNOW_T), s1 = Y(SNOW_T + SOIL_T);
  let y = s1, k = 0;
  while (y < h) { const bh = Y(0.18 + r() * 0.35); g.fillStyle = ['#6f9ec8', '#86b4d8', '#5f8ab8', '#9cc6e4'][k++ % 4]; g.fillRect(0, y, w, bh + 2);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 24) g.lineTo(x, y + Math.sin(x * 0.015 + k) * 4); g.stroke(); y += bh; }
  for (let i = 0; i < wM * 5; i++) { g.fillStyle = 'rgba(230,246,255,.55)'; g.beginPath(); g.ellipse(r() * w, s1 + r() * (h - s1), 26 + r() * 60, 4 + r() * 7, (r() - 0.5) * 0.3, 0, 7); g.fill(); }
  for (let i = 0; i < wM * 30; i++) { g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(r() * w, s1 + r() * (h - s1), 1 + r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < wM * 3; i++) { g.fillStyle = '#5a5866'; g.beginPath(); g.ellipse(r() * w, s1 + r() * (h - s1), 8 + r() * 14, 6 + r() * 10, r() * 3, 0, 7); g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(36,23,38,.5)'; g.stroke(); }
  g.fillStyle = '#4a3a3e'; g.beginPath(); g.moveTo(0, s0); g.lineTo(w, s0); g.lineTo(w, s1); for (let x = w; x >= 0; x -= 18) g.lineTo(x, s1 + Math.sin(x * 0.04) * 5 + 3); g.closePath(); g.fill();
  for (let i = 0; i < wM * 14; i++) { g.fillStyle = ['#6a5a5c', '#7a6e6a', '#3a2e30'][i % 3]; g.beginPath(); g.ellipse(r() * w, s0 + r() * (s1 - s0), 5 + r() * 14, 4 + r() * 8, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(30,20,18,.6)'; g.lineWidth = 2; for (let i = 0; i < wM * 2; i++) { const x0 = r() * w; g.beginPath(); g.moveTo(x0, s0 + 4); g.quadraticCurveTo(x0 + 20, s0 + (s1 - s0) * 0.5, x0 - 10, s1 - 4); g.stroke(); }
  g.fillStyle = '#eef1f8'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, s0); for (let x = w; x >= 0; x -= 30) g.lineTo(x, s0 + Math.sin(x * 0.02 + seed) * 7 + (r() - 0.5) * 6); g.closePath(); g.fill();
  g.fillStyle = 'rgba(160,166,220,.25)'; for (let i = 0; i < wM * 8; i++) g.fillRect(r() * w, r() * s0, 40, 3);
  g.strokeStyle = 'rgba(36,23,38,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, s0 + 1); for (let x = 0; x <= w; x += 30) g.lineTo(x, s0 + Math.sin(x * 0.02 + seed) * 7); g.stroke();
  g.fillStyle = INK; g.fillRect(0, 0, w, 4);
  return texOf(c);
}
function starTex(): THREE.Texture {
  const c = cv(64, 64), g = c.getContext('2d')!; g.fillStyle = '#ffffff';
  g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, rr = i % 2 ? 6 : 30; g.lineTo(32 + Math.cos(a) * rr, 32 + Math.sin(a) * rr); } g.closePath(); g.fill(); return texOf(c);
}
const KITS = new Map<string, ReturnType<typeof build>>();
function build(c: GroundCutSpec) {
  return {
    back: lookToon({map: strataTex(c.W, c.D, 41)}), side: lookToon({map: strataTex(c.L, c.D, 51)}), front: lookToon({map: strataTex(c.W, c.D, 61)}),
    floor: lookToon({color: '#3e4a66'}), wood: lookToon({color: '#7a5038'}), woodIn: lookToon({color: '#4e3226'}), woodDark: lookToon({color: '#3a2219'}),
    brass: lookToon({color: '#d8b860'}, 1.5), satin: lookToon({color: '#e8e2ee'}), cavity: lookToon({color: '#2c4a6e'}), frost: lookToon({color: '#f4f8ff'}),
    glaze: iceMaterial(0.2),
    glint: new THREE.MeshBasicMaterial({map: starTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(1.6, 1.8, 2.0), toneMapped: false}),
    pBack: new THREE.PlaneGeometry(c.W, c.D), pSide: new THREE.PlaneGeometry(c.L, c.D), pFloor: new THREE.PlaneGeometry(c.W, c.L), unit: new THREE.PlaneGeometry(1, 1),
    box: new THREE.BoxGeometry(1, 1, 1), sph: new THREE.SphereGeometry(0.5, 10, 8),
  };
}
const kitOf = (c: GroundCutSpec) => { const k = `${c.x},${c.zf},${c.W},${c.D},${c.L}`; let v = KITS.get(k); if (!v) { v = build(c); KITS.set(k, v); } return v; };
const B: React.FC<{g: THREE.BufferGeometry; m: THREE.Material; p: [number, number, number]; s: [number, number, number]; r?: [number, number, number]}> = ({g, m, p, s, r}) =>
  <mesh geometry={g} material={m} position={p} scale={s} rotation={r} receiveShadow />;
export const GroundCut: React.FC<{c: GroundCutSpec; f: number; lid?: number}> = ({c, f, lid = 0}) => {
  const K = useMemo(() => kitOf(c), [c]);
  const C = COFFIN, open = Math.max(0, Math.min(1, lid)), x0 = c.x - c.W / 2, x1 = c.x + c.W / 2, zm = c.zf + c.L / 2;
  const glints = Array.from({length: 14}, (_, i) => { const ph = (f * 0.09 + i * 1.37) % (Math.PI * 2), s = Math.max(0, Math.sin(ph)) ** 3;
    return {x: c.x - c.W / 2 + 0.4 + ((i * 0.618) % 1) * (c.W - 0.8), y: -SNOW_T - SOIL_T - 0.3 - ((i * 0.37) % 1) * (c.D - SNOW_T - SOIL_T - 0.6), s: 0.05 + 0.12 * s}; });
  const rim = Array.from({length: 18}, (_, i) => { const u = i / 17; return u < 0.5 ? [-C.L / 2 + u * 2 * C.L, C.H / 2 + 0.01] : [-C.L / 2 + (u - 0.5) * 2 * C.L, -C.H / 2 - 0.01]; });
  return (
    <group>
      <mesh geometry={K.pBack} material={K.back} position={[c.x, -c.D / 2, c.zf]} receiveShadow />
      <mesh geometry={K.pSide} material={K.side} position={[x0, -c.D / 2, zm]} rotation={[0, Math.PI / 2, 0]} receiveShadow />
      <mesh geometry={K.pSide} material={K.side} position={[x1, -c.D / 2, zm]} rotation={[0, -Math.PI / 2, 0]} receiveShadow />
      <mesh geometry={K.pBack} material={K.front} position={[c.x, -c.D / 2, c.zf + c.L]} rotation={[0, Math.PI, 0]} receiveShadow />
      <mesh geometry={K.pFloor} material={K.floor} position={[c.x, -c.D, zm]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
      <group position={[c.x, C.yc, c.zf]}>
        <B g={K.box} m={K.cavity} p={[0, 0, 0.005]} s={[C.L + 0.34, C.H + 0.3, 0.01]} />
        <B g={K.box} m={K.woodIn} p={[0, 0, 0.035]} s={[C.L, C.H, 0.05]} />
        <B g={K.box} m={K.satin} p={[0, -C.H / 2 + 0.06, C.D / 2]} s={[C.L - 0.1, 0.04, C.D - 0.06]} />
        <B g={K.box} m={K.wood} p={[0, -C.H / 2 + 0.03, C.D / 2]} s={[C.L, 0.06, C.D]} />
        {[-1, 1].map((sx) => <B key={sx} g={K.box} m={K.wood} p={[sx * (C.L / 2 - 0.03), 0, C.D / 2]} s={[0.06, C.H, C.D]} />)}
        <B g={K.box} m={K.satin} p={[C.L / 2 - 0.3, -C.H / 2 + 0.11, C.D / 2 - 0.05]} s={[0.32, 0.07, 0.26]} />
        <group position={[0, C.H / 2, 0.02]} rotation={[-open * 0.16, 0, 0]}>
          <B g={K.box} m={K.wood} p={[0, 0.03, C.D / 2 + 0.02]} s={[C.L + 0.08, 0.06, C.D + 0.06]} />
          <B g={K.box} m={K.woodDark} p={[-0.2, 0.065, C.D / 2 + 0.02]} s={[0.08, 0.012, 0.36]} />
          <B g={K.box} m={K.woodDark} p={[-0.2, 0.066, C.D / 2 - 0.05]} s={[0.3, 0.012, 0.07]} />
          {[-0.7, 0.5].map((x) => <B key={x} g={K.box} m={K.brass} p={[x, 0.02, C.D + 0.05]} s={[0.12, 0.04, 0.03]} />)}
        </group>
        {rim.map(([x, y], i) => <B key={'r' + i} g={K.sph} m={K.frost} p={[x, y, C.D + 0.01]} s={[0.07, 0.05, 0.05]} />)}
        <mesh geometry={K.unit} material={K.glaze} position={[0, 0, C.D + 0.012]} scale={[C.L - 0.06, C.H - 0.06, 1]} />
      </group>
      {glints.map((g, i) => <mesh key={'g' + i} geometry={K.unit} material={K.glint} position={[g.x, g.y, c.zf + 0.03]} scale={g.s} />)}
      <pointLight position={[c.x, -1.1, c.zf + 3.4]} intensity={24} distance={13} decay={1.5} color={'#d6e4ff'} />
    </group>
  );
};

