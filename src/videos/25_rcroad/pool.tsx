// 25_rcroad WORLD D - RC 36.7-38.7 the backyard pool at night ("Yeah, I've got really weak neck"): Zain stands waist deep in a
// glowing cyan pool, phone at his ear, a big yellow rubber duck floating beside him. Behind: a light grey coping and a dark deck, a
// stack of striped beach towels on a lounger, two dark teal floats, the lime car parked half out of frame on the left, a wooden
// fence with a black lamp post, a dark neighbour house with two lit windows, dark trees and a palm against the navy sky. On the
// right the white lap-sided pool house with a warm lit doorway, a black wall sconce and a flat roof overhang; warm string lights
// hang in two sagging strands from the overhang across the yard.
// Axes: the camera sits at +z looking toward -z; the deck top is y = 0, the water surface y = -0.1.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {rng, sign} from '../../engine/kits/rcworld/mats';
import {useSuburbMats} from './suburb';

type V3 = [number, number, number];
const BOX = new THREE.BoxGeometry(1, 1, 1);
const Bx: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean}> = ({p, s, m, r, cast = true}) =>
  <mesh geometry={BOX} material={m} position={p} scale={s} rotation={r} castShadow={cast} receiveShadow />;

/** pool water opening (x0, x1, z0, z1) */
export const POOL: [number, number, number, number] = [-3.6, 1.05, -2.1, 0.8];
/** Zain's spot in the pool (floor point under him) and the duck's float point */
export const ZAIN_POOL: V3 = [0.2, -0.98, 0.3];
export const DUCK_AT: V3 = [0.78, -0.1, 0.0];
/** Dec 16: the handset at Zain's ear (screen right of his head, where the 'phone' act puts his fist) */
export const POOL_PHONE: V3 = [ZAIN_POOL[0] + 0.24, ZAIN_POOL[1] + 1.55, ZAIN_POOL[2] + 0.02];
const WATER_Y = -0.1, FLOOR_Y = -1.25;

/** brown fence boards with pointed tops (tile = 2 m wide) */
function fenceCanvas(g: CanvasRenderingContext2D, w: number, h: number) { const r = rng(41);
  g.clearRect(0, 0, w, h); const n = 14, bw = w / n;
  for (let i = 0; i < n; i++) { const x = i * bw, c = 0.85 + r() * 0.25; g.fillStyle = `rgb(${Math.round(132 * c)},${Math.round(78 * c)},${Math.round(52 * c)})`;
    g.beginPath(); g.moveTo(x + 1, h); g.lineTo(x + 1, h * 0.06); g.lineTo(x + bw / 2, 0); g.lineTo(x + bw - 1, h * 0.06); g.lineTo(x + bw - 1, h); g.fill();
    g.fillStyle = 'rgba(40,20,10,.35)'; g.fillRect(x + bw - 3, h * 0.05, 2, h); }
  g.fillStyle = 'rgba(60,30,15,.5)'; g.fillRect(0, h * 0.2, w, 5); g.fillRect(0, h * 0.78, w, 5); }
/** pool tiles: bright cyan with a faint grid */
function tileCanvas(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = '#35c9d8'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2;
  for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * w / 8, 0); g.lineTo(i * w / 8, h); g.stroke(); g.beginPath(); g.moveTo(0, i * h / 8); g.lineTo(w, i * h / 8); g.stroke(); } }
/** striped beach towels (folded edge view) */
function towelCanvas(g: CanvasRenderingContext2D, w: number, h: number) {
  const C = ['#e84a3b', '#f6f2e8', '#2fb3c8', '#f2c21a', '#4caf50', '#f6f2e8', '#1e6fd0'];
  for (let i = 0; i < 14; i++) { g.fillStyle = C[i % C.length]; g.fillRect(i * w / 14, 0, w / 14 + 1, h); } }
