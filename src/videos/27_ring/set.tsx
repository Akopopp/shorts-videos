// 27_ring set: the night backyard (pool, pool house with a real room behind an open door, a lawn that gets dug up, a bench,
// an old raised shed with the dog's stash under it, the flower pot) + every prop the story needs, all driven by stage.things.
// Hand props read the hand from the character solver (the same hand the rig draws). The dog is a 2D cut-out like the characters.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {LOOK_LIGHT, LOOK_FOG, LOOK_BG, LOOK_GRADE, LOOK_SKY, LOOK_CHAR_TINT, type Tod} from '../../engine/look/look';
import {applyKitLook, KIT} from '../../engine/kit/kit';
import {setRcCaptions} from '../../engine/render/captions';
import {solveCard, type PersonP} from '../../engine/chars/rig';
import {RoadSky, useRoadMats, type RoadMats} from './road';
import {PoolSet} from './pool';
import type {Stage} from './stage';
import {FILTER, SHOVEL0, SOFA, DRESSER, BENCH, SHED, POT, DETECT0, HOLES, FINDS, STASH, dogAt} from './stage';
// RC night (measured): violet dark band, warm practicals, deep blue sky
LOOK_LIGHT.indoor = {...LOOK_LIGHT.golden, shadowRadius: 10, sun: '#c9bff0', sunI: 0.05, sunOff: [-3, 9, 10], skyFill: '#5a48b0', groundFill: '#3e3476', hemiI: 0.035, amb: '#5a4c96', ambI: 0.025, rim: '#b0a8f0', rimI: 0.3, bounce: '#9a88c0', bounceI: 0.1} as typeof LOOK_LIGHT.indoor;
LOOK_CHAR_TINT.indoor = '#fff1e2';
KIT.cloth.marker[2] = 0.14;
LOOK_FOG.indoor = {color: '#877aea', near: 11, far: 60};
LOOK_BG.indoor = '#0e1a5c';
LOOK_GRADE.indoor = {...LOOK_GRADE.golden, ky: [0.0, 0.12, 0.28, 0.45, 0.63, 0.82, 1.0], sat: [1.12, 1.15, 1.08], tintS: [0, 0], tintM: [0, 0], tintH: [0, 0], vig: [0.3, 0.6]} as typeof LOOK_GRADE.indoor;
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
type V3 = [number, number, number];
const SoftShadows: React.FC = () => { const {gl} = useThree(); if (gl.shadowMap.type !== THREE.VSMShadowMap) { gl.shadowMap.type = THREE.VSMShadowMap; gl.shadowMap.needsUpdate = true; } return null; };
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const s5 = (t: number) => { t = cl(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------------------------------------------------------------- materials
const lit = new Map<string, THREE.MeshStandardMaterial>();
const lm = (c: string, rough = 0.75, em?: string, ei = 0) => { const k = c + rough + (em ?? '') + ei; let m = lit.get(k); if (!m) { m = new THREE.MeshStandardMaterial({color: c, roughness: rough, emissive: em ?? '#000000', emissiveIntensity: ei}); lit.set(k, m); } return m; };
const flat = new Map<string, THREE.MeshBasicMaterial>();
const fm = (c: string, op = 1) => { const k = c + op; let m = flat.get(k); if (!m) { m = new THREE.MeshBasicMaterial({color: c, side: THREE.DoubleSide, transparent: op < 1, opacity: op, depthWrite: op >= 1}); flat.set(k, m); } return m; };
const glowM = (r: number, g: number, b: number) => new THREE.MeshBasicMaterial({color: new THREE.Color(r, g, b), toneMapped: false});
const BOX = new THREE.BoxGeometry(1, 1, 1), SPH = new THREE.SphereGeometry(1, 16, 12), CYL = new THREE.CylinderGeometry(1, 1, 1, 18), CIRC = new THREE.CircleGeometry(1, 28), PLANE = new THREE.PlaneGeometry(1, 1);
const TOR = new THREE.TorusGeometry(1, 0.22, 10, 32);
const Bx: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean}> = ({p, s, m, r, cast = true}) => <mesh geometry={BOX} material={m} position={p} scale={s} rotation={r} castShadow={cast} receiveShadow />;
function glowTex(): THREE.CanvasTexture { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(0.25, 'rgba(255,210,140,.5)'); gr.addColorStop(1, 'rgba(255,190,100,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); }
function starTex(): THREE.CanvasTexture { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!; g.translate(64, 64);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, 20); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.fillRect(-64, -64, 128, 128);
  g.fillStyle = 'rgba(255,250,230,.95)'; for (const a of [0, Math.PI / 2]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-62, 0); g.lineTo(0, -3); g.lineTo(62, 0); g.lineTo(0, 3); g.fill(); g.restore(); }
  return new THREE.CanvasTexture(c); }
function grassTex(): THREE.CanvasTexture { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')!;
  g.fillStyle = '#3f8a3a'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) { const x = hash(i) * 256, y = hash(i + 0.5) * 256, l = 3 + hash(i + 0.7) * 7, k = hash(i + 0.9);
    g.strokeStyle = k > 0.6 ? '#5aa84a' : k > 0.3 ? '#347a30' : '#4c9a40'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (hash(i + 2) - 0.5) * 3, y - l); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4); t.anisotropy = 8; return t; }
function woodTex(): THREE.CanvasTexture { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')!;
  for (let i = 0; i < 8; i++) { const k = 0.85 + hash(i * 3.3) * 0.25; g.fillStyle = `rgb(${Math.round(150 * k)},${Math.round(98 * k)},${Math.round(60 * k)})`; g.fillRect(0, i * 32, 256, 32);
    g.fillStyle = 'rgba(60,30,15,.45)'; g.fillRect(0, i * 32 + 30, 256, 2); g.fillRect(hash(i) * 256, i * 32, 2, 32); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
function wallTex(): THREE.CanvasTexture { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')!;
  g.fillStyle = '#e9cf9e'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(200,150,90,.35)'; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 10, 256);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 1); return t; }
function useMats() {
  return useMemo(() => {
    const wood = woodTex(), shedWood = woodTex(); shedWood.repeat.set(1, 2);
    return {
      glow: new THREE.SpriteMaterial({map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.75}),
      star: new THREE.SpriteMaterial({map: starTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 1}),
      grass: new THREE.MeshStandardMaterial({map: grassTex(), roughness: 0.95}),
      floor: new THREE.MeshStandardMaterial({map: wood, roughness: 0.6, color: '#d8b48a'}),
      wall: new THREE.MeshStandardMaterial({map: wallTex(), roughness: 0.9, side: THREE.DoubleSide}),
      ceil: new THREE.MeshStandardMaterial({color: '#f1e6d2', roughness: 0.95, side: THREE.DoubleSide}),
      shed: new THREE.MeshStandardMaterial({map: shedWood, roughness: 0.9, color: '#9fb7a8'}),
      shedDark: new THREE.MeshStandardMaterial({color: '#2b2622', roughness: 1}),
      roof: lm('#7a3b2c', 0.8),
      soil: lm('#4a3020', 1), soilDark: new THREE.MeshBasicMaterial({color: '#140c08'}), mound: lm('#6b4529', 1),
      bulb: glowM(2.4, 2.0, 1.3), wire: new THREE.LineBasicMaterial({color: '#1a1a1e'}),
      gold: new THREE.MeshStandardMaterial({color: '#ffd23f', metalness: 0.9, roughness: 0.2, emissive: '#ffb300', emissiveIntensity: 0.5}),
      ringHot: glowM(3.2, 2.5, 0.9), screen: glowM(1.3, 1.6, 2.2), torch: glowM(3, 3, 2.6), coil: glowM(0.3, 2.2, 0.6),
    };
  }, []);
}
type M = ReturnType<typeof useMats>;

// ---------------------------------------------------------------- string lights
const Strand: React.FC<{a: V3; b: V3; sag: number; n: number; m: M; on: boolean}> = ({a, b, sag, n, m, on}) => {
  const geo = useMemo(() => new THREE.BufferGeometry().setFromPoints(Array.from({length: 33}, (_, i) => { const u = i / 32; return new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u); })), [a, b, sag]);
  return <group><lineSegments geometry={geo} material={m.wire} />
    {Array.from({length: n}, (_, i) => { const u = (i + 0.5) / n, p: V3 = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u) - 0.07, a[2] + (b[2] - a[2]) * u];
      return <group key={i} position={p}><mesh geometry={SPH} material={on ? m.bulb : lm('#e8e0c8', 0.4)} scale={[0.05, 0.07, 0.05]} />{on && <sprite material={m.glow} scale={0.24} />}</group>; })}</group>;
};

