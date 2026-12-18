// 25_rcroad WORLD B - RC's sunny suburb (RC 10.4-16.2, "sure enough, insurance paid for his car, a doctor, and a nice ... payout"):
// a white two-storey house with horizontal lap siding, a grey shingle roof, dark green shutters, a front porch with white columns on
// the left, a front-gable double garage on the right (round attic vent, white panel door with a row of small windows), a black lamp
// post, a light concrete driveway down to the sidewalk and street, a lush bright lawn, a green hose with a yellow sprinkler,
// neighbour houses and round trees behind, the same deep-blue sky with puffy clouds.
// Axes (world = suburb local): house front faces +z at z = 0, the street runs along x at z 13.4..21. The red car is parked on the
// driveway nose-in (toward -z).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {rng, sign} from '../../engine/kits/rcworld/mats';
import {Trees3D, type TreeSpot} from './trees3d';
import {normalTex} from '../../engine/kits/rcworld/mats';
import {lapHeight, shingleHeight, Street, useRealMats, Bed, WB} from './realkit';
export const REAL = {on: false};

type V3 = [number, number, number];
const BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1);
const Bx: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3}> = ({p, s, m, r}) =>
  <mesh geometry={BOX} material={m} position={p} scale={s} rotation={r} castShadow receiveShadow />;
const Flat: React.FC<{x0: number; x1: number; z0: number; z1: number; y?: number; m: THREE.Material}> = ({x0, x1, z0, z1, y = 0, m}) =>
  <mesh geometry={PLANE} material={m} position={[(x0 + x1) / 2, y, (z0 + z1) / 2]} rotation={[-Math.PI / 2, 0, 0]} scale={[x1 - x0, z1 - z0, 1]} receiveShadow />;

