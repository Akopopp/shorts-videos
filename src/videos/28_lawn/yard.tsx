// 28_lawn round 4: Margaret's side / back yard as the hidden camera sees it (Take B), dressed from real references:
//  - a double-hung kitchen window on the side wall (36 x 48 in, sill at 0.95 m) with a stove-hood night light left on,
//  - a twin-head LED security floodlight on the back corner (real fixture: 2 round heads on a 4.5 in box), lighting the yard,
//  - flagstone stepping stones (16-20 in) from the gate to the side door, a galvanized 2 gal watering can, a cast concrete
//    bird bath (bowl 20 in, 26 in tall), a 6 cu ft steel wheelbarrow (16 in wheel) and a leaf rake against the back fence,
//  - over the back fence: the neighbour's red garden shed (10 x 8 ft, gable roof, shingles) and a big yard tree.
// Sizes in metres. Everything sits clear of the burglar's lane (x -13.4 .. -14.0, z -5.5 .. -9.3), checked by the audit.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RB, WB, type RealMats, BushModel, lapHeight, shingleHeight} from './realkit';
import {normalTex, rng} from '../../engine/kits/rcworld/mats';
import {Trees3D, type TreeSpot} from './trees3d';

type V3 = [number, number, number];
const CYL = new THREE.CylinderGeometry(1, 1, 1, 28), TOR = new THREE.TorusGeometry(1, 0.32, 12, 32);
const lathe = (pts: [number, number][], seg = 36) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
const Cy: React.FC<{p: V3; r: number; h: number; m: THREE.Material; rot?: V3}> = ({p, r, h, m, rot}) =>
  <mesh geometry={CYL} material={m} position={p} rotation={rot} scale={[r, h, r]} castShadow receiveShadow />;
/** a rod from a to b */
const Rod: React.FC<{a: V3; b: V3; r: number; m: THREE.Material}> = ({a, b, r, m}) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return <mesh geometry={CYL} material={m} position={A.clone().add(B).multiplyScalar(0.5).toArray()} quaternion={q} scale={[r, d.length(), r]} castShadow />; };