// ---------------------------------------------------------------- the room behind the door
const Room: React.FC<{m: M; th: Stage['things']}> = ({m, th}) => {
  const X0 = -0.33, X1 = 5.63, Z0 = -6.93, Z1 = -2.97, HY = 2.75;
  const dr = th.drawer, ca = th.cushA, cb = th.cushB;
  // cushion A: tossed up and to the right on "flipped" (241); cushion B: flung back over his head toward the lens on "cushion" (306)
  const arc = (t: number, p0: V3, p1: V3, h: number, T: number): [V3, number] => { const u = cl(t / T); return [[p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u + h * 4 * u * (1 - u), p0[2] + (p1[2] - p0[2]) * u], u]; };
  const [pa, ua] = ca < 0 ? [[SOFA[0] - 0.45, 0.6, SOFA[2] + 0.12] as V3, 0] : arc(ca, [SOFA[0] - 0.45, 0.6, SOFA[2] + 0.12], [4.9, 0.12, -5.5], 1.3, 16);
  const [pb, ub] = cb < 0 ? [[SOFA[0] + 0.05, 0.6, SOFA[2] + 0.12] as V3, 0] : arc(cb, [SOFA[0] + 0.05, 0.6, SOFA[2] + 0.12], [4.3, 0.15, -3.8], 1.6, 18);
  const sofa = lm('#3a6fb0', 0.8), cush = lm('#f2c14e', 0.85), cush2 = lm('#e06a4e', 0.85), drawerM = lm('#b9773f', 0.6), knob = lm('#2a2a2a', 0.3);
  // drawer contents popping out on the yank
  const pop = (i: number) => { const t = th.f - 282 - (i % 3); if (t < 0) return null; const u = cl(t / 14), dx = (hash(i * 3.1) - 0.5) * 1.2, dz = 0.4 + hash(i * 5.7) * 0.6;
    const p: V3 = [DRESSER[0] + dx * u, 0.85 + 1.0 * 4 * u * (1 - u) - (u >= 1 ? 0.83 : 0.83 * u * u), DRESSER[2] + 0.4 + dz * u];
    return <mesh key={i} geometry={BOX} material={lm(['#f4f1e8', '#d94b3b', '#3b6fd9', '#f2c94c'][i % 4], 0.8)} position={p} rotation={[u * 6 * hash(i), u * 5, u * 4]} scale={[0.16, 0.02, 0.12]} castShadow />; };
  return <group>
    <mesh material={m.floor} position={[(X0 + X1) / 2, 0.004, (Z0 + Z1) / 2]} rotation={[-Math.PI / 2, 0, 0]} scale={[X1 - X0, Z1 - Z0, 1]} receiveShadow><planeGeometry /></mesh>
    <mesh material={m.wall} position={[(X0 + X1) / 2, HY / 2, Z0]} scale={[X1 - X0, HY, 1]} receiveShadow><planeGeometry /></mesh>
    <mesh material={m.wall} position={[X1, HY / 2, (Z0 + Z1) / 2]} rotation={[0, -Math.PI / 2, 0]} scale={[Z1 - Z0, HY, 1]} receiveShadow><planeGeometry /></mesh>
    <mesh material={m.wall} position={[X0, HY / 2, (Z0 + Z1) / 2]} rotation={[0, Math.PI / 2, 0]} scale={[Z1 - Z0, HY, 1]} receiveShadow><planeGeometry /></mesh>
    <mesh material={m.ceil} position={[(X0 + X1) / 2, HY, (Z0 + Z1) / 2]} rotation={[Math.PI / 2, 0, 0]} scale={[X1 - X0, Z1 - Z0, 1]}><planeGeometry /></mesh>
    <Bx p={[(X0 + X1) / 2, 0.06, Z0 + 0.02]} s={[X1 - X0, 0.12, 0.03]} m={lm('#f4efe6', 0.6)} cast={false} />
    {/* rug */}
    <mesh material={lm('#a63d3d', 0.95)} position={[2.6, 0.008, -5.3]} rotation={[-Math.PI / 2, 0, 0]} scale={[2.4, 1.6, 1]} receiveShadow><planeGeometry /></mesh>
    <mesh material={lm('#e8c07a', 0.95)} position={[2.6, 0.009, -5.3]} rotation={[-Math.PI / 2, 0, 0]} scale={[2.1, 1.3, 1]} receiveShadow><planeGeometry /></mesh>
    {/* sofa */}
    <group position={SOFA}><Bx p={[0, 0.22, 0]} s={[1.9, 0.44, 0.85]} m={sofa} /><Bx p={[0, 0.62, -0.33]} s={[1.9, 0.75, 0.22]} m={sofa} />
      <Bx p={[-0.98, 0.42, 0]} s={[0.2, 0.5, 0.85]} m={sofa} /><Bx p={[0.98, 0.42, 0]} s={[0.2, 0.5, 0.85]} m={sofa} />
      {ca < 0 && <Bx p={[-0.45, 0.5, 0.08]} s={[0.84, 0.14, 0.62]} m={lm('#2f5d96', 0.8)} />}<Bx p={[0.45, 0.5, 0.08]} s={[0.84, 0.14, 0.62]} m={lm('#2f5d96', 0.8)} /></group>
    <mesh geometry={BOX} material={cush} position={pa} rotation={[ua * 4.5, ua * 1.5, ua * 3.0]} scale={[0.42, 0.42, 0.14]} castShadow />
    <mesh geometry={BOX} material={cush2} position={pb} rotation={[ub * -5, ub * 2, ub * 1.4]} scale={[0.42, 0.42, 0.14]} castShadow />
    {/* dresser with three drawers, the top one yanked out on "drawer" */}
    <group position={DRESSER}><Bx p={[0, 0.48, 0]} s={[1.25, 0.96, 0.5]} m={lm('#8a5a32', 0.6)} />
      {[0.82, 0.5, 0.18].map((y, i) => <group key={i} position={[0, y, 0.26 + (i === 0 ? 0.38 * s5(dr) : 0)]}><Bx p={[0, 0, 0]} s={[1.12, 0.27, 0.04]} m={drawerM} />
        <mesh geometry={SPH} material={knob} position={[0, 0, 0.03]} scale={0.025} /></group>)}
      {dr > 0 && <Bx p={[0, 0.8, 0.26 + 0.38 * s5(dr) - 0.22]} s={[1.08, 0.2, 0.42]} m={lm('#6b4226', 0.8)} />}
      <mesh geometry={CYL} material={lm('#2e7d6a', 0.5)} position={[-0.4, 1.08, 0]} scale={[0.09, 0.24, 0.09]} castShadow />
      <Bx p={[0.35, 1.1, -0.1]} s={[0.36, 0.28, 0.04]} m={lm('#2b2b33', 0.4)} />
    </group>
    {Array.from({length: 9}, (_, i) => pop(i))}
    <Potted p={[0.6, 0, -6.6]} c="#d9417a" seed={5} /><Potted p={[4.75, 0, -6.6]} c="#3a8fd0" seed={6} />
    {/* lamp + pictures + window */}
    <group position={[5.1, 0, -6.55]}><mesh geometry={CYL} material={lm('#2a2a2a', 0.4)} position={[0, 0.75, 0]} scale={[0.025, 1.5, 0.025]} />
      <mesh geometry={new THREE.CylinderGeometry(0.16, 0.24, 0.32, 20, 1, true)} material={new THREE.MeshStandardMaterial({color: '#fff2d6', emissive: '#ffcf87', emissiveIntensity: 1.2, side: THREE.DoubleSide})} position={[0, 1.6, 0]} />
      <pointLight position={[0, 1.55, 0.2]} color="#ffc98a" intensity={2.2} distance={5} decay={1.6} /></group>
    {[[0.4, 1.7, '#3b6fd9'], [2.6, 1.85, '#e0a23b'], [3.4, 1.7, '#5a9e5a']].map(([x, y, c], i) => <group key={i} position={[x as number, y as number, Z0 + 0.03]}>
      <Bx p={[0, 0, 0]} s={[0.5, 0.4, 0.03]} m={lm('#2a1d14', 0.5)} /><Bx p={[0, 0, 0.018]} s={[0.4, 0.3, 0.01]} m={lm(c as string, 0.7)} cast={false} /></group>)}
    <mesh material={glowM(0.18, 0.22, 0.45)} position={[X1 - 0.01, 1.4, -4.6]} rotation={[0, -Math.PI / 2, 0]} scale={[1.0, 0.9, 1]}><planeGeometry /></mesh>
    <pointLight position={[2.6, 2.45, -4.8]} color="#ffd9a6" intensity={3.2} distance={8} decay={1.5} castShadow={false} />
    <mesh geometry={SPH} material={glowM(2.2, 1.9, 1.4)} position={[2.6, 2.62, -4.8]} scale={[0.16, 0.08, 0.16]} />
  </group>;
};