/** lap siding: white boards 0.2 m tall with a soft shadow line under each lap (tile = 2 m x 2 m) */
function sidingCanvas(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = '#f4f3ef'; g.fillRect(0, 0, w, h); const n = 10, bh = h / n, r = rng(5);
  for (let i = 0; i < n; i++) { const y = i * bh; const gr = g.createLinearGradient(0, y, 0, y + bh);
    gr.addColorStop(0, '#d4d6da'); gr.addColorStop(0.12, '#f7f7f4'); gr.addColorStop(0.85, '#eeeeea'); gr.addColorStop(1, '#e2e3e3'); g.fillStyle = gr; g.fillRect(0, y, w, bh);
    g.fillStyle = 'rgba(120,128,140,.55)'; g.fillRect(0, y, w, 3); }
  for (let k = 0; k < 1500; k++) { g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.2)' : 'rgba(120,120,130,.06)'; g.fillRect(r() * w, r() * h, 3, 1); }
}
/** grey asphalt shingles in staggered rows (tile = 2 m) */
function shingleCanvas(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = '#6e7076'; g.fillRect(0, 0, w, h); const r = rng(9), rows = 12, rh = h / rows;
  for (let i = 0; i < rows; i++) { const off = (i % 2) * 0.5, n = 8;
    for (let j = -1; j < n + 1; j++) { const x = ((j + off) * w) / n, l = 36 + r() * 14; g.fillStyle = `hsl(220,4%,${l}%)`; g.fillRect(x + 1, i * rh + 1, w / n - 2, rh - 1); }
    g.fillStyle = 'rgba(30,30,36,.55)'; g.fillRect(0, i * rh + rh - 3, w, 3); }
  for (let k = 0; k < 4000; k++) { g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.1)'; g.fillRect(r() * w, r() * h, 2, 2); }
}
/** RC lawn: saturated yellow-green with dense darker blade strokes (tile = 1.6 m) */
function lawnCanvas(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = '#5fae2a'; g.fillRect(0, 0, w, h); const r = rng(17);
  for (let k = 0; k < 26000; k++) { const x = r() * w, y = r() * h, l = 24 + r() * 38, len = 4 + r() * 9, a = (r() - 0.5) * 0.7;
    g.strokeStyle = `hsl(${84 + r() * 22},${55 + r() * 25}%,${l}%)`; g.lineWidth = 1 + r() * 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * len, y - Math.cos(a) * len); g.stroke(); }
}
function concreteCanvas(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = '#d9d8d3'; g.fillRect(0, 0, w, h); const r = rng(23), img = g.getImageData(0, 0, w, h), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 16; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(img, 0, 0);
  g.fillStyle = 'rgba(110,108,104,.55)'; g.fillRect(0, 0, w, 3); g.fillRect(0, 0, 3, h); // expansion joints at the tile edge
}
/** garage door: white raised panels, 4 rows, a row of small windows in the top one */
function garageCanvas(g: CanvasRenderingContext2D, w: number, h: number, cash = false) {
  const r = rng(61);
  g.fillStyle = '#f3f3f0'; g.fillRect(0, 0, w, h); const rows = 4, cols = 8, rh = h / rows, cw = w / cols;
  for (let i = 0; i < rows; i++) { g.fillStyle = 'rgba(110,115,125,.5)'; g.fillRect(0, i * rh, w, 3);
    for (let j = 0; j < cols; j++) { const x = j * cw + 6, y = i * rh + 8, ww = cw - 12, hh = rh - 16;
      if (i === 0 && cash) { // RC 27.7-28.2: the garage is stuffed with money, bundles pressed against every window
        g.fillStyle = '#5fae6a'; g.fillRect(x + 2, y + 4, ww - 4, hh - 8); g.save(); g.beginPath(); g.rect(x + 2, y + 4, ww - 4, hh - 8); g.clip();
        for (let k = 0; k < 40; k++) { const bx = x + r() * ww, by = y + r() * hh; g.save(); g.translate(bx, by); g.rotate((r() - 0.5) * 1.2); g.fillStyle = r() > 0.5 ? '#86cf8e' : '#4f9e5c'; g.fillRect(-14, -6, 28, 12);
          g.fillStyle = '#e8f4e4'; g.fillRect(-2, -6, 4, 12); g.fillStyle = '#2f7a4a'; g.fillRect(-14, -6, 28, 2); g.restore(); }
        g.restore(); }
      else if (i === 0) { g.fillStyle = '#2c3542'; g.fillRect(x + 2, y + 4, ww - 4, hh - 8); g.fillStyle = 'rgba(160,190,220,.35)'; g.fillRect(x + 4, y + 6, ww * 0.4, hh - 12); }
      else { g.strokeStyle = 'rgba(120,124,132,.45)'; g.lineWidth = 3; g.strokeRect(x, y, ww, hh); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x + 2, y + 2, ww - 4, 3); } } }
}
/** window: dark blue-grey glass with sky reflection, white muntins */
/** mix style: a lit window at night (warm room glow, a half-drawn blind, a dark muntin cross) */
function litWindowCanvas(g: CanvasRenderingContext2D, w: number, h: number) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffd99a'); gr.addColorStop(0.55, '#ffb565'); gr.addColorStop(1, '#c9763e');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const rg = g.createRadialGradient(w * 0.35, h * 0.45, 4, w * 0.35, h * 0.45, w * 0.7); rg.addColorStop(0, 'rgba(255,240,200,0.55)'); rg.addColorStop(1, 'rgba(255,240,200,0)');
  g.fillStyle = rg; g.fillRect(0, 0, w, h);
  g.fillStyle = '#e8c79a'; g.fillRect(0, 0, w, h * 0.3); g.fillStyle = 'rgba(120,70,40,0.35)'; for (let y = 6; y < h * 0.3; y += 9) g.fillRect(0, y, w, 2);
  g.fillStyle = '#5a3a2a'; g.fillRect(w / 2 - 5, 0, 10, h); g.fillRect(0, h / 2 - 5, w, 10);
}
/** mix style switch: lit windows + glowing lantern at night (set by Suburb) */
export const WIN_MIX = {on: false}; let WIN_NIGHT = false;
const winHash = (p: V3, w: number, ry: number) => { const x = Math.sin(p[0] * 12.9898 + p[1] * 78.233 + w * 37.719 + ry * 4.1) * 43758.5453; return x - Math.floor(x); };
function windowCanvas(g: CanvasRenderingContext2D, w: number, h: number) {
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#3e4b5e'); gr.addColorStop(0.45, '#26303e'); gr.addColorStop(1, '#3a4658'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(190,215,240,.28)'; g.beginPath(); g.moveTo(w * 0.1, 0); g.lineTo(w * 0.45, 0); g.lineTo(w * 0.15, h); g.lineTo(0, h); g.closePath(); g.fill();
  g.fillStyle = '#f6f6f3'; g.fillRect(0, h / 2 - 5, w, 10); g.fillRect(w / 2 - 4, 0, 8, h); g.fillRect(w / 4 - 3, 0, 6, h); g.fillRect((3 * w) / 4 - 3, 0, 6, h); g.fillRect(0, h / 4 - 3, w, 6); g.fillRect(0, (3 * h) / 4 - 3, w, 6);
}
function shutterCanvas(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = '#20382c'; g.fillRect(0, 0, w, h); for (let y = 6; y < h; y += 10) { g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(4, y, w - 8, 3); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(4, y + 3, w - 8, 2); }
  g.strokeStyle = '#2c4a3a'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
}
/** round attic vent: white ring with horizontal louvers */
function ventCanvas(g: CanvasRenderingContext2D, w: number, h: number) {
  g.clearRect(0, 0, w, h); g.fillStyle = '#f6f6f3'; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.fill();
  g.fillStyle = '#3a4250'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.4, 0, 7); g.fill();
  g.save(); g.beginPath(); g.arc(w / 2, h / 2, w * 0.4, 0, 7); g.clip(); for (let y = 0; y < h; y += h / 9) { g.fillStyle = '#e8e9ea'; g.fillRect(0, y, w, h / 18); } g.restore();
}

