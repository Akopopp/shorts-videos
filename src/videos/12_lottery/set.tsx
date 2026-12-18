// 12_lottery set: the syndicate's PRINT ROOM (brick loft, west windows at golden hour, hanging lamps, print tables with printers,
// a mountain of slip bundles, shelves of boxes, posters, the COMBO wall with the counter) + the DUSK STREET with the jackpot billboard
// at x = 100. Everything is a pure function of the frame f. Built for the RC look: a full, lived-in toy world with real light.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {LOOK_LIGHT, type Tod} from '../../engine/look/look';
import type {Stage} from './stage';
import {shotAt} from '../../engine/core/clock';
import {LAMP_SPOTS, STORE_LIGHTS_P, NIGHT, STORE} from './look';
import * as TX from './tex';
import {setCharShade, setCharShadow, setInkSide, setFaceK} from '../../engine/chars/rig';
import {FACE_U} from '../../engine/chars/faceLight';
/** RC look, applied once at render time (module cycles forbid doing it at import): captions = white bold + black outline, NO yellow
 *  highlight, lowercase as spoken, smaller, ~68 % down (measured on real RC frames); grade = almost no vignette */
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const LAMP_GLOWS: [number, number, number][] = [];
export const SHAFTS: [number, number][] = [];
export const STORE_LIGHTS = false;
export const SHADOW_BOX: [number, number, number, number] = [-110, 110, -40, 8];
export const DOF_SCALE = 1;

const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.75, metalness: 0, ...o});

export type Mats = ReturnType<typeof makeMats>;
function makeMats() {
  const slips = [0, 1, 2, 3, 4, 5].map((i) => std({map: TX.slipTex(i), side: THREE.DoubleSide, roughness: 0.85}));
  const combos = Array.from({length: 10}, (_, i) => std({map: TX.comboTex(i + 1), roughness: 0.8}));
  return {
    brickBack: std({map: TX.paintWallTex([4, 1]), roughness: 0.9}), brickSide: std({map: TX.brickTex([4.6, 1.6]), roughness: 0.9}),
    floor: std({map: TX.carpetTex([8, 8]), roughness: 0.95}), cityD: new THREE.MeshBasicMaterial({map: TX.cityTex(false), toneMapped: true}), cityN: new THREE.MeshBasicMaterial({map: TX.cityTex(true), toneMapped: true}), plaster: std({map: TX.plasterTex([2, 1]), roughness: 0.95}),
    beam: std({color: '#dfe4ea', roughness: 0.8}), ceil: std({color: '#f2f4f6', roughness: 0.9}),
    wood: std({color: '#8a5a32', roughness: 0.55}), woodDark: std({color: '#5a3820', roughness: 0.6}),
    metal: std({color: '#56606e', roughness: 0.35, metalness: 0.7}), metalDark: std({color: '#2a2f38', roughness: 0.4, metalness: 0.6}),
    printer: std({color: '#e9e3d6', roughness: 0.35}), printerDark: std({color: '#24262c', roughness: 0.5}),
    ledG: new THREE.MeshBasicMaterial({color: new THREE.Color(0.3, 2.2, 0.6), toneMapped: true}),
    ledR: new THREE.MeshBasicMaterial({color: new THREE.Color(2.4, 0.4, 0.3), toneMapped: true}),
    paper: std({color: '#f3ede0', roughness: 0.85}), bundleSide: std({map: TX.bundleSideTex(), roughness: 0.85}),
    box: std({map: TX.cardboardTex('SLIPS'), roughness: 0.85}), boxPlain: std({map: TX.cardboardTex(''), roughness: 0.85}),
    shade: std({color: '#2f6b66', roughness: 0.35, metalness: 0.4, side: THREE.DoubleSide}),
    bulb: new THREE.MeshBasicMaterial({color: new THREE.Color(2.6, 2.0, 1.2), toneMapped: true}),
    sky: new THREE.MeshBasicMaterial({map: TX.skyTex(), toneMapped: true, fog: false}),
    glass: new THREE.MeshBasicMaterial({color: '#ffe2b0', transparent: true, opacity: 0.12, depthWrite: false}),
    counter: new THREE.MeshBasicMaterial({map: TX.counterTex(), toneMapped: true}),
    poster1: std({map: TX.posterTex('odds')}), poster2: std({map: TX.posterTex('chart')}),
    cork: std({color: '#a8784a', roughness: 0.95}), chair: std({color: '#a8443a', roughness: 0.5}),
    mug: std({color: '#f4f2ec', roughness: 0.3}), plant: std({color: '#3f7a4a', roughness: 0.7}), pot: std({color: '#b8643a', roughness: 0.6}),
    glow: new THREE.MeshBasicMaterial({map: TX.glowTex(), color: '#ffcf8a', transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, fog: false}),
    ticketGlow: new THREE.MeshBasicMaterial({map: TX.glowTex(), color: '#ffd24a', transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending, fog: false}),
    slips, combos,
    // street
    asphalt: std({map: TX.asphaltTex([20, 20]), roughness: 0.8}), walk: std({color: '#b9b3a8', roughness: 0.9}), curb: std({color: '#9a948c', roughness: 0.9}),
    billboard: new THREE.MeshBasicMaterial({map: TX.billboardTex(), toneMapped: true}), bbFrame: std({color: '#2a2f38', roughness: 0.4, metalness: 0.6}),
    bldA: std({map: TX.windowsTex(), roughness: 0.8}), bldB: std({color: '#8a6a6a', roughness: 0.85}), bldC: std({color: '#6a5a78', roughness: 0.85}),
    lampHead: new THREE.MeshBasicMaterial({color: new THREE.Color(2.4, 1.8, 1.0), toneMapped: true}),
    duskSky: new THREE.MeshBasicMaterial({map: TX.duskTex(), toneMapped: true, fog: false, side: THREE.BackSide}),
    // v2: store, TV, night, cheques, shutter
    tile: std({map: TX.tileTex([5, 5]), roughness: 0.4}), storeWall: std({color: '#f2c94c', roughness: 0.9}), storeCeil: std({color: '#e8e4da', roughness: 0.9}),
    shelves: [0, 1, 2, 3].map((i) => std({map: TX.shelfTex(i + 1), roughness: 0.6})), shelfBody: std({color: '#7a828c', roughness: 0.5, metalness: 0.3}),
    storeSign: new THREE.MeshBasicMaterial({map: TX.storeSignTex(), toneMapped: true}), lottoSign: new THREE.MeshBasicMaterial({map: TX.lottoSignTex(), toneMapped: true}),
    counterFront: std({color: '#2f6a4a', roughness: 0.5}), counterTop: std({color: '#d8cfc0', roughness: 0.3}), terminal: new THREE.MeshBasicMaterial({map: TX.terminalTex(), toneMapped: true}),
    panel: new THREE.MeshBasicMaterial({color: new THREE.Color(2.2, 2.3, 2.5), toneMapped: true}), glassCase: new THREE.MeshStandardMaterial({color: '#cfe6f0', transparent: true, opacity: 0.25, roughness: 0.1, depthWrite: false}),
    tv: new THREE.MeshBasicMaterial({map: TX.tvTex(), toneMapped: true}), tvGlow: new THREE.MeshBasicMaterial({map: TX.glowTex(), color: '#5a8cff', transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending, fog: false}),
    nightSky: new THREE.MeshBasicMaterial({map: TX.nightSkyTex(), toneMapped: true, fog: false}), winSlip: std({map: TX.winSlipTex(), side: THREE.DoubleSide, roughness: 0.8}),
    cheques: Array.from({length: 14}, (_, i) => std({map: TX.chequeTex(i + 1), roughness: 0.6})), news: std({map: TX.newsTex(), side: THREE.DoubleSide, roughness: 0.9}),
    shutter: std({map: TX.shutterTex(), roughness: 0.5, metalness: 0.5}), closed: std({map: TX.closedSignTex(), roughness: 0.8}), facade: std({color: '#b8705a', roughness: 0.85}),
    dark: std({color: '#14161c', roughness: 0.9}), ink: new THREE.MeshBasicMaterial({color: '#ffffff', toneMapped: false}),
  };
}
export const useSetData = () => useMemo(makeMats, []);

