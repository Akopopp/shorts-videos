// RC WORLD KIT - STEAM TRAIN v2 from a real modelled mesh: public/models/train.glb, built with SCULTA (public/models/train.sculta,
// `npx sculta-3d eval --scene --no-strict --out train.glb train.sculta`). Black + gold 4-6-0 locomotive, tender, maroon clerestory coaches.
// The GLB holds named parts (loco_*, tender_*, coach_*, wheelD_*, wheelS_*, wheelT_*), each at its own local origin (front = x 0, Y up).
// This file loads it once (delayRender), swaps in tuned PBR materials, places the cars, spins the wheels, drives the gold rods,
// slides the coach doors and puffs steam. Metal needs reflections: <TrainEnv /> gives the scene a soft studio environment map.
//   <TrainEnv />   <Train3D front={x} dist={d} f={f} cars={3} open={0..1} />   (mesh data baked by tools/glb2ts.mjs)
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {TRAIN_MESH} from './trainMesh';
import {sign, radialTex, rng} from './mats';

export type V3 = [number, number, number];
export const LOCO_L = 9.45, GAP = 0.35, TENDER_L = 5.5, COACH_L = 13, COACH_PITCH = 13 + 1.8;
/** cab: centre x behind the front, floor height, the side window opening (driver shows through it) */
export const CAB = {dx: -8.25, floor: 1.55, winZ: 1.42};
export const STACK = {dx: -1.72, top: 4.9};
export const tenderFront = () => -(LOCO_L + GAP);
/** coach k (0 = first): x of its body front behind the train front (its end platform sticks out 0.87 m ahead of this) */
export const coachFront = (k: number) => -(LOCO_L + GAP + TENDER_L + 0.95 + k * COACH_PITCH);
/** the coach end doors (x offsets from the coach front) - passengers step out of these onto the end platform / station platform */
export const COACH_DOORS = [-0.6, -COACH_L + 0.6], COACH_FLOOR = 1.05;

/** decode the baked mesh data (src/engine/kits/rcworld/trainMesh.ts, generated from the sculta GLB) - synchronous, no loading */
const b64f = (s: string) => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; };
let GEO: Record<string, {geo: THREE.BufferGeometry; mat: string}> | null = null;
function trainGeos() {
  if (GEO) return GEO; GEO = {};
  for (const [name, d] of Object.entries(TRAIN_MESH)) { const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(b64f(d.pos)), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(b64f(d.nor)), 3));
    if (d.idx) geo.setIndex(new THREE.BufferAttribute(new Uint32Array(b64f(d.idx)), 1)); geo.computeBoundingSphere(); GEO[name] = {geo, mat: d.mat}; }
  return GEO;
}
/** kept for the old call sites: the train is always ready now */
export function useTrainGLB(): true { return true; }
/** soft studio reflections for the whole scene (gold and glossy black paint need something to reflect) */
export const TrainEnv: React.FC<{k?: number}> = ({k = 0.55}) => {
  const {gl, scene} = useThree();
  useMemo(() => { const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose(); }, [gl, scene]);
  (scene as THREE.Scene & {environmentIntensity?: number}).environmentIntensity = k;
  return null;
};