export function useSuburbMats() {
  return useMemo(() => {
    const T = (c: THREE.CanvasTexture, rx = 1, ry = 1) => { c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(rx, ry); c.anisotropy = 16; return c; };
    const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.85, envMapIntensity: 0, ...o});
    const sid = sign(512, 512, sidingCanvas);
    return {
      siding: std({map: T(sid), side: THREE.DoubleSide, emissive: '#d6dbe4', emissiveIntensity: 0.18, normalMap: normalTex(lapHeight(10), 3), normalScale: new THREE.Vector2(1.3, 1.3), roughness: 0.55}),
      sidingTex: sid,
      roof: std({map: T(sign(512, 512, shingleCanvas)), color: '#c8ccd4', side: THREE.DoubleSide, normalMap: normalTex(shingleHeight(), 3), normalScale: new THREE.Vector2(1.6, 1.6), roughness: 0.92}),
      lawn: std({map: T(sign(512, 512, lawnCanvas), 60 / 1.6, 60 / 1.6), roughness: 1, emissive: '#2d5a12', emissiveIntensity: 0.22}),
      concrete: std({map: T(sign(256, 256, concreteCanvas)), roughness: 0.95, emissive: '#a9a7a0', emissiveIntensity: 0.12}),
      street: std({color: '#7f838b', roughness: 0.95}),
      garage: std({map: sign(1024, 512, garageCanvas), roughness: 0.6, emissive: '#e6e8ec', emissiveIntensity: 0.15}),
      garageCash: std({map: sign(1024, 512, (g, w, h) => garageCanvas(g, w, h, true)), roughness: 0.6, emissive: '#e6e8ec', emissiveIntensity: 0.15}),
      inner: std({color: '#2c3550', roughness: 0.9}),
      bulb: new THREE.MeshBasicMaterial({color: new THREE.Color(2.2, 2.1, 1.9), toneMapped: false}),
      win: std({map: sign(256, 256, windowCanvas), roughness: 0.15, metalness: 0.2}),
      winLit: new THREE.MeshBasicMaterial({map: sign(256, 256, litWindowCanvas), color: new THREE.Color(1.35, 1.25, 1.15)}),
      shutter: std({map: sign(64, 256, shutterCanvas), roughness: 0.7}),
      vent: new THREE.MeshStandardMaterial({map: sign(256, 256, ventCanvas), transparent: true, alphaTest: 0.5, roughness: 0.6}),
      trim: std({color: '#fbfbf8', roughness: 0.55, emissive: '#f0f2f4', emissiveIntensity: 0.15}),
      door: std({color: '#2e3f36', roughness: 0.5}),
      black: std({color: '#1c1d21', roughness: 0.45, metalness: 0.4}),
      hose: std({color: '#2f8a3a', roughness: 0.4}),
      yellow: std({color: '#f2c21a', roughness: 0.45}),
      curb: std({color: '#c9c8c2', roughness: 0.9}),
      walls: ['#f4f2ec', '#efe6d2', '#e6ecef', '#f1e9de'].map((c) => std({color: c, emissive: c, emissiveIntensity: 0.25})),
    };
  }, []);
}
export type SubMats = ReturnType<typeof useSuburbMats>;

/** a wall panel with its siding tiled at 2 m (per-mesh UV scale so every wall keeps the same board size) */
const sidingGeo = (w: number, h: number, y0 = 0) => { const g = new THREE.PlaneGeometry(w, h); const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w) / 2, (uv.getY(i) * h + y0) / 2); return g; };
/** a gable triangle (base w, height h) with siding UVs */
const gableGeo = (w: number, h: number) => { const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]);
  const g = new THREE.ShapeGeometry(s); const p = g.attributes.position as THREE.BufferAttribute, uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 2, p.getY(i) / 2); return g; };
/** a roof plane with shingles tiled at 2 m */
const roofGeo = (w: number, l: number) => { const g = new THREE.PlaneGeometry(w, l); const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w) / 2, (uv.getY(i) * l) / 2); return g; };

/** at night the white siding keeps less of its self-glow (RC 28.17: lavender-grey boards, the lamp's cone reads clearly) */
export const Wall: React.FC<{w: number; h: number; p: V3; ry?: number; m: SubMats}> = ({w, h, p, ry = 0, m}) => {
  const g = useMemo(() => sidingGeo(w, h, p[1] - h / 2), [w, h, p[1]]); return <mesh geometry={g} material={m.siding} position={p} rotation={[0, ry, 0]} castShadow receiveShadow />; };
export const Gable: React.FC<{w: number; h: number; p: V3; ry?: number; m: SubMats}> = ({w, h, p, ry = 0, m}) => {
  const g = useMemo(() => gableGeo(w, h), [w, h]); return <mesh geometry={g} material={m.siding} position={p} rotation={[0, ry, 0]} castShadow receiveShadow />; };
/** two roof slopes meeting at a ridge. along = 'x' (ridge along x, slopes face +-z) or 'z'. c = centre of the eave line (y = eave height) */
const slopeGeo = (span: number, len: number, rise: number, over: number, s: number) => {
  const k = rise / (span / 2), ze = s * (span / 2 + over), ye = -over * k, L = len / 2 + over, d = Math.hypot(span / 2 + over, rise + over * k);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-L, rise, 0, L, rise, 0, -L, ye, ze, L, ye, ze], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, d / 2, L, d / 2, 0, 0, L, 0], 2));
  g.setIndex(s > 0 ? [0, 2, 1, 1, 2, 3] : [0, 1, 2, 1, 3, 2]); g.computeVertexNormals(); return g; };