// ---------------------------------------------------------------- yard props
const Filter: React.FC<{open: number}> = ({open}) => <group position={FILTER}>
  <mesh geometry={CYL} material={lm('#3b88c4', 0.35)} position={[0, 0.42, 0]} scale={[0.27, 0.8, 0.27]} castShadow />
  <mesh geometry={CYL} material={lm('#2a2f38', 0.5)} position={[0, 0.06, 0]} scale={[0.33, 0.12, 0.33]} castShadow />
  <group position={[-0.27, 0.84, 0]} rotation={[0, 0, -1.9 * s5(open)]}><mesh geometry={SPH} material={lm('#2a2f38', 0.4)} position={[0.27, 0.0, 0]} scale={[0.29, 0.13, 0.29]} castShadow />
    <mesh geometry={CYL} material={lm('#1d2026', 0.4)} position={[0.27, 0.13, 0]} scale={[0.04, 0.08, 0.04]} /></group>
  <mesh geometry={CYL} material={lm('#e8e8e8', 0.3)} position={[0.18, 0.62, 0.24]} rotation={[Math.PI / 2, 0, 0]} scale={[0.06, 0.03, 0.06]} />
  <mesh geometry={CIRC} material={fm('#f6f6f6')} position={[0.18, 0.62, 0.256]} scale={0.045} />
  <mesh geometry={CYL} material={lm('#ececec', 0.4)} position={[-0.45, 0.25, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.06, 0.4, 0.06]} />
  <mesh geometry={CYL} material={lm('#ececec', 0.4)} position={[0.45, 0.25, -0.1]} rotation={[0, 0, Math.PI / 2]} scale={[0.06, 0.4, 0.06]} />
  {open > 0.3 && <mesh geometry={CYL} material={lm('#c9b48a', 1)} position={[0, 0.83, 0]} scale={[0.24, 0.01, 0.24]} />}
</group>;
const Bench: React.FC = () => { const w = lm('#8b5a2b', 0.8), ir = lm('#1f2228', 0.4);
  return <group position={BENCH}>{[-0.13, 0.0, 0.13].map((z, i) => <Bx key={i} p={[0, 0.44, z]} s={[1.5, 0.04, 0.1]} m={w} />)}
    {[0.62, 0.78].map((y, i) => <Bx key={'b' + i} p={[0, y, -0.24]} s={[1.5, 0.1, 0.035]} m={w} />)}
    {[-0.66, 0.66].map((x) => <group key={x}><Bx p={[x, 0.22, 0]} s={[0.05, 0.44, 0.4]} m={ir} /><Bx p={[x, 0.62, -0.23]} s={[0.05, 0.4, 0.04]} m={ir} /></group>)}</group>; };
