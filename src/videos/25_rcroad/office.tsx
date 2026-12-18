// 25_rcroad WORLD C - RC 32.4-36.7 the insurance office ("Eventually, the insurance company calling. Sir, this is your fifth neck injury this year."):
// a high corner office, a floor-to-ceiling window behind the desk onto a hazy downtown (an art-deco stepped tower with a spire, a
// teal glass tower), a dark mahogany wall panel on the left with four framed photos stacked one above the other, a big desk with a
// green leather top, brass trim and a wood front with drawers, a yellow 'DAYS SINCE ...' sign with a flip number, a black desk phone,
// a paper stack, a desk spring, a pen and a green banker's lamp. The agent sits in a high-backed black leather chair, phone to his ear.
// Axes: the window wall is the x-y plane at z = WIN_Z (behind the agent, sun from -z), the camera sits at +z looking toward -z.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {rng, sign, woodPlanks, pbr} from '../../engine/kits/rcworld/mats';

type V3 = [number, number, number];
const BOX = new THREE.BoxGeometry(1, 1, 1);
const Bx: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean}> = ({p, s, m, r, cast = true}) =>
  <mesh geometry={BOX} material={m} position={p} scale={s} rotation={r} castShadow={cast} receiveShadow />;

export const WIN_Z = -2.4;
/** agent seat (floor point under the pelvis) */
export const AGENT_AT: V3 = [0.38, 0.15, -1.25];
/** the handset at his ear (screen right of the head), tuned on the f1030 render */
export const HANDSET: V3 = [0.72, 1.0, -1.0];
/** the sign's number flips 2 -> 0 at RC 35.7 (f1071) */
export const FLIP_T = 35.7;

/** a small framed photo: Zain-like stick figure in a yellow shirt by a red car, blue sky (RC's wall of 'claims') */
function photoCanvas(seed: number) { return (g: CanvasRenderingContext2D, w: number, h: number) => { const r = rng(seed);
  g.fillStyle = '#f4f2ec'; g.fillRect(0, 0, w, h); const m = w * 0.1, pw = w - 2 * m, ph = h * 0.68;
  const sky = g.createLinearGradient(0, m, 0, m + ph); sky.addColorStop(0, seed % 2 ? '#3d6fd0' : '#6aa3e8'); sky.addColorStop(1, '#cfe1f4'); g.fillStyle = sky; g.fillRect(m, m, pw, ph);
  g.fillStyle = seed % 3 ? '#8a8f96' : '#6cae3c'; g.fillRect(m, m + ph * 0.72, pw, ph * 0.28);
  const cx = m + pw * (0.35 + 0.3 * r()), cy = m + ph * 0.74; g.fillStyle = '#c41a22'; g.beginPath(); g.roundRect(cx - pw * 0.3, cy - ph * 0.16, pw * 0.6, ph * 0.16, 6); g.fill();
  g.beginPath(); g.roundRect(cx - pw * 0.16, cy - ph * 0.27, pw * 0.3, ph * 0.13, 6); g.fill(); g.fillStyle = '#9fc6e8'; g.fillRect(cx - pw * 0.12, cy - ph * 0.24, pw * 0.22, ph * 0.08);
  g.fillStyle = '#1d1d1f'; for (const dx of [-0.18, 0.18]) { g.beginPath(); g.arc(cx + pw * dx, cy, pw * 0.06, 0, 7); g.fill(); }
  const sx = m + pw * (r() > 0.5 ? 0.22 : 0.78), sy = m + ph * 0.52; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(sx, sy - ph * 0.16, pw * 0.09, 0, 7); g.fill(); g.strokeStyle = '#111'; g.lineWidth = 3; g.stroke();
  g.fillStyle = '#f4c518'; g.fillRect(sx - pw * 0.07, sy - ph * 0.07, pw * 0.14, ph * 0.17); g.strokeStyle = '#111'; g.lineWidth = 3; g.beginPath();
  g.moveTo(sx - pw * 0.04, sy + ph * 0.1); g.lineTo(sx - pw * 0.05, sy + ph * 0.24); g.moveTo(sx + pw * 0.04, sy + ph * 0.1); g.lineTo(sx + pw * 0.05, sy + ph * 0.24);
  g.moveTo(sx - pw * 0.07, sy - ph * 0.05); g.lineTo(sx - pw * 0.14, sy + (r() > 0.5 ? -ph * 0.12 : ph * 0.05)); g.moveTo(sx + pw * 0.07, sy - ph * 0.05); g.lineTo(sx + pw * 0.15, sy - ph * 0.1); g.stroke();
  g.fillStyle = '#d3a51e'; g.fillRect(w * 0.38, h * 0.86, w * 0.24, h * 0.04); }; }