export const Roof: React.FC<{c: V3; span: number; len: number; rise: number; along: 'x' | 'z'; m: SubMats; over?: number}> = ({c, span, len, rise, along, m, over = 0.35}) => {
  const gs = useMemo(() => [1, -1].map((s) => slopeGeo(span, len, rise, over, s)), [span, len, rise, over]), k = rise / (span / 2);
  return <group position={c} rotation={[0, along === 'x' ? 0 : Math.PI / 2, 0]}>
    {gs.map((g, i) => <mesh key={i} geometry={g} material={m.roof} castShadow receiveShadow />)}
    {[1, -1].map((s) => <Bx key={'f' + s} p={[0, -over * k - 0.1, s * (span / 2 + over)]} s={[len + over * 2, 0.24, 0.07]} m={m.trim} />)}
    <Bx p={[0, rise + 0.03, 0]} s={[len + over * 2, 0.08, 0.22]} m={m.roof} />
  </group>;
};
/** window with trim, sill and two shutters, on a wall facing +z (local) */
export const Win: React.FC<{p: V3; w: number; h: number; m: SubMats; ry?: number; shutters?: boolean}> = ({p, w, h, m, ry = 0, shutters = true}) =>
  <group position={p} rotation={[0, ry, 0]}>
    <mesh geometry={PLANE} material={WIN_NIGHT && winHash(p, w, ry) > 0.5 ? m.winLit : m.win} position={[0, 0, 0.03]} scale={[w, h, 1]} />
    <Bx p={[0, h / 2 + 0.07, 0.05]} s={[w + 0.28, 0.14, 0.08]} m={m.trim} /><Bx p={[0, -h / 2 - 0.06, 0.08]} s={[w + 0.34, 0.1, 0.16]} m={m.trim} />
    <Bx p={[-w / 2 - 0.06, 0, 0.05]} s={[0.12, h + 0.2, 0.08]} m={m.trim} /><Bx p={[w / 2 + 0.06, 0, 0.05]} s={[0.12, h + 0.2, 0.08]} m={m.trim} />
    {shutters && [-1, 1].map((s) => <mesh key={s} geometry={PLANE} material={m.shutter} position={[s * (w / 2 + 0.12 + w * 0.22), 0, 0.06]} scale={[w * 0.42, h + 0.1, 1]} castShadow />)}
  </group>;

