// RC WORLD KIT - LIVING COUNTRYSIDE: everything the background needs so a frame is never "empty grass + sky".
//   Mountains (layered, hazy blue far ridges), forest belts (instanced conifers + round trees), a small town behind the station
//   (houses with pitched roofs, lit windows, chimneys with smoke), a church with a steeple, a railway water tower, a red barn,
//   a WINDMILL that turns, golden wheat fields + hay bales, a dirt road, and flocks of BIRDS. All deterministic per frame.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {pbr, brick, siding, woodPlanks, plaster, radialTex, rng, paint, tex} from './mats';

export type V3 = [number, number, number];
const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 14), SPH = new THREE.SphereGeometry(1, 14, 10), PLANE = new THREE.PlaneGeometry(1, 1);
const CONE = new THREE.ConeGeometry(1, 1, 7), ROOF = (() => { const g = new THREE.CylinderGeometry(0.71, 0.71, 1, 3, 1); g.rotateZ(Math.PI / 2); g.rotateX(Math.PI / 6); return g; })();

function wheat(seed = 3) {
  return paint(256, 256, seed, (g, h, r) => { g.fillStyle = '#d9a840'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) { const x = r() * 256, y = r() * 256, lt = r() > 0.5; g.strokeStyle = lt ? `rgba(255,222,130,${0.4 + 0.4 * r()})` : `rgba(150,100,30,${0.3 + 0.4 * r()})`;
      g.lineWidth = 1 + r(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - 6 - r() * 6); g.stroke(); h.fillStyle = lt ? '#c0c0c0' : '#404040'; h.fillRect(x, y - 5, 1.5, 5); }
    for (let y = 0; y < 256; y += 16) { g.fillStyle = 'rgba(120,80,20,.18)'; g.fillRect(0, y, 256, 3); } });
}
function roofTiles(hue: number, seed: number) {
  return paint(256, 256, seed, (g, h, r) => { g.fillStyle = `hsl(${hue},45%,34%)`; g.fillRect(0, 0, 256, 256);
    for (let j = 0; j < 16; j++) for (let i = -1; i < 17; i++) { const x = i * 16 + (j % 2) * 8, y = j * 16, L = 30 + r() * 10;
      g.fillStyle = `hsl(${hue + (r() - 0.5) * 8},45%,${L}%)`; g.beginPath(); g.ellipse(x + 8, y + 10, 8, 7, 0, 0, Math.PI); g.fill();
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y + 14, 16, 2); h.fillStyle = '#c0c0c0'; h.fillRect(x + 1, y + 4, 14, 9); h.fillStyle = '#202020'; h.fillRect(x, y + 14, 16, 2); } });
}
function houseWin(lit: boolean) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 96; const g = c.getContext('2d')!;
  if (lit) { const gr = g.createLinearGradient(0, 0, 0, 96); gr.addColorStop(0, '#ffe0a0'); gr.addColorStop(1, '#d08a40'); g.fillStyle = gr; } else g.fillStyle = '#2a3446';
  g.fillRect(0, 0, 64, 96); g.fillStyle = '#f1e6cc'; g.fillRect(29, 0, 6, 96); g.fillRect(0, 44, 64, 6); g.strokeStyle = '#f1e6cc'; g.lineWidth = 8; g.strokeRect(0, 0, 64, 96);
  if (!lit) { g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.moveTo(4, 4); g.lineTo(26, 4); g.lineTo(4, 40); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function useCountryMats() {
  return useMemo(() => {
    const walls = [pbr(siding(40, 30, 78, 201), {rep: [3, 2], rough: 0.8}), pbr(siding(205, 30, 62, 203), {rep: [3, 2], rough: 0.8}), pbr(brick(14, 205), {rep: [3, 2], rough: 0.85}),
      pbr(plaster(45, 40, 80, 207), {rep: [2, 1], rough: 0.9}), pbr(siding(140, 22, 55, 209), {rep: [3, 2], rough: 0.8})];
    const roofs = [pbr(roofTiles(8, 211), {rep: [4, 2], rough: 0.7, ns: 1.2}), pbr(roofTiles(215, 213), {rep: [4, 2], rough: 0.7, ns: 1.2}), pbr(roofTiles(25, 215), {rep: [4, 2], rough: 0.7, ns: 1.2})];
    const barn = pbr(siding(2, 62, 36, 217), {rep: [5, 2], rough: 0.8}), wood = pbr(woodPlanks(28, 35, 38, 3, 219), {rep: [1, 2], rough: 0.8});
    const white = new THREE.MeshStandardMaterial({color: '#f1ead8', roughness: 0.7}), dark = new THREE.MeshStandardMaterial({color: '#2a2622', roughness: 0.6});
    const win = new THREE.MeshStandardMaterial({color: '#20160e', emissive: '#ffc070', emissiveMap: houseWin(true), emissiveIntensity: 1.0, roughness: 0.3});
    const glass = new THREE.MeshStandardMaterial({map: houseWin(false), roughness: 0.15, metalness: 0.3});
    const wheatM = pbr(wheat(), {rep: [10, 6], rough: 0.95, ns: 0.8});
    const hay = new THREE.MeshStandardMaterial({color: '#d9b25a', roughness: 0.95});
    const road = new THREE.MeshStandardMaterial({color: '#b08a60', roughness: 1});
    const mtn = ['#8d9aa6', '#a8b3be', '#c2cbd4'].map((c, i) => new THREE.MeshStandardMaterial({color: c, roughness: 1, flatShading: true, emissive: ['#4e5a68', '#66717e', '#7f8995'][i]}));
    const snow = new THREE.MeshStandardMaterial({color: '#f4f2ee', roughness: 0.9, flatShading: true});
    const pine = ['#2f5a3a', '#3a6a40', '#28503a'].map((c) => new THREE.MeshStandardMaterial({color: c, roughness: 0.9, flatShading: true}));
    const leaf = ['#4f8a3a', '#6a9a3e', '#5a8a30', '#88a040'].map((c) => new THREE.MeshStandardMaterial({color: c, roughness: 0.85}));
    const bark = new THREE.MeshStandardMaterial({color: '#5a3e2a', roughness: 0.9});
    const smoke = new THREE.MeshBasicMaterial({color: '#e8e2da', map: radialTex(0.2), transparent: true, depthWrite: false, opacity: 0.4});
    const bird = new THREE.MeshBasicMaterial({color: '#2a2622', side: THREE.DoubleSide});
    const tank = pbr(woodPlanks(25, 40, 36, 8, 221), {rep: [4, 1], rough: 0.8}), metal = new THREE.MeshStandardMaterial({color: '#3a3a3e', roughness: 0.5, metalness: 0.6});
    const sail = new THREE.MeshStandardMaterial({map: tex(paint(64, 256, 223, (g) => { g.fillStyle = '#efe6d0'; g.fillRect(0, 0, 64, 256); g.strokeStyle = '#6a4a2a'; g.lineWidth = 3;
      for (let y = 0; y < 256; y += 20) { g.beginPath(); g.moveTo(0, y); g.lineTo(64, y); g.stroke(); } g.strokeRect(1, 1, 62, 254); }).c), roughness: 0.8, side: THREE.DoubleSide});
    return {walls, roofs, barn, wood, white, dark, win, glass, wheatM, hay, road, mtn, snow, pine, leaf, bark, smoke, bird, tank, metal, sail};
  }, []);
}
export type CountryMats = ReturnType<typeof useCountryMats>;
const Bx: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3}> = ({p, s, m, r}) => <mesh geometry={BOX} material={m} position={p} scale={s} rotation={r} castShadow receiveShadow />;