/** the yellow plaque: DAYS SINCE / ZAIN'S LAST / NECK INJURY */
function plaqueCanvas(g: CanvasRenderingContext2D, w: number, h: number) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffe25a'); gr.addColorStop(1, '#e9b51c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(120,80,0,.6)'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); g.fillStyle = '#4b2e05'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `bold ${h * 0.2}px Georgia, serif`; g.fillText('DAYS SINCE', w / 2, h * 0.24); g.font = `bold ${h * 0.15}px Georgia, serif`; g.fillText("ZAIN'S LAST", w / 2, h * 0.52); g.fillText('NECK INJURY', w / 2, h * 0.76);
}
const flipCanvas = (n: string) => (g: CanvasRenderingContext2D, w: number, h: number) => { g.fillStyle = '#fbf8ef'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, h / 2 - 1, w, 2);
  g.fillStyle = '#16120c'; g.font = `bold ${h * 0.78}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, w / 2, h * 0.54); };
function nameCanvas(g: CanvasRenderingContext2D, w: number, h: number) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f2d27a'); gr.addColorStop(0.5, '#c69a35'); gr.addColorStop(1, '#8e6a1c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#5e4410'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = '#2e2008'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `bold ${h * 0.36}px Georgia, serif`; g.fillText('BRIGHTFIELD', w / 2, h * 0.38); g.font = `${h * 0.24}px Georgia, serif`; g.fillText('CASUALTY', w / 2, h * 0.72); }
/** green desk leather with a faint mottle */
function leatherCanvas(g: CanvasRenderingContext2D, w: number, h: number) { g.fillStyle = '#52b48e'; g.fillRect(0, 0, w, h); const r = rng(41);
  for (let k = 0; k < 900; k++) { const x = r() * w, y = r() * h, rr = 6 + r() * 30, gg = g.createRadialGradient(x, y, 0, x, y, rr); gg.addColorStop(0, r() > 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,40,20,.06)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gg; g.fillRect(x - rr, y - rr, 2 * rr, 2 * rr); } }
/** a facade: a grid of windows, lit unevenly (tile = one storey x 4 bays) */
const facadeCanvas = (base: string, win: string, seed: number, bays = 4) => (g: CanvasRenderingContext2D, w: number, h: number) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(seed);
  const rows = 8, rh = h / rows, cw = w / bays; for (let i = 0; i < rows; i++) for (let j = 0; j < bays; j++) { g.fillStyle = r() > 0.8 ? '#e8eef6' : win; g.fillRect(j * cw + cw * 0.22, i * rh + rh * 0.2, cw * 0.56, rh * 0.6); } };

export function useOfficeMats() {
  return useMemo(() => {
    const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.7, envMapIntensity: 0.4, ...o});
    const T = (t: THREE.Texture, rx = 1, ry = 1) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
    const wood = woodPlanks(16, 60, 33, 4, 31, true), woodLt = woodPlanks(24, 66, 46, 3, 33, true);
    const deco = sign(256, 512, facadeCanvas('#e9e4d8', '#7d8794', 5, 6)), teal = sign(256, 512, facadeCanvas('#2e9d9a', '#7fd8d6', 7, 5)), grey = sign(256, 512, facadeCanvas('#b9c2cc', '#7b8898', 9, 5));
    return {
      panel: pbr(wood, {rep: [1, 1], rough: 0.45, ns: 0.6}),
      desk: pbr(woodLt, {rep: [2, 1], rough: 0.35, ns: 0.5}),
      leather: std({map: sign(512, 256, leatherCanvas), roughness: 0.55}),
      brass: std({color: '#d9a944', metalness: 0.9, roughness: 0.25}),
      black: std({color: '#121215', roughness: 0.35}),
      chair: std({color: '#0b0b0e', roughness: 0.4, metalness: 0.0, envMapIntensity: 0.15}),
      frame: std({color: '#1a1410', roughness: 0.4}),
      mullion: std({color: '#2a2b30', roughness: 0.5, metalness: 0.4}),
      paper: std({color: '#f2efe6', roughness: 0.9}),
      spring: std({color: '#cfd2d6', metalness: 0.9, roughness: 0.2}),
      lampGreen: std({color: '#1f6b3a', roughness: 0.25, emissive: '#0a2a14', emissiveIntensity: 0.3}),
      floor: std({color: '#4a2f22', roughness: 0.8}),
      ceil: std({color: '#d9d4cc', roughness: 0.9}),
      plaque: std({map: sign(512, 300, plaqueCanvas), roughness: 0.5, emissive: '#6a4a00', emissiveIntensity: 0.12}),
      flip2: std({map: sign(200, 240, flipCanvas('2')), roughness: 0.7}), flip0: std({map: sign(200, 240, flipCanvas('0')), roughness: 0.7}),
      name: std({map: sign(512, 128, nameCanvas), metalness: 0.6, roughness: 0.35}),
      photos: [1, 2, 3, 4].map((s) => std({map: sign(256, 320, photoCanvas(s)), roughness: 0.6})),
      deco: new THREE.MeshStandardMaterial({map: T(deco, 2, 40), emissiveMap: deco, emissive: '#ffffff', emissiveIntensity: 0.55, roughness: 0.8, fog: false, color: '#fbfaf6'}), decoTop: (() => { const d2 = T(deco.clone(), 1, 3); return new THREE.MeshStandardMaterial({map: d2, emissiveMap: d2, emissive: '#ffffff', emissiveIntensity: 0.55, roughness: 0.8, fog: false, color: '#fbfaf6'}); })(),
      teal: new THREE.MeshStandardMaterial({map: T(teal, 1, 30), roughness: 0.35, metalness: 0.0, color: '#8fd9d4', emissive: '#1f8f8a', emissiveIntensity: 0.45}),
      grey: new THREE.MeshStandardMaterial({map: T(grey, 2, 30), roughness: 0.8}),
      spire: new THREE.MeshStandardMaterial({color: '#d8d6d0', metalness: 0.6, roughness: 0.3, fog: false}),
    };
  }, []);
}
export type OfficeMats = ReturnType<typeof useOfficeMats>;

/** an art-deco stepped tower (RC's landmark): shaft width w, top of the spire at yTop, base far below */
const Deco: React.FC<{m: OfficeMats; x: number; z: number; w: number; yTop: number}> = ({m, x, z, w, yTop}) => {
  const tiers: [number, number][] = [[1, 160], [0.84, 0.5 * w], [0.7, 0.4 * w], [0.56, 0.35 * w], [0.42, 0.3 * w]]; const spireH = 0.5 * w;
  let y = yTop - spireH - tiers.slice(1).reduce((a, [, h]) => a + h, 0) - 160; const out: React.ReactNode[] = [];
  tiers.forEach(([k, h], i) => { out.push(<Bx key={i} p={[x, y + h / 2, z]} s={[k * w, h, k * w * 0.9]} m={i ? m.decoTop : m.deco} cast={false} />); y += h; });
  out.push(<mesh key="sp" position={[x, y + spireH * 0.25, z]}><coneGeometry args={[0.16 * w, spireH * 0.5, 8]} /><primitive object={m.spire} attach="material" /></mesh>);
  out.push(<mesh key="nd" position={[x, y + spireH * 0.75, z]}><cylinderGeometry args={[0.01 * w, 0.04 * w, spireH * 0.5, 6]} /><primitive object={m.spire} attach="material" /></mesh>);
  return <>{out}</>; };

export const OfficeSet: React.FC<{m: OfficeMats; t: number}> = ({m, t}) => {
  const [ax, , az] = AGENT_AT, DY = 0.85, DZ0 = 0.55, DZ1 = -0.95, DX0 = -1.4, DX1 = 1.7, dz = (DZ0 + DZ1) / 2;
  const tgt = useMemo(() => { const o = new THREE.Object3D(); o.position.set(-1.9, 1.7, -2.4); return o; }, []);
  const photoY = [1.134, 1.631, 2.128, 2.625, 3.122];
  return <>
    {/* RC keeps the room bright: a warm soft fill from the camera side */}
    <pointLight position={[0.4, 2.8, 3.2]} color="#fff0dc" intensity={7} distance={12} decay={1.2} />
    <primitive object={tgt} />
    {/* RC 32.4 wide: low sun through the window rakes across the left wood wall in warm patches */}
    <spotLight position={[1.8, 3.1, 0.6]} target={tgt} color="#ffcf96" intensity={90} distance={9} angle={0.26} penumbra={0.45} decay={1.4} castShadow shadow-mapSize={[1024, 1024]} />
    {/* floor, ceiling */}
    <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[14, 10]} /><primitive object={m.floor} attach="material" /></mesh>
    <Bx p={[0.5, 3.62, -0.5]} s={[12, 0.1, 6]} m={m.ceil} cast={false} />
    {/* back wall: mahogany panel left of the window, with a deep dark reveal, the window from x -0.15 on */}
    <Bx p={[-1.9, 1.8, WIN_Z - 0.06]} s={[4.2, 3.6, 0.12]} m={m.panel} />
    <Bx p={[0.24, 1.8, WIN_Z + 0.08]} s={[0.1, 3.6, 0.3]} m={m.panel} />
    {/* left side wall, angled toward the camera */}
    <Bx p={[-3.55, 1.8, -0.4]} s={[0.12, 3.6, 4.2]} m={m.panel} />
    {/* window mullions (floor to ceiling), sill and head */}
    {[0.3, 1.9, 3.5, 5.1].map((x) => <Bx key={x} p={[x, 1.8, WIN_Z]} s={[0.07, 3.6, 0.1]} m={m.mullion} />)}
    <Bx p={[2.7, 0.08, WIN_Z]} s={[5, 0.16, 0.16]} m={m.mullion} /><Bx p={[2.7, 3.55, WIN_Z]} s={[5, 0.14, 0.16]} m={m.mullion} />
    {/* framed photos stacked on the panel */}
    {photoY.map((y, i) => <group key={i} position={[0.045, y, WIN_Z + 0.03]}>
      <Bx p={[0, 0, 0]} s={[0.31, 0.46, 0.04]} m={m.frame} />
      <mesh position={[0, 0, 0.022]}><planeGeometry args={[0.26, 0.4]} /><primitive object={m.photos[i % 4]} attach="material" /></mesh></group>)}
    {/* desk: green leather top inside a wood + brass border, wood front with drawers on the left, brass nameplate */}
    <Bx p={[(DX0 + DX1) / 2, DY - 0.03, dz]} s={[DX1 - DX0, 0.06, DZ0 - DZ1]} m={m.desk} />
    <mesh position={[(DX0 + DX1) / 2, DY + 0.002, dz]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[DX1 - DX0 - 0.16, DZ0 - DZ1 - 0.16]} /><primitive object={m.leather} attach="material" /></mesh>
    <Bx p={[(DX0 + DX1) / 2, DY - 0.005, DZ0 - 0.01]} s={[DX1 - DX0 + 0.02, 0.02, 0.025]} m={m.brass} />
    {/* desk front (fitted on RC f972): a drawer pedestal on the left (x -1.4..-0.05, handles at -0.38), a dark gap, then a recessed wood panel with the nameplate */}
    <Bx p={[(DX0 - 0.05) / 2, (DY - 0.06) / 2, DZ0 - 0.04]} s={[-0.05 - DX0, DY - 0.06, 0.06]} m={m.desk} />
    <Bx p={[(0.0 + DX1) / 2, (DY - 0.06) / 2, DZ0 - 0.1]} s={[DX1, DY - 0.06, 0.06]} m={m.desk} />
    <Bx p={[-0.025, (DY - 0.06) / 2, DZ0 - 0.12]} s={[0.05, DY - 0.06, 0.06]} m={m.black} />
    <Bx p={[(DX0 + DX1) / 2, DY - 0.1, DZ0 - 0.005]} s={[DX1 - DX0, 0.025, 0.02]} m={m.brass} />
    {[0.6, 0.38, 0.16].map((y) => <React.Fragment key={y}><Bx p={[-0.38, y, DZ0 + 0.0]} s={[0.64, 0.2, 0.02]} m={m.desk} /><Bx p={[-0.38, y + 0.03, DZ0 + 0.015]} s={[0.17, 0.018, 0.02]} m={m.brass} />
      <Bx p={[-0.38, y - 0.105, DZ0 + 0.012]} s={[0.66, 0.01, 0.01]} m={m.black} /></React.Fragment>)}
    <mesh position={[0.39, 0.42, DZ0 - 0.068]}><planeGeometry args={[0.5, 0.12]} /><primitive object={m.name} attach="material" /></mesh>
    <Bx p={[DX0 + 0.02, (DY - 0.06) / 2, dz]} s={[0.04, DY - 0.06, DZ0 - DZ1]} m={m.desk} /><Bx p={[DX1 - 0.02, (DY - 0.06) / 2, dz]} s={[0.04, DY - 0.06, DZ0 - DZ1]} m={m.desk} />
    {/* the sign: yellow plaque leaning back, a flip number block on top */}
    <group position={[0.12, DY, -0.37]} rotation={[0, 0.04, 0]}>
      <Bx p={[0, 0.025, -0.01]} s={[0.29, 0.05, 0.12]} m={m.desk} />
      <mesh position={[0, 0.11, 0]} rotation={[-0.12, 0, 0]} castShadow><boxGeometry args={[0.25, 0.115, 0.03]} /><primitive object={m.plaque} attach="material" /></mesh>
      <Bx p={[-0.02, 0.23, -0.04]} s={[0.15, 0.13, 0.05]} m={m.paper} />
      <mesh position={[-0.02, 0.23, -0.014]}><planeGeometry args={[0.14, 0.12]} /><primitive object={t >= FLIP_T ? m.flip0 : m.flip2} attach="material" /></mesh>
    </group>
    {/* black desk phone (base, the handset is in the agent's hand), paper stack, spring, pen */}
    <group position={[0.7, DY, -0.42]} rotation={[0, -0.08, 0]}>
      <Bx p={[0, 0.035, 0]} s={[0.24, 0.07, 0.17]} m={m.black} /><Bx p={[0.02, 0.075, -0.03]} s={[0.2, 0.03, 0.09]} m={m.black} /></group>
    <Bx p={[-0.42, DY + 0.025, -0.05]} s={[0.26, 0.05, 0.2]} m={m.paper} r={[0, 0.12, 0]} />
    <mesh position={[-0.62, DY + 0.09, -0.3]} castShadow><cylinderGeometry args={[0.035, 0.035, 0.18, 10, 1, true]} /><primitive object={m.spring} attach="material" /></mesh>
    <Bx p={[0.5, DY + 0.008, 0.0]} s={[0.24, 0.012, 0.012]} m={m.black} r={[0, -0.03, 0]} />
    {/* banker's lamp at the right end */}
    <group position={[1.45, DY, -0.5]}><Bx p={[0, 0.02, 0]} s={[0.18, 0.04, 0.12]} m={m.brass} /><Bx p={[0, 0.2, 0]} s={[0.02, 0.36, 0.02]} m={m.brass} />
      <mesh position={[0, 0.38, 0.03]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.07, 0.09, 0.34, 16, 1, false, 0, Math.PI]} /><primitive object={m.lampGreen} attach="material" /></mesh></group>
    {/* the handset at his ear, its coiled cord down to the base */}
    <group position={HANDSET} rotation={[0, 0, 0.2]} visible={t >= 33.95}>
      <Bx p={[0.02, 0, 0]} s={[0.07, 0.34, 0.07]} m={m.black} /><Bx p={[-0.03, 0.16, 0]} s={[0.09, 0.09, 0.1]} m={m.black} /><Bx p={[-0.03, -0.16, 0]} s={[0.09, 0.09, 0.1]} m={m.black} /></group>
    {/* the high-backed black leather chair behind the agent */}
    <group position={[ax + 0.05, 0, az - 0.18]}>
      <Bx p={[0, 0.46, 0.12]} s={[0.72, 0.12, 0.62]} m={m.chair} />
      <mesh position={[0, 0.75, -0.28]} castShadow receiveShadow><capsuleGeometry args={[0.26, 0.6, 6, 16]} /><primitive object={m.chair} attach="material" /></mesh>
      {[-0.38, 0.38].map((x) => <Bx key={x} p={[x, 0.68, 0.1]} s={[0.1, 0.1, 0.55]} m={m.chair} />)}
      <Bx p={[0, 0.22, 0.1]} s={[0.08, 0.4, 0.08]} m={m.black} /></group>
    {/* downtown outside (fitted on RC f972 / f1030): the deco tower ~10 deg right of straight out, the teal glass tower nearer and further right, grey slabs in the haze */}
    <Deco m={m} x={13.9} z={-120} w={12} yTop={18.5} />
    <Bx p={[16.9, -50, -90]} s={[4.6, 140, 4.6]} m={m.teal} cast={false} />
    <Bx p={[48, -70, -190]} s={[14, 150, 14]} m={m.grey} cast={false} />
    <Bx p={[2, -95, -200]} s={[16, 150, 14]} m={m.grey} cast={false} />
    <Bx p={[-14, -100, -170]} s={[12, 150, 12]} m={m.grey} cast={false} />
  </>;
};