/** RC's house. Main block x -10..0.4 (two storeys, side gable), porch on the left, front-gable garage x 0.4..7 stepping 1.2 m forward */
export const House: React.FC<{m: SubMats; p?: V3; ry?: number; door?: number; moneyWin?: boolean; ventY?: number; night?: boolean; roofRise?: number}> = ({m, p = [0, 0, 0], ry = 0, door = 0, moneyWin = false, ventY, night = false, roofRise}) => {
  const MH = 5.7, GX0 = 0.4, GX1 = 7.0, GZ = 1.2, GH = 3.0, GR = roofRise ?? 2.9, DX0 = 1.1, DX1 = 6.3, DH = 2.26, VY = ventY ?? GH + 1.35;
  const GT = React.useMemo(() => new THREE.Object3D(), []); GT.position.set((GX0 + GX1) / 2, 0, GZ + 0.6);
  return <group position={p} rotation={[0, ry, 0]}>
    {/* main block: front, sides, side gables */}
    <Wall w={10.4} h={MH} p={[-4.8, MH / 2, 0]} m={m} />
    <Wall w={9} h={MH} p={[-10, MH / 2, -4.5]} ry={-Math.PI / 2} m={m} />
    <Gable w={9} h={2.6} p={[-10, MH, -4.5]} ry={-Math.PI / 2} m={m} />
    <Bx p={[-4.8, MH / 2, -9]} s={[10.4, MH, 0.1]} m={m.walls[0]} />
    <Roof c={[-4.8, MH, -4.5]} span={9} len={10.4} rise={2.6} along="x" m={m} />
    {/* trim: corner boards, frieze under the eave, water table */}
    <Bx p={[-9.96, MH / 2, 0.04]} s={[0.18, MH, 0.1]} m={m.trim} /><Bx p={[-4.8, MH - 0.12, 0.06]} s={[10.4, 0.24, 0.1]} m={m.trim} /><Bx p={[-4.8, 0.15, 0.06]} s={[10.4, 0.3, 0.12]} m={m.trim} />
    {/* upstairs windows, downstairs: two windows + the front door under the porch */}
    {[-7.6, -4.6, -1.6].map((x) => <Win key={x} p={[x, 4.15, 0]} w={1.05} h={1.35} m={m} />)}
    <Win p={[-8.6, 1.65, 0]} w={1.0} h={1.5} m={m} /><Win p={[-5.6, 1.65, 0]} w={1.3} h={1.55} m={m} /><Win p={[-1.3, 1.65, 0]} w={1.3} h={1.55} m={m} />
    <group position={[-3.4, 0, 0]}><mesh geometry={PLANE} material={m.door} position={[0, 1.15, 0.03]} scale={[1.0, 2.2, 1]} />
      <Bx p={[0, 2.35, 0.05]} s={[1.3, 0.16, 0.1]} m={m.trim} /><Bx p={[-0.58, 1.15, 0.05]} s={[0.14, 2.3, 0.1]} m={m.trim} /><Bx p={[0.58, 1.15, 0.05]} s={[0.14, 2.3, 0.1]} m={m.trim} /></group>
    {/* porch: deck, steps, three columns, a shallow shed roof */}
    <Bx p={[-3.2, 0.18, 1.2]} s={[6.8, 0.36, 2.4]} m={m.trim} /><Bx p={[-3.4, 0.09, 2.65]} s={[1.6, 0.18, 0.5]} m={m.trim} />
    {[-6.4, -4.4, -2.4, -0.2].map((x) => <React.Fragment key={x}><Bx p={[x, 1.65, 2.2]} s={[0.24, 2.6, 0.24]} m={m.trim} /><Bx p={[x, 0.5, 2.2]} s={[0.34, 0.3, 0.34]} m={m.trim} /></React.Fragment>)}
    <Bx p={[-3.2, 3.05, 1.3]} s={[7.0, 0.22, 2.7]} m={m.trim} />
    <mesh geometry={PLANE} material={m.roof} position={[-3.2, 3.42, 1.25]} rotation={[-Math.PI / 2 + 0.28, 0, 0]} scale={[7.2, 2.85, 1]} castShadow receiveShadow />
    {/* porch railing between the columns */}
    {[[-6.4, -4.4], [-2.4, -0.2]].map(([a, b]) => <React.Fragment key={a}><Bx p={[(a + b) / 2, 1.2, 2.2]} s={[b - a, 0.08, 0.08]} m={m.trim} />
      {Array.from({length: Math.floor((b - a) / 0.16)}, (_, i) => <Bx key={i} p={[a + 0.12 + i * 0.16, 0.8, 2.2]} s={[0.04, 0.8, 0.04]} m={m.trim} />)}</React.Fragment>)}
    {/* garage: front wall, gable with the round vent, side wall, door, roof (ridge along z) */}
    {/* front wall in three pieces round the door opening (the door rolls up in RC 28.2-28.5) */}
    <Wall w={DX0 - GX0} h={GH} p={[(GX0 + DX0) / 2, GH / 2, GZ]} m={m} /><Wall w={GX1 - DX1} h={GH} p={[(DX1 + GX1) / 2, GH / 2, GZ]} m={m} />
    <Wall w={DX1 - DX0} h={GH - DH} p={[(DX0 + DX1) / 2, (GH + DH) / 2, GZ]} m={m} />
    {/* inside the garage: concrete floor, dark walls, a bright ceiling light and a framed picture on the right wall (RC 29.47) */}
    <Flat x0={GX0 + 0.1} x1={GX1 - 0.1} z0={GZ - 7.3} z1={GZ} y={0.006} m={m.concrete} />
    <Bx p={[(GX0 + GX1) / 2, GH / 2, GZ - 7.4]} s={[GX1 - GX0, GH, 0.1]} m={m.inner} /><Bx p={[GX0 + 0.08, GH / 2, GZ - 3.7]} s={[0.1, GH, 7.4]} m={m.inner} />
    <Bx p={[GX1 - 0.08, GH / 2, GZ - 3.7]} s={[0.1, GH, 7.4]} m={m.inner} /><Bx p={[(GX0 + GX1) / 2, GH - 0.02, GZ - 3.7]} s={[GX1 - GX0, 0.05, 7.4]} m={m.inner} />
    {door > 0 && <><Bx p={[DX1 - 0.8, GH - 0.1, GZ - 1.6]} s={[0.5, 0.06, 0.5]} m={m.bulb} /><pointLight position={[DX1 - 0.8, GH - 0.35, GZ - 1.6]} color="#fff2dc" intensity={6} distance={7} decay={1.4} />
      <Bx p={[GX1 - 0.14, 1.6, GZ - 0.9]} s={[0.04, 0.9, 0.7]} m={m.black} /><Bx p={[GX1 - 0.16, 1.6, GZ - 0.9]} s={[0.03, 0.74, 0.54]} m={m.bulb} /></>}
    <Gable w={GX1 - GX0} h={GR} p={[(GX0 + GX1) / 2, GH, GZ]} m={m} />
    <Wall w={7.5} h={GH} p={[GX1, GH / 2, GZ - 3.75]} ry={Math.PI / 2} m={m} />
    <Roof c={[(GX0 + GX1) / 2, GH, GZ - 3.75]} span={GX1 - GX0} len={7.5} rise={GR} along="z" m={m} over={0.4} />
    <mesh geometry={PLANE} material={m.vent} position={[(GX0 + GX1) / 2, VY, GZ + 0.04]} scale={[0.95, 0.95, 1]} />
    {/* RC night: a small black lamp under the vent throws a cone of light down the siding */}
    {night && <><Bx p={[(GX0 + GX1) / 2, VY - 0.52, GZ + 0.12]} s={[0.26, 0.12, 0.16]} m={m.black} /><Bx p={[(GX0 + GX1) / 2, VY - 0.6, GZ + 0.15]} s={[0.16, 0.04, 0.1]} m={m.bulb} />
      <primitive object={GT} /><spotLight position={[(GX0 + GX1) / 2, VY - 0.62, GZ + 0.3]} target={GT} angle={0.75} penumbra={0.6} color="#fff0e0" intensity={9} distance={9} decay={1.3} /></>}
    <mesh geometry={PLANE} material={moneyWin ? m.garageCash : m.garage} position={[(GX0 + GX1) / 2, 1.13 + door * (DH - 0.12), GZ + 0.03 - door * 0.25]} scale={[5.2, 2.26 * (1 - 0.95 * door), 1]} receiveShadow />
    <Bx p={[(GX0 + GX1) / 2, 2.35, GZ + 0.05]} s={[5.6, 0.2, 0.1]} m={m.trim} />
    <Bx p={[(GX0 + GX1) / 2 - 2.72, 1.15, GZ + 0.05]} s={[0.2, 2.3, 0.1]} m={m.trim} /><Bx p={[(GX0 + GX1) / 2 + 2.72, 1.15, GZ + 0.05]} s={[0.2, 2.3, 0.1]} m={m.trim} />
    <Bx p={[GX0 + 0.05, GH / 2, GZ + 0.05]} s={[0.18, GH, 0.1]} m={m.trim} /><Bx p={[GX1 - 0.05, GH / 2, GZ + 0.05]} s={[0.18, GH, 0.1]} m={m.trim} />
    <Bx p={[(GX0 + GX1) / 2, GH - 0.1, GZ + 0.06]} s={[GX1 - GX0 + 0.1, 0.2, 0.1]} m={m.trim} />
    {/* garage side window */}
    <Win p={[GX1, 1.6, -3.5]} ry={Math.PI / 2} w={1.0} h={1.1} m={m} shutters={false} />
  </group>;
};