/** a house: walls, pitched tiled roof, windows (some lit), door, chimney (+ smoke) */
const House: React.FC<{p: V3; ry: number; w: number; d: number; h: number; m: CountryMats; k: number; f: number}> = ({p, ry, w, d, h, m, k, f}) => {
  const wall = m.walls[k % m.walls.length], roof = m.roofs[k % m.roofs.length], t = f / 30;
  return <group position={p} rotation={[0, ry, 0]}>
    <Bx p={[0, h / 2, 0]} s={[w, h, d]} m={wall} />
    <mesh geometry={ROOF} material={roof} position={[0, h + d * 0.28, 0]} scale={[w + 0.5, d * 0.8, d * 1.15]} castShadow receiveShadow />
    {[-1, 1].map((s) => Array.from({length: Math.max(1, Math.floor(w / 2.4))}, (_, i) => { const x = -w / 2 + (i + 0.5) * (w / Math.max(1, Math.floor(w / 2.4)));
      return <mesh key={s + ':' + i} geometry={PLANE} material={(i + k) % 3 === 0 ? m.win : m.glass} position={[x, h * 0.62, s * (d / 2 + 0.02)]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} scale={[0.8, 1.15, 1]} />; }))}
    <Bx p={[w * 0.15, 0.9, d / 2 + 0.02]} s={[0.9, 1.8, 0.06]} m={m.wood} />
    <Bx p={[w * 0.3, h + d * 0.55, -d * 0.15]} s={[0.55, d * 0.9, 0.55]} m={m.walls[2]} />
    {Array.from({length: 6}, (_, i) => { const a = ((t * 0.6 + i / 6 + k * 0.13) % 1), s = 0.5 + a * 1.8;
      return <mesh key={'s' + i} geometry={PLANE} material={m.smoke} position={[w * 0.3 + a * 1.2, h + d * 0.95 + a * 4, -d * 0.15]} scale={[s, s, 1]} onUpdate={(o) => o.lookAt(o.position.x, o.position.y, o.position.z + 10)} renderOrder={2} />; })}
  </group>;
};
const Church: React.FC<{p: V3; ry: number; m: CountryMats}> = ({p, ry, m}) => <group position={p} rotation={[0, ry, 0]}>
  <Bx p={[0, 3.2, 0]} s={[6, 6.4, 11]} m={m.white} />
  <mesh geometry={ROOF} material={m.roofs[1]} position={[0, 6.4 + 1.9, 0]} scale={[6.6, 4.8, 11.6]} castShadow />
  <Bx p={[0, 5.5, 6.3]} s={[3, 11, 3]} m={m.white} />
  <mesh geometry={CONE} material={m.roofs[1]} position={[0, 13.5, 6.3]} scale={[2.3, 5, 2.3]} rotation={[0, Math.PI / 4, 0]} castShadow />
  <mesh geometry={PLANE} material={m.win} position={[0, 8.0, 7.82]} scale={[1, 1.6, 1]} />
  {[-3, 0, 3].map((z) => <mesh key={z} geometry={PLANE} material={m.win} position={[3.02, 3.5, z]} rotation={[0, Math.PI / 2, 0]} scale={[1, 2.2, 1]} />)}