const Shed: React.FC<{m: M; morning: boolean}> = ({m, morning}) => { const [x, , z] = SHED, W = 2.0, D = 1.5, Y0 = 0.82, Hh = 1.75;
  return <group position={[x, 0, z]}>
    {[[-W / 2 + 0.1, -D / 2 + 0.1], [W / 2 - 0.1, -D / 2 + 0.1], [-W / 2 + 0.1, D / 2 - 0.1], [W / 2 - 0.1, D / 2 - 0.1], [0, D / 2 - 0.1]].map(([a, b], i) => <Bx key={i} p={[a, Y0 / 2, b]} s={[0.14, Y0, 0.14]} m={lm('#5b4636', 0.9)} />)}
    <Bx p={[0, Y0 + 0.04, 0]} s={[W, 0.08, D]} m={lm('#4a3a2c', 0.9)} />
    <Bx p={[0, Y0 + 0.08 + Hh / 2, -D / 2 + 0.04]} s={[W, Hh, 0.08]} m={m.shed} /><Bx p={[-W / 2 + 0.04, Y0 + 0.08 + Hh / 2, 0]} s={[0.08, Hh, D]} m={m.shed} />
    <Bx p={[W / 2 - 0.04, Y0 + 0.08 + Hh / 2, 0]} s={[0.08, Hh, D]} m={m.shed} />
    <Bx p={[-0.5, Y0 + 0.08 + Hh / 2, D / 2 - 0.04]} s={[1.0, Hh, 0.08]} m={m.shed} /><Bx p={[0.62, Y0 + 0.08 + Hh / 2, D / 2 - 0.04]} s={[0.76, Hh, 0.08]} m={m.shed} />
    <Bx p={[0.62, Y0 + 0.08 + Hh / 2, D / 2 + 0.005]} s={[0.66, Hh - 0.16, 0.02]} m={lm('#c9d8cd', 0.85)} />
    <mesh geometry={SPH} material={lm('#c8a24a', 0.3)} position={[0.4, Y0 + 0.9, D / 2 + 0.03]} scale={0.035} />
    <Bx p={[-0.5, Y0 + 1.15, D / 2 + 0.002]} s={[0.5, 0.42, 0.02]} m={morning ? lm('#7aa8c8', 0.3) : glowM(0.5, 0.36, 0.18)} cast={false} />
    <Bx p={[0, Y0 + Hh + 0.25, 0]} s={[W + 0.35, 0.08, D + 0.4]} r={[0.18, 0, 0]} m={m.roof} />
    {/* the dark gap under the floor (the stash lives at its front edge) */}
    <mesh material={m.shedDark} position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[W, D, 1]}><planeGeometry /></mesh>
    <Bx p={[0.75, 0.12, -0.45]} s={[0.3, 0.24, 0.3]} m={lm('#7a7a78', 0.9)} /><Bx p={[-0.6, 0.06, -0.3]} s={[0.5, 0.12, 0.25]} m={lm('#6a5a48', 0.9)} />
  </group>; };
const Holes: React.FC<{m: M; th: Stage['things']}> = ({m, th}) => <group>{HOLES.map(([x, z], i) => { const age = th.holeAge[i]; if (age < 0) return null;
  const g = cl(age / 3), puff = age < 12 ? age / 12 : -1, r = 0.26 + 0.05 * hash(i * 2.3);
  return <group key={i} position={[x, 0, z]}>
    <mesh material={m.soilDark} position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[r * g, r * 0.8 * g, 1]}><circleGeometry args={[1, 24]} /></mesh>
    <mesh material={m.mound} position={[0.25 * Math.cos(i), 0.05 * g, 0.2]} scale={[0.26 * g, 0.12 * g, 0.2 * g]} castShadow receiveShadow><sphereGeometry args={[1, 14, 10]} /></mesh>
    {puff >= 0 && Array.from({length: 6}, (_, k) => { const a = k * 1.05 + i, u = s5(puff); return <mesh key={k} geometry={SPH} material={fm('#8a6a4a', 0.75 * (1 - puff))} position={[Math.cos(a) * 0.4 * u, 0.12 + 0.5 * u * (1 - u * 0.6), Math.sin(a) * 0.3 * u]} scale={0.07 + 0.08 * u} />; })}
  </group>; })}</group>;

// ---------------------------------------------------------------- hand props
const yawTo = (cam: THREE.Vector3, x: number, z: number) => Math.atan2(cam.x - x, cam.z - z);
const toWorld = (c: PersonP, cam: THREE.Vector3, q: number[], fwd = 0.05) => { const yaw = yawTo(cam, c.p[0], c.p[2]);
  return new THREE.Vector3(c.p[0] + q[0] * Math.cos(yaw) + fwd * Math.sin(yaw), c.p[1] + q[1], c.p[2] - q[0] * Math.sin(yaw) + fwd * Math.cos(yaw)); };
const Rod: React.FC<{a: THREE.Vector3; b: THREE.Vector3; r: number; m: THREE.Material}> = ({a, b, r, m}) => { const mid = a.clone().add(b).multiplyScalar(0.5), L = a.distanceTo(b) || 1e-3;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); return <mesh geometry={CYL} material={m} position={mid.toArray()} quaternion={q} scale={[r, L, r]} castShadow />; };
const ShovelM = {pole: lm('#a0703a', 0.7), blade: new THREE.MeshStandardMaterial({color: '#9aa3ad', metalness: 0.7, roughness: 0.35}), grip: lm('#1d1d1d', 0.6)};
const Shovel: React.FC<{top: THREE.Vector3; dir: THREE.Vector3}> = ({top, dir}) => { const d = dir.clone().normalize(), end = top.clone().addScaledVector(d, 1.05), bl = end.clone().addScaledVector(d, 0.2);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
  return <group><Rod a={top} b={end} r={0.018} m={ShovelM.pole} /><mesh geometry={BOX} material={ShovelM.grip} position={top.toArray()} quaternion={q} scale={[0.12, 0.03, 0.03]} />
    <mesh geometry={BOX} material={ShovelM.blade} position={bl.toArray()} quaternion={q} scale={[0.2, 0.28, 0.02]} castShadow /></group>; };
const Detector: React.FC<{a: THREE.Vector3; dir: THREE.Vector3; beep: number; m: M}> = ({a, dir, beep, m}) => { const d = dir.clone().normalize(), end = a.clone().addScaledVector(d, 1.15);
  return <group><Rod a={a} b={end} r={0.014} m={lm('#2a2d33', 0.4)} />
    <mesh geometry={BOX} material={lm('#f2c21a', 0.4)} position={a.clone().addScaledVector(d, 0.25).toArray()} scale={[0.09, 0.07, 0.09]} />
    <mesh geometry={CYL} material={lm('#20242a', 0.4)} position={[end.x, Math.max(0.05, end.y), end.z]} scale={[0.17, 0.025, 0.17]} castShadow />
    <mesh geometry={SPH} material={beep > 0 ? m.coil : lm('#335533', 0.4)} position={a.clone().addScaledVector(d, 0.25).add(new THREE.Vector3(0, 0.05, 0)).toArray()} scale={0.022} />
    {beep > 0 && <sprite material={m.glow} position={[end.x, 0.12, end.z]} scale={0.5 * beep} />}</group>; };
/** a red cloth scarf hanging from a hand: a chain of soft segments with lagging sway (a real cloth strip, not a rigid card) */
const Scarf: React.FC<{h: THREE.Vector3; f: number; cam: THREE.Vector3; toNose: number}> = ({h, f, cam, toNose}) => {
  const right = new THREE.Vector3(Math.cos(yawTo(cam, h.x, h.z)), 0, -Math.sin(yawTo(cam, h.x, h.z)));
  const pts: THREE.Vector3[] = [h.clone()]; for (let i = 1; i <= 9; i++) { const sway = 0.05 * Math.sin(f * 0.18 - i * 0.55) * (i / 9);
    pts.push(pts[i - 1].clone().add(new THREE.Vector3(0, -0.075 * (1 - toNose * 0.5), 0)).addScaledVector(right, sway + toNose * -0.035)); }
  const mat = lm('#c0392b', 0.95), stripe = lm('#f2c94c', 0.9);
  return <group>{pts.slice(1).map((p, i) => { const a = pts[i]; const mid = a.clone().add(p).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), p.clone().sub(a).normalize());
    return <mesh key={i} geometry={BOX} material={i === 7 ? stripe : mat} position={mid.toArray()} quaternion={q} scale={[0.13 - i * 0.002, 0.085, 0.018]} castShadow />; })}</group>; };
