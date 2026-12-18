// PATH: code/src/engine/kits/arctic/crossSection.tsx   (NEW FILE - part 10b of the Longyearbyen set; FIXED: geometries cached once,
// snow lumps use a snow material without vertex colours)
// GROUND CROSS-SECTION set piece: a cut-away block of the ground (diorama style, comedy tone) - lumpy snow on top, a thin dark soil band
// with stones, then thick frozen PERMAFROST in icy blue bands with ice lenses and glinting crystals, and an old wooden coffin frozen inside,
// its front sticking out of the cut face under a glassy ice glaze. lift 0..1 raises the block out of the snow (0 = top flush with the
// ground, 1 = standing on it); glints twinkle by frame. Every face is lit (toon); the glaze is the lit fresnel ice material.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {cv, texOf, R, iceMaterial, snowTex} from './arcticMats';
import type {V3} from './arcticData';

const W = 4.2, H = 3.2, D = 2.4, SNOW_T = 0.42, SOIL_T = 0.34, FROZEN = H - SNOW_T - SOIL_T;
function strataTex(): THREE.Texture {
  const c = cv(1024, 780), g = c.getContext('2d')!, r = R(41), Y = (m: number) => (m / H) * 780;
  g.fillStyle = '#eef1f8'; g.fillRect(0, 0, 1024, Y(SNOW_T));
  g.fillStyle = 'rgba(160,166,220,.25)'; for (let i = 0; i < 30; i++) g.fillRect(r() * 1024, r() * Y(SNOW_T), 60, 3);
  g.fillStyle = '#4a3a3e'; g.fillRect(0, Y(SNOW_T), 1024, Y(SOIL_T));
  for (let i = 0; i < 70; i++) { g.fillStyle = ['#6a5a5c', '#7a6e6a', '#3a2e30'][i % 3]; g.beginPath(); g.ellipse(r() * 1024, Y(SNOW_T) + r() * Y(SOIL_T), 6 + r() * 16, 4 + r() * 9, r() * 3, 0, 7); g.fill(); }
  const top = Y(SNOW_T + SOIL_T); let y = top, k = 0;
  while (y < 780) { const h = 26 + r() * 60; g.fillStyle = ['#6f9ec8', '#86b4d8', '#5f8ab8', '#9cc6e4'][k++ % 4]; g.fillRect(0, y, 1024, h + 2);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 1024; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + k) * 4); g.stroke(); y += h; }
  for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(230,246,255,.55)'; g.beginPath(); g.ellipse(r() * 1024, top + r() * (780 - top), 30 + r() * 70, 4 + r() * 8, (r() - 0.5) * 0.3, 0, 7); g.fill(); }
  for (let i = 0; i < 160; i++) { g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(r() * 1024, top + r() * (780 - top), 1 + r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 18; i++) { g.fillStyle = '#5a5866'; g.beginPath(); g.ellipse(r() * 1024, top + r() * (780 - top), 8 + r() * 14, 6 + r() * 10, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = '#241726'; g.lineWidth = 6; g.strokeRect(3, 3, 1018, 774);
  return texOf(c);
}
function starTex(): THREE.Texture {
  const c = cv(64, 64), g = c.getContext('2d')!; g.fillStyle = '#ffffff';
  g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, rr = i % 2 ? 6 : 30; g.lineTo(32 + Math.cos(a) * rr, 32 + Math.sin(a) * rr); } g.closePath(); g.fill(); return texOf(c);
}
/** everything built once (materials + geometries), shared by every CrossSection */
const KIT = (() => { let k: ReturnType<typeof build> | null = null; return () => (k ??= build()); })();
function build() {
  const s = new THREE.Shape(); s.moveTo(-0.32, -0.95); s.lineTo(0.32, -0.95); s.lineTo(0.48, 0.45); s.lineTo(0.3, 0.95); s.lineTo(-0.3, 0.95); s.lineTo(-0.48, 0.45); s.closePath();
  const st = snowTex().clone(); st.repeat.set(2, 2); st.needsUpdate = true;
  return {
    strata: lookToon({map: strataTex()}), snow: lookToon({map: st, color: '#f2f4fa'}), glaze: iceMaterial(0.22),
    wood: lookToon({color: '#7a5038'}), woodDark: lookToon({color: '#4a2e22'}), brass: lookToon({color: '#d8b860'}, 1.5),
    glint: new THREE.MeshBasicMaterial({map: starTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(1.6, 1.8, 2.0), toneMapped: false}),
    box: new THREE.BoxGeometry(W, H, D), lump: new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    coffin: new THREE.ExtrudeGeometry(s, {depth: 0.5, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2}),
    crossV: new THREE.BoxGeometry(0.08, 0.9, 0.04), crossH: new THREE.BoxGeometry(0.5, 0.08, 0.04), handle: new THREE.BoxGeometry(0.12, 0.05, 0.05),
    glazeG: new THREE.PlaneGeometry(W - 0.05, FROZEN - 0.05), unit: new THREE.PlaneGeometry(1, 1),
  };
}
export const CrossSection: React.FC<{p: V3; ry?: number; scale?: number; f: number; lift?: number}> = ({p, ry = 0, scale = 1, f, lift = 1}) => {
  const K = useMemo(() => KIT(), []);
  const yb = -H * (1 - lift);
  const glints = Array.from({length: 9}, (_, i) => { const ph = (f * 0.09 + i * 1.37) % (Math.PI * 2), s = Math.max(0, Math.sin(ph)) ** 3;
    return {x: -W / 2 + 0.3 + ((i * 0.618) % 1) * (W - 0.6), y: 0.25 + ((i * 0.37) % 1) * (FROZEN - 0.5), s: 0.06 + 0.12 * s}; });
  return (
    <group position={p} rotation={[0, ry, 0]} scale={scale}>
      <group position={[0, yb, 0]}>
        <mesh geometry={K.box} material={K.strata} position={[0, H / 2, 0]} castShadow receiveShadow />
        {Array.from({length: 7}, (_, i) => <mesh key={i} geometry={K.lump} material={K.snow} position={[-W / 2 + 0.3 + i * ((W - 0.6) / 6), H - 0.02, ((i * 0.53) % 1 - 0.5) * (D - 0.6)]} scale={[0.55, 0.16 + ((i * 0.31) % 1) * 0.12, 0.5]} castShadow receiveShadow />)}
        <group position={[0.15, FROZEN * 0.45, D / 2 - 0.32]} rotation={[0, 0, Math.PI / 2 + 0.08]}>
          <mesh geometry={K.coffin} material={K.wood} castShadow receiveShadow />
          <mesh geometry={K.crossV} material={K.woodDark} position={[0, 0.1, 0.55]} />
          <mesh geometry={K.crossH} material={K.woodDark} position={[0, 0.35, 0.55]} />
          {[-0.5, 0.2].map((y) => <mesh key={y} geometry={K.handle} material={K.brass} position={[0.5, y, 0.25]} />)}
        </group>
        <mesh geometry={K.glazeG} material={K.glaze} position={[0, FROZEN / 2, D / 2 + 0.01]} />
        {glints.map((g, i) => <mesh key={'g' + i} geometry={K.unit} material={K.glint} position={[g.x, g.y, D / 2 + 0.03]} scale={g.s} />)}
      </group>
    </group>
  );
};