/** a palm silhouette against the night sky */
function palmCanvas(g: CanvasRenderingContext2D, w: number, h: number) {
  g.clearRect(0, 0, w, h); g.strokeStyle = '#0a0f1e'; g.fillStyle = '#0a0f1e'; g.lineCap = 'round';
  g.lineWidth = w * 0.035; g.beginPath(); g.moveTo(w * 0.5, h); g.quadraticCurveTo(w * 0.47, h * 0.6, w * 0.52, h * 0.32); g.stroke();
  const cx = w * 0.52, cy = h * 0.3; for (let k = 0; k < 11; k++) { const a = -Math.PI + (k / 10) * Math.PI * 1.0 - 0.05, L = w * (0.34 + 0.08 * Math.sin(k * 2.3));
    const ex = cx + Math.cos(a) * L, ey = cy + Math.sin(a) * L * 0.55 + L * 0.25;
    g.lineWidth = w * 0.012; g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + Math.cos(a) * L * 0.5, cy + Math.sin(a) * L * 0.5 - w * 0.05, ex, ey); g.stroke();
    for (let j = 1; j < 14; j++) { const u = j / 14, px = cx + (ex - cx) * u, py = cy + (ey - cy) * u - Math.sin(u * Math.PI) * w * 0.04, n = -Math.sin(a), m = Math.cos(a), ll = w * 0.06 * (1 - u * 0.6);
      g.lineWidth = w * 0.006; g.beginPath(); g.moveTo(px, py); g.lineTo(px + n * ll + m * ll * 0.3, py + m * ll * 0.5 + ll * 0.6); g.moveTo(px, py); g.lineTo(px - n * ll + m * ll * 0.3, py - m * ll * 0.5 + ll * 0.6); g.stroke(); } } }
/** a soft round glow for the bulbs */
function glowCanvas(g: CanvasRenderingContext2D, w: number, h: number) {
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,230,170,1)'); gr.addColorStop(0.25, 'rgba(255,200,120,.55)'); gr.addColorStop(1, 'rgba(255,180,90,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h); }

function usePoolMats() {
  return useMemo(() => {
    const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.85, envMapIntensity: 0, ...o});
    const T = (c: THREE.CanvasTexture, rx = 1, ry = 1) => { c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(rx, ry); c.anisotropy = 16; return c; };
    return {
      deck: std({color: '#4a4f62', roughness: 0.9}),
      coping: std({color: '#c9ccd2', roughness: 0.7, emissive: '#9fe6f0', emissiveIntensity: 0.12}),
      tile: std({map: T(sign(256, 256, tileCanvas), 3, 1), emissive: '#2ab8cc', emissiveIntensity: 0.75, roughness: 0.5}),
      tileFloor: std({map: T(sign(256, 256, tileCanvas), 4, 3), emissive: '#2ab8cc', emissiveIntensity: 0.7, roughness: 0.5}),
      water: new THREE.MeshPhysicalMaterial({color: '#5fe3f0', transparent: true, opacity: 0.42, roughness: 0.04, metalness: 0, emissive: '#1fa9c4', emissiveIntensity: 0.35, depthWrite: false}),
      fence: std({map: T(sign(512, 256, fenceCanvas), 4.5, 1), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9, emissive: '#3a1e10', emissiveIntensity: 0.2}),
      towel: std({map: sign(256, 32, towelCanvas), roughness: 0.9, emissive: '#ffffff', emissiveIntensity: 0.08}),
      lounger: std({color: '#d9d4c8', roughness: 0.7}),
      float: std({color: '#1d5f63', roughness: 0.5}),
      duck: new THREE.MeshToonMaterial({color: '#ffe52e', emissive: '#e8b800', emissiveIntensity: 0.45}),
      beak: std({color: '#ff8a1a', roughness: 0.4}),
      eye: std({color: '#0d0d10', roughness: 0.2}),
      black: std({color: '#15161b', roughness: 0.5, metalness: 0.3}),
      lit: new THREE.MeshBasicMaterial({color: new THREE.Color(1.7, 1.45, 1.0), toneMapped: false}),
      doorLit: new THREE.MeshBasicMaterial({color: new THREE.Color(1.25, 1.12, 0.82), toneMapped: false}),
      winRed: new THREE.MeshBasicMaterial({color: new THREE.Color(1.1, 0.35, 0.3), toneMapped: false}),
      winWhite: new THREE.MeshBasicMaterial({color: new THREE.Color(1.0, 0.95, 0.85), toneMapped: false}),
      nbr: std({color: '#1c2238', roughness: 0.9}),
      nbrRoof: std({color: '#121628', roughness: 0.9}),
      treeDark: std({color: '#0e1626', roughness: 1}),
      wire: new THREE.LineBasicMaterial({color: '#1a1a1e'}),
      bulb: new THREE.MeshBasicMaterial({color: new THREE.Color(2.4, 2.0, 1.3), toneMapped: false}),
      glow: new THREE.SpriteMaterial({map: sign(128, 128, glowCanvas), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.7}),
      palm: new THREE.MeshBasicMaterial({map: sign(512, 512, palmCanvas), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, fog: false}),
    };
  }, []);
}