const RingMesh: React.FC<{p: V3 | THREE.Vector3; s?: number; m: M; glint?: number; candy?: boolean; r?: V3}> = ({p, s = 1, m, glint = 0, candy = false, r = [Math.PI / 2 - 0.5, 0, 0]}) => {
  const pp = p instanceof THREE.Vector3 ? p.toArray() : p;
  return <group position={pp as V3}><mesh geometry={TOR} material={candy ? lm('#ff6fb5', 0.3, '#ff2f8f', 0.25) : m.gold} rotation={r} scale={0.032 * s} />
    {candy && <mesh geometry={SPH} material={lm('#ff3d8b', 0.15, '#ff2f8f', 0.4)} position={[0, 0.035 * s, 0]} scale={0.026 * s} />}
    {glint > 0 && <><mesh geometry={SPH} material={m.ringHot} scale={0.012 * s * glint} /><sprite material={m.star} scale={0.3 * s * glint} /><sprite material={m.glow} scale={0.18 * s * glint} /></>}</group>; };

// stash / find items (small 3D props)
const Item: React.FC<{kind: string; p: V3; m: M; rot?: number}> = ({kind, p, m, rot = 0}) => {
  if (kind === 'sock') return <group position={p} rotation={[0, rot, 0]}><Bx p={[0, 0.03, 0]} s={[0.24, 0.05, 0.08]} m={lm('#f4f1e8', 0.9)} /><Bx p={[0.1, 0.03, 0.06]} s={[0.07, 0.05, 0.12]} m={lm('#f4f1e8', 0.9)} />
    <Bx p={[-0.06, 0.03, 0]} s={[0.03, 0.055, 0.085]} m={lm('#d94b3b', 0.9)} /></group>;
  if (kind === 'keys') return <group position={p} rotation={[0, rot, 0]}><mesh geometry={TOR} material={lm('#c9c9c9', 0.3)} position={[0, 0.012, 0]} rotation={[Math.PI / 2, 0, 0]} scale={0.03} />
    {[0, 1].map((i) => <Bx key={i} p={[0.05 + i * 0.01, 0.01, 0.02 * i]} s={[0.08, 0.01, 0.022]} r={[0, 0.4 * i, 0]} m={i ? m.gold : lm('#c9c9c9', 0.3)} />)}</group>;
  if (kind === 'slipper') return <group position={p} rotation={[0, rot, 0]}><mesh geometry={SPH} material={lm('#3b6fd9', 0.8)} position={[0, 0.03, 0]} scale={[0.15, 0.035, 0.065]} castShadow />
    <mesh geometry={SPH} material={lm('#f2f2f2', 0.9)} position={[0.06, 0.055, 0]} scale={[0.06, 0.03, 0.06]} /></group>;
  if (kind === 'watch') return <group position={p} rotation={[0, rot, 0]}><mesh geometry={CYL} material={m.gold} position={[0, 0.015, 0]} scale={[0.035, 0.015, 0.035]} />
    <mesh geometry={CIRC} material={fm('#f4f4ef')} position={[0, 0.024, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={0.028} /><Bx p={[0, 0.008, 0]} s={[0.2, 0.008, 0.03]} m={lm('#3a2416', 0.8)} /></group>;
  if (kind === 'cap') return <mesh geometry={CYL} material={lm('#c43b2f', 0.35)} position={p} scale={[0.022, 0.008, 0.022]} />;
  if (kind === 'coin') return <mesh geometry={CYL} material={m.gold} position={p} scale={[0.02, 0.004, 0.02]} />;
  if (kind === 'candy') return <RingMesh p={[p[0], p[1] + 0.02, p[2]]} s={1.2} m={m} candy r={[0, 0, Math.PI / 2]} />;
  return null;
};

// ---------------------------------------------------------------- the dog: 2D cut-out (same ink + flat style as the characters)
const NOINK = 3, INK = '#241726';
const Shape: React.FC<{g?: THREE.BufferGeometry; col: string; p: [number, number]; s: [number, number]; r?: number; z?: number; ink?: number}> = ({g = CIRC, col, p, s, r = 0, z = 0, ink = 0.018}) => <>
  {ink > 0 && <mesh geometry={g} material={fm(INK)} position={[p[0], p[1], z - 0.002]} rotation={[0, 0, r]} scale={[s[0] + ink, s[1] + ink, 1]} layers={NOINK} />}
  <mesh geometry={g} material={fm(col)} position={[p[0], p[1], z]} rotation={[0, 0, r]} scale={[s[0], s[1], 1]} layers={NOINK} /></>;
const Limb: React.FC<{a: [number, number]; b: [number, number]; w?: number; col?: string; z?: number}> = ({a, b, w = 0.03, col = INK, z = 0}) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
  return <><mesh geometry={PLANE} material={fm(INK)} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z - 0.002]} rotation={[0, 0, Math.atan2(dy, dx)]} scale={[L + w + 0.016, w + 0.016, 1]} layers={NOINK} />
    <mesh geometry={PLANE} material={fm(col)} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z]} rotation={[0, 0, Math.atan2(dy, dx)]} scale={[L + w, w, 1]} layers={NOINK} /></>;
};
const AO = new THREE.MeshBasicMaterial({color: '#0c0e16', transparent: true, opacity: 0.45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5});
const Dog: React.FC<{f: number; cam: THREE.Vector3}> = ({f, cam}) => {
  const d = dogAt(f); if (!d.vis) return null;
  const yaw = yawTo(cam, d.x, d.z), camR = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), scr = d.dir * (camR.x >= 0 ? 1 : -1), flip = scr >= 0 ? 1 : -1;
  const moving = d.mode === 'trot' || d.mode === 'run', ph = (d.dist / (d.mode === 'run' ? 0.62 : 0.42)) * Math.PI, sw = moving ? (d.mode === 'run' ? 0.75 : 0.5) : 0;
  const sit = d.mode === 'sit' || d.mode === 'sniff', dig = d.mode === 'dig', bob = moving ? Math.abs(Math.sin(ph)) * (d.mode === 'run' ? 0.06 : 0.025) : 0;
  const fur = d.mud > 0 ? '#8a6238' : '#c98a42', fur2 = d.mud > 0 ? '#6b4a2a' : '#b07434', belly = d.mud > 0 ? '#a37a4e' : '#f2d3a0';
  const legs: [number, number, boolean][] = [[0.2, 0, true], [0.24, Math.PI, true], [-0.19, Math.PI * 0.5, false], [-0.23, Math.PI * 1.5, false]];
  const lean = dig ? 0.28 : sit ? -0.42 : d.mode === 'run' ? 0.06 : 0, tail = d.tail;
  const pd = (f * 1.6) % (Math.PI * 2);
  return <>
    <mesh geometry={CIRC} material={AO} rotation={[-Math.PI / 2, 0, 0]} position={[d.x, 0.016, d.z]} scale={[0.4, 0.16, 1]} />
    <group position={[d.x, bob, d.z]} rotation={[0, yaw, 0]}><group scale={[flip, 1, 1]} rotation={[0, 0, lean]}>
      {legs.map(([lx, p0, front], i) => { let foot: [number, number]; const hip: [number, number] = [lx, 0.32];
        if (sit && !front) foot = [lx + 0.16, 0.06]; else if (dig && front) { const a = Math.sin(pd + (i ? Math.PI : 0)); foot = [lx + 0.14 + 0.1 * a, 0.05 + 0.08 * Math.max(0, a)]; }
        else { const a = Math.sin(ph + p0) * sw; foot = [lx + Math.sin(a) * 0.26, 0.32 - Math.cos(a) * 0.29]; }
        const col = i % 2 ? fur2 : fur, zz = i % 2 ? -0.012 : 0.012, mx = (hip[0] + foot[0]) / 2, my = (hip[1] + foot[1]) / 2;
        const knee: [number, number] = [mx + (front ? -0.035 : 0.045), my + 0.01];
        return <group key={i}>
          <Shape col={col} p={[hip[0] + (front ? 0.01 : -0.01), hip[1] - 0.02]} s={front ? [0.06, 0.09] : [0.085, 0.12]} z={zz + 0.001} ink={0.014} />
          <Limb a={hip} b={knee} w={front ? 0.07 : 0.085} col={col} z={zz} />
          <Limb a={knee} b={foot} w={0.06} col={col} z={zz} />
          <Shape col={col} p={knee} s={[0.034, 0.034]} z={zz + 0.0005} ink={0} />
          <Shape col={belly} p={[foot[0] + 0.022, foot[1] - 0.006]} s={[0.052, 0.03]} z={zz + 0.002} ink={0.014} />
        </group>; })}
      <Limb a={[-0.28, 0.42]} b={[-0.28 - 0.22 * Math.cos(tail), 0.42 + 0.22 * Math.sin(tail)]} w={0.045} col={fur} z={-0.004} />
      <Shape col={fur} p={[0, 0.41]} s={[0.35, 0.17]} />
      <Shape col={belly} p={[0.04, 0.33]} s={[0.22, 0.07]} z={0.003} ink={0} />
      <group position={[0.3, 0.55 + (dig ? -0.16 : 0) - d.head, 0.004]} rotation={[0, 0, dig ? -0.5 : sit ? 0.42 : 0]}>
        <Shape col={fur} p={[0, 0]} s={[0.13, 0.12]} z={0.002} />
        <Shape col={belly} p={[0.11, -0.035]} s={[0.085, 0.06]} z={0.004} />
        <Shape col="#241726" p={[0.19, -0.02]} s={[0.025, 0.022]} z={0.006} ink={0} />
        <Shape col={fur2} p={[-0.05, 0.06]} s={[0.055, 0.1]} r={0.5} z={0.006} />
        <Shape col="#ffffff" p={[0.045, 0.035]} s={[0.026, 0.026]} z={0.007} ink={0.012} />
        <Shape col="#241726" p={[0.052, 0.035]} s={[0.012, 0.014]} z={0.008} ink={0} />
        {d.sock && <><Shape g={PLANE} col="#f4f1e8" p={[0.2, -0.09]} s={[0.07, 0.17]} r={0.2} z={0.009} /><Shape g={PLANE} col="#d94b3b" p={[0.2, -0.04]} s={[0.071, 0.03]} r={0.2} z={0.01} ink={0} /></>}
      </group>
      <mesh geometry={PLANE} material={fm('#2f6f73')} position={[0.22, 0.48, 0.006]} rotation={[0, 0, 1.2]} scale={[0.13, 0.035, 1]} layers={NOINK} />
      {d.mud > 0 && [[-0.1, 0.42], [0.12, 0.36], [0.3, 0.6]].map(([a, b], i) => <Shape key={i} col="#4a3020" p={[a, b]} s={[0.05, 0.035]} z={0.01} ink={0} />)}
    </group></group>
    {dig && Array.from({length: 7}, (_, k) => { const t = ((f * 0.9 + k * 3.3) % 10) / 10, a = (hash(k) - 0.5) * 0.9; const back = -flip;
      return <mesh key={k} geometry={SPH} material={lm('#4a3020', 1)} position={[d.x + camR.x * back * (0.25 + 0.9 * t) + Math.sin(a) * 0.1, 0.1 + 0.9 * t * (1 - t) * 1.6, d.z + camR.z * back * (0.25 + 0.9 * t) + a * 0.3]} scale={0.035 + 0.02 * hash(k + 1)} />; })}
  </>;
};