/** a simple neighbour house: walls, front gable, roof, a few windows */
const NCOL = ['#eeece4', '#e8dcc2', '#d7e2e8', '#e9dfd0'];
export const Neighbour: React.FC<{p: V3; ry: number; w: number; d: number; h: number; c: number; m: SubMats}> = ({p, ry, w, d, h, c, m}) => {
  const R = useRealMats();
  if (!REAL.on) return <group position={p} rotation={[0, ry, 0]}>
    <Bx p={[0, h / 2, 0]} s={[w, h, d]} m={m.walls[c % 4]} />
    <Roof c={[0, h, 0]} span={d} len={w} rise={d * 0.32} along="x" m={m} over={0.4} />
    {Array.from({length: Math.max(1, Math.floor(w / 3))}, (_, i) => <Win key={i} p={[-w / 2 + 1.5 + i * 3, h * 0.62, d / 2]} w={1} h={1.2} m={m} />)}
  </group>;
  const S = R.siding(NCOL[c % 4], 0.1), two = h > 4.5, nW = Math.max(1, Math.floor(w / 3)), dx = -w / 2 + 1.5 + Math.floor(nW / 2) * 3 - 1.5;
  return <group position={p} rotation={[0, ry, 0]}>
    <WB p={[0, h / 2 + 0.3, 0]} s={[w, h - 0.6 + 0.6, d]} m={S} />
    <WB p={[0, 0.2, 0]} s={[w + 0.06, 0.4, d + 0.06]} m={R.concrete(1, 1)} tile={3} />
    <mesh geometry={gableGeo(d, d * 0.32)} material={S} position={[-w / 2, h, 0]} rotation={[0, -Math.PI / 2, 0]} castShadow />
    <mesh geometry={gableGeo(d, d * 0.32)} material={S} position={[w / 2, h, 0]} rotation={[0, Math.PI / 2, 0]} castShadow />
    <Roof c={[0, h, 0]} span={d} len={w} rise={d * 0.32} along="x" m={m} over={0.45} />
    <Bx p={[0, h - 0.1, d / 2 + 0.05]} s={[w, 0.2, 0.1]} m={m.trim} />
    {[-1, 1].map((sx) => <Bx key={sx} p={[sx * (w / 2 - 0.06), h / 2, d / 2 + 0.03]} s={[0.14, h, 0.08]} m={m.trim} />)}
    {Array.from({length: nW}, (_, i) => -w / 2 + 1.5 + i * 3).filter((x) => Math.abs(x - dx) > 0.9).map((x) => <Win key={x} p={[x, 1.6, d / 2]} w={1.1} h={1.35} m={m} />)}
    {two && Array.from({length: nW}, (_, i) => <Win key={'u' + i} p={[-w / 2 + 1.5 + i * 3, h * 0.72, d / 2]} w={1} h={1.2} m={m} />)}
    {/* front door + stoop + porch light */}
    <mesh geometry={PLANE} material={c % 2 ? R.doorRed : R.doorWhite} position={[dx, 1.42, d / 2 + 0.02]} scale={[0.95, 2.05, 1]} />
    <Bx p={[dx, 2.5, d / 2 + 0.05]} s={[1.25, 0.14, 0.1]} m={m.trim} /><Bx p={[dx - 0.55, 1.45, d / 2 + 0.05]} s={[0.12, 2.1, 0.1]} m={m.trim} /><Bx p={[dx + 0.55, 1.45, d / 2 + 0.05]} s={[0.12, 2.1, 0.1]} m={m.trim} />
    <WB p={[dx, 0.2, d / 2 + 0.55]} s={[1.6, 0.4, 1.1]} m={R.concrete(1, 1)} tile={3} />
    <Bx p={[dx + 0.85, 1.9, d / 2 + 0.08]} s={[0.14, 0.24, 0.12]} m={WIN_NIGHT ? m.winLit : m.win} />
    <Bed R={R} x0={-w / 2 + 0.3} x1={dx - 0.9} z0={d / 2 + 0.05} z1={d / 2 + 0.9} seed={c * 7 + 3} />
  </group>; };