/** a sagging strand of bulbs between two points */
const Strand: React.FC<{a: V3; b: V3; sag: number; n: number; m: ReturnType<typeof usePoolMats>}> = ({a, b, sag, n, m}) => {
  const pts = useMemo(() => Array.from({length: 33}, (_, i) => { const u = i / 32; return new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u); }), [a, b, sag]);
  const geo = useMemo(() => new THREE.BufferGeometry().setFromPoints(pts), [pts]);
  const bulbs = Array.from({length: n}, (_, i) => { const u = (i + 0.5) / n; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u) - 0.07, a[2] + (b[2] - a[2]) * u] as V3; });
  return <group><lineSegments geometry={geo} material={m.wire} />
    {bulbs.map((p, i) => <group key={i} position={p}><mesh material={m.bulb} scale={[0.055, 0.075, 0.055]}><sphereGeometry args={[1, 12, 10]} /></mesh>
      <sprite material={m.glow} scale={0.24} /></group>)}</group>;
};

/** the big rubber duck: body, raised tail, head, orange beak, two black eyes (faces -x, toward Zain) */
const Duck: React.FC<{p: V3; t: number; m: ReturnType<typeof usePoolMats>}> = ({p, t, m}) => {
  const bob = 0.02 * Math.sin(t * 2.6), rock = 0.05 * Math.sin(t * 2.1 + 1);
  return <group position={[p[0], p[1] + bob, p[2]]} rotation={[0, 0.5, rock]} scale={0.36}>
    <mesh material={m.duck} position={[0, 0.18, 0]} scale={[0.55, 0.36, 0.42]} castShadow><sphereGeometry args={[1, 28, 20]} /></mesh>
    <mesh material={m.duck} position={[0.42, 0.36, 0]} rotation={[0, 0, -0.7]} scale={[0.2, 0.28, 0.24]}><sphereGeometry args={[1, 18, 14]} /></mesh>
    <mesh material={m.duck} position={[-0.32, 0.72, 0]} scale={0.3} castShadow><sphereGeometry args={[1, 24, 18]} /></mesh>
    <mesh material={m.beak} position={[-0.62, 0.66, 0]} scale={[0.17, 0.06, 0.13]}><sphereGeometry args={[1, 16, 10]} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} material={m.eye} position={[-0.52, 0.8, s * 0.13]} scale={0.045}><sphereGeometry args={[1, 10, 8]} /></mesh>)}
  </group>;
};