function useYardMats() {
  return useMemo(() => {
    const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.6, ...o});
    const stoneC = document.createElement('canvas'); stoneC.width = stoneC.height = 256; const g = stoneC.getContext('2d')!, r = rng(5);
    g.fillStyle = '#8d8a83'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) { const v = 110 + r() * 70; g.fillStyle = `rgba(${v},${v - 4},${v - 10},0.35)`; g.fillRect(r() * 256, r() * 256, 1 + r() * 3, 1 + r() * 3); }
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(60,58,52,${0.1 + r() * 0.15})`; g.beginPath(); g.arc(r() * 256, r() * 256, 4 + r() * 18, 0, 7); g.fill(); }
    const st = new THREE.CanvasTexture(stoneC); st.colorSpace = THREE.SRGBColorSpace; st.wrapS = st.wrapT = THREE.RepeatWrapping;
    const lap = normalTex(lapHeight(10), 2.2), shg = normalTex(shingleHeight(), 3);
    const shedWall = std({color: '#8a3a2c', roughness: 0.7, normalMap: lap, normalScale: new THREE.Vector2(1.3, 1.3), emissive: '#8a3a2c', emissiveIntensity: 0.06});
    const shingle = std({color: '#4a4c52', roughness: 0.9, normalMap: shg, normalScale: new THREE.Vector2(1.5, 1.5), side: THREE.DoubleSide});
    return {
      stone: std({map: st, color: '#ece7dc', roughness: 0.95, emissive: '#8d8a83', emissiveIntensity: 0.12}),
      bath: std({map: st, color: '#d8d3c8', roughness: 0.9}), water: new THREE.MeshPhysicalMaterial({color: '#3a5060', roughness: 0.05, metalness: 0.1, clearcoat: 1}),
      galv: std({color: '#b4b8bc', roughness: 0.32, metalness: 0.85}), steelG: std({color: '#2f5a3a', roughness: 0.45, metalness: 0.5}),
      wood: std({color: '#9a7046', roughness: 0.75}), tire: std({color: '#18181a', roughness: 0.9}), rim: std({color: '#b8bcc0', roughness: 0.4, metalness: 0.8}),
      red: std({color: '#b0302a', roughness: 0.5}), tine: std({color: '#2a2a2c', roughness: 0.5, metalness: 0.5}),
      frame: std({color: '#f2f0ea', roughness: 0.45}), glassDark: new THREE.MeshPhysicalMaterial({color: '#1b2230', roughness: 0.06, metalness: 0.2, clearcoat: 1}),
      kitchen: new THREE.MeshBasicMaterial({color: new THREE.Color(0.62, 0.42, 0.22), toneMapped: false}),
      curtain: std({color: '#e9e0c8', roughness: 0.9, emissive: '#ffcf8a', emissiveIntensity: 0.35, side: THREE.DoubleSide}),
      fixture: std({color: '#2a2b2e', roughness: 0.5, metalness: 0.4}), led: new THREE.MeshBasicMaterial({color: new THREE.Color(2.4, 2.45, 2.6), toneMapped: false}),
      shedWall, shingle, trim: std({color: '#efece4', roughness: 0.5}), shedDoor: std({color: '#7a3226', roughness: 0.65, normalMap: lap, normalScale: new THREE.Vector2(0.6, 0.6)}),
    };
  }, []);
}

/** double-hung window on a wall facing +x (wall plane at x), centred at z, sill at y0 */
const SideWindow: React.FC<{x: number; z: number; y0: number; w: number; h: number; Y: ReturnType<typeof useYardMats>; lit: boolean}> = ({x, z, y0, w, h, Y, lit}) => <group position={[x, y0, z]}>
  <RB p={[0.006, h / 2, 0]} s={[0.012, h, w]} m={lit ? Y.kitchen : Y.glassDark} cast={false} />
  {lit && <><mesh geometry={CYL} material={Y.curtain} position={[0.03, h * 0.62, -w * 0.3]} scale={[0.03, h * 0.72, 0.14]} /><mesh geometry={CYL} material={Y.curtain} position={[0.03, h * 0.62, w * 0.3]} scale={[0.03, h * 0.72, 0.14]} /></>}
  <RB p={[0.045, h / 2, 0]} s={[0.025, 0.05, w]} m={Y.frame} />
  {[-1, 1].map((s) => <RB key={s} p={[0.045, h / 2, s * w / 2]} s={[0.06, h + 0.06, 0.07]} m={Y.frame} />)}
  <RB p={[0.045, h + 0.03, 0]} s={[0.07, 0.09, w + 0.16]} m={Y.frame} />
  <RB p={[0.07, -0.02, 0]} s={[0.12, 0.04, w + 0.14]} m={Y.frame} />
  {[0.25, 0.75].map((k) => <RB key={k} p={[0.035, h * k, 0]} s={[0.02, 0.02, w]} m={Y.frame} />)}
  <RB p={[0.035, h / 2, 0]} s={[0.02, h, 0.02]} m={Y.frame} />
</group>;

/** twin-head LED security flood on a wall facing +x */
const Flood: React.FC<{p: V3; Y: ReturnType<typeof useYardMats>; on: boolean; aim: V3}> = ({p, Y, on, aim}) => {
  const T = useMemo(() => new THREE.Object3D(), []); T.position.set(...aim);
  return <group>
    <group position={p}>
      <Cy p={[0.02, 0, 0]} r={0.06} h={0.04} m={Y.fixture} rot={[0, 0, Math.PI / 2]} />
      {[-1, 1].map((s) => <group key={s} position={[0.09, -0.04, s * 0.07]} rotation={[0, s * 0.35, -0.55]}>
        <Cy p={[0, 0, 0]} r={0.055} h={0.08} m={Y.fixture} rot={[0, 0, Math.PI / 2]} />
        <mesh geometry={CYL} material={on ? Y.led : Y.frame} position={[0.041, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.046, 0.004, 0.046]} /></group>)}
    </group>
    {on && <><primitive object={T} /><spotLight position={[p[0] + 0.15, p[1] - 0.08, p[2]]} target={T} angle={0.95} penumbra={0.8} color="#e6ecff" intensity={22} distance={14} decay={1.3} castShadow={false} />
      <pointLight position={[p[0] + 0.3, p[1] - 0.1, p[2]]} color="#dfe6ff" intensity={1.2} distance={3} decay={2} /></>}
  </group>; };

const WateringCan: React.FC<{p: V3; ry?: number; Y: ReturnType<typeof useYardMats>}> = ({p, ry = 0, Y}) => {
  const body = useMemo(() => lathe([[0, 0], [0.11, 0], [0.115, 0.02], [0.112, 0.26], [0.09, 0.29], [0, 0.29]]), []);
  return <group position={p} rotation={[0, ry, 0]}>
    <mesh geometry={body} material={Y.galv} castShadow receiveShadow />
    <Rod a={[0.08, 0.05, 0]} b={[0.34, 0.33, 0]} r={0.016} m={Y.galv} />
    <mesh geometry={CYL} material={Y.galv} position={[0.35, 0.345, 0]} rotation={[0, 0, -0.75]} scale={[0.035, 0.05, 0.035]} />
    <mesh geometry={TOR} material={Y.galv} position={[-0.02, 0.3, 0]} rotation={[0, 0, 0]} scale={[0.1, 0.09, 0.04]} />
  </group>; };

const BirdBath: React.FC<{p: V3; Y: ReturnType<typeof useYardMats>}> = ({p, Y}) => {
  const ped = useMemo(() => lathe([[0, 0], [0.17, 0], [0.17, 0.05], [0.11, 0.08], [0.07, 0.2], [0.06, 0.42], [0.09, 0.52], [0, 0.52]]), []);
  const bowl = useMemo(() => lathe([[0, 0.52], [0.06, 0.52], [0.2, 0.57], [0.26, 0.64], [0.265, 0.67], [0.23, 0.67], [0.19, 0.62], [0, 0.6]]), []);
  return <group position={p}><mesh geometry={ped} material={Y.bath} castShadow receiveShadow /><mesh geometry={bowl} material={Y.bath} castShadow receiveShadow />
    <mesh geometry={CYL} material={Y.water} position={[0, 0.635, 0]} scale={[0.225, 0.004, 0.225]} /></group>; };

/** 6 cu ft steel wheelbarrow, parked tipped up on its wheel against the fence (handles on the fence) */
const Wheelbarrow: React.FC<{p: V3; ry?: number; Y: ReturnType<typeof useYardMats>}> = ({p, ry = 0, Y}) => {
  const tray = useMemo(() => { const g = new THREE.CylinderGeometry(0.42, 0.3, 0.26, 4, 1, true); g.rotateY(Math.PI / 4); g.scale(1.25, 1, 0.95); return g; }, []);
  return <group position={p} rotation={[0, ry, 0]}>
    <group rotation={[1.1, 0, 0]} position={[0, 0.55, 0.1]}>
      <mesh geometry={tray} material={Y.steelG} castShadow receiveShadow />
      <RB p={[0, -0.13, 0]} s={[0.58, 0.01, 0.4]} m={Y.steelG} />
      {[-1, 1].map((s) => <Rod key={s} a={[s * 0.22, -0.16, 0.45]} b={[s * 0.27, -0.16, -0.95]} r={0.017} m={Y.wood} />)}
      {[-1, 1].map((s) => <RB key={'g' + s} p={[s * 0.27, -0.16, -0.93]} s={[0.035, 0.035, 0.12]} m={Y.tire} />)}
    </group>
    <group position={[0, 0.2, -0.32]}><mesh geometry={TOR} material={Y.tire} rotation={[0, Math.PI / 2, 0]} scale={[0.17, 0.17, 0.2]} castShadow />
      <Cy p={[0, 0, 0]} r={0.1} h={0.07} m={Y.rim} rot={[0, 0, Math.PI / 2]} /></group>
  </group>; };

const Rake: React.FC<{p: V3; ry?: number; lean?: number; Y: ReturnType<typeof useYardMats>}> = ({p, ry = 0, lean = 0.18, Y}) => <group position={p} rotation={[0, ry, 0]}>
  <group rotation={[lean, 0, 0]}>
    <Rod a={[0, 0.05, 0]} b={[0, 1.55, 0]} r={0.013} m={Y.wood} />
    <RB p={[0, 0.06, 0]} s={[0.5, 0.025, 0.02]} m={Y.red} />
    {Array.from({length: 17}, (_, i) => <Rod key={i} a={[-0.24 + i * 0.03, 0.06, 0]} b={[-0.27 + i * 0.034, 0.0, 0.04]} r={0.0035} m={Y.tine} />)}
  </group></group>;

/** the neighbour's 10 x 8 ft garden shed (faces +z), behind the back fence */
const Shed: React.FC<{p: V3; Y: ReturnType<typeof useYardMats>}> = ({p, Y}) => {
  const W = 3.05, D = 2.45, Hw = 2.1, Hr = 0.75;
  const gable = useMemo(() => new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-W / 2, 0), new THREE.Vector2(W / 2, 0), new THREE.Vector2(0, Hr)])), []);
  const L = Math.hypot(W / 2 + 0.15, Hr + 0.08), a = Math.atan2(Hr + 0.08, W / 2 + 0.15);
  return <group position={p}>
    <WB p={[0, Hw / 2, 0]} s={[W, Hw, D]} m={Y.shedWall} />
    {[-1, 1].map((s) => <mesh key={s} geometry={gable} material={Y.shedWall} position={[0, Hw, s * D / 2]} rotation={[0, s < 0 ? Math.PI : 0, 0]} castShadow />)}
    {[-1, 1].map((s) => <RB key={'r' + s} p={[s * (W / 4 + 0.04), Hw + Hr / 2 + 0.02, 0]} s={[L, 0.05, D + 0.3]} r={[0, 0, -s * a]} m={Y.shingle} />)}
    <RB p={[0, Hw + Hr + 0.05, 0]} s={[0.14, 0.05, D + 0.32]} m={Y.shingle} />
    <RB p={[0.35, 0.95, D / 2 + 0.012]} s={[1.1, 1.85, 0.03]} m={Y.shedDoor} />
    {[-0.21, 0.91].map((x) => <RB key={x} p={[x, 0.95, D / 2 + 0.03]} s={[0.07, 1.92, 0.03]} m={Y.trim} />)}
    <RB p={[0.35, 1.9, D / 2 + 0.03]} s={[1.2, 0.07, 0.03]} m={Y.trim} />
    <RB p={[-0.95, 1.45, D / 2 + 0.01]} s={[0.55, 0.45, 0.02]} m={Y.glassDark} />
    {[-1, 1].map((s) => <RB key={'c' + s} p={[s * W / 2, Hw / 2, D / 2]} s={[0.08, Hw, 0.08]} m={Y.trim} />)}
  </group>; };

const TREES: TreeSpot[] = [{p: [-11.2, 0, -12.8], h: 8.5, kind: 'round', c: 1}, {p: [-18.8, 0, -12.2], h: 7.4, kind: 'round', c: 3}];

const STONES: [number, number, number, number][] = (() => { const r = rng(17), out: [number, number, number, number][] = [];
  const pts: [number, number][] = [[-13.55, -1.95], [-13.7, -2.6], [-13.85, -3.25], [-14.0, -3.9], [-14.15, -4.55], [-14.3, -5.05]];
  for (const [x, z] of pts) out.push([x + (r() - 0.5) * 0.08, z + (r() - 0.5) * 0.06, 0.2 + r() * 0.05, r() * 3]); return out; })();

export const BackYard: React.FC<{R: RealMats; nt: boolean; cctv: boolean}> = ({R, nt, cctv}) => {
  const Y = useYardMats();
  return <group>
    {/* kitchen window on the side wall, the hood light left on all night */}
    <SideWindow x={-15} z={-3.15} y0={0.98} w={0.92} h={1.22} Y={Y} lit={nt} />
    {nt && <pointLight position={[-14.75, 1.5, -3.15]} color="#ffbf78" intensity={1.6} distance={3.2} decay={1.8} />}
    {/* security flood on the back corner, aimed down the yard to the gate */}
    <Flood p={[-15, 2.62, -7.25]} Y={Y} on={nt} aim={[-13.2, 0, -4.2]} />
    {/* flagstones gate -> side door */}
    {STONES.map(([x, z, r, a], i) => <mesh key={i} geometry={CYL} material={Y.stone} position={[x, 0.012, z]} rotation={[0, a, 0]} scale={[r, 0.024, r * 0.82]} receiveShadow />)}
    <WateringCan p={[-14.8, 0.02, -4.72]} ry={2.6} Y={Y} />
    <BirdBath p={[-12.95, 0, -4.3]} Y={Y} />
    <Rake p={[-15.25, 0, -8.15]} ry={0.12} lean={-0.2} Y={Y} />
    <BushModel p={[-12.85, 0, -5.75]} s={0.6} kind={1} tint={cctv ? '#6f8a64' : undefined} />
    {/* behind the back fence */}
    <Shed p={[-14.4, 0, -11.0]} Y={Y} />
    <Trees3D list={TREES} tint={nt ? '#2f3e55' : undefined} />
  </group>; };