/** green garden hose: a lazy curve across the lawn to a yellow sprinkler */
const Hose: React.FC<{m: SubMats}> = ({m}) => {
  const g = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-3.4, 0.03, 0.6], [-3.0, 0.03, 3.5], [-1.6, 0.03, 5.2], [-2.6, 0.03, 7.4], [-1.5, 0.03, 9.6], [-1.1, 0.03, 11.4], [-0.8, 0.03, 12.2]].map((v) => new THREE.Vector3(...(v as V3)))), 80, 0.025, 8), []);
  return <group><mesh geometry={g} material={m.hose} castShadow />
    <group position={[-0.62, 0, 12.35]} rotation={[0, 0.6, 0]}><Bx p={[0, 0.05, 0]} s={[0.5, 0.1, 0.14]} m={m.yellow} /><Bx p={[0, 0.12, 0]} s={[0.34, 0.05, 0.06]} m={m.hose} /></group></group>;
};

/** black lamp post with a glass lantern (RC: between the porch and the garage) */
export const Lamp: React.FC<{p: V3; m: SubMats}> = ({p, m}) => <group position={p}>
  <Bx p={[0, 1.2, 0]} s={[0.08, 2.4, 0.08]} m={m.black} /><Bx p={[0, 0.06, 0]} s={[0.22, 0.12, 0.22]} m={m.black} />
  <Bx p={[0, 2.55, 0]} s={[0.26, 0.32, 0.26]} m={WIN_NIGHT ? m.winLit : m.win} /><Bx p={[0, 2.76, 0]} s={[0.34, 0.08, 0.34]} m={m.black} />
  {WIN_NIGHT && <pointLight position={[0, 2.5, 0.3]} color="#ffb064" intensity={7} distance={9} decay={1.35} />}</group>;

const NEIGH: {p: V3; ry: number; w: number; d: number; h: number; c: number}[] = [
  {p: [-36, 0, -3], ry: 0, w: 9, d: 8, h: 3.4, c: 2}, {p: [26, 0, -7], ry: 0, w: 11, d: 9, h: 3.6, c: 3},
  {p: [33, 0, -2], ry: 0, w: 9, d: 8, h: 3.6, c: 0}, {p: [46, 0, -3], ry: 0, w: 10, d: 9, h: 5.0, c: 1},
  // across the street (facing -z)
  {p: [-14, 0, 33], ry: Math.PI, w: 11, d: 9, h: 5.2, c: 2}, {p: [2, 0, 34], ry: Math.PI, w: 10, d: 9, h: 3.6, c: 0}, {p: [17, 0, 33], ry: Math.PI, w: 11, d: 9, h: 5.4, c: 3},
  {p: [32, 0, 34], ry: Math.PI, w: 9, d: 8, h: 3.4, c: 1}, {p: [-29, 0, 34], ry: Math.PI, w: 10, d: 9, h: 3.6, c: 3},
  // the next block down the road (RC 10.4: small white houses far behind the car)
  {p: [62, 0, 6], ry: -Math.PI / 2, w: 9, d: 8, h: 4.6, c: 0}, {p: [64, 0, 22], ry: -Math.PI / 2, w: 10, d: 8, h: 3.6, c: 2}, {p: [70, 0, -12], ry: -Math.PI / 2, w: 9, d: 8, h: 5.0, c: 1},
];
const TREES: TreeSpot[] = (() => { const r = rng(311), a: TreeSpot[] = [];
  const add = (x: number, z: number, h: number) => a.push({p: [x, 0, z], h, kind: r() > 0.9 ? 'pine' : 'round', c: Math.floor(r() * 5)});
  for (let i = 0; i < 26; i++) add(-60 + r() * 130, -16 - r() * 30, 9 + r() * 8);      // behind the houses
  for (let i = 0; i < 10; i++) add(-50 + r() * 110, 40 + r() * 20, 8 + r() * 7);        // behind the houses across the street
  for (let i = 0; i < 14; i++) add(55 + r() * 40, -30 + r() * 70, 8 + r() * 8);         // down the road (RC 10.4 background)
  add(-30, 8, 6.5);                   // street trees on the lawns
  return a; })();

/** the hedge along the driveway's far side (RC 10.4-13.0: a dark green hedge behind the car) */
const Hedge: React.FC<{m: SubMats; z1?: number}> = ({m, z1 = 13.2}) => { const mat = useMemo(() => { const t = (m.lawn.map as THREE.Texture).clone(); t.repeat.set(3, 3); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({map: t, color: '#3f7a2c', roughness: 1, emissive: '#1d3d10', emissiveIntensity: 0.25}); }, [m]);
  const r = rng(77); const balls: [number, number, number, number][] = [];
  for (let z = -3; z <= z1; z += 0.6) balls.push([12.5 + (r() - 0.5) * 0.15, 0.32 + r() * 0.06, z, 0.5 + r() * 0.08]);
  return <group>{balls.map(([x, y, z, s], i) => <mesh key={i} position={[x, y, z]} scale={[s * 0.9, s * 0.75, s]} material={mat}><sphereGeometry args={[1, 14, 10]} /></mesh>)}</group>; };