const box = new THREE.BoxGeometry(1, 1, 1), plane = new THREE.PlaneGeometry(1, 1), cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 20);
const cone = new THREE.CylinderGeometry(0.08, 0.34, 0.3, 24, 1, true), sphere = new THREE.SphereGeometry(0.5, 16, 12);
type B = {p: [number, number, number]; s: [number, number, number]; m: THREE.Material; r?: [number, number, number]; cast?: boolean};
const Box: React.FC<B> = ({p, s, m, r, cast = true}) => <mesh geometry={box} material={m} position={p} scale={s} rotation={r ?? [0, 0, 0]} castShadow={cast} receiveShadow />;
const Pl: React.FC<{p: [number, number, number]; s: [number, number]; m: THREE.Material; r?: [number, number, number]; cast?: boolean}> = ({p, s, m, r, cast}) =>
  <mesh geometry={plane} material={m} position={p} scale={[s[0], s[1], 1]} rotation={r ?? [0, 0, 0]} castShadow={!!cast} receiveShadow />;

/** a bundle of slips: paper block + top slip */
const Bundle: React.FC<{d: Mats; p: [number, number, number]; ry: number; seed: number}> = ({d, p, ry, seed}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <mesh geometry={box} material={[d.bundleSide, d.bundleSide, d.paper, d.paper, d.bundleSide, d.bundleSide]} position={[0, 0.06, 0]} scale={[0.22, 0.12, 0.36]} castShadow receiveShadow />
    <Pl p={[0, 0.1205, 0]} s={[0.21, 0.35]} m={d.slips[seed % d.slips.length]} r={[-Math.PI / 2, 0, 0]} />
  </group>);

/** a desktop ticket printer (2 ft): body, lid, slot, tray, LEDs, a pile of printed slips */
const Printer: React.FC<{d: Mats; p: [number, number, number]; ry?: number; f: number; seed: number}> = ({d, p, ry = 0, f, seed}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, 0.14, 0]} s={[0.56, 0.28, 0.44]} m={d.printer} />
    <Box p={[0, 0.3, -0.04]} s={[0.46, 0.05, 0.32]} m={d.printerDark} />
    <Box p={[0, 0.19, 0.225]} s={[0.4, 0.03, 0.02]} m={d.printerDark} />
    <Box p={[0.2, 0.08, 0.222]} s={[0.04, 0.02, 0.01]} m={(Math.floor(f / 6 + seed) % 2) ? d.ledG : d.ledR} cast={false} />
    <Box p={[0.14, 0.08, 0.222]} s={[0.04, 0.02, 0.01]} m={d.ledG} cast={false} />
    <Box p={[0, 0.04, 0.36]} s={[0.36, 0.015, 0.26]} m={d.printerDark} r={[-0.12, 0, 0]} />
    {[0, 1, 2, 3, 4].map((i) => <Pl key={i} p={[(hash(seed * 7 + i) - 0.5) * 0.08, 0.06 + i * 0.004, 0.36 + (hash(seed + i) - 0.5) * 0.06]} s={[0.12, 0.2]}
      m={d.slips[(seed + i) % d.slips.length]} r={[-Math.PI / 2 - 0.12, 0, (hash(seed * 3 + i) - 0.5) * 0.6]} />)}
  </group>);

const Table: React.FC<{d: Mats; p: [number, number, number]; w: number; dz?: number; h?: number}> = ({d, p, w, dz = 0.8, h = 0.82}) => (
  <group position={p}>
    <Box p={[0, h - 0.03, 0]} s={[w, 0.06, dz]} m={d.wood} />
    {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <Box key={sx + '_' + sz} p={[sx * (w / 2 - 0.06), (h - 0.06) / 2, sz * (dz / 2 - 0.06)]} s={[0.06, h - 0.06, 0.06]} m={d.woodDark} />))}
    <Box p={[0, 0.22, 0]} s={[w - 0.2, 0.03, dz - 0.15]} m={d.woodDark} />
  </group>);