function makeMats() {
  const gold = new THREE.MeshStandardMaterial({color: '#ffc75a', metalness: 1, roughness: 0.24, envMapIntensity: 1.6});
  const black = new THREE.MeshStandardMaterial({color: '#17181d', metalness: 0.35, roughness: 0.22, envMapIntensity: 1.2});
  const wheel = new THREE.MeshStandardMaterial({color: '#151517', metalness: 0.45, roughness: 0.35});
  const maroon = new THREE.MeshStandardMaterial({color: '#8a2219', metalness: 0.05, roughness: 0.28, envMapIntensity: 1.0, map: sign(512, 512, mahogany)});
  const inside = new THREE.MeshStandardMaterial({color: '#3a2010', emissive: '#ffb060', emissiveIntensity: 0.9});
  const clere = new THREE.MeshStandardMaterial({color: '#f0d8a0', emissive: '#ffd090', emissiveIntensity: 1.1});
  const lamp = new THREE.MeshStandardMaterial({color: '#fff6dc', emissive: '#ffe2a0', emissiveIntensity: 7});
  const coal = new THREE.MeshStandardMaterial({color: '#1c1a19', roughness: 0.85});
  const scroll = new THREE.MeshStandardMaterial({map: sign(512, 160, goldScroll), transparent: true, alphaTest: 0.3, metalness: 0.9, roughness: 0.3, color: '#ffffff'});
  const door = new THREE.MeshStandardMaterial({color: '#7a1c15', roughness: 0.35, map: sign(128, 256, doorPanel)});
  const glass = new THREE.MeshStandardMaterial({color: '#2a3844', metalness: 0.7, roughness: 0.06, envMapIntensity: 2});
  const puff = new THREE.MeshBasicMaterial({color: '#f6f0e8', map: radialTex(0.25), transparent: true, depthWrite: false, opacity: 0.6});
  return {gold, black, wheel, maroon, inside, clere, lamp, coal, scroll, door, puff, glass};
}
const MAT_OF: Record<string, keyof ReturnType<typeof makeMats>> = {gold: 'gold', loco_black: 'black', loco_cab: 'black', wheel_black: 'wheel', maroon: 'maroon', coach_in: 'inside', clere: 'clere', lamp: 'lamp', coal: 'coal', glass: 'glass'};

/** box-projected UVs (sculta GLBs come without UVs): each vertex projects along its dominant normal axis, 1 m = `k` texture repeats */
function boxUV(geo: THREE.BufferGeometry, k = 0.5) {
  if (geo.attributes.uv) return geo; const p = geo.attributes.position, n = geo.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)), x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const [u, v] = az >= ax && az >= ay ? [x, y] : ax >= ay ? [z, y] : [x, z]; uv[2 * i] = u * k; uv[2 * i + 1] = v * k; }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return geo;
}
/** every named mesh with our materials, shadows on */
function useParts() {
  return useMemo(() => {
    const M = makeMats(), parts: Record<string, THREE.Mesh> = {};
    for (const [name, d] of Object.entries(trainGeos())) { const key = MAT_OF[d.mat] ?? 'black';
      const c = new THREE.Mesh(key === 'maroon' ? boxUV(d.geo.clone(), 0.35) : d.geo, M[key]); c.castShadow = key !== 'inside' && key !== 'clere'; c.receiveShadow = true; c.name = name; parts[name] = c; }
    return {parts, M};
  }, []);
}
/** clones are made once per (instance key) and reused every frame - no per-frame object churn (long renders ran out of memory) */
const CLONES = new Map<string, THREE.Mesh>();
const cl = (key: string, m: THREE.Mesh) => { let c = CLONES.get(key); if (!c) { c = m.clone(); CLONES.set(key, c); } return c; };
const P: React.FC<{m: THREE.Mesh; k: string; p?: V3; r?: V3}> = ({m, k, p, r}) => <primitive object={cl(k, m)} position={p} rotation={r} />;
const BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1);