</group>;
/** railway water tower on stilts by the track */
export const WaterTower: React.FC<{p: V3; m: CountryMats}> = ({p, m}) => <group position={p}>
  {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => <Bx key={i} p={[x * 1.3, 3, z * 1.3]} s={[0.3, 6, 0.3]} m={m.wood} r={[z * 0.06, 0, -x * 0.06]} />)}
  <mesh geometry={CYL} material={m.tank} position={[0, 7.6, 0]} scale={[2.3, 3.2, 2.3]} castShadow receiveShadow />
  <mesh geometry={CONE} material={m.roofs[0]} position={[0, 10.0, 0]} scale={[2.7, 1.6, 2.7]} castShadow />
  {[6.4, 8.8].map((y) => <mesh key={y} geometry={CYL} material={m.metal} position={[0, y, 0]} scale={[2.33, 0.12, 2.33]} />)}
  <Bx p={[2.6, 6.0, 0]} s={[1.6, 0.35, 0.35]} m={m.metal} r={[0, 0, -0.5]} />
</group>;
const Windmill: React.FC<{p: V3; ry: number; m: CountryMats; f: number}> = ({p, ry, m, f}) => <group position={p} rotation={[0, ry, 0]}>
  <mesh material={m.white} position={[0, 5, 0]} castShadow receiveShadow><cylinderGeometry args={[2.0, 3.0, 10, 12]} /></mesh>
  <mesh geometry={CONE} material={m.roofs[0]} position={[0, 11.2, 0]} scale={[2.5, 2.6, 2.5]} castShadow />
  <group position={[0, 9.3, 2.4]} rotation={[0, 0, f * 0.035]}>
    {[0, 1, 2, 3].map((i) => <group key={i} rotation={[0, 0, i * Math.PI / 2]}>
      <Bx p={[0, 3.6, 0]} s={[0.18, 7.2, 0.18]} m={m.wood} /><mesh geometry={PLANE} material={m.sail} position={[0.65, 4.2, 0.05]} scale={[1.2, 5.6, 1]} castShadow />
    </group>)}
    <mesh geometry={SPH} material={m.dark} scale={0.4} />
  </group>