const Lamp: React.FC<{d: Mats; p: [number, number, number]; f: number; i: number}> = ({d, p, f, i}) => {
  const sw = Math.sin(f * 0.07 + i) * 0.03;
  return (<group position={[p[0], 3.6, p[2]]} rotation={[sw, 0, sw * 0.6]}>
    <Box p={[0, -(3.6 - p[1]) / 2, 0]} s={[0.012, 3.6 - p[1], 0.012]} m={d.metalDark} cast={false} />
    <mesh geometry={cone} material={d.shade} position={[0, p[1] - 3.6, 0]} castShadow />
    <mesh geometry={sphere} material={d.bulb} position={[0, p[1] - 3.6 - 0.1, 0]} scale={0.11} />
    <mesh geometry={plane} material={d.glow} position={[0, p[1] - 3.6 - 0.12, 0]} scale={0.9} rotation={[0, 0, 0]} />
  </group>);
};

/** the paper mountain: rings of bundles stacked into a hill + boxes around its foot */
const Mountain: React.FC<{d: Mats; c: [number, number, number]; r: number; seed: number}> = ({d, c, r, seed}) => {
  const items = useMemo(() => {
    const out: {p: [number, number, number]; ry: number; s: number}[] = [];
    let k = 0;
    for (let layer = 0; layer < 9; layer++) {
      const rad = r * (1 - layer / 9.5), n = Math.max(1, Math.round(rad * 9));
      for (let i = 0; i < n; i++) { k++; const a = (i / n) * Math.PI * 2 + hash(seed + k) * 0.5, rr = rad * Math.sqrt(0.25 + 0.75 * hash(seed * 3 + k));
        out.push({p: [c[0] + Math.cos(a) * rr, layer * 0.121, c[2] + Math.sin(a) * rr * 0.8], ry: hash(seed * 5 + k) * 3, s: (seed + k) % 6}); }
    }
    return out;
  }, [c[0], c[2], r, seed]);
  return <>{items.map((b, i) => <Bundle key={i} d={d} p={b.p} ry={b.ry} seed={b.s} />)}</>;
};

/** RC hook: slips shooting out of a printer slot at the lens (s1) / drifting in the air (s2, s4) */
const FlyingSlips: React.FC<{d: Mats; from: [number, number, number]; dir: [number, number, number]; f0: number; f: number; n: number; seed: number; speed?: number}> = ({d, from, dir, f0, f, n, seed, speed = 1}) => {
  const out: JSX.Element[] = [];
  for (let i = 0; i < n; i++) {
    const t = (f - f0) / 30 - i * 0.09; if (t < 0) continue;
    const sp = (1.4 + hash(seed + i) * 1.2) * speed, s = hash(seed * 3 + i) - 0.5, u = hash(seed * 7 + i) - 0.5;
    const x = from[0] + (dir[0] + s * 0.5) * sp * t, y = from[1] + (dir[1] + u * 0.4) * sp * t + 0.25 * t - 1.2 * t * t * 0.4, z = from[2] + dir[2] * sp * t;
    out.push(<mesh key={i} geometry={plane} material={d.slips[(seed + i) % d.slips.length]} position={[x, y, z]}
      rotation={[-0.9 + t * (2 + s * 3), t * (1.5 + u * 4), s * 2 + t * u * 6]} scale={[0.12, 0.2, 1]} castShadow />);
  }
  return <>{out}</>;
};
const Floaters: React.FC<{d: Mats; c: [number, number, number]; spread: [number, number, number]; f: number; n: number; seed: number}> = ({d, c, spread, f, n, seed}) => (<>
  {Array.from({length: n}, (_, i) => { const t = f / 30;
    const x = c[0] + (hash(seed + i) - 0.5) * spread[0] + Math.sin(t * 1.3 + i) * 0.12, y = c[1] + ((hash(seed * 2 + i) + 0.06 * -t) % 1 + 1) % 1 * spread[1],
      z = c[2] + (hash(seed * 3 + i) - 0.5) * spread[2];
    return <mesh key={i} geometry={plane} material={d.slips[(seed + i) % d.slips.length]} position={[x, y, z]} rotation={[t * (0.7 + hash(i)), t * 1.1 + i, Math.sin(t + i)]} scale={[0.12, 0.2, 1]} castShadow />; })}
</>);

/** west windows: openings in the left wall with the golden sky behind + mullions */
const Windows: React.FC<{d: Mats; night?: boolean}> = ({d, night}) => (<>
  {[-4.2, -1.2, 1.8].map((z, i) => <group key={i}>
    <Pl p={[-6.4, 2.0, z]} s={[2.0, 2.2]} m={night ? d.nightSky : d.sky} r={[0, Math.PI / 2, 0]} />
    {[-0.5, 0, 0.5].map((dz, j) => <Box key={'v' + j} p={[-5.98, 2.0, z + dz * 1.9]} s={[0.06, 2.2, 0.05]} m={d.metalDark} cast={false} />)}
    {[0.95, 2.0, 3.05].map((y, j) => <Box key={'h' + j} p={[-5.98, y, z]} s={[0.06, 0.05, 2.0]} m={d.metalDark} cast={false} />)}
  </group>)}
</>);

