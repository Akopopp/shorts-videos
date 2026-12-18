// RC WORLD KIT - SUNNY CITY STREET (measured on Rick Clips "The Spike Effect", 28.0-30.6 s): a teal-painted brick building with cream
// trim and tall dark windows on a pale tile sidewalk, a kerb, asphalt, red-brick blocks across the street, a clear saturated sky.
// One ground-floor window is OPEN (a dark room behind it) with a black iron railing in front: the official leans in it.
//   const m = useStreetMats();  <StreetSet m={m} f={f} cam={[x,y,z]} />   STREET.win = the open window
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {rng, sign} from './mats';

type V3 = [number, number, number];
type G = CanvasRenderingContext2D;
/** yaw that turns a prop's +z face toward the yell-shot camera (RC spike 28.0 s framing) */
const FACE_CAM = 1.023;
const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 18), SPH = new THREE.SphereGeometry(1, 16, 12);
/** facade plane z = 0 (faces +z), from x X0 to X1, height H; sidewalk z 0..SW; road SW..ROAD; the open window centre x WX, sill WY0 */
export const STREET = {X0: 0.5, X1: 24, H: 9, SW: 3.4, ROAD: 11.5, win: {x: 8.0, w: 1.3, y0: 1.45, y1: 4.1, deck: 0.55}};
/** depth of the window reveal (wall thickness) */
const R = 0.35;
/** height of the raised upper sash of the open window */
const SASH = 1.65;
/** the entrance stoop (centre x) */
const STOOP = {x: 5.7};
function bricks(g: G, w: number, h: number, base: string, mortar: string, seed: number) {
  const r = rng(seed); g.fillStyle = mortar; g.fillRect(0, 0, w, h); const bw = 32, bh = 12;
  for (let y = 0, row = 0; y < h; y += bh, row++) for (let x = -(row % 2) * bw / 2; x < w; x += bw) {
    const c = new THREE.Color(base).offsetHSL((r() - 0.5) * 0.015, (r() - 0.5) * 0.06, (r() - 0.5) * 0.06); g.fillStyle = '#' + c.getHexString(); g.fillRect(x + 1, y + 1, bw - 2, bh - 2);
    g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x + 1, y + 1, bw - 2, 2); }
}
/** sunlit orange-brick / beige mid-rise seen past the corner (RC yell shot): white window frames, dark glass, white sills */
function midRise(g: G, w: number, h: number, seed: number, base: string, mortar: string) {
  bricks(g, w, h, base, mortar, seed); const r = rng(seed + 7);
  for (let y = 22; y < h - 30; y += 50) for (let x = 16; x < w - 24; x += 42) {
    g.fillStyle = '#f4f0e8'; g.fillRect(x - 3, y - 3, 26, 34); g.fillStyle = r() > 0.2 ? '#4a5a72' : '#8aa0b8'; g.fillRect(x, y, 20, 28);
    g.fillStyle = '#f4f0e8'; g.fillRect(x + 9, y, 2, 28); g.fillRect(x - 5, y + 31, 30, 5); }
  g.fillStyle = '#efe6d6'; g.fillRect(0, 0, w, 10);
}
function farBlock(g: G, w: number, h: number, seed: number) {
  bricks(g, w, h, '#b65a3c', '#8a4a38', seed); const r = rng(seed + 1);
  for (let y = 18; y < h - 20; y += 44) for (let x = 14; x < w - 20; x += 40) { g.fillStyle = r() > 0.15 ? '#2a3448' : '#f0d898'; g.fillRect(x, y, 20, 28); g.fillStyle = '#e8e0d0'; g.fillRect(x - 2, y + 28, 24, 4); }
}
export function useStreetMats() {
  return useMemo(() => {
    const teal = new THREE.MeshStandardMaterial({map: sign(512, 512, (g, w, h) => bricks(g, w, h, '#1bb39c', '#13907e', 3)), roughness: 0.8});
    teal.map!.wrapS = teal.map!.wrapT = THREE.RepeatWrapping;
    const trim = new THREE.MeshStandardMaterial({color: '#f2ead8', roughness: 0.6});
    const glass = new THREE.MeshStandardMaterial({color: '#3a4e6a', roughness: 0.08, metalness: 0.6, envMapIntensity: 1.2});
    const darkRoom = new THREE.MeshStandardMaterial({color: '#4a4038', roughness: 0.9});
    const wood = new THREE.MeshStandardMaterial({color: '#5a3a22', roughness: 0.6});
    const iron = new THREE.MeshStandardMaterial({color: '#1a1a1e', roughness: 0.4, metalness: 0.6});
    const walk = new THREE.MeshStandardMaterial({map: sign(256, 256, (g, w, h) => { g.fillStyle = '#d6d2cc'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b4b0aa'; g.lineWidth = 3;
      for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, h); g.stroke(); g.beginPath(); g.moveTo(0, i * h / 4); g.lineTo(w, i * h / 4); g.stroke(); }
      const r = rng(5); for (let k = 0; k < 1500; k++) { g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.2)' : 'rgba(0,0,0,.06)'; g.fillRect(r() * w, r() * h, 2, 2); } }), roughness: 0.85});
    walk.map!.wrapS = walk.map!.wrapT = THREE.RepeatWrapping; walk.map!.repeat.set(16, 1.4);
    const asphalt = new THREE.MeshStandardMaterial({color: '#5a5a60', roughness: 0.9});
    const line = new THREE.MeshStandardMaterial({color: '#f4f0e0', roughness: 0.7});
    const far = [0, 1, 2].map((i) => new THREE.MeshStandardMaterial({map: sign(256, 512, (g, w, h) => farBlock(g, w, h, 20 + i)), roughness: 0.85}));
    const mug = new THREE.MeshStandardMaterial({color: '#f4f2ee', roughness: 0.4});
    const orange = new THREE.MeshStandardMaterial({map: sign(256, 512, (g, w, h) => midRise(g, w, h, 31, '#de7a48', '#b9623c')), roughness: 0.85});
    const beige = new THREE.MeshStandardMaterial({map: sign(256, 512, (g, w, h) => midRise(g, w, h, 37, '#e8dcc4', '#cbbfa6')), roughness: 0.85});
    const plaza = walk.clone(); plaza.map = walk.map!.clone(); plaza.map.repeat.set(40, 30); plaza.map.needsUpdate = true;
    const white = new THREE.MeshStandardMaterial({color: '#f6f6f4', roughness: 0.35, metalness: 0.1});
    const blue = new THREE.MeshStandardMaterial({color: '#1f5fc0', roughness: 0.4}), red = new THREE.MeshStandardMaterial({color: '#d8342c', roughness: 0.4});
    const tyre = new THREE.MeshStandardMaterial({color: '#202024', roughness: 0.8}), concrete = new THREE.MeshStandardMaterial({color: '#cfc9bf', roughness: 0.9});
    const stone = new THREE.MeshStandardMaterial({color: '#dcd6cc', roughness: 0.85}), stoneHi = new THREE.MeshStandardMaterial({color: '#f4f0ea', roughness: 0.7});
    const olive = new THREE.MeshStandardMaterial({color: '#b8b04e', roughness: 0.8}), tealDk = new THREE.MeshStandardMaterial({color: '#13917f', roughness: 0.8});
    const sash = new THREE.MeshStandardMaterial({color: '#2e2620', roughness: 0.5}), office = new THREE.MeshStandardMaterial({color: '#d9d4c8', roughness: 0.9});
    const cabinet = new THREE.MeshStandardMaterial({color: '#8e969e', roughness: 0.5, metalness: 0.3});
    const binders = ['#c8302a', '#2a5cb8', '#e0b030'].map((c) => new THREE.MeshStandardMaterial({color: c, roughness: 0.6}));
    const pane = new THREE.MeshBasicMaterial({map: sign(64, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5c6f92'); gr.addColorStop(0.5, '#9aaccb');
      gr.addColorStop(0.6, '#dfe5ee'); gr.addColorStop(0.7, '#a6b2c4'); gr.addColorStop(1, '#4e5a6e'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(40,50,70,.45)'; for (let i = 0; i < 5; i++) g.fillRect(i * 14, h * (0.7 + (i % 2) * 0.05), 10, h * 0.3); })});
    const grate = new THREE.MeshStandardMaterial({map: sign(128, 128, (g, w, h) => { g.fillStyle = '#3a4252'; g.fillRect(0, 0, w, h); g.fillStyle = '#1c2230';
      for (let y = 0; y < h; y += 8) for (let x = (y / 8) % 2 * 4; x < w; x += 8) g.fillRect(x, y, 5, 4); }), roughness: 0.6, metalness: 0.4});
    grate.map!.wrapS = grate.map!.wrapT = THREE.RepeatWrapping; grate.map!.repeat.set(8, 3.5);
    const bush = new THREE.MeshStandardMaterial({color: '#5cb83a', roughness: 0.9}), pole = new THREE.MeshStandardMaterial({color: '#b8bcc4', roughness: 0.4, metalness: 0.6});
    const vanSide = new THREE.MeshStandardMaterial({map: sign(512, 256, (g, w, h) => { g.fillStyle = '#f6f6f4'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#1f5fc0'; g.fillRect(0, h * 0.62, w, h * 0.16); g.fillStyle = '#d8342c'; g.fillRect(0, h * 0.78, w, h * 0.06);
      g.fillStyle = '#1f5fc0'; g.fillRect(w * 0.08, h * 0.2, w * 0.3, h * 0.34); g.fillStyle = '#fff'; g.font = `bold ${h * 0.22}px sans-serif`; g.fillText('N9', w * 0.12, h * 0.46);
      g.fillStyle = '#2a3446'; g.fillRect(w * 0.78, h * 0.14, w * 0.18, h * 0.3); }), roughness: 0.35});
    const logo = new THREE.MeshStandardMaterial({map: sign(128, 128, (g, w, h) => { g.fillStyle = '#f6f6f4'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f5fc0'; g.fillRect(w * 0.22, h * 0.3, w * 0.56, h * 0.4);
      g.fillStyle = '#fff'; g.font = `bold ${h * 0.3}px sans-serif`; g.fillText('N9', w * 0.27, h * 0.61); }), roughness: 0.4});
    return {teal, trim, glass, darkRoom, wood, iron, walk, asphalt, line, far, mug, stone, stoneHi, olive, tealDk, sash, office, cabinet, binders, pane, grate, orange, beige, plaza, white, blue, red, tyre, concrete, bush, pole, vanSide, logo};
  }, []);
}
export type StreetMats = ReturnType<typeof useStreetMats>;
const Bx: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3}> = ({p, s, m, r}) => <mesh geometry={BOX} material={m} position={p} scale={s} rotation={r} castShadow receiveShadow />;
/** a teal wall rectangle with the brick texture repeated to its size (1 brick tile = 2.2 m) */
const Wall: React.FC<{m: StreetMats; x0: number; x1: number; y0: number; y1: number}> = ({m, x0, x1, y0, y1}) => {
  const mat = useMemo(() => { const k = m.teal.clone(); k.map = m.teal.map!.clone(); k.map.repeat.set((x1 - x0) / 2.2, (y1 - y0) / 2.2); k.map.needsUpdate = true; return k; }, [m, x0, x1, y0, y1]);
  return <mesh material={mat} position={[(x0 + x1) / 2, (y0 + y1) / 2, 0]} receiveShadow castShadow><planeGeometry args={[x1 - x0, y1 - y0]} /></mesh>;
};
export const StreetSet: React.FC<{m: StreetMats; f: number}> = ({m}) => {
  const {X0, X1, H, SW, ROAD, win} = STREET, wx0 = win.x - win.w / 2, wx1 = win.x + win.w / 2;
  const winXs = useMemo(() => { const a: number[] = []; for (let x = X0 + 1.4; x < X1 - 1; x += 2.3) if (Math.abs(x - win.x) > 1.6 && Math.abs(x - STOOP.x) > 1.3) a.push(x); return a; }, []);
  return <group>
    {/* facade with the open window cut out */}
    <Wall m={m} x0={X0} x1={wx0} y0={0} y1={H} /><Wall m={m} x0={wx1} x1={X1} y0={0} y1={H} />
    <Wall m={m} x0={wx0} x1={wx1} y0={0} y1={win.y0} /><Wall m={m} x0={wx0} x1={wx1} y0={win.y1} y1={H} />
    <Bx p={[(X0 + X1) / 2, H + 0.25, 0.15]} s={[X1 - X0 + 0.4, 0.5, 0.5]} m={m.trim} />
    <Bx p={[(X0 + X1) / 2, 0.25, 0.06]} s={[X1 - X0, 0.5, 0.14]} m={m.trim} />
    <Bx p={[X0 + 0.15, H / 2, 0.15]} s={[0.3, H, 0.3]} m={m.trim} />
    {/* belt course over the ground floor - it stops short of the tall open window (RC: plain wall round that window) */}
    <Bx p={[(X0 + wx0 - 1.2) / 2, 3.55, 0.1]} s={[wx0 - 1.2 - X0, 0.3, 0.24]} m={m.trim} /><Bx p={[(wx1 + 2.4 + X1) / 2, 3.55, 0.1]} s={[X1 - wx1 - 2.4, 0.3, 0.24]} m={m.trim} />
    {/* closed windows: cream frame + dark glass, two floors */}
    {winXs.flatMap((x) => ([[2.55, 1.6], [5.4, 2.1]] as const).map(([y, h]) => <group key={x + ':' + y} position={[x, y, 0]}>
      <Bx p={[0, 0, 0.05]} s={[1.25, h, 0.1]} m={m.trim} /><Bx p={[0, 0, 0.07]} s={[1.0, h - 0.25, 0.1]} m={m.glass} />
      <Bx p={[0, 0, 0.13]} s={[0.05, h - 0.25, 0.04]} m={m.trim} /><Bx p={[0, -h / 2 - 0.07, 0.12]} s={[1.4, 0.12, 0.22]} m={m.trim} /></group>))}
    {/* entrance: a stone stoop of 5 steps up to a panelled door (RC: the steps at the right of the yell frame) */}
    <group position={[STOOP.x, 0, 0]}>
      {[0, 1, 2, 3, 4].map((i) => <Bx key={'sr' + i} p={[0, i * 0.08, (5 - i) * 0.13]} s={[1.8, 0.16 + i * 0.16, (5 - i) * 0.26]} m={m.stone} />)}
      <Bx p={[-1.0, 0.45, 0.65]} s={[0.22, 0.9, 1.3]} m={m.stone} /><Bx p={[1.0, 0.45, 0.65]} s={[0.22, 0.9, 1.3]} m={m.stone} />
      <Bx p={[0, 2.0, 0.04]} s={[1.5, 2.5, 0.12]} m={m.trim} /><Bx p={[0, 1.95, 0.08]} s={[1.2, 2.3, 0.1]} m={m.wood} />
    </group>
    {/* the open window (RC window shot): a deep reveal (olive left jamb), a dark raised upper sash with sky in the glass, a white stone
        sill, a lit office behind (filing cabinet, binders, desk), and a fire-escape landing outside: grating deck, side + front
        railings, a stair rail rising to the right */}
    <group>
      <Bx p={[wx0 - 0.02, (win.y0 + win.y1) / 2, -R / 2]} s={[0.04, win.y1 - win.y0, R]} m={m.olive} />
      <Bx p={[wx1 + 0.02, (win.y0 + win.y1) / 2, -R / 2]} s={[0.04, win.y1 - win.y0, R]} m={m.tealDk} />
      <Bx p={[win.x, win.y1 + 0.02, -R / 2]} s={[win.w, 0.04, R]} m={m.tealDk} /><Bx p={[win.x, win.y0 - 0.06, -R / 2]} s={[win.w, 0.12, R]} m={m.trim} />
      {/* upper sash: dark frame, two panes of sky, meeting rail */}
      <Bx p={[win.x, win.y1 - SASH / 2, -0.24]} s={[win.w, SASH, 0.05]} m={m.sash} />
      {[0, 1].map((i) => <mesh key={'pn' + i} material={m.pane} position={[win.x, win.y1 - SASH * (0.27 + i * 0.47), -0.21]}><planeGeometry args={[win.w - 0.14, SASH * 0.42]} /></mesh>)}
      <Bx p={[win.x, win.y1 - SASH - 0.03, -0.2]} s={[win.w, 0.08, 0.09]} m={m.sash} />
      {/* sill */}
      <Bx p={[win.x, win.y0 - 0.05, 0.08]} s={[win.w + 0.36, 0.1, 0.32]} m={m.stoneHi} />
      {/* the office */}
      <Bx p={[win.x, 2.3, -3.2]} s={[4.0, 4.6, 0.1]} m={m.office} /><Bx p={[win.x - 2.0, 2.3, -1.8]} s={[0.1, 4.6, 2.9]} m={m.office} /><Bx p={[win.x + 2.0, 2.3, -1.8]} s={[0.1, 4.6, 2.9]} m={m.office} />
      <Bx p={[win.x, 4.6, -1.8]} s={[4.0, 0.1, 2.9]} m={m.office} /><Bx p={[win.x, win.deck, -1.8]} s={[4.0, 0.1, 2.9]} m={m.wood} />
      <group position={[0, win.deck, 0]}>
      <group position={[win.x - 0.75, 0, -1.1]}><Bx p={[0, 0.72, 0]} s={[0.55, 1.44, 0.6]} m={m.cabinet} />
        {[0.3, 0.66, 1.02].map((y) => <Bx key={y} p={[0, y + 0.18, 0.31]} s={[0.2, 0.04, 0.03]} m={m.iron} />)}</group>
      <group position={[win.x + 0.55, 0, -2.6]}><Bx p={[0, 0.9, 0]} s={[1.6, 0.04, 0.4]} m={m.wood} /><Bx p={[0, 1.5, 0]} s={[1.6, 0.04, 0.4]} m={m.wood} />
        {Array.from({length: 9}, (_, i) => <Bx key={'bd' + i} p={[-0.7 + i * 0.16, 1.07, 0]} s={[0.12, 0.3, 0.3]} m={m.binders[i % 3]} />)}
        {Array.from({length: 7}, (_, i) => <Bx key={'be' + i} p={[-0.6 + i * 0.18, 1.67, 0]} s={[0.13, 0.3, 0.3]} m={m.binders[(i + 1) % 3]} />)}</group>
      <Bx p={[win.x + 0.5, 0.75, -1.3]} s={[1.2, 0.05, 0.6]} m={m.wood} /><Bx p={[win.x + 0.95, 0.95, -1.3]} s={[0.3, 0.4, 0.04]} m={m.binders[0]} />
      </group>
      <pointLight position={[win.x, 3.4, -1.6]} intensity={6} distance={7} decay={1.4} color={'#fff4e4'} />
      <mesh geometry={CYL} material={m.mug} position={[win.x + 0.45, win.y0 + 0.1, 0.08]} scale={[0.055, 0.12, 0.055]} castShadow />
      {/* fire-escape landing (raised deck at win.deck) */}
      <group position={[0, win.deck, 0]}>
      <mesh material={m.grate} position={[win.x + 1.3, 0.01, 0.95]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[5.8, 1.9]} /></mesh>
      <Bx p={[win.x + 1.3, -0.06, 1.9]} s={[5.8, 0.14, 0.06]} m={m.iron} /><Bx p={[win.x - 1.6, -0.06, 0.95]} s={[0.06, 0.14, 1.9]} m={m.iron} />
      <Bx p={[win.x - 1.6, 1.25, 0.95]} s={[0.04, 0.04, 1.9]} m={m.iron} /><Bx p={[win.x - 1.6, 0.12, 0.95]} s={[0.04, 0.04, 1.9]} m={m.iron} />
      {Array.from({length: 12}, (_, i) => <Bx key={'rs' + i} p={[win.x - 1.6, 0.62, 0.08 + i * 0.16]} s={[0.022, 1.24, 0.022]} m={m.iron} />)}
      <Bx p={[win.x - 0.55, 1.05, 1.9]} s={[2.1, 0.04, 0.04]} m={m.iron} />
      {Array.from({length: 13}, (_, i) => <Bx key={'rf' + i} p={[win.x - 1.5 + i * 0.16, 0.52, 1.9]} s={[0.022, 1.05, 0.022]} m={m.iron} />)}
      {/* stair rail rising to the right */}
      {[0, 0.95].map((y, i) => <Bx key={'sr' + i} p={[win.x + 3.25, 1.15 + y, 1.9]} s={[2.6, 0.05, 0.05]} r={[0, 0, 0.72]} m={m.iron} />)}
      {[0, 1, 2, 3].map((i) => <Bx key={'sp' + i} p={[win.x + 2.4 + i * 0.6, 0.85 + i * 0.52, 1.9]} s={[0.04, 1.0, 0.04]} m={m.iron} />)}
      </group>
    </group>
    {/* sidewalk, kerb, road with a centre line, far sidewalk */}
    <mesh material={m.walk} position={[(X0 + X1) / 2 - 10, 0.0, SW / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[X1 - X0 + 40, SW]} /></mesh>
    <Bx p={[(X0 + X1) / 2 - 10, 0.06, SW]} s={[X1 - X0 + 40, 0.16, 0.2]} m={m.walk} />
    <mesh material={m.asphalt} position={[(X0 + X1) / 2 - 10, -0.04, (SW + ROAD) / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[X1 - X0 + 40, ROAD - SW]} /></mesh>
    {Array.from({length: 14}, (_, i) => <Bx key={'ln' + i} p={[-14 + i * 3.2, -0.03, (SW + ROAD) / 2]} s={[1.6, 0.01, 0.14]} m={m.line} />)}
    <mesh material={m.walk} position={[0, -0.02, ROAD + 40]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[200, 80]} /></mesh>
    {/* red-brick blocks across the street and down the road (left of frame) */}
    {Array.from({length: 9}, (_, i) => { const h = 8 + (i % 3) * 4; return <mesh key={'fb' + i} material={m.far[i % 3]} position={[-26 + i * 7.5, h / 2, ROAD + 6 + (i % 2) * 3]} castShadow receiveShadow><boxGeometry args={[7, h, 6]} /></mesh>; })}
    {/* PAST THE CORNER (RC yell shot, left of frame): a paved plaza, a planter of bushes, a news van, a pole with a round station sign,
        a sunlit orange-brick mid-rise and a taller beige block behind it */}
    <mesh material={m.plaza} position={[-40 + X0, -0.01, -30]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[80, 60]} /></mesh>
    <group position={[-3.45, 0, -0.4]} rotation={[0, FACE_CAM, 0]}>
      <Bx p={[0, 0.3, 0]} s={[3.2, 0.6, 1.1]} m={m.concrete} />
      {[-1.2, -0.6, 0, 0.6, 1.2].map((x, i) => <mesh key={'bu' + i} geometry={SPH} material={m.bush} position={[x, 0.72 + (i % 2) * 0.06, 0]} scale={[0.42, 0.3 + (i % 2) * 0.05, 0.4]} castShadow />)}
    </group>
    <group position={[-14.4, 0, -5.0]} rotation={[0, FACE_CAM, 0]}>
      <Bx p={[0, 1.6, 0]} s={[6.0, 2.6, 2.3]} m={m.white} />
      <mesh material={m.vanSide} position={[0, 1.6, 1.16]}><planeGeometry args={[6.0, 2.6]} /></mesh>
      <Bx p={[3.25, 1.15, 0]} s={[0.5, 1.7, 2.2]} m={m.white} /><Bx p={[-0.8, 3.0, 0]} s={[1.2, 0.2, 0.7]} m={m.white} />
      {[[-2, 1], [2, 1], [-2, -1], [2, -1]].map(([x, z], i) => <mesh key={'ty' + i} geometry={CYL} material={m.tyre} position={[x, 0.4, z * 1.06]} rotation={[Math.PI / 2, 0, 0]} scale={[0.4, 0.22, 0.4]} />)}
    </group>
    <group position={[-18.1, 0, -6.6]}>
      <mesh geometry={CYL} material={m.pole} position={[0, 5.2, 0]} scale={[0.09, 10.4, 0.09]} castShadow />
      <mesh geometry={CYL} material={m.logo} position={[0, 10.9, 0]} rotation={[Math.PI / 2, 0, FACE_CAM - Math.PI / 2]} scale={[0.85, 0.14, 0.85]} />
    </group>
    <mesh material={m.orange} position={[-34.3, 6.5, -14.4]} rotation={[0, FACE_CAM, 0]} castShadow receiveShadow><boxGeometry args={[18, 13, 10]} /></mesh>
    <mesh material={m.orange} position={[-47.6, 7, -13.2]} rotation={[0, FACE_CAM, 0]} castShadow receiveShadow><boxGeometry args={[14, 14, 10]} /></mesh>
    <mesh material={m.beige} position={[-62, 10, -16]} rotation={[0, FACE_CAM, 0]} castShadow receiveShadow><boxGeometry args={[16, 20, 12]} /></mesh>
  </group>;
};