</group>;
const Barn: React.FC<{p: V3; ry: number; m: CountryMats}> = ({p, ry, m}) => <group position={p} rotation={[0, ry, 0]}>
  <Bx p={[0, 2.8, 0]} s={[9, 5.6, 7]} m={m.barn} />
  <mesh geometry={ROOF} material={m.roofs[2]} position={[0, 5.6 + 1.9, 0]} scale={[9.6, 5.2, 7.6]} castShadow />
  <Bx p={[0, 1.8, 3.52]} s={[3.4, 3.6, 0.06]} m={m.barn} /><Bx p={[0, 1.8, 3.56]} s={[3.4, 0.2, 0.04]} m={m.white} />
  {[-1, 1].map((s) => <Bx key={s} p={[0, 1.8, 3.56]} s={[3.6, 0.18, 0.04]} m={m.white} r={[0, 0, s * 0.82]} />)}
</group>;

/** INSTANCED forest belt along a polyline band: conifers + round trees, varied scale */
const Forest: React.FC<{m: CountryMats; seed: number; n: number; x0: number; x1: number; z0: number; z1: number; avoid?: (x: number, z: number) => boolean}> = ({m, seed, n, x0, x1, z0, z1, avoid}) => {
  const objs = useMemo(() => {
    const r = rng(seed), o = new THREE.Object3D(), mk = (geo: THREE.BufferGeometry, mat: THREE.Material, cnt: number) => { const im = new THREE.InstancedMesh(geo, mat, cnt); im.castShadow = true; im.receiveShadow = true; im.count = 0; return im; };
    const pines = m.pine.map((pm) => mk(CONE, pm, n)), trunks = mk(CYL, m.bark, n * 2), crowns = m.leaf.map((lm) => mk(SPH, lm, n * 2));
    const put = (im: THREE.InstancedMesh, p: V3, s: V3) => { o.position.set(...p); o.rotation.set(0, r() * 6, 0); o.scale.set(...s); o.updateMatrix(); im.setMatrixAt(im.count++, o.matrix); };
    for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); if (avoid && avoid(x, z)) continue; const sc = 0.7 + r() * 0.9;
      if (r() < 0.55) { const h = 7 * sc; put(trunks, [x, 0.8 * sc, z], [0.2 * sc, 1.6 * sc, 0.2 * sc]); put(pines[i % 3], [x, 1.2 * sc + h / 2, z], [2.0 * sc, h, 2.0 * sc]); }
      else { put(trunks, [x, 1.3 * sc, z], [0.22 * sc, 2.6 * sc, 0.22 * sc]); put(crowns[i % 4], [x, 3.4 * sc, z], [1.9 * sc, 1.7 * sc, 1.9 * sc]); put(crowns[(i + 1) % 4], [x + 0.8 * sc, 2.8 * sc, z + 0.3 * sc], [1.2 * sc, 1.1 * sc, 1.2 * sc]); } }
    return [...pines, trunks, ...crowns];
  }, [m, seed, n, x0, x1, z0, z1, avoid]);
  return <>{objs.map((im, i) => <primitive key={i} object={im} />)}</>;
};
/** layered mountain ridges far away (hazy blue, snow caps on the far ones) */
const Mountains: React.FC<{m: CountryMats}> = ({m}) => {
  const peaks = useMemo(() => { const r = rng(91), out: {p: V3; s: V3; layer: number}[] = [];
    for (const side of [-1, 1]) for (let layer = 0; layer < 3; layer++) for (let i = 0; i < 9; i++) {
      const x = -230 + i * 52 + r() * 30, z = side * (150 + layer * 60 + r() * 25), h = (28 + r() * 30) * (1 + layer * 0.35), w = 40 + r() * 35;
      out.push({p: [x, -2, z], s: [w, h, w * 0.7], layer}); }
    for (const end of [-1, 1]) for (let layer = 0; layer < 3; layer++) for (let i = 0; i < 8; i++) {   // ranges at both ends of the line (ahead / behind the train)
      const z = -210 + i * 60 + r() * 25, x = end > 0 ? 230 + layer * 60 + r() * 25 : -300 - layer * 60 - r() * 25, h = (30 + r() * 32) * (1 + layer * 0.35), w = 45 + r() * 35;
      out.push({p: [x, -2, z], s: [w * 0.7, h, w], layer}); }
    return out; }, []);
  return <>{peaks.map((k, i) => <group key={i}>
    <mesh geometry={CONE} material={m.mtn[k.layer]} position={[k.p[0], k.p[1] + k.s[1] / 2, k.p[2]]} scale={k.s} receiveShadow />
    <mesh geometry={CONE} material={m.mtn[k.layer]} position={[k.p[0] + k.s[0] * 0.35, k.p[1] + k.s[1] * 0.3, k.p[2] + k.s[2] * 0.2]} scale={[k.s[0] * 0.7, k.s[1] * 0.6, k.s[2] * 0.7]} rotation={[0, 0.7, 0]} />
    {k.layer > 0 && k.s[1] > 50 && <mesh geometry={CONE} material={m.snow} position={[k.p[0], k.p[1] + k.s[1] * 0.86, k.p[2]]} scale={[k.s[0] * 0.28, k.s[1] * 0.28, k.s[2] * 0.28]} />}
  </group>)}</>;
};
/** flocks of birds: small V shapes flapping, gliding across the sky */
const Birds: React.FC<{m: CountryMats; f: number}> = ({m, f}) => {
  const t = f / 30, flocks: [number, number, number, number][] = [[-30, 28, -40, 5], [10, 34, 30, -4], [-60, 40, 10, 6]];
  return <>{flocks.flatMap(([x0, y0, z0, v], k) => Array.from({length: 7}, (_, i) => { const row = Math.ceil(i / 2), side = i % 2 ? 1 : -1, fl = Math.sin(t * 9 + i * 1.3 + k) * 0.6;
    const x = x0 + v * t - row * 1.6 * Math.sign(v), z = z0 + side * row * 1.4;
    return <group key={k + ':' + i} position={[x, y0 + Math.sin(t * 0.8 + i) * 0.4, z]} rotation={[0, v > 0 ? 0 : Math.PI, 0]}>
      {[-1, 1].map((s) => <mesh key={s} geometry={PLANE} material={m.bird} position={[0, 0, s * 0.35]} rotation={[s * (0.5 + fl), 0, 0]} scale={[0.35, 0.7, 1]} />)}
    </group>; }))}</>;
};