export const PoolSet: React.FC<{t: number}> = ({t}) => {
  const m = usePoolMats(), sm = useSuburbMats();
  sm.siding.emissiveIntensity = 0.06; sm.trim.emissiveIntensity = 0.06;
  const [x0, x1, z0, z1] = POOL, D = 1.4, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, W = x1 - x0, Lz = z1 - z0;
  const WALL_Z = -2.95, HX0 = -0.35, WH = 2.35;
  return <group>
    {/* the deck round the pool opening */}
    <Bx p={[cx, -0.2, z0 - 6]} s={[40, 0.4, 12]} m={m.deck} />
    <Bx p={[cx, -0.2, z1 + 6]} s={[40, 0.4, 12]} m={m.deck} />
    <Bx p={[x0 - 10, -0.2, cz]} s={[20, 0.4, Lz]} m={m.deck} />
    <Bx p={[x1 + 10, -0.2, cz]} s={[20, 0.4, Lz]} m={m.deck} />
    {/* coping: a light grey lip all round */}
    <Bx p={[cx, 0.03, z0 - 0.14]} s={[W + 0.56, 0.08, 0.28]} m={m.coping} /><Bx p={[cx, 0.03, z1 + 0.14]} s={[W + 0.56, 0.08, 0.28]} m={m.coping} />
    <Bx p={[x0 - 0.14, 0.03, cz]} s={[0.28, 0.08, Lz]} m={m.coping} /><Bx p={[x1 + 0.14, 0.03, cz]} s={[0.28, 0.08, Lz]} m={m.coping} />
    {/* the tiled shell, lit from inside */}
    <mesh material={m.tileFloor} position={[cx, FLOOR_Y, cz]} rotation={[-Math.PI / 2, 0, 0]} scale={[W, Lz, 1]}><planeGeometry /></mesh>
    <mesh material={m.tile} position={[cx, (FLOOR_Y) / 2, z0]} scale={[W, -FLOOR_Y, 1]}><planeGeometry /></mesh>
    <mesh material={m.tile} position={[cx, FLOOR_Y / 2, z1]} rotation={[0, Math.PI, 0]} scale={[W, -FLOOR_Y, 1]}><planeGeometry /></mesh>
    <mesh material={m.tile} position={[x0, FLOOR_Y / 2, cz]} rotation={[0, Math.PI / 2, 0]} scale={[Lz, -FLOOR_Y, 1]}><planeGeometry /></mesh>
    <mesh material={m.tile} position={[x1, FLOOR_Y / 2, cz]} rotation={[0, -Math.PI / 2, 0]} scale={[Lz, -FLOOR_Y, 1]}><planeGeometry /></mesh>
    <mesh material={m.water} position={[cx, WATER_Y, cz]} rotation={[-Math.PI / 2, 0, 0]} scale={[W, Lz, 1]} renderOrder={2}><planeGeometry /></mesh>
    <pointLight position={[cx, -0.6, cz]} color="#62e2f4" intensity={5} distance={7} decay={1.5} />
    {/* the pool house on the right: lap siding, corner board, a warm lit doorway with its frame, a black sconce, a flat overhang */}
    <mesh material={sm.siding} position={[HX0 + 3, WH / 2, WALL_Z]} scale={[6, WH, 1]}><planeGeometry /></mesh>
    <mesh material={sm.siding} position={[HX0, WH / 2, WALL_Z - 2]} rotation={[0, -Math.PI / 2, 0]} scale={[4, WH, 1]}><planeGeometry /></mesh>
    <Bx p={[HX0 + 0.05, WH / 2, WALL_Z + 0.04]} s={[0.1, WH, 0.08]} m={sm.trim} />
    <mesh material={m.doorLit} position={[HX0 + 0.95, 0.86, WALL_Z + 0.02]} scale={[0.72, 1.72, 1]}><planeGeometry /></mesh>
    <Bx p={[HX0 + 0.95, 1.75, WALL_Z + 0.06]} s={[0.92, 0.1, 0.08]} m={sm.trim} /><Bx p={[HX0 + 0.55, 0.86, WALL_Z + 0.06]} s={[0.08, 1.72, 0.08]} m={sm.trim} /><Bx p={[HX0 + 1.35, 0.86, WALL_Z + 0.06]} s={[0.08, 1.72, 0.08]} m={sm.trim} />
    <pointLight position={[HX0 + 0.95, 1.1, WALL_Z + 0.8]} color="#ffd59a" intensity={3} distance={5} decay={1.6} />
    <Bx p={[HX0 + 0.3, 1.45, WALL_Z + 0.09]} s={[0.18, 0.3, 0.12]} m={m.black} />
    <Bx p={[HX0 + 2.8, WH + 0.38, WALL_Z + 0.4]} s={[6.6, 0.14, 1.9]} m={sm.trim} />
    <Bx p={[HX0 + 2.8, WH + 0.3, WALL_Z + 1.34]} s={[6.6, 0.24, 0.07]} m={sm.trim} />
    <Bx p={[HX0 - 0.5, WH + 0.24, WALL_Z + 0.4]} s={[0.07, 0.36, 1.9]} m={sm.trim} />
    {/* string lights: one strand along the overhang's edge, two sagging across the yard to a post on the far left */}
    <Strand a={[HX0 - 0.5, WH + 0.2, WALL_Z + 1.38]} b={[HX0 + 4.5, WH + 0.2, WALL_Z + 1.38]} sag={0.04} n={9} m={m} />
    <Strand a={[-3.2, 3.3, 1.6]} b={[HX0 + 1.6, WH + 0.25, WALL_Z + 1.38]} sag={0.25} n={9} m={m} />
    <Strand a={[-4.6, 2.3, -2.2]} b={[HX0 - 0.5, WH + 0.25, WALL_Z + 1.38]} sag={0.2} n={7} m={m} />
    <pointLight position={[-1.5, 2.2, -0.9]} color="#ffc983" intensity={4} distance={8} decay={1.5} />
    <pointLight position={[-3.5, 2.0, -3.0]} color="#ffc983" intensity={2.5} distance={6} decay={1.5} />
    {/* the wooden fence, a lamp post inside it, the dark neighbour house with two lit windows behind */}
    <mesh material={m.fence} position={[-4.5, 0.55, -6.6]} scale={[8.4, 1.1, 1]}><planeGeometry /></mesh>
    <Bx p={[-4.5, 0.85, -6.3]} s={[0.06, 1.7, 0.06]} m={m.black} />
    <Bx p={[-4.5, 1.78, -6.3]} s={[0.17, 0.26, 0.17]} m={m.lit} />
    <pointLight position={[-4.5, 1.78, -6.1]} color="#ffd08c" intensity={2} distance={4} decay={1.6} />
    <Bx p={[-5.2, 1.9, -11]} s={[9, 3.8, 3]} m={m.nbr} />
    <mesh material={m.nbrRoof} position={[-5.2, 3.8, -11]} rotation={[0, 0, Math.PI / 4]} scale={[3.2, 3.2, 3.1]}><boxGeometry /></mesh>
    <mesh material={m.winRed} position={[-6.1, 2.05, -9.48]} scale={[0.6, 0.85, 1]}><planeGeometry /></mesh>
    <mesh material={m.winWhite} position={[-3.3, 2.05, -9.48]} scale={[0.55, 0.75, 1]}><planeGeometry /></mesh>
    <mesh material={m.winWhite} position={[-8.6, 2.05, -9.48]} scale={[0.55, 0.75, 1]}><planeGeometry /></mesh>
    {/* dark tree masses and the palm against the sky */}
    {[[-6.5, 3.8, -14, 3.0], [-2.5, 4.2, -15, 3.0], [1.0, 3.5, -13, 2.4], [-9.5, 3.4, -13, 2.6]].map(([x, y, z, r], i) => <mesh key={i} material={m.treeDark} position={[x, y, z]} scale={[r, r * 0.9, r]}><sphereGeometry args={[1, 16, 12]} /></mesh>)}
    <mesh material={m.palm} position={[-3.3, 4.4, -9]} scale={[4.2, 4.2, 1]}><planeGeometry /></mesh>
    {/* poolside: a lounger with a stack of striped towels, two dark teal floats behind Zain */}
    <Bx p={[-2.6, 0.12, z0 - 0.55]} s={[1.1, 0.05, 0.5]} m={m.lounger} />
    {[0, 1, 2].map((i) => <Bx key={i} p={[-2.6 + (i % 2) * 0.03, 0.17 + i * 0.045, z0 - 0.55]} s={[0.85, 0.04, 0.42]} m={m.towel} />)}
    <mesh material={m.float} position={[-0.85, 0.3, z0 - 0.5]} rotation={[0, 0.3, Math.PI / 2]} scale={0.3} castShadow><torusGeometry args={[0.7, 0.42, 16, 28]} /></mesh>
    <mesh material={m.float} position={[-0.45, 0.27, z0 - 0.6]} scale={0.27} castShadow><sphereGeometry args={[1, 20, 16]} /></mesh>
    <Duck p={DUCK_AT} t={t} m={m} />
    <group position={POOL_PHONE} rotation={[0, -0.4, 0.15]}>
      <mesh><boxGeometry args={[0.05, 0.22, 0.1]} /><meshStandardMaterial color="#16161c" roughness={0.35} /></mesh></group>
    {/* RC 37.0: a short red-brown rail across the near corner (bottom left of frame) */}
    <Bx p={[-0.2, 0.32, 2.6]} s={[3.0, 0.05, 0.05]} m={m.fence} cast={false} />
  </group>;
};
