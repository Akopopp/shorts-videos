// RC WORLD KIT - MONEY PROPS (v24, 23_rcmine): a leather briefcase that opens, banded cash stacks, loose bills that flutter.
//   <Briefcase p={[x, y, z]} ry={0} open={0..1} stacks={0..6} />   <CashStack p={...} ry={...} />   <Bills seed f p={...} n={6} />
import React, {useMemo} from 'react';
import * as THREE from 'three';
type V3 = [number, number, number];
const BOX = new THREE.BoxGeometry(1, 1, 1);
export function useMoneyMats() {
  return useMemo(() => ({
    leather: new THREE.MeshStandardMaterial({color: '#d29a45', roughness: 0.55, metalness: 0.05, emissive: '#3a2208', emissiveIntensity: 0.6}),
    leatherDk: new THREE.MeshStandardMaterial({color: '#7d3a22', roughness: 0.6}),  // lid outside: darker red-brown (RC 285)
    /** the tan lining glows a little (RC: the open case's inside always reads bright gold, even facing away from the key) */
    inside: new THREE.MeshStandardMaterial({color: '#d9a85a', roughness: 0.7, emissive: '#6a4418', emissiveIntensity: 0.9}),
    lining: new THREE.MeshStandardMaterial({color: '#6e2a24', roughness: 0.8}),
    brass: new THREE.MeshStandardMaterial({color: '#e2bd58', metalness: 0.9, roughness: 0.3}),
    cash: new THREE.MeshStandardMaterial({color: '#78b55e', roughness: 0.75}),
    cashTop: new THREE.MeshStandardMaterial({color: '#9bd07a', roughness: 0.7}),
    band: new THREE.MeshStandardMaterial({color: '#f4efe2', roughness: 0.8}),
    /** inverted-hull outline: only the back faces of a slightly bigger shell show = a marker line round the silhouette */
    ink: new THREE.MeshBasicMaterial({color: '#241726', side: THREE.BackSide}),
  }), []);
}
export type MoneyMats = ReturnType<typeof useMoneyMats>;
/** a banded stack of bills (0.16 x 0.035 x 0.075 m) with a dark outline shell (RC marker look) */
export const CashStack: React.FC<{m: MoneyMats; p: V3; ry?: number; rx?: number; s?: number}> = ({m, p, ry = 0, rx = 0, s = 1}) => <group position={p} rotation={[rx, ry, 0]} scale={s}>
  <mesh geometry={BOX} material={m.ink} scale={[0.172, 0.047, 0.087]} />
  <mesh geometry={BOX} material={m.cash} scale={[0.16, 0.035, 0.075]} castShadow />
  <mesh geometry={BOX} material={m.cashTop} position={[0, 0.0182, 0]} scale={[0.155, 0.001, 0.07]} />
  <mesh geometry={BOX} material={m.band} scale={[0.03, 0.037, 0.077]} />
</group>;
/** the briefcase (RC: wide, golden-tan, full of banded stacks 5 x 2): base + hinged lid (open 0 = shut, 1 = flipped back ~105 deg) */
export const Briefcase: React.FC<{m: MoneyMats; p: V3; ry?: number; rx?: number; open: number; stacks: number}> = ({m, p, ry = 0, rx = 0, open, stacks}) => {
  const W = 0.86, D = 0.34, H = 0.09;
  return <group position={p} rotation={[rx, ry, 0]}>
    <mesh geometry={BOX} material={m.ink} scale={[W + 0.02, H + 0.02, D + 0.02]} position={[0, H / 2, 0]} />
    <mesh geometry={BOX} material={m.leather} scale={[W, H, D]} position={[0, H / 2, 0]} castShadow receiveShadow />
    <mesh geometry={BOX} material={m.inside} scale={[W - 0.04, 0.005, D - 0.04]} position={[0, H + 0.001, 0]} />
    {Array.from({length: Math.max(0, Math.min(10, stacks))}, (_, i) =>
      <CashStack key={i} m={m} p={[-0.33 + (i % 5) * 0.165, H + 0.02, -0.075 + Math.floor(i / 5) * 0.15]} />)}
    <group position={[0, H, -D / 2]} rotation={[-open * 1.85, 0, 0]}>
      <mesh geometry={BOX} material={m.ink} scale={[W + 0.02, 0.06, D + 0.02]} position={[0, 0.025, D / 2]} />
      <mesh geometry={BOX} material={m.leatherDk} scale={[W, 0.045, D]} position={[0, 0.025, D / 2]} castShadow />
      <mesh geometry={BOX} material={m.inside} scale={[W - 0.04, 0.004, D - 0.04]} position={[0, 0.0, D / 2]} />
    </group>
    <mesh geometry={BOX} material={m.brass} scale={[0.12, 0.03, 0.02]} position={[0, H * 0.6, D / 2 + 0.012]} />
    {[-0.2, 0.2].map((x) => <mesh key={x} geometry={BOX} material={m.brass} scale={[0.04, 0.035, 0.02]} position={[x, H * 0.65, D / 2 + 0.012]} />)}
  </group>;
};
/** loose bills fluttering down (cheap: flat quads tumbling on a seeded path), age in frames since they flew */
export const Bills: React.FC<{m: MoneyMats; p: V3; age: number; n?: number; seed?: number}> = ({m, p, age, n = 6, seed = 1}) => {
  if (age < 0) return null;
  return <group position={p}>{Array.from({length: n}, (_, i) => {
    const r = (k: number) => { const x = Math.sin((i + 1) * 12.9898 * k + seed * 78.233) * 43758.5453; return x - Math.floor(x); };
    const t = age / 30, x = (r(1) - 0.5) * 0.6 * t - 0.25 * t, y = 0.35 * t - 1.2 * t * t + (r(2) - 0.3) * 0.3, z = (r(3) - 0.5) * 0.4 * t;
    return <mesh key={i} geometry={BOX} material={m.cash} position={[x, Math.max(-p[1] + 0.01, y), z]} rotation={[t * 6 * r(4), t * 5 * r(5), t * 7 * r(6)]} scale={[0.15, 0.002, 0.065]} />;
  })}</group>;
};