// ---------------------------------------------------------------- the flower pot (the payoff)
const POT_M = {pot: lm('#b8562e', 0.55), rim: lm('#c9653a', 0.5), leaf: lm('#2f7a3a', 0.6), leaf2: lm('#3f9446', 0.6)};
const Pot: React.FC<{dig: number; m: M; morning: boolean}> = ({dig, m, morning}) => { const k = cl(dig / 40), tip = s5(cl((dig - 10) / 25)) * 0.0;
  return <group position={POT}>
    <group rotation={[tip, 0, 0]}>
      <mesh material={POT_M.pot} position={[0, 0.2, 0]} castShadow><cylinderGeometry args={[0.24, 0.17, 0.4, 28]} /></mesh>
      <mesh material={POT_M.rim} position={[0, 0.41, 0]} castShadow><cylinderGeometry args={[0.27, 0.26, 0.07, 28]} /></mesh>
      <mesh material={m.soil} position={[0, 0.435 - 0.1 * k, 0]}><cylinderGeometry args={[0.23, 0.23, 0.02, 24]} /></mesh>
      {Array.from({length: 11}, (_, i) => { const a = i * 2.4, r = 0.08 + (i % 3) * 0.05, fall = dig > 0 && i % 3 === 0 ? k : 0;
        return <mesh key={i} material={i % 2 ? POT_M.leaf : POT_M.leaf2} position={[Math.cos(a) * (r + fall * 0.4), 0.62 + (i % 4) * 0.07 - fall * 0.58, Math.sin(a) * r + fall * 0.4]} rotation={[0.6 * Math.sin(a) + fall * 1.2, a, 0.6 * Math.cos(a)]} scale={[0.07, 0.2, 0.03]} castShadow><sphereGeometry args={[1, 12, 10]} /></mesh>; })}
    </group>
    {/* the dug soil heap in front of the pot */}
    {dig > 0 && <mesh material={m.mound} position={[0.42, 0.02, 0.5]} scale={[0.34 * k, 0.09 * k, 0.28 * k]} receiveShadow castShadow><sphereGeometry args={[1, 18, 12]} /></mesh>}
    {dig > 0 && Array.from({length: 14}, (_, i) => <mesh key={i} geometry={SPH} material={m.mound} position={[0.2 + hash(i) * 0.6 * k, 0.015, 0.25 + hash(i + 9) * 0.55 * k]} scale={0.03 + 0.03 * hash(i + 3)} />)}
    {morning && <mesh material={m.mound} position={[0.42, 0.02, 0.5]} scale={[0.34, 0.09, 0.28]}><sphereGeometry args={[1, 18, 12]} /></mesh>}
  </group>; };