const Room: React.FC<{d: Mats; f: number; night?: boolean}> = ({d, f, night}) => {
  const W = 6, Z0 = -6.5, Z1 = 5.5, H = 3.6;
  // left wall with three window holes (z -5.2..-3.2, -2.2..-0.2, 0.8..2.8; y 0.9..3.1)
  const holes = [[-5.2, -3.2], [-2.2, -0.2], [0.8, 2.8]];
  const leftPieces: [number, number][] = []; let zz = Z0;
  for (const [a, b] of holes) { leftPieces.push([zz, a]); zz = b; } leftPieces.push([zz, Z1]);
  return (<>
    <Pl p={[0, 0, (Z0 + Z1) / 2]} s={[2 * W, Z1 - Z0]} m={d.floor} r={[-Math.PI / 2, 0, 0]} />
    <Pl p={[0, H, (Z0 + Z1) / 2]} s={[2 * W, Z1 - Z0]} m={d.ceil} r={[Math.PI / 2, 0, 0]} />
    {[-4, -1.5, 1, 3.5].map((z, i) => <Box key={'beam' + i} p={[0, H - 0.12, z]} s={[2 * W, 0.24, 0.22]} m={d.beam} />)}
    <Box p={[0, H / 2, Z0 - 0.15]} s={[2 * W, H, 0.3]} m={d.brickBack} />
    <Box p={[0, H / 2, Z1 + 0.15]} s={[2 * W, H, 0.3]} m={d.plaster} />
    <Box p={[W + 0.15, H / 2, (Z0 + Z1) / 2]} s={[0.3, H, Z1 - Z0]} m={d.brickSide} />
    {leftPieces.map(([a, b], i) => <Box key={'lw' + i} p={[-W - 0.15, H / 2, (a + b) / 2]} s={[0.3, H, b - a]} m={d.brickSide} />)}
    {holes.map(([a, b], i) => <group key={'lh' + i}><Box p={[-W - 0.15, 0.45, (a + b) / 2]} s={[0.3, 0.9, b - a]} m={d.brickSide} /><Box p={[-W - 0.15, 3.35, (a + b) / 2]} s={[0.3, 0.5, b - a]} m={d.brickSide} /></group>)}
    <Windows d={d} night={night} />
    {/* skirting */}
    <Box p={[0, 0.06, Z0 + 0.02]} s={[2 * W, 0.12, 0.04]} m={d.woodDark} />
    {LAMP_SPOTS.map((p, i) => (!night || i === 3) && <Lamp key={i} d={d} p={p} f={f} i={i} />)}
  </>);
};

/** back wall: three print tables (6 printers), shelves of boxes, posters, a clock */
const PrintLine: React.FC<{d: Mats; f: number; night?: boolean}> = ({d, f, night}) => (<>
  <Table d={d} p={[-2.4, 0, -3.7]} w={2.4} />
  <Table d={d} p={[0.6, 0, -3.9]} w={2.4} />
  <Table d={d} p={[3.6, 0, -3.6]} w={2.0} />
  {[[-3.0, -3.7], [-1.8, -3.7], [0.0, -3.9], [1.2, -3.9], [3.2, -3.6], [4.1, -3.6]].map(([x, z], i) => <Printer key={i} d={d} p={[x, 0.82, z]} ry={0} f={f} seed={i + 1} />)}
  {[-2.6, 0.9, 3.4].map((x, i) => (!night || i !== 1) && <Bundle key={'tb' + i} d={d} p={[x, 0.82, -3.55 - (i === 1 ? 0.2 : 0)]} ry={0.4 + i} seed={i} />)}
  <mesh geometry={cyl} material={d.mug} position={[-1.3, 0.88, -3.5]} scale={[0.09, 0.11, 0.09]} castShadow />
  {/* shelves */}
  {[-4.6, -1.0, 2.6].map((x, s) => <group key={'sh' + s}>
    {[0.5, 1.35, 2.2, 3.0].map((y, j) => <Box key={j} p={[x, y, -6.15]} s={[2.4, 0.05, 0.6]} m={d.metal} />)}
    {[-1.15, 1.15].map((dx, j) => <Box key={'post' + j} p={[x + dx, 1.6, -6.15]} s={[0.05, 3.2, 0.05]} m={d.metalDark} />)}
    {[0.5, 1.35, 2.2].flatMap((y, j) => [0, 1, 2, 3].map((k) => hash(s * 40 + j * 7 + k) < 0.85 &&
      <Box key={j + '_' + k} p={[x - 0.85 + k * 0.56, y + 0.025 + 0.22, -6.12]} s={[0.48, 0.44, 0.45]} m={hash(s + j + k) > 0.5 ? d.box : d.boxPlain} r={[0, (hash(k + j) - 0.5) * 0.2, 0]} />))}
  </group>)}
  <Pl p={[-3.0, 2.6, -6.28]} s={[0.8, 1.0]} m={d.poster1} />
  <Pl p={[4.9, 2.4, -6.28]} s={[0.8, 1.0]} m={d.poster2} />
</>);

/** front side (behind the camera in most shots, seen in s3): plaster wall, door, cork board, boxes, a plant */
const FrontSide: React.FC<{d: Mats}> = ({d}) => (<>
  <Box p={[-2.6, 1.05, 5.38]} s={[1.1, 2.1, 0.06]} m={d.woodDark} />
  <Box p={[-2.2, 1.0, 5.33]} s={[0.08, 0.08, 0.06]} m={d.metal} />
  <Box p={[1.2, 1.7, 5.4]} s={[2.2, 1.2, 0.04]} m={d.cork} />
  {Array.from({length: 9}, (_, i) => <Pl key={i} p={[0.35 + (i % 5) * 0.42, 1.95 - Math.floor(i / 5) * 0.5, 5.37]} s={[0.24, 0.38]} m={d.slips[i % 6]} r={[0, Math.PI, (hash(i) - 0.5) * 0.3]} />)}
  {[[3.6, 4.7], [4.3, 4.9], [3.9, 4.8]].map(([x, z], i) => <Box key={i} p={[x, 0.25 + (i === 2 ? 0.5 : 0), z]} s={[0.55, 0.5, 0.5]} m={d.box} r={[0, hash(i) * 0.4, 0]} />)}
  <mesh geometry={cyl} material={d.pot} position={[-4.8, 0.2, 4.8]} scale={[0.4, 0.4, 0.4]} castShadow />
  <mesh geometry={sphere} material={d.plant} position={[-4.8, 0.75, 4.8]} scale={[0.8, 0.9, 0.8]} castShadow />
  <Table d={d} p={[-0.8, 0, 4.4]} w={1.6} dz={0.7} />
  {[0, 1, 2].map((i) => <Bundle key={'fb' + i} d={d} p={[-1.3 + i * 0.45, 0.82, 4.4]} ry={i * 0.7} seed={i + 2} />)}
</>);