/** the train at front position `front`; `dist` = distance travelled (wheel spin + rods); `open` = coach doors 0..1 */
export const Train3D: React.FC<{g?: unknown; front: number; dist: number; f: number; cars?: number; open?: number; hollow?: number}> = ({front, dist, f, cars = 3, open = 0, hollow = -1}) => {
  const {parts: Q, M} = useParts(); void f;
  const W = (name: string, x: number, y: number, z: number, r: number, k: string) => [Q[name + '_black'], Q[name + '_gold']].filter(Boolean).map((m, i) =>
    <primitive key={k + i} object={cl(k + ':' + i, m)} position={[x, y, z]} rotation={[0, 0, -dist / r]} />);
  const aD = -dist / 0.8, drv = [-3.4, -5.12, -6.84], crank = 0.42;
  const rods = [-1, 1].map((s) => { const ph = aD + (s > 0 ? 0 : Math.PI / 2), dx = Math.cos(ph) * crank, dy = Math.sin(ph) * crank, z = s * 1.27;
    const cx = -2.1, mx = drv[1] + dx, my = 0.8 + dy, len = Math.hypot(mx - cx, my - 1.22);
    return <group key={'rod' + s}>
      <mesh geometry={BOX} material={M.gold} position={[(drv[0] + drv[2]) / 2 + dx, 0.8 + dy, z]} scale={[drv[0] - drv[2] + 0.22, 0.11, 0.05]} castShadow />
      <mesh geometry={BOX} material={M.gold} position={[(cx + mx) / 2, (1.22 + my) / 2, z + s * 0.05]} rotation={[0, 0, Math.atan2(my - 1.22, mx - cx)]} scale={[len, 0.1, 0.05]} castShadow />
      <mesh geometry={BOX} material={M.gold} position={[cx + 0.15 + dx * 0.15, 1.22, z]} scale={[0.4, 0.18, 0.08]} />
    </group>; });
  return <group position={[front, 0, 0]}>
    {/* LOCO */}
    {Object.keys(Q).filter((n) => n.startsWith('loco_')).map((n) => <P key={n} k={n} m={Q[n]} />)}
    {[-1, 1].flatMap((s) => [...drv.flatMap((x, i) => W('wheelD', x, 0.8, s * 1.12, 0.8, 'd' + s + i)), ...[-0.95, -1.9].flatMap((x, i) => W('wheelS', x, 0.42, s * 1.0, 0.42, 's' + s + i)),
      ...W('wheelS', -8.4, 0.42, s * 1.0, 0.42, 't' + s)])}
    {rods}
    <pointLight position={[-0.3, 3.74, 0]} intensity={3} distance={7} color={'#ffe2a0'} />
    {/* TENDER */}
    <group position={[tenderFront(), 0, 0]}>
      {Object.keys(Q).filter((n) => n.startsWith('tender_')).map((n) => <P key={n} k={n} m={Q[n]} />)}
      {[-1, 1].map((s) => <mesh key={'sc' + s} geometry={PLANE} material={M.scroll} position={[-2.7, 2.15, s * 1.405]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} scale={[3.2, 1.0, 1]} />)}
      {[-1, 1].flatMap((s) => [-0.7, -1.6, -3.8, -4.7].flatMap((x, i) => W('wheelT', x, 0.44, s * 1.0, 0.44, 'tt' + s + i)))}
    </group>
    {/* COACHES */}
    {Array.from({length: cars}, (_, k) => <group key={'c' + k} position={[coachFront(k), 0, 0]}>
      {Object.keys(Q).filter((n) => n.startsWith('coach_') && k !== hollow).map((n) => <P key={n} k={n + k} m={Q[n]} />)}
      {COACH_DOORS.flatMap((d) => [-1, 1].map((s) => <mesh key={'dr' + d + s} geometry={BOX} material={M.door} castShadow
        position={[d + (s > 0 ? -open * 0.62 : 0), 1.95, s * (1.385 + (s > 0 ? open * 0.05 : 0))]} scale={[0.74, 1.88, 0.04]} />))}
      {[-1, 1].flatMap((s) => [-1.4, -2.2, -3.0, -10.0, -10.8, -11.6].flatMap((x, i) => W('wheelT', x, 0.44, s * 1.0, 0.44, 'ct' + k + ':' + s + i)))}
    </group>)}
  </group>;
};