// ---------------------------------------------------------------- all hand props for one frame
const HandProps: React.FC<{st: Stage; f: number; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; m: M}> = ({st, f, cam, vel, m}) => {
  const z = st.people[0], th = st.things, j = solveCard(z, f, cam, vel[0]), hL = toWorld(z, cam, j.arms[0].hand), hR = toWorld(z, cam, j.arms[1].hand), out: React.ReactNode[] = [];
  const yaw = yawTo(cam, z.p[0], z.p[2]), toCam = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
  if (th.phone) out.push(<group key="ph" position={hL.clone().add(new THREE.Vector3(0, 0.05, 0)).addScaledVector(toCam, 0.04).toArray()} rotation={[0, yaw, 0.15]}>
    <mesh geometry={PLANE} material={fm('#1c1e26')} scale={[0.075, 0.14, 1]} /><mesh geometry={PLANE} material={m.screen} position={[0, 0, 0.003]} scale={[0.06, 0.115, 1]} />
    <pointLight position={[0, 0, 0.15]} color="#9fc4ff" intensity={0.35} distance={1.2} decay={2} /></group>);
  if (th.shovel === 'hand') { const top = hR.clone().y > hL.y ? hR : hL, low = top === hR ? hL : hR; const dir = low.clone().sub(top); if (dir.length() < 0.05) dir.set(0, -1, 0);
    out.push(<Shovel key="sh" top={top.clone().addScaledVector(dir.clone().normalize(), -0.12).addScaledVector(toCam, 0.04)} dir={dir} />); }
  if (th.detector === 'hand') { const a = hR.clone().addScaledVector(toCam, 0.05), fwd = new THREE.Vector3(Math.sin(yaw) * 0.5, 0, Math.cos(yaw) * 0.5);
    const sweep = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)).multiplyScalar(0.7 + ((st.people[0] as unknown as {perf: {turn?: number}[]}).perf[2].turn ?? 0) * 1.4);
    const tip = new THREE.Vector3(z.p[0], 0.06, z.p[2]).add(fwd.multiplyScalar(1.5)).add(sweep), beep = th.finds.reduce((b, t) => (t >= -2 && t < 10 ? Math.max(b, 1 - Math.abs(t - 2) / 8) : b), 0);
    out.push(<Detector key="de" a={a} dir={tip.sub(a)} beep={beep} m={m} />); }
  if (th.torchOn) { const T = new THREE.Vector3(...th.torchTo), src = hR.clone().addScaledVector(toCam, 0.05).add(new THREE.Vector3(0, 0.03, 0));
    const tg = new THREE.Object3D(); tg.position.copy(T);
    out.push(<group key="to"><primitive object={tg} /><spotLight position={src.toArray()} target={tg} angle={0.32} penumbra={0.5} intensity={9} distance={5} decay={1.2} color="#fff3d6" />
      <mesh geometry={PLANE} material={fm('#1c1e26')} position={src.toArray()} rotation={[0, yaw, 0]} scale={[0.07, 0.13, 1]} />
      <sprite material={m.glow} position={src.toArray()} scale={0.35} /><mesh geometry={SPH} material={m.torch} position={src.toArray()} scale={0.018} /></group>); }
  if (th.candy === 'hand') out.push(<RingMesh key="ca" p={hL.clone().add(new THREE.Vector3(0, 0.07, 0)).addScaledVector(toCam, 0.06)} s={1.4} m={m} candy r={[0, 0, 0]} />);
  if (th.scarf > 0) out.push(<Scarf key="sc" h={hR.clone().addScaledVector(toCam, 0.05)} f={f} cam={cam} toNose={s5(cl((f - 1322) / 10))} />);
  if (th.ringOn) { const p = hL.clone().add(new THREE.Vector3(0, 0.06, 0)).addScaledVector(toCam, 0.06), g = f > 1596 ? Math.max(0, Math.sin(cl((f - 1596) / 18) * Math.PI)) * 1.3 + 0.25 : 0.15;
    out.push(<RingMesh key="ri" p={p} s={0.9} m={m} glint={g} r={[0, yaw, Math.PI / 2]} />); }
  return <>{out}</>;
};

// ---------------------------------------------------------------- the key light that follows Zain (warm string-light spill from screen left, above)
const KEY_T = new THREE.Object3D();
const KeySpot: React.FC<{p: [number, number, number]; cam: THREE.Vector3; morning: boolean; room: boolean}> = ({p, cam, morning, room}) => {
  if (morning) return null; const yaw = yawTo(cam, p[0], p[2]), r = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), tc = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
  KEY_T.position.set(p[0], 1.0, p[2]); const src = new THREE.Vector3(p[0], 2.45, p[2]).addScaledVector(r, -1.0).addScaledVector(tc, 0.9);
  return <><primitive object={KEY_T} /><spotLight position={src.toArray()} target={KEY_T} angle={0.62} penumbra={0.7} intensity={room ? 6 : 14} distance={7} decay={1.4} color="#ffd9a8" /></>; };


// ---------------------------------------------------------------- garden dressing: bushes, flower beds, lanterns, potted plants, flamingo (fills the lawn edges)
const FLW = ['#ff5a7a', '#ffd23f', '#ff8c42', '#c86bfa', '#ffffff', '#ff4f9a'];
const Bush: React.FC<{p: V3; s?: number; seed: number; flowers?: boolean}> = ({p, s = 1, seed, flowers = true}) => <group position={p} scale={s}>
  {Array.from({length: 5}, (_, i) => <mesh key={i} geometry={SPH} material={lm(i % 2 ? '#2f8a3e' : '#3fa34d', 0.85)} position={[(hash(seed + i) - 0.5) * 0.7, 0.25 + hash(seed + i * 2) * 0.2, (hash(seed + i * 3) - 0.5) * 0.4]} scale={[0.32, 0.28, 0.3]} castShadow receiveShadow />)}
  {flowers && Array.from({length: 9}, (_, i) => <mesh key={'f' + i} geometry={SPH} material={lm(FLW[(seed + i) % FLW.length], 0.6)} position={[(hash(seed + i * 7) - 0.5) * 0.8, 0.3 + hash(seed + i * 5) * 0.3, 0.12 + hash(seed + i * 11) * 0.2]} scale={0.045} />)}
</group>;
const Potted: React.FC<{p: V3; c: string; seed: number}> = ({p, c, seed}) => <group position={p}>
  <mesh geometry={CYL} material={lm(c, 0.6)} position={[0, 0.16, 0]} scale={[0.17, 0.32, 0.17]} castShadow />
  {Array.from({length: 7}, (_, i) => { const a = i * 0.9 + seed; return <mesh key={i} geometry={SPH} material={lm(i % 2 ? '#2f7a3a' : '#46a052', 0.6)} position={[Math.cos(a) * 0.08, 0.45 + (i % 3) * 0.06, Math.sin(a) * 0.08]} rotation={[0.5 * Math.sin(a), a, 0.5 * Math.cos(a)]} scale={[0.05, 0.17, 0.025]} castShadow />; })}
</group>;
const Lantern: React.FC<{p: V3; c: string; on: boolean}> = ({p, c, on}) => <group position={p}>
  <mesh geometry={SPH} material={lm(c, 0.5, c, on ? 1.4 : 0.1)} scale={[0.11, 0.14, 0.11]} />
  <mesh geometry={CYL} material={lm('#2a2420', 0.8)} position={[0, 0.17, 0]} scale={[0.004, 0.08, 0.004]} />