/** right wall: the COMBO wall (rows of ticked cards) and the hanging counter */
const ComboWall: React.FC<{d: Mats}> = ({d}) => (<>
  <Box p={[5.97, 1.55, -2.2]} s={[0.04, 2.7, 6.6]} m={d.cork} />
  {Array.from({length: 8 * 17}, (_, i) => { const r = Math.floor(i / 17), c = i % 17;
    return <Pl key={i} p={[5.93, 0.42 + r * 0.32, -5.3 + c * 0.38]} s={[0.34, 0.24]} m={d.combos[(i * 7) % d.combos.length]} r={[0, -Math.PI / 2, (hash(i) - 0.5) * 0.08]} />; })}
  <group position={[5.6, 3.05, -2.2]} rotation={[0, -Math.PI / 2, 0]}>
    <Box p={[0, 0, -0.04]} s={[2.3, 0.75, 0.06]} m={d.metalDark} />
    <Pl p={[0, 0, 0.0]} s={[2.2, 0.69]} m={d.counter} />
    {[-0.9, 0.9].map((x, i) => <Box key={i} p={[x, 0.5, -0.04]} s={[0.012, 0.3, 0.012]} m={d.metalDark} cast={false} />)}
  </group>
  <Box p={[4.9, 0.35, 0.6]} s={[0.6, 0.7, 0.6]} m={d.box} />
  <Box p={[5.2, 0.25, 1.3]} s={[0.5, 0.5, 0.5]} m={d.boxPlain} r={[0, 0.3, 0]} />
</>);

const Chair: React.FC<{d: Mats; p: [number, number, number]; ry: number}> = ({d, p, ry}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, 0.46, 0]} s={[0.44, 0.06, 0.42]} m={d.chair} />
    <Box p={[0, 0.78, -0.19]} s={[0.44, 0.5, 0.05]} m={d.chair} />
    {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <Box key={sx + '' + sz} p={[sx * 0.18, 0.22, sz * 0.17]} s={[0.04, 0.44, 0.04]} m={d.metalDark} />))}
  </group>);

/** the dusk street around (100, 0, -20): road, sidewalks, the jackpot billboard on poles, buildings with lit windows, street lamps */
const Street: React.FC<{d: Mats}> = ({d}) => (<group>
  <mesh geometry={sphere} material={d.duskSky} position={[100, 0, -20]} scale={300} />
  <Pl p={[100, 0, -20]} s={[120, 120]} m={d.asphalt} r={[-Math.PI / 2, 0, 0]} />
  <Box p={[100, 0.07, -9.5]} s={[60, 0.14, 3.2]} m={d.walk} />
  <Box p={[100, 0.07, -19.5]} s={[60, 0.14, 3]} m={d.walk} />
  {Array.from({length: 7}, (_, i) => <Box key={'dash' + i} p={[88 + i * 4, 0.005, -14.5]} s={[1.6, 0.01, 0.14]} m={d.paper} cast={false} />)}
  <group position={[100, 0, -27]}>
    <Box p={[-2.6, 3.2, -0.3]} s={[0.4, 6.4, 0.4]} m={d.bbFrame} />
    <Box p={[2.6, 3.2, -0.3]} s={[0.4, 6.4, 0.4]} m={d.bbFrame} />
    <Box p={[0, 8.6, -0.25]} s={[10.6, 5.6, 0.3]} m={d.bbFrame} />
    <Pl p={[0, 8.6, -0.09]} s={[10.2, 5.1]} m={d.billboard} />
    <Box p={[0, 5.6, 0.4]} s={[10, 0.08, 0.9]} m={d.metal} />
    {[-4, -1.3, 1.3, 4].map((x, i) => <group key={i}><Box p={[x, 5.75, 0.9]} s={[0.4, 0.14, 0.24]} m={d.bbFrame} /><mesh geometry={plane} material={d.glow} position={[x, 5.9, 1.0]} scale={1.4} /></group>)}
  </group>
  {[[-14, 9, 18, 'A'], [-7, 7, 12, 'B'], [8, 8, 14, 'C'], [15, 10, 20, 'A'], [-20, 8, 10, 'C'], [22, 7, 13, 'B']].map(([x, w, h, k], i) =>
    <Box key={'bld' + i} p={[100 + (x as number) * 1.2, (h as number) / 2, -36 - (i % 2) * 4]} s={[w as number, h as number, 6]} m={k === 'A' ? d.bldA : k === 'B' ? d.bldB : d.bldC} />)}
  {[[-9, 7, 11], [-3.5, 6, 15], [3, 7, 12], [9, 6, 16]].map(([x, w, h], i) => <Box key={'bb' + i} p={[100 + x, h / 2, -42]} s={[w, h, 6]} m={i % 2 ? d.bldA : d.bldC} />)}
  {[-8, 8].map((x, i) => <group key={'sl' + i} position={[100 + x, 0, -10.6]}>
    <Box p={[0, 2.4, 0]} s={[0.14, 4.8, 0.14]} m={d.metalDark} />
    <Box p={[0, 4.8, 0.4]} s={[0.12, 0.1, 0.9]} m={d.metalDark} />
    <Box p={[0, 4.72, 0.8]} s={[0.36, 0.08, 0.24]} m={d.lampHead} cast={false} />
    <mesh geometry={plane} material={d.glow} position={[0, 4.6, 0.85]} scale={2.0} />
    <pointLight position={[0, 4.4, 0.8]} intensity={14} distance={12} decay={1.6} color={'#fff4e6'} />
  </group>)}
  <pointLight position={[100, 7.5, -24]} intensity={40} distance={14} decay={1.4} color={'#ffe9b8'} />
</group>);