/** STEAM from the stack: puffs born along the stack's past path, rising, growing, fading - and fading near the lens */
export const Steam3D: React.FC<{f: number; frontAt: (t: number) => number; cam: V3; rate?: number}> = ({f, frontAt, cam, rate = 9}) => {
  const pool = useMemo(() => { const b = makeMats().puff; return Array.from({length: 32}, () => b.clone()); }, []);   // one material per live puff slot (no per-frame allocation)
  const jit = useMemo(() => { const r = rng(5); return Array.from({length: 400}, () => [r(), r(), r()]); }, []);
  const t = f / 30, n = 28, out: React.ReactNode[] = [], k0 = Math.floor(t * rate);
  for (let k = k0; k > k0 - n && k >= 0; k--) {
    const tb = k / rate, a = t - tb; if (a < 0) continue;
    const j = jit[k % jit.length], s = 0.5 + a * (1.2 + 0.6 * j[0]);
    const pp: V3 = [frontAt(tb) + STACK.dx - a * 1.3 + (j[1] - 0.5) * 0.5, STACK.top + a * (1.5 + 0.5 * j[2]), (j[2] - 0.5) * 0.6 - a * 0.3];
    const dc = Math.hypot(pp[0] - cam[0], pp[1] - cam[1], pp[2] - cam[2]), near = Math.max(0, Math.min(1, (dc - s * 0.8 - 0.8) / 3));
    const op = Math.max(0, 0.7 * (1 - a / 2.8)) * near; if (op <= 0.01) continue;
    const mat = pool[k % pool.length]; mat.opacity = op;
    out.push(<mesh key={k} geometry={PLANE} material={mat} position={pp} scale={[s, s, s]} onUpdate={(o) => o.lookAt(cam[0], cam[1], cam[2])} renderOrder={4} />);
  }
  return <>{out}</>;
};

// ---------------- canvas art ----------------
type G = CanvasRenderingContext2D;
function mahogany(g: G, w: number, h: number) {
  g.fillStyle = '#8a2219'; g.fillRect(0, 0, w, h); const r = rng(77);
  for (let i = 0; i < 160; i++) { const y = r() * h, a = 0.05 + r() * 0.12; g.strokeStyle = r() > 0.5 ? `rgba(40,6,4,${a})` : `rgba(200,90,60,${a * 0.7})`; g.lineWidth = 1 + r() * 3;
    g.beginPath(); for (let x = 0; x <= w; x += 16) { const yy = y + Math.sin(x / (40 + r() * 30) + i) * 4; x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); }
}
function goldScroll(g: G, w: number, h: number) {
  g.clearRect(0, 0, w, h); g.fillStyle = '#e8b84a'; g.strokeStyle = '#a8781e'; g.lineWidth = 4;
  const leaf = (cx: number, dir: number) => { g.beginPath(); g.moveTo(cx, h / 2); g.bezierCurveTo(cx + dir * 60, h * 0.1, cx + dir * 160, h * 0.15, cx + dir * 200, h * 0.45);
    g.bezierCurveTo(cx + dir * 150, h * 0.35, cx + dir * 120, h * 0.6, cx + dir * 170, h * 0.75); g.bezierCurveTo(cx + dir * 100, h * 0.9, cx + dir * 40, h * 0.75, cx, h / 2); g.fill(); g.stroke();
    g.beginPath(); g.arc(cx + dir * 175, h * 0.6, 14, 0, 7); g.stroke(); };
  leaf(w / 2 - 22, -1); leaf(w / 2 + 22, 1);
  g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283, rr = i % 2 ? 18 : 46; g.lineTo(w / 2 + Math.cos(a) * rr * 0.7, h / 2 + Math.sin(a) * rr); } g.closePath(); g.fill(); g.stroke();
}
function doorPanel(g: G, w: number, h: number) {
  g.fillStyle = '#7a1c15'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8a848'; g.lineWidth = 6; g.strokeRect(14, 20, w - 28, h * 0.4); g.strokeRect(14, h * 0.5, w - 28, h * 0.42);
  g.fillStyle = '#3a2412'; g.fillRect(22, 28, w - 44, h * 0.4 - 16); g.fillStyle = 'rgba(255,200,120,.5)'; g.fillRect(22, 28, w - 44, h * 0.4 - 16);
}