/** the whole countryside around a station at the origin (track along x at z = 0, station on +z) */
export const Countryside: React.FC<{m: CountryMats; f: number}> = ({m, f}) => {
  const houses = useMemo(() => { const r = rng(55), out: {p: V3; ry: number; w: number; d: number; h: number}[] = [];
    for (let i = 0; i < 16; i++) { const x = -30 + i * 4.6 + r() * 2, z = 18 + r() * 22; out.push({p: [x, 0, z], ry: (r() - 0.5) * 0.4, w: 4 + r() * 3, d: 4 + r() * 2, h: 3 + r() * 2.5}); }
    for (let i = 0; i < 7; i++) { const x = -90 + i * 12 + r() * 4, z = -(28 + r() * 15); out.push({p: [x, 0, z], ry: Math.PI + (r() - 0.5) * 0.5, w: 4 + r() * 2.5, d: 4 + r() * 2, h: 3 + r() * 2}); }
    return out; }, []);
  const avoidN = (x: number, z: number) => (z > 10 && z < 46 && x > -40 && x < 50) || Math.abs(z) < 12;
  return <>
    <Mountains m={m} />
    <Forest m={m} seed={3} n={420} x0={-200} x1={120} z0={48} z1={120} />
    <Forest m={m} seed={5} n={360} x0={-200} x1={120} z0={-120} z1={-40} />
    <Forest m={m} seed={7} n={60} x0={-140} x1={60} z0={-38} z1={-12} avoid={avoidN} />
    <Forest m={m} seed={9} n={420} x0={48} x1={210} z0={-110} z1={110} avoid={(x, z) => Math.abs(z) < 16 || (x < 70 && z > 0)} />
    <Forest m={m} seed={11} n={260} x0={-260} x1={-150} z0={-110} z1={110} avoid={(x, z) => Math.abs(z) < 16} />
    {/* wheat fields + hay bales (far side of the track) and a dirt road into town */}
    {[[-70, -22, 34, 14], [-20, -24, 30, 12], [25, -22, 26, 14]].map(([x, z, w, d], i) => <mesh key={'wf' + i} material={m.wheatM} position={[x, 0.02, z]} rotation={[-Math.PI / 2, 0, 0]} scale={[w, d, 1]} receiveShadow><planeGeometry args={[1, 1]} /></mesh>)}
    {Array.from({length: 9}, (_, i) => <mesh key={'hb' + i} geometry={CYL} material={m.hay} position={[-62 + i * 9.5, 0.75, -18 - (i % 3) * 3.5]} rotation={[Math.PI / 2, 0, i]} scale={[0.75, 1.4, 0.75]} castShadow receiveShadow />)}
    <mesh material={m.road} position={[-10, 0.015, 14]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[110, 3.2]} /></mesh>
    {houses.map((h, i) => <House key={i} {...h} m={m} k={i} f={f} />)}
    <Church p={[-14, 0, 44]} ry={0.1} m={m} />
    <WaterTower p={[-22, 0, -6.5]} m={m} />
    <Barn p={[-48, 0, -36]} ry={0.4} m={m} />
    <Windmill p={[-90, 0, -44]} ry={0.6} m={m} f={f} />
    <Birds m={m} f={f} />
    {/* ahead of the station along the line: semaphore signal, signal box, level crossing, a farmhouse + trees by the track */}
    <group position={[38, 0, -3.2]}>
      <mesh geometry={CYL} material={m.dark} position={[0, 3.5, 0]} scale={[0.09, 7, 0.09]} castShadow />
      <Bx p={[0.0, 6.4, 0.35]} s={[0.12, 0.3, 1.2]} m={m.barn} r={[0.6, 0, 0]} /><mesh geometry={SPH} material={m.win} position={[0, 6.4, -0.15]} scale={0.12} />
    </group>
    <group position={[44, 0, -9]} rotation={[0, 0.2, 0]}>
      <Bx p={[0, 1.4, 0]} s={[3.2, 2.8, 2.6]} m={m.walls[2]} /><Bx p={[0, 3.6, 0]} s={[3.4, 1.6, 2.8]} m={m.walls[0]} />
      <mesh geometry={PLANE} material={m.glass} position={[0, 3.6, 1.42]} scale={[2.8, 1.0, 1]} />
      <mesh geometry={ROOF} material={m.roofs[0]} position={[0, 4.4 + 0.7, 0]} scale={[3.8, 2.2, 3.2]} castShadow />
    </group>
    <mesh material={m.road} position={[56, 0.02, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} receiveShadow><planeGeometry args={[60, 4]} /></mesh>
    {[-1, 1].map((s) => <group key={'lx' + s} position={[53.5, 0, s * 3.4]}>
      <mesh geometry={CYL} material={m.white} position={[0, 1.6, 0]} scale={[0.07, 3.2, 0.07]} castShadow />
      <Bx p={[0, 3.0, 0]} s={[0.06, 0.2, 1.6]} m={m.white} r={[0.7, 0, 0]} /><Bx p={[0, 3.0, 0]} s={[0.06, 0.2, 1.6]} m={m.white} r={[-0.7, 0, 0]} />
    </group>)}
    <House p={[64, 0, -14]} ry={0.3} w={6} d={5} h={4} m={m} k={4} f={f} />
    <House p={[70, 0, 15]} ry={-0.4} w={5} d={5} h={3.5} m={m} k={1} f={f} />
    <Forest m={m} seed={13} n={50} x0={32} x1={80} z0={-30} z1={30} avoid={(x, z) => Math.abs(z) < 7 || (Math.abs(x - 56) < 4)} />
  </>;
};