/** the QUIK STOP store at x = -100: tiled floor, shelf walls, counter with the lotto terminal, scratch-card case, register, signs */
const SO = -100;
const Store: React.FC<{d: Mats; f: number; shot: string}> = ({d, f, shot}) => (<group>
  <Pl p={[SO, 0, 0.4]} s={[7.4, 7]} m={d.tile} r={[-Math.PI / 2, 0, 0]} />
  <Box p={[SO, 1.55, -2.75]} s={[7.4, 3.1, 0.2]} m={d.storeWall} cast={false} />
  <Box p={[SO - 3.7, 1.55, 0.4]} s={[0.2, 3.1, 7]} m={d.storeWall} cast={false} />
  <Box p={[SO + 3.7, 1.55, 0.4]} s={[0.2, 3.1, 7]} m={d.storeWall} cast={false} />
  <Pl p={[SO, 3.1, 0.4]} s={[7.4, 7]} m={d.storeCeil} r={[Math.PI / 2, 0, 0]} />
  {STORE_LIGHTS_P.map((p, i) => <group key={'pl' + i}><Box p={[p[0], 3.06, p[2]]} s={[1.3, 0.05, 0.45]} m={d.panel} cast={false} />
    <pointLight position={[p[0], 2.75, p[2]]} intensity={7} distance={7.5} decay={1.4} color={'#eaf2ff'} /></group>)}
  {[-2.3, 0, 2.3].map((x, i) => <group key={'sh' + i}>
    <Box p={[SO + x, 1.15, -2.45]} s={[2.1, 2.3, 0.4]} m={d.shelfBody} cast={false} />
    <Pl p={[SO + x, 1.15, -2.24]} s={[2.0, 2.2]} m={d.shelves[i]} />
  </group>)}
  {[-1.0, 1.4].map((z, i) => <group key={'ss' + i}>
    <Pl p={[SO - 3.58, 1.15, z]} s={[2.2, 2.2]} m={d.shelves[(i + 3) % 4]} r={[0, Math.PI / 2, 0]} />
    <Pl p={[SO + 3.58, 1.15, z]} s={[2.2, 2.2]} m={d.shelves[(i + 1) % 4]} r={[0, -Math.PI / 2, 0]} />
  </group>)}
  <Pl p={[SO, 2.68, -2.62]} s={[2.6, 0.62]} m={d.storeSign} />
  <group position={[SO - 1.0, 2.35, -0.3]} rotation={[0, 0.0, 0.04 * Math.sin(f * 0.08)]}>
    <Box p={[0, 0.42, 0]} s={[0.01, 0.4, 0.01]} m={d.metalDark} cast={false} />
    <Pl p={[0, 0, 0]} s={[0.9, 0.45]} m={d.lottoSign} />
  </group>
  {/* counter */}
  <Box p={[SO, 0.5, -0.2]} s={[3.2, 1.0, 0.7]} m={d.counterFront} />
  <Box p={[SO, 1.015, -0.2]} s={[3.3, 0.03, 0.8]} m={d.counterTop} />
  <group position={[SO - 1.0, 1.03, -0.35]} rotation={[0, 0.25, 0]}>
    <Box p={[0, 0.06, 0]} s={[0.36, 0.12, 0.3]} m={d.printerDark} />
    <Box p={[0, 0.22, -0.08]} s={[0.34, 0.24, 0.04]} m={d.printerDark} r={[-0.3, 0, 0]} />
    <Pl p={[0, 0.225, -0.055]} s={[0.3, 0.2]} m={d.terminal} r={[-0.3, 0, 0]} />
  </group>
  <Box p={[SO + 1.35, 1.12, -0.32]} s={[0.4, 0.2, 0.34]} m={d.printerDark} />
  <Box p={[SO + 1.35, 1.27, -0.4]} s={[0.3, 0.14, 0.04]} m={d.ledG} cast={false} />
  <group position={[SO + 0.78, 1.03, -0.2]}>
    <mesh geometry={box} material={d.glassCase} position={[0, 0.14, 0]} scale={[0.7, 0.28, 0.5]} />
    {Array.from({length: 6}, (_, i) => <Pl key={i} p={[-0.27 + i * 0.108, 0.02, 0]} s={[0.09, 0.4]} m={d.slips[i % 6]} r={[-Math.PI / 2, 0, 0]} />)}
  </group>
  {/* candy rack in front of the counter */}
  <group position={[SO + 1.2, 0, 0.45]}>
    <Box p={[0, 0.45, 0]} s={[0.6, 0.9, 0.3]} m={d.shelfBody} />
    <Pl p={[0, 0.5, 0.16]} s={[0.58, 0.85]} m={d.shelves[2]} />
  </group>
  {shot !== 's9' && [0, 1].map((i) => <Bundle key={'cb' + i} d={d} p={[SO - 0.35 + i * 0.28, 1.03, -0.05]} ry={0.2 + i * 0.6} seed={i + 1} />)}
  {shot === 's18' && <>
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <Bundle key={'hb' + i} d={d} p={[SO - 0.6 + (i % 3) * 0.26, 1.03 + Math.floor(i / 3) * 0.12, -0.1 + (i % 2) * 0.05]} ry={i * 0.4} seed={i} />)}
    <Pl p={[SO + 0.05, 1.05, 0.05]} s={[0.42, 0.52]} m={d.news} r={[-Math.PI / 2 + 0.25, 0, 0.12]} cast />
  </>}
</group>);