/** real grass blades on the front lawn near the lawn cameras (RC: tall sunlit blades fill the foreground) */
const GRASS_N = 70000;
const GrassField: React.FC<{apron: boolean}> = ({apron}) => { const mesh = useMemo(() => {
    const g = new THREE.BufferGeometry(); const w = 0.018;
    g.setAttribute('position', new THREE.Float32BufferAttribute([-w, 0, 0, w, 0, 0, 0, 1, 0], 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute([0.3, 0.55, 0.1, 0.3, 0.55, 0.1, 0.52, 0.84, 0.24], 3)); g.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({vertexColors: true, side: THREE.DoubleSide, roughness: 0.8, emissive: '#3c7a16', emissiveIntensity: 0.4});
    const im = new THREE.InstancedMesh(g, mat, GRASS_N); const r = rng(4242), o = new THREE.Object3D(); let n = 0;
    while (n < GRASS_N) { const x = -17 + r() * 17.6, z = 3.5 + r() * 10.45;
      if (apron && x > -4 && z > 7.5) continue;                       // the concrete apron
      const h = 0.06 + r() * 0.1; o.position.set(x, 0, z); o.rotation.set((r() - 0.5) * 0.5, r() * Math.PI, (r() - 0.5) * 0.5); o.scale.set(1, h, 1); o.updateMatrix(); im.setMatrixAt(n++, o.matrix); }
    im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; im.layers.set(3); im.userData.auditSkip = true; return im; }, [apron]);
  return <primitive object={mesh} />; };

export const Suburb: React.FC<{m: SubMats; apron?: boolean; door?: number; moneyWin?: boolean; ventY?: number; night?: boolean; grass?: boolean; roofRise?: number; near?: boolean; pave?: boolean}> = ({m, apron = false, door = 0, moneyWin = false, ventY, night = false, grass = true, roofRise, near = false, pave = false}) => {
  WIN_NIGHT = night && WIN_MIX.on; const R = useRealMats();
  m.siding.emissiveIntensity = night ? 0.05 : 0.18; m.trim.emissiveIntensity = night ? 0.05 : 0.15; m.concrete.emissiveIntensity = night ? 0.1 : 0.12; m.garage.emissiveIntensity = m.garageCash.emissiveIntensity = night ? 0.05 : 0.15;
  return <group>
  {/* lawn everywhere, driveway, front walk, sidewalk, curb, street */}
  <Flat x0={-120} x1={140} z0={-80} z1={110} y={-0.005} m={m.lawn} />
  {!near && <Flat x0={0.8} x1={7.6} z0={1.2} z1={15.4} y={0.012} m={m.concrete} />}
  {/* RC 29.5-32.4: a wide concrete apron runs from the garage front out to the sidewalk */}
  {near && <Flat x0={pave ? -0.6 : 4.4} x1={14.5} z0={1.2} z1={9.8} y={0.013} m={m.concrete} />}
  {apron && <Flat x0={-4} x1={0.8} z0={7.5} z1={14.0} y={0.011} m={m.concrete} />}
  {grass && <GrassField apron={apron} />}
  {REAL.on && !near ? <Street R={R} x0={-120} x1={140} z0={15.6} z1={23.6} /> : <>
  <Flat x0={-120} x1={140} z0={14.0} z1={15.4} y={0.012} m={m.concrete} />
  {!near && <Bx p={[10, 0.06, 15.5]} s={[260, 0.12, 0.2]} m={m.curb} />}
  <Flat x0={-120} x1={140} z0={15.6} z1={23.6} y={0.0} m={m.street} />
  {!near && <Bx p={[10, 0.06, 23.7]} s={[260, 0.12, 0.2]} m={m.curb} />}</>}
  {/* RC 29.5-32.4: the street runs nearer past the yard (z 11.1..18), the old street is grassed over */}
  {near && <>
    <Flat x0={-60} x1={140} z0={9.8} z1={10.9} y={0.018} m={m.concrete} />
    <Bx p={[40, 0.06, 11.0]} s={[200, 0.12, 0.2]} m={m.curb} />
    <Flat x0={-60} x1={140} z0={11.1} z1={18.0} y={0.019} m={m.street} />
    <Bx p={[40, 0.06, 18.1]} s={[200, 0.12, 0.2]} m={m.curb} />
    <Flat x0={-60} x1={140} z0={18.2} z1={25.4} y={0.02} m={m.lawn} />
  </>}
  {!REAL.on && <Flat x0={-120} x1={140} z0={23.8} z1={25.2} y={0.012} m={m.concrete} />}
  {/* a cross street down the road (RC 10.4 background) */}
  <Flat x0={50} x1={58} z0={-80} z1={110} y={0.002} m={REAL.on ? R.asphalt(1.3, 30) : m.street} />
  <House m={m} door={door} moneyWin={moneyWin} ventY={ventY} night={night} roofRise={roofRise} />
  <Lamp p={[-1.0, 0, 3.4]} m={m} />
  <Hose m={m} />
  {/* RC 29.5-32.4: only a short hedge stands behind Zain, so the street shows past the driveway */}
  <Hedge m={m} z1={near ? 2.6 : 13.2} />
  {NEIGH.map((h, i) => <Neighbour key={i} {...h} m={m} />)}
  <Trees3D list={TREES} tint={night ? '#26344c' : undefined} /> {/* RC night: the crowns go dark blue-green, only rimmed by the sky */}
</group>; };
