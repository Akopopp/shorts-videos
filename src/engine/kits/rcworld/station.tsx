// RC WORLD KIT - COUNTRY RAILWAY STATION + LANDSCAPE (golden afternoon).
// Platform along the track (+z side), wooden canopy on posts, brick station building with lit windows, a name board, a WELCOME banner
// and bunting, benches, lamps, flower barrels, a luggage trolley; around it grass fields, rolling hills, trees, telegraph poles + wires,
// a fence on the far side. Everything takes the sun and casts real shadows.
//   <Station m={useStationMats()} />   <Landscape m={...} />
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {woodPlanks, brick, plaster, metal, pbr, grass, sign, rng, radialTex} from './mats';

export type V3 = [number, number, number];
export const PLATFORM = {x0: -30, x1: 34, z0: 1.75, z1: 6.6, h: 1.0};
export const NAME = 'MAPLE CREEK';

const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 14), SPH = new THREE.SphereGeometry(1, 16, 12), PLANE = new THREE.PlaneGeometry(1, 1);
const FLAGS = ['#d8402e', '#f0c040', '#2f7fc0', '#ffffff', '#3f9d4a'];

export function useStationMats() {
  return useMemo(() => {
    const deck = pbr(woodPlanks(30, 32, 52, 6, 101), {rep: [40, 3], rough: 0.8, ns: 1.0});
    const edge = pbr(brick(16, 103), {rep: [40, 0.7], rough: 0.85, ns: 1.2});
    const wall = pbr(brick(14, 105), {rep: [8, 2.5], rough: 0.85, ns: 1.2});
    const post = pbr(woodPlanks(140, 18, 32, 1, 107), {rep: [1, 2], rough: 0.6});
    const roof = pbr(woodPlanks(10, 30, 30, 10, 109), {rep: [16, 2], rough: 0.75, ns: 1.2});
    const trim = new THREE.MeshStandardMaterial({color: '#f1e6cc', roughness: 0.6});
    const green = new THREE.MeshStandardMaterial({color: '#2f5a44', roughness: 0.5, metalness: 0.2});
    const dark = pbr(metal('#25221f', 21), {rough: 0.5, metal: 0.4});
    const brass = new THREE.MeshStandardMaterial({color: '#d4a548', roughness: 0.3, metalness: 0.85});
    const yellow = new THREE.MeshStandardMaterial({color: '#e8c23a', roughness: 0.7});
    const board = new THREE.MeshStandardMaterial({map: sign(1024, 200, nameBoard), roughness: 0.5});
    const banner = new THREE.MeshStandardMaterial({map: sign(1024, 200, welcomeBanner), roughness: 0.8});
    const window = new THREE.MeshStandardMaterial({color: '#20160e', emissive: '#ffc070', emissiveMap: sign(128, 192, stationWindow), emissiveIntensity: 1.1, roughness: 0.2});
    const lantern = new THREE.MeshStandardMaterial({color: '#fff2c8', emissive: '#ffcf80', emissiveIntensity: 3.5});
    const flags = FLAGS.map((c) => new THREE.MeshStandardMaterial({color: c, roughness: 0.7, side: THREE.DoubleSide}));
    const clockF = new THREE.MeshStandardMaterial({map: sign(256, 256, clock), roughness: 0.4});
    const field = pbr(grass(7), {rep: [80, 80], rough: 0.95, ns: 0.6});
    const hill = pbr(grass(9), {rep: [8, 4], rough: 0.95, tint: '#b8d08a'});
    const leaf = [0, 1, 2].map((i) => new THREE.MeshStandardMaterial({color: ['#4f8a3a', '#6a9a3e', '#3f7535'][i], roughness: 0.85}));
    const bark = new THREE.MeshStandardMaterial({color: '#5a3e2a', roughness: 0.9});
    const flower = ['#e8504a', '#f4d040', '#e888c0', '#ffffff'].map((c) => new THREE.MeshStandardMaterial({color: c, roughness: 0.6}));
    const wire = new THREE.MeshBasicMaterial({color: '#2a2420'});
    const case_ = ['#8a4a2a', '#2f5a7a', '#6a2e3a'].map((c) => new THREE.MeshStandardMaterial({color: c, roughness: 0.5}));
    const poster0 = new THREE.MeshStandardMaterial({map: sign(256, 360, (g, w, h) => travelPoster(g, w, h, 0)), roughness: 0.8});
    const poster1 = new THREE.MeshStandardMaterial({map: sign(256, 360, (g, w, h) => travelPoster(g, w, h, 1)), roughness: 0.8});
    const ticket = new THREE.MeshStandardMaterial({map: sign(512, 140, (g, w, h) => { g.fillStyle = '#2f5a44'; g.fillRect(0, 0, w, h); g.fillStyle = '#f1e6cc'; g.font = 'bold 84px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.fillText('TICKETS', w / 2, 104); }), roughness: 0.6});
    const sack = new THREE.MeshStandardMaterial({color: '#c8b08a', roughness: 0.95});
    const shade = new THREE.MeshBasicMaterial({color: '#140c06', map: radialTex(0.2), transparent: true, opacity: 0.45, depthWrite: false});
    return {deck, edge, wall, post, roof, trim, green, dark, brass, yellow, board, banner, window, lantern, flags, clockF, field, hill, leaf, bark, flower, wire, case_, shade, poster0, poster1, ticket, sack};
  }, []);
}
export type StationMats = ReturnType<typeof useStationMats>;
const Bx: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3}> = ({p, s, m, r}) => <mesh geometry={BOX} material={m} position={p} scale={s} rotation={r} castShadow receiveShadow />;
const Cy: React.FC<{p: V3; r: number; h: number; m: THREE.Material}> = ({p, r, h, m}) => <mesh geometry={CYL} material={m} position={p} scale={[r, h, r]} castShadow receiveShadow />;

const Lamp: React.FC<{x: number; z: number; m: StationMats}> = ({x, z, m}) => <group position={[x, PLATFORM.h, z]}>
  <Cy p={[0, 1.4, 0]} r={0.06} h={2.8} m={m.green} /><Cy p={[0, 0.08, 0]} r={0.16} h={0.16} m={m.green} />
  <Bx p={[0, 2.95, 0]} s={[0.32, 0.4, 0.32]} m={m.lantern} /><Bx p={[0, 3.2, 0]} s={[0.42, 0.08, 0.42]} m={m.green} />
</group>;
const Bench: React.FC<{x: number; z: number; m: StationMats}> = ({x, z, m}) => <group position={[x, PLATFORM.h, z]}>
  <Bx p={[0, 0.45, 0]} s={[1.6, 0.06, 0.45]} m={m.post} /><Bx p={[0, 0.8, 0.2]} s={[1.6, 0.4, 0.05]} m={m.post} />
  {[-0.7, 0.7].map((dx) => <Bx key={dx} p={[dx, 0.25, 0.05]} s={[0.06, 0.5, 0.5]} m={m.dark} />)}
</group>;
const Barrel: React.FC<{x: number; z: number; m: StationMats; seed: number}> = ({x, z, m, seed}) => { const r = rng(seed);
  return <group position={[x, PLATFORM.h, z]}>
    <Cy p={[0, 0.3, 0]} r={0.32} h={0.6} m={m.post} />
    {Array.from({length: 9}, (_, i) => <mesh key={i} geometry={SPH} material={i < 3 ? m.leaf[i] : m.flower[Math.floor(r() * 4)]} position={[(r() - 0.5) * 0.45, 0.65 + r() * 0.2, (r() - 0.5) * 0.45]} scale={i < 3 ? 0.22 : 0.08} castShadow />)}
  </group>; };

export const Station: React.FC<{m: StationMats; f: number}> = ({m, f}) => {
  const P = PLATFORM, L = P.x1 - P.x0, cx = (P.x0 + P.x1) / 2, postsX = Array.from({length: 8}, (_, i) => -12 + i * 4);
  const sway = Math.sin(f * 0.11) * 0.06;
  return <>
    {/* platform deck + brick edge + yellow line */}
    <Bx p={[cx, P.h / 2, (P.z0 + P.z1) / 2]} s={[L, P.h, P.z1 - P.z0]} m={m.edge} />
    <mesh material={m.deck} position={[cx, P.h + 0.002, (P.z0 + P.z1) / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[L, P.z1 - P.z0]} /></mesh>
    <Bx p={[cx, P.h + 0.004, P.z0 + 0.35]} s={[L, 0.01, 0.12]} m={m.yellow} />
    <Bx p={[cx, P.h - 0.04, P.z0 - 0.03]} s={[L, 0.1, 0.14]} m={m.trim} />
    {/* station building */}
    <group position={[0, P.h, 9.2]}>
      <Bx p={[0, 2.0, 0]} s={[16, 4.0, 5.0]} m={m.wall} />
      <mesh material={m.roof} position={[0, 4.75, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow><cylinderGeometry args={[3.3, 3.3, 16.8, 3, 1]} /></mesh>
      {[-6, -3.5, 3.5, 6].map((x) => <group key={x}><mesh geometry={PLANE} material={m.window} position={[x, 2.1, -2.51]} rotation={[0, Math.PI, 0]} scale={[1.1, 1.6, 1]} />
        <Bx p={[x, 2.95, -2.55]} s={[1.3, 0.12, 0.1]} m={m.trim} /><Bx p={[x, 1.25, -2.55]} s={[1.3, 0.1, 0.14]} m={m.trim} /></group>)}
      <Bx p={[0, 1.25, -2.52]} s={[1.6, 2.5, 0.06]} m={m.green} /><Bx p={[0, 2.6, -2.55]} s={[1.8, 0.14, 0.1]} m={m.trim} />
      <group position={[0, 3.45, -2.6]}><Cy p={[0, 0, 0]} r={0.42} h={0.1} m={m.dark} /><mesh geometry={PLANE} material={m.clockF} position={[0, 0, -0.06]} rotation={[0, Math.PI, 0]} scale={0.74} /></group>
    </group>
    {/* canopy: posts, brackets, sloped roof, valance */}
    {postsX.map((x) => <group key={x}><Bx p={[x, P.h + 2.0, 5.7]} s={[0.18, 4.0, 0.18]} m={m.post} />
      <Bx p={[x, P.h + 3.75, 4.6]} s={[0.12, 0.12, 2.4]} m={m.post} r={[0.35, 0, 0]} /></group>)}
    <mesh material={m.roof} position={[2, P.h + 4.25, 4.6]} rotation={[-Math.PI / 2 + 0.16, 0, 0]} castShadow receiveShadow><boxGeometry args={[33, 5.2, 0.12]} /></mesh>
    <Bx p={[2, P.h + 3.82, 2.05]} s={[33, 0.35, 0.06]} m={m.trim} />
    {Array.from({length: 66}, (_, i) => <mesh key={'v' + i} geometry={SPH} material={m.trim} position={[-14.25 + i * 0.5, P.h + 3.64, 2.05]} scale={[0.25, 0.12, 0.04]} />)}
    {/* name board under the canopy, WELCOME banner + bunting */}
    <group position={[-2, P.h + 3.2, 2.3]}>
      {[-1.6, 1.6].map((x) => <Cy key={x} p={[x, 0.35, 0]} r={0.015} h={0.7} m={m.dark} />)}
      <Bx p={[0, 0, 0]} s={[4.4, 0.85, 0.08]} m={m.green} /><mesh geometry={PLANE} material={m.board} position={[0, 0, -0.045]} rotation={[0, Math.PI, 0]} scale={[4.2, 0.78, 1]} />
      <mesh geometry={PLANE} material={m.board} position={[0, 0, 0.045]} scale={[4.2, 0.78, 1]} />
    </group>
    {/* WELCOME banner on the station front (facing the track, out of the camera's way under the canopy) */}
    <mesh geometry={PLANE} material={m.banner} position={[0, P.h + 3.15 + sway * 0.05, 6.64]} rotation={[0, Math.PI, 0]} scale={[7.5, 1.25, 1]} />
    {[-12, -8, -4, 0, 4, 8, 12, 16].slice(0, 7).map((x0, j) => Array.from({length: 9}, (_, i) => { const u = i / 8, x = x0 + u * 4, y = P.h + 3.55 - Math.sin(u * Math.PI) * 0.45;
      return <mesh key={'b' + j + ':' + i} material={m.flags[(i + j) % m.flags.length]} position={[x, y - 0.14, 2.2]} rotation={[sway * (i % 2 ? 1 : -1), 0, Math.PI]} castShadow>
        <circleGeometry args={[0.17, 3, Math.PI / 2]} /></mesh>; }))}
    {/* station front detail: posters, ticket window, flower boxes under the windows, mail sacks + crates by the door */}
    {[[-4.8, 'poster0'], [4.8, 'poster1']].map(([x, k], i) => <mesh key={'po' + i} geometry={PLANE} material={i ? m.poster1 : m.poster0} position={[x as number, P.h + 1.6, 6.64]} rotation={[0, Math.PI, 0]} scale={[0.9, 1.25, 1]} />)}
    <mesh geometry={PLANE} material={m.ticket} position={[-2.0, P.h + 2.2, 6.63]} rotation={[0, Math.PI, 0]} scale={[1.4, 0.4, 1]} />
    {[-6, -3.5, 3.5, 6].map((x) => <group key={'fb' + x}><Bx p={[x, P.h + 1.08, 6.5]} s={[1.3, 0.22, 0.3]} m={m.post} />
      {[-0.45, -0.15, 0.15, 0.45].map((dx, j) => <mesh key={j} geometry={SPH} material={m.flower[(j + Math.round(x)) & 3]} position={[x + dx, P.h + 1.27, 6.48]} scale={0.11} castShadow />)}</group>)}
    {[[1.5, 6.15, 0.2], [2.1, 6.2, -0.3]].map(([x, z, r], i) => <mesh key={'ms' + i} geometry={SPH} material={m.sack} position={[x, P.h + 0.32, z]} rotation={[0, r, 0.2]} scale={[0.32, 0.36, 0.28]} castShadow />)}
    <Bx p={[-1.6, P.h + 0.3, 6.2]} s={[0.6, 0.6, 0.55]} m={m.post} /><Bx p={[-1.55, P.h + 0.8, 6.2]} s={[0.45, 0.4, 0.42]} m={m.post} r={[0, 0.3, 0]} />
    {/* furniture */}
    {[-10, 6, 14].map((x) => <Bench key={x} x={x} z={6.1} m={m} />)}
    {[-14, -6, 2, 10, 18, 31].map((x) => <Lamp key={x} x={x} z={2.35} m={m} />)}
    {[-8.2, -0.2, 12.2, 20].map((x, i) => <Barrel key={x} x={x} z={6.1} m={m} seed={i + 3} />)}
    <group position={[22, P.h, 5.2]} rotation={[0, 0.3, 0]}>
      <Bx p={[0, 0.45, 0]} s={[1.6, 0.08, 0.8]} m={m.post} />
      {[[-0.4, 0.75, 0.5, 0.5, 0.4], [0.35, 0.68, 0.6, 0.38, 0.45], [0.0, 1.12, 0.5, 0.3, 0.35]].map(([x, y, w, h, d], i) => <Bx key={i} p={[x, y, 0]} s={[w, h, d]} m={m.case_[i]} />)}
      {[-1, 1].map((s) => <mesh key={s} geometry={CYL} material={m.dark} position={[s * 0.6, 0.2, 0.42]} rotation={[Math.PI / 2, 0, 0]} scale={[0.2, 0.05, 0.2]} />)}
    </group>
  </>;
};

/** fields, hills, trees, telegraph poles + wires, far fence */
export const Landscape: React.FC<{m: StationMats}> = ({m}) => {
  const trees = useMemo(() => { const r = rng(17), out: [number, number, number][] = [];
    while (out.length < 70) { const x = -140 + r() * 220, z = (r() > 0.45 ? 1 : -1) * (12 + r() * 70); if (z > 0 && z < 15 && x > -20 && x < 30) continue; out.push([x, z, 0.8 + r() * 0.9]); }
    return out; }, []);
  const poles = Array.from({length: 14}, (_, i) => -140 + i * 14);
  return <>
    <mesh material={m.field} position={[-40, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[400, 400]} /></mesh>
    {[[-60, -95, 60, 14], [10, -110, 70, 18], [70, -90, 50, 12], [-30, 100, 70, 16], [60, 110, 60, 12], [-120, -60, 40, 10]].map(([x, z, r, h], i) =>
      <mesh key={'h' + i} geometry={SPH} material={m.hill} position={[x, -2, z]} scale={[r, h, r * 0.6]} receiveShadow />)}
    {trees.map(([x, z, s], i) => <group key={'t' + i} position={[x, 0, z]} scale={s}>
      <Cy p={[0, 1.2, 0]} r={0.18} h={2.4} m={m.bark} />
      <mesh geometry={SPH} material={m.leaf[i % 3]} position={[0, 3.0, 0]} scale={[1.5, 1.4, 1.5]} castShadow receiveShadow />
      <mesh geometry={SPH} material={m.leaf[(i + 1) % 3]} position={[0.6, 2.5, 0.4]} scale={1.0} castShadow />
      <mesh geometry={SPH} material={m.leaf[(i + 2) % 3]} position={[-0.6, 2.6, -0.3]} scale={1.05} castShadow />
    </group>)}
    {poles.map((x) => <group key={'p' + x} position={[x, 0, -11.5]}>
      <Cy p={[0, 3.5, 0]} r={0.1} h={7} m={m.bark} /><Bx p={[0, 6.6, 0]} s={[0.1, 0.1, 1.6]} m={m.bark} /><Bx p={[0, 6.1, 0]} s={[0.1, 0.1, 1.2]} m={m.bark} />
    </group>)}
    {[[6.6, -0.75], [6.6, 0.75], [6.1, -0.55], [6.1, 0.55]].map(([y, dz], i) => <mesh key={'w' + i} geometry={CYL} material={m.wire} position={[-50, y + 0.05, -11.5 + dz]} rotation={[0, 0, Math.PI / 2]} scale={[0.012, 182, 0.012]} />)}
    {Array.from({length: 40}, (_, i) => -140 + i * 5).map((x) => <group key={'f' + x}><Bx p={[x, 0.55, -14]} s={[0.1, 1.1, 0.1]} m={m.post} /></group>)}
    {[0.4, 0.85].map((y) => <Bx key={'fr' + y} p={[-42, y, -14]} s={[196, 0.08, 0.05]} m={m.post} />)}
  </>;
};

type G = CanvasRenderingContext2D;
function nameBoard(g: G, w: number, h: number) {
  g.fillStyle = '#f1e6cc'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2f5a44'; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20);
  g.fillStyle = '#2f5a44'; g.textAlign = 'center'; g.font = 'bold 120px Anton, Impact, sans-serif'; g.fillText(NAME, w / 2, 148);
}
function welcomeBanner(g: G, w: number, h: number) {
  g.fillStyle = '#c8302a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff4e0'; g.fillRect(0, 14, w, 8); g.fillRect(0, h - 22, w, 8);
  g.fillStyle = '#fff4e0'; g.textAlign = 'center'; g.font = 'bold 130px Anton, Impact, sans-serif'; g.fillText('WELCOME HOME!', w / 2, 152);
}
function stationWindow(g: G, w: number, h: number) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffd890'); gr.addColorStop(1, '#b07030'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#3a2a1a'; g.fillRect(w / 2 - 3, 0, 6, h); g.fillRect(0, h / 2 - 3, w, 6); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w * 0.4, 0); g.lineTo(0, h * 0.5); g.fill();
}
function clock(g: G, w: number, h: number) {
  g.fillStyle = '#f4ead6'; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 4, 0, 7); g.fill(); g.strokeStyle = '#25221f'; g.lineWidth = 10; g.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; g.fillStyle = '#25221f'; g.fillRect(w / 2 + Math.sin(a) * 96 - 4, h / 2 - Math.cos(a) * 96 - 4, 8, 8); }
  g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + 55, h / 2 + 10); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2, h / 2 - 85); g.stroke();
}
export const _unused = plaster;

/** SKY DOME: gradient (deep blue overhead -> pale blue -> warm gold at the horizon) + a sun glow, + soft clouds (golden hour, RC-clean) */
export const SkyDome: React.FC<{sun: V3; cam: V3}> = ({sun, cam}) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {uSun: {value: new THREE.Vector3(...sun).normalize()}},
    vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 uSun; varying vec3 vD;
      void main(){ float y = clamp(vD.y, -0.2, 1.0);
        vec3 top = vec3(0.20, 0.44, 0.82), mid = vec3(0.50, 0.70, 0.92), hor = vec3(1.0, 0.84, 0.60), low = vec3(0.92, 0.80, 0.66);
        vec3 c = y > 0.25 ? mix(mid, top, smoothstep(0.25, 0.9, y)) : y > 0.02 ? mix(hor, mid, smoothstep(0.02, 0.25, y)) : mix(low, hor, smoothstep(-0.2, 0.02, y));
        float s = max(dot(normalize(vD), normalize(uSun)), 0.0); c += vec3(1.0, 0.75, 0.45) * (pow(s, 12.0) * 0.45 + pow(s, 400.0) * 2.5);
        gl_FragColor = vec4(c, 1.0); }`}), [sun]);
  const clouds = useMemo(() => { const r = rng(29), t = cloudTex(); return Array.from({length: 14}, () => { const a = r() * 6.283, d = 300 + r() * 60;
    return {p: [Math.cos(a) * d, 40 + r() * 70, Math.sin(a) * d] as V3, s: 60 + r() * 70, m: new THREE.MeshBasicMaterial({map: t, transparent: true, depthWrite: false, fog: false, opacity: 0.75 + 0.2 * r(), color: '#fff3e6'})}; }); }, []);
  return <group position={cam}>
    <mesh material={mat} scale={420} renderOrder={-10}><sphereGeometry args={[1, 32, 16]} /></mesh>
    {clouds.map((c, i) => <mesh key={i} geometry={PLANE} material={c.m} position={c.p} scale={[c.s * 2, c.s * 0.7, 1]} renderOrder={-9} onUpdate={(o) => o.lookAt(0, c.p[1] * 0.6, 0)} />)}
  </group>;
};
function cloudTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d')!, r = rng(31);
  for (let i = 0; i < 18; i++) { const x = 40 + r() * 176, y = 50 + r() * 40, rad = 22 + r() * 30, gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(0.6, 'rgba(255,250,240,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function travelPoster(g: G, w: number, h: number, k: number) {
  const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, k ? '#f2a040' : '#4a90d0'); sky.addColorStop(1, k ? '#f6d080' : '#bfe0f0'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  g.fillStyle = k ? '#7a3a2a' : '#3a6a4a'; g.beginPath(); g.moveTo(0, h * 0.7); g.lineTo(w * 0.35, h * 0.38); g.lineTo(w * 0.6, h * 0.6); g.lineTo(w * 0.85, h * 0.42); g.lineTo(w, h * 0.55); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  g.fillStyle = '#1c1a1a'; g.fillRect(w * 0.15, h * 0.78, w * 0.5, h * 0.06); g.beginPath(); g.arc(w * 0.25, h * 0.86, 12, 0, 7); g.arc(w * 0.5, h * 0.86, 12, 0, 7); g.fill();
  g.fillStyle = '#fff4e0'; g.font = 'bold 40px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.fillText(k ? 'VISIT THE' : 'RIDE THE', w / 2, 52); g.fillText(k ? 'VALLEY' : 'LINE', w / 2, 96);
  g.strokeStyle = '#fff4e0'; g.lineWidth = 8; g.strokeRect(5, 5, w - 10, h - 10);
}