/** s9: a fat stack of bundles slams on the counter: drop, squash, impact lines, slips flying off */
const Slam: React.FC<{d: Mats; f: number; lf: number}> = ({d, f, lf}) => {
  const hit = 7, dt = lf - hit, y = dt < 0 ? 0.012 * dt * dt : 0, sq = dt >= 0 ? 1 - 0.12 * Math.exp(-dt / 3) * Math.cos(dt * 0.9) : 1.06;
  const c: [number, number, number] = [SO - 0.2, 1.03 + y, -0.15];
  return (<group>
    <group position={c} scale={[1 + (1 - sq) * 0.6, sq, 1 + (1 - sq) * 0.6]}>
      {[0, 1, 2, 3, 4].map((i) => <Bundle key={i} d={d} p={[(hash(i) - 0.5) * 0.03, i * 0.12, (hash(i + 9) - 0.5) * 0.03]} ry={(hash(i * 3) - 0.5) * 0.3} seed={i} />)}
    </group>
    {dt >= 0 && dt < 12 && Array.from({length: 9}, (_, i) => { const a = -0.2 + (i / 8) * (Math.PI + 0.4), r0 = 0.32 + dt * 0.035, L = 0.14 * (1 - dt / 12);
      return <mesh key={'ln' + i} geometry={plane} material={d.ink} position={[c[0] + Math.cos(a) * r0, 1.06 + Math.sin(a) * r0 * 0.8, c[2] + 0.12]}
        rotation={[0, 0, a + Math.PI / 2]} scale={[0.012, L, 1]} />; })}
    {dt >= 0 && <FlyingSlips d={d} from={[c[0], 1.1, c[2]]} dir={[0.6, 0.5, 0.6]} f0={hit + (f - lf)} f={f} n={5} seed={11} speed={0.8} />}
    {dt >= 0 && <FlyingSlips d={d} from={[c[0], 1.1, c[2]]} dir={[-0.7, 0.45, 0.5]} f0={hit + (f - lf)} f={f} n={4} seed={17} speed={0.7} />}
  </group>);
};

/** s11 / s12: the QUIK STOP front on the far sidewalk, shutter rolling down, NO LOTTO sign, boxes of slips left outside */
const ShopFront: React.FC<{d: Mats; k: number}> = ({d, k}) => {
  const Z = -21.0, top = 2.7, low = top * (1 - k);
  return (<group>
    <Box p={[92.9, 2.1, Z - 0.3]} s={[1.8, 4.2, 0.6]} m={d.facade} />
    <Box p={[98.1, 2.1, Z - 0.3]} s={[2.2, 4.2, 0.6]} m={d.facade} />
    <Box p={[95.5, 3.45, Z - 0.3]} s={[3.4, 1.5, 0.6]} m={d.facade} />
    <Pl p={[95.5, 3.4, Z + 0.02]} s={[3.2, 0.8]} m={d.storeSign} />
    <Box p={[95.5, 1.35, Z - 1.4]} s={[3.4, 2.7, 0.2]} m={d.dark} cast={false} />
    <Pl p={[95.5, 1.35, Z - 1.25]} s={[3.0, 2.4]} m={d.shelves[1]} />
    <mesh geometry={plane} material={d.panel} position={[95.5, 2.6, Z - 0.8]} rotation={[Math.PI / 2, 0, 0]} scale={[2.4, 0.3, 1]} />
    <pointLight position={[95.5, 2.3, Z - 0.6]} intensity={6 * (1 - k)} distance={4} decay={1.5} color={'#eaf2ff'} />
    <Pl p={[95.5, low + (top - low) / 2, Z + 0.01]} s={[3.4, Math.max(0.01, top - low)]} m={d.shutter} />
    <Box p={[95.5, low, Z + 0.04]} s={[3.4, 0.08, 0.08]} m={d.metalDark} />
    <Pl p={[95.5, low + 0.45, Z + 0.06]} s={[1.0, 0.5]} m={d.closed} />
    {[[94.7, 0.14, -19.7, 0.1], [95.3, 0.14, -19.5, -0.2], [94.95, 0.64, -19.6, 0.3], [96.0, 0.14, -19.8, 0.15]].map(([x, y, z, r], i) =>
      <Box key={'bx' + i} p={[x, y + 0.25, z]} s={[0.55, 0.5, 0.5]} m={d.box} r={[0, r, 0]} />)}
    {[0, 1, 2, 3].map((i) => <Pl key={'gs' + i} p={[94.4 + i * 0.5, 0.145, -19.0 + hash(i) * 0.4]} s={[0.12, 0.2]} m={d.slips[i]} r={[-Math.PI / 2, 0, hash(i * 3) * 3]} />)}
  </group>);
};

/** s13: the TV on print table B, live draw */
const TV: React.FC<{d: Mats; f: number}> = ({d, f}) => (<group position={[0.6, 0.82, -3.92]}>
  <Box p={[0, 0.3, 0]} s={[0.66, 0.5, 0.32]} m={d.printerDark} />
  <Pl p={[0, 0.31, 0.162]} s={[0.58, 0.4]} m={d.tv} />
  <Box p={[0, 0.03, 0]} s={[0.3, 0.06, 0.2]} m={d.metalDark} />
  <mesh geometry={plane} material={d.tvGlow} position={[0, 0.31, 0.2]} scale={1.6 + 0.08 * Math.sin(f * 0.5)} />
  <pointLight position={[0, 0.35, 0.6]} intensity={5} distance={3.5} decay={1.5} color={'#6a96ff'} />
</group>);