</group>;
const Garden: React.FC<{mo: boolean}> = ({mo}) => <>
  {[[11.6, 0, -3.4], [10.4, 0, 2.6], [8.4, 0, 4.2], [7.2, 0, 3.45], [5.9, 0, 3.4], [4.6, 0, 3.45], [3.5, 0, 3.3]].map((q, i) => <Bush key={i} p={q as V3} s={0.9 + 0.3 * hash(i)} seed={i * 13 + 2} />)}
  {[[4.2, 0, -1.95], [5.0, 0, -2.0]].map((q, i) => <Bush key={'b' + i} p={q as V3} s={0.7} seed={i * 7 + 40} />)}
  <Potted p={[1.3, 0, -2.6]} c="#e0703a" seed={1} /><Potted p={[-0.1, 0, -2.6]} c="#3a8fd0" seed={2} />
  <Potted p={[6.95, 0, -1.95]} c="#d9417a" seed={3} />
  {/* pink lawn flamingo */}
  <group position={[8.75, 0, 1.25]} rotation={[0, -0.6, 0]}>
    <mesh geometry={CYL} material={lm('#2a2420', 0.6)} position={[0, 0.25, 0]} scale={[0.008, 0.5, 0.008]} />
    <mesh geometry={SPH} material={lm('#ff6fa8', 0.5)} position={[0, 0.55, 0]} scale={[0.16, 0.1, 0.08]} castShadow />
    <mesh geometry={CYL} material={lm('#ff6fa8', 0.5)} position={[0.12, 0.7, 0]} rotation={[0, 0, -0.3]} scale={[0.018, 0.25, 0.018]} />
    <mesh geometry={SPH} material={lm('#ff6fa8', 0.5)} position={[0.16, 0.83, 0]} scale={0.045} />
  </group>
  {/* paper lanterns along the strands */}
  {!mo && [[2.3, 2.45, -1.6, '#ff4f5a'], [-0.2, 2.42, -1.6, '#3ad0c0'], [2.8, 2.43, -1.6, '#ffc93c'], [4.4, 2.45, -1.6, '#3ad0c0'], [7.8, 2.2, 0.6, '#ffc93c'], [8.9, 2.1, 1.4, '#3ad0c0']].map(([x, y, z, c], i) => <Lantern key={i} p={[x as number, y as number, z as number]} c={c as string} on={!mo} />)}
</>;
export const SetBefore: React.FC<P> = ({d, st, tod, cam, f, vel}) => { applyKitLook(tod, {shadow: false}); const m = useMats(), th = st.things, mo = th.morning;
  const zp = st.people[0].p, room = zp[2] < -3.0;
  return <><SoftShadows /><RoadSky cam={[cam.x, cam.y, cam.z]} m={d} night={!mo} clouds={mo} />
    <PoolSet t={37 + th.t * 0.4} morning={mo} />
    <Room m={m} th={th} />
    <mesh material={m.grass} position={[6.4, 0.003, 0.6]} rotation={[-Math.PI / 2, 0, 0]} scale={[6.4, 6.0, 1]} receiveShadow><planeGeometry /></mesh>
    <Holes m={m} th={th} />
    <Filter open={th.lidOpen} />
    {th.shovel === 'lean' && <group position={SHOVEL0}><Shovel top={new THREE.Vector3(0, 1.22, 0.06)} dir={new THREE.Vector3(0.05, -1, -0.12)} /></group>}
    {th.shovel === 'drop' && <group position={[5.55, 0.03, 1.2]} rotation={[0, 0.6, Math.PI / 2]}><Shovel top={new THREE.Vector3(0, 0.6, 0)} dir={new THREE.Vector3(0, -1, 0)} /></group>}
    {th.detector === 'lean' && <group><Detector a={new THREE.Vector3(DETECT0[0], 1.0, DETECT0[2])} dir={new THREE.Vector3(0.15, -1, 0.2)} beep={0} m={m} /></group>}
    {th.detector === 'drop' && <group position={[6.75, 0, -0.1]}><Detector a={new THREE.Vector3(0, 0.05, 0)} dir={new THREE.Vector3(1, 0, 0.2)} beep={0} m={m} /></group>}
    <Bench /><Shed m={m} morning={mo} /><Garden mo={mo} />
    {/* finds popping out of the lawn on their words */}
    {FINDS.map(([, x, zz, kind], i) => { const t = th.finds[i]; if (t < 0) return null; const u = cl(t / 12), y = 0.02 + 0.45 * 4 * u * (1 - u);
      return <group key={i}><Item kind={kind} p={[x, y, zz]} m={m} rot={u * 6} />{t < 14 && <sprite material={m.star} position={[x, y + 0.04, zz]} scale={0.35 * (1 - t / 14)} />}</group>; })}
    {/* the stash, picked out by the torch on each word */}
    {STASH.map(([s, x, zz, kind], i) => { const lit2 = th.torchOn && th.stash === i, g = lit2 ? Math.max(0, 1 - Math.abs(th.f - s - 3) / 12) : 0;
      if (kind === 'candy' && th.candy === 'hand') return null;
      return <group key={i}><Item kind={kind} p={[x, 0.01, zz]} m={m} rot={hash(i) * 3} />{g > 0 && <sprite material={m.star} position={[x, 0.08, zz]} scale={0.3 * g} />}</group>; })}
    <Pot dig={th.potDig} m={m} morning={mo} />
    {th.ringK > 0 && !mo && <RingMesh p={[0.3, 0.085, 2.12]} s={1.5} m={m} glint={th.ringK * (0.9 + 0.4 * Math.sin(th.f * 0.35))} />}
    {/* string lights across the yard */}
    <Strand a={[-0.3, 2.62, -1.6]} b={[5.6, 2.62, -1.6]} sag={0.06} n={16} m={m} on={!mo} />
    <Strand a={[0.2, 2.6, -1.55]} b={[-3.6, 2.2, 1.9]} sag={0.45} n={12} m={m} on={!mo} />
    <Strand a={[5.4, 2.6, -1.55]} b={[9.6, 2.4, 2.2]} sag={0.15} n={12} m={m} on={!mo} />
    {[[-3.6, 1.9], [9.6, 2.2], [6.6, 3.4]].map(([x, zz], i) => <Bx key={i} p={[x, 1.15, zz]} s={[0.06, 2.3, 0.06]} m={lm('#2a2420', 0.8)} />)}
    {!mo && <pointLight position={[3.0, 2.3, -0.2]} color="#ffcf8a" intensity={2.2} distance={8} decay={1.5} />}
    {!mo && <pointLight position={[7.2, 2.2, 1.0]} color="#ffcf8a" intensity={1.6} distance={7} decay={1.5} />}
    {!mo && th.dawn > 0 && <hemisphereLight args={['#8fa6ff', '#3a3060', th.dawn * 0.5]} />}
    <KeySpot p={zp} cam={cam} morning={mo} room={room} />
    <HandProps st={st} f={f} cam={cam} vel={vel} m={m} />
    <Dog f={f} cam={cam} />
  </>; };
export const SetAfter: React.FC<P> = () => null;