/** s17: 13 framed jackpot cheques on the front wall + #14 going up */
const CHEQ: [number, number][] = [];
for (const y of [2.2, 1.7, 1.2]) for (const x of [-0.15, 0.65, 1.45, 2.25, 3.05]) CHEQ.push([x, y]);
const ChequeWall: React.FC<{d: Mats}> = ({d}) => {
  let n = 0;
  return (<>{CHEQ.map(([x, y], i) => { if (i === 4 || i === 14) return null; n++; const m = d.cheques[n - 1];
    return <group key={i} position={[x, y, 5.33]} rotation={[0, Math.PI, (hash(i) - 0.5) * 0.05]}><Box p={[0, 0, 0]} s={[0.66, 0.34, 0.025]} m={d.woodDark} /><Pl p={[0, 0, 0.014]} s={[0.64, 0.32]} m={m} /></group>; })}
    <group position={[3.05, 2.2, 5.31]} rotation={[0, Math.PI, 0.03]}><Box p={[0, 0, 0]} s={[0.66, 0.34, 0.025]} m={d.woodDark} /><Pl p={[0, 0, 0.014]} s={[0.64, 0.32]} m={d.cheques[13]} />
      <mesh geometry={plane} material={d.ticketGlow} position={[0, 0, 0.03]} scale={[1.1, 0.7, 1]} /></group>
    <pointLight position={[2.4, 1.9, 4.4]} intensity={3} distance={3} decay={1.5} color={'#ffd9a0'} />
  </>);
};

const DIGP: [number, number][] = [[0.85, -0.75], [2.55, -0.55], [1.55, 0.05]];
const DIGD: [number, number, number][] = [[-0.4, 1, 0.5], [0.5, 1, 0.4], [0.1, 1, 0.8]];
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({d, f, tod}) => {
  const s = shotAt(f), n = s.name, night = NIGHT.includes(n);
  // character light as 06_sun does it, from the scene's own sun / moon key, so face shade, side ink and cloth sheen all agree (his spec)
  const so = LOOK_LIGHT[tod].sunOff, key: [number, number, number] = [so[0], so[1], so[2]];
  setCharShade(() => ({lx: key[0], ly: key[1], lz: key[2]}));
  // his RC spec: outline thick on the shadow side, cloth that shines where the light hits, soft folds, RC-size mouth
  setInkSide({k: 0.016, limb: 0.45, vy: 0.5});
  setFaceK(1.0, 0.84);
  FACE_U.fBodyLit.value.set(0.7, 0.5); FACE_U.fBodyFold.value = 0.34; FACE_U.fBody.value.w = 0.32;
  setCharShadow(null);
  if (STORE.includes(n)) return <><Store d={d} f={f} shot={n} />{s.lf >= 48 && <Slam d={d} f={f} lf={s.lf - 48} />}</>;
  if (n === 's12') return <><Street d={d} /><ShopFront d={d} k={Math.min(1, Math.max(0, s.lf / 40))} /></>;
  return (<>
    <Room d={d} f={f} night={night} />
    <PrintLine d={d} f={f} night={night} />
    <FrontSide d={d} />
    <ComboWall d={d} />
    <Mountain d={d} c={[1.7, 0, -1.6]} r={1.35} seed={3} />
    <Mountain d={d} c={[-3.6, 0, -1.2]} r={0.9} seed={9} />
    <Chair d={d} p={[-1.2, 0, -2.9]} ry={0.4} />
    <Chair d={d} p={[2.2, 0, -2.8]} ry={-0.3} />
    {[[-4.6, 3.2], [3.0, 3.4], [-4.9, -5.2]].map(([x, z], i) => <group key={'stk' + i}>
      <Box p={[x, 0.3, z]} s={[0.6, 0.6, 0.6]} m={d.box} r={[0, i * 0.5, 0]} /><Box p={[x + 0.1, 0.85, z]} s={[0.5, 0.5, 0.5]} m={d.boxPlain} r={[0, i * 0.9, 0]} /></group>)}
        {n === 's2' && <Floaters d={d} c={[0.6, 0.6, -2.2]} spread={[4.0, 2.6, 1.8]} f={f} n={14} seed={21} />}
    {night && <TV d={d} f={f} />}
    {night && <pointLight position={[0.3, 2.6, 0.6]} intensity={9} distance={6} decay={1.5} color={'#ffc98a'} />}
    {night && <pointLight position={[-5.2, 2.2, -1.2]} intensity={10} distance={9} decay={1.3} color={'#7a9cff'} />}
    {n === 's14' && DIGP.map((q, i) => <FlyingSlips key={'dg' + i} d={d} from={[q[0], 0.9, q[1]]} dir={DIGD[i]} f0={f - s.lf + i * 5 - 14} f={f} n={8} seed={30 + i * 7} speed={0.8} />)}
    {n === 's16' && <Floaters d={d} c={[0, 0.2, 0.3]} spread={[3.6, 2.8, 2.0]} f={f} n={30} seed={41} />}
    {n === 's17' && <ChequeWall d={d} />}
  </>);
};

/** s7: the winning ticket glows in his hand (drawn after the characters) */
export const SetAfter: React.FC<P> = ({d, f, st, cam}) => {
  const s = shotAt(f), n = s.name, me = st.people[0]; if (!me) return null;
  const p = me.p, yaw = Math.atan2(cam.x - p[0], cam.z - p[2]), R = [Math.cos(yaw), -Math.sin(yaw)], F = [Math.sin(yaw), Math.cos(yaw)];
  const at = (rx: number, y: number, fz: number): [number, number, number] => [p[0] + R[0] * rx + F[0] * fz, y, p[2] + R[1] * rx + F[1] * fz];
  const pulse = 0.85 + 0.15 * Math.sin(f * 0.3);
  if (n === 's16' && s.lf < 38) {
    const q = at(0.1, 2.12, 0.12);
    return (<group position={q} rotation={[0, yaw, 0.1]}>
      <mesh geometry={plane} material={d.winSlip} scale={[0.2, 0.33, 1]} />
      <mesh geometry={plane} material={d.ticketGlow} position={[0, 0, -0.01]} scale={1.1 * pulse} />
      <pointLight intensity={2.5} distance={2.0} decay={1.5} color={'#ffd24a'} />
    </group>);
  }
  if (n === 's8' && s.lf < 48) return (<group position={[p[0] + 0.34, 0.86, p[2] + 0.06]}>
    {[0, 1, 2].map((i) => <Bundle key={i} d={d} p={[0, i * 0.12, 0]} ry={1.57 + (hash(i) - 0.5) * 0.3} seed={i + 3} />)}</group>);
  return null;
};
