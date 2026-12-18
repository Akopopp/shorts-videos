// 28_lawn: a real walk-behind push mower built to a 21-inch rear-bag mower reference (steel deck with skirt + dome, engine
// shroud with recoil starter, fuel cap and spark-plug boot, 7"/8" treaded wheels with height levers, rear discharge flap, fabric
// grass bag on a steel frame). Local frame: forward = +z, deck centre at the origin on the ground.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {paint, tex, normalTex} from '../../engine/kits/rcworld/mats';

type V3 = [number, number, number];
const rrect = (w: number, l: number, r: number) => { const s = new THREE.Shape(), x = w / 2, z = l / 2;
  s.moveTo(-x + r, -z); s.lineTo(x - r, -z); s.quadraticCurveTo(x, -z, x, -z + r); s.lineTo(x, z - r); s.quadraticCurveTo(x, z, x - r, z);
  s.lineTo(-x + r, z); s.quadraticCurveTo(-x, z, -x, z - r); s.lineTo(-x, -z + r); s.quadraticCurveTo(-x, -z, -x + r, -z); return s; };
let MATS: ReturnType<typeof build> | null = null;
function build() {
  const fab = paint(256, 256, 5, (g, h, r) => { g.fillStyle = '#2b3330'; g.fillRect(0, 0, 256, 256); h.fillStyle = '#505050'; h.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 4) for (let x = 0; x < 256; x += 4) { const a = (x + y) % 8 === 0; g.fillStyle = a ? 'rgba(80,96,88,.6)' : 'rgba(10,12,12,.5)'; g.fillRect(x, y, 3, 3); h.fillStyle = a ? '#d0d0d0' : '#202020'; h.fillRect(x, y, 3, 3); }
    for (let k = 0; k < 30; k++) { g.fillStyle = 'rgba(120,150,90,.25)'; g.fillRect(r() * 256, r() * 256, 6, 2); } });
  const fabric = new THREE.MeshStandardMaterial({map: tex(fab.c, [3, 3]), normalMap: normalTex(fab.hc, 2, [3, 3]), roughness: 0.95});
  return {
    paint: new THREE.MeshPhysicalMaterial({color: '#c3241b', roughness: 0.32, metalness: 0.1, clearcoat: 0.8, clearcoatRoughness: 0.18}),
    paintDk: new THREE.MeshPhysicalMaterial({color: '#7e1510', roughness: 0.45, metalness: 0.1, clearcoat: 0.4}),
    plastic: new THREE.MeshPhysicalMaterial({color: '#26282c', roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.3}),
    plastic2: new THREE.MeshStandardMaterial({color: '#2b2d31', roughness: 0.55}),
    steel: new THREE.MeshStandardMaterial({color: '#b8bec6', roughness: 0.28, metalness: 0.9}),
    alu: new THREE.MeshStandardMaterial({color: '#9aa0a6', roughness: 0.4, metalness: 0.8}),
    rubber: new THREE.MeshStandardMaterial({color: '#111112', roughness: 0.9}),
    yellow: new THREE.MeshStandardMaterial({color: '#e8b818', roughness: 0.4}),
    decal: (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d')!; g.fillStyle = '#c3241b'; g.fillRect(0, 0, 512, 128);
      g.fillStyle = '#f4f1e8'; g.font = 'bold 64px Arial'; g.fillText('POWER 21', 40, 86); g.fillStyle = '#111'; g.fillRect(380, 30, 100, 70); g.fillStyle = '#e8b818'; g.font = 'bold 40px Arial'; g.fillText('SP', 398, 80);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshPhysicalMaterial({map: t, roughness: 0.3, clearcoat: 0.8}); })(),
    fabric,
  };
}
const Wheel: React.FC<{r: number; w: number; M: NonNullable<typeof MATS>; spin: number}> = ({r, w, M, spin}) => {
  const tyre = useMemo(() => { const pts: THREE.Vector2[] = []; const N = 14;
    for (let i = 0; i <= N; i++) { const a = -Math.PI / 2 + (i / N) * Math.PI; pts.push(new THREE.Vector2(r - 0.03 + Math.cos(a) * 0.03, (Math.sin(a) * w) / 2)); }
    const g = new THREE.LatheGeometry([new THREE.Vector2(r * 0.62, -w / 2), ...pts, new THREE.Vector2(r * 0.62, w / 2)], 40); return g; }, [r, w]);
  return <group rotation={[0, 0, Math.PI / 2]}><group rotation={[0, spin, 0]}>
    <mesh geometry={tyre} material={M.rubber} castShadow receiveShadow />
    {Array.from({length: 22}, (_, i) => { const a = (i / 22) * Math.PI * 2; return <mesh key={i} material={M.rubber} position={[Math.cos(a) * (r - 0.002), (i % 2 ? 1 : -1) * w * 0.18, Math.sin(a) * (r - 0.002)]} rotation={[0, -a, 0]} castShadow>
      <boxGeometry args={[0.014, w * 0.42, 0.022]} /></mesh>; })}
    <mesh material={M.plastic2} position={[0, 0, 0]}><cylinderGeometry args={[r * 0.64, r * 0.64, w * 0.8, 28]} /></mesh>
    {[-1, 1].map((s) => <group key={s}>
      <mesh material={M.plastic} position={[0, s * w * 0.42, 0]}><cylinderGeometry args={[r * 0.48, r * 0.56, 0.012, 28]} /></mesh>
      {Array.from({length: 6}, (_, i) => <mesh key={i} material={M.plastic2} position={[Math.cos(i * 1.047) * r * 0.36, s * w * 0.44, Math.sin(i * 1.047) * r * 0.36]}><cylinderGeometry args={[0.012, 0.012, 0.01, 8]} /></mesh>)}
      <mesh material={M.steel} position={[0, s * w * 0.46, 0]}><cylinderGeometry args={[r * 0.17, r * 0.17, 0.012, 20]} /></mesh></group>)}
  </group></group>; };

/** the mower: on = engine running (vibration), head = headlight lit, spin = wheel angle, glow = sprite material for the lamp */
export const MowerReal: React.FC<{on: boolean; f: number; head: boolean; spin: number; glow?: THREE.SpriteMaterial; headM?: THREE.Material}> = ({on, f, head, spin, glow, headM}) => {
  MATS ??= build(); const M = MATS;
  const geo = useMemo(() => {
    const top = new THREE.ExtrudeGeometry(rrect(0.54, 0.6, 0.14), {depth: 0.02, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.022, bevelSegments: 4, curveSegments: 10}); top.rotateX(-Math.PI / 2);
    const ring = rrect(0.56, 0.62, 0.15); ring.holes.push(new THREE.Path(rrect(0.53, 0.59, 0.135).getPoints(40).reverse()));
    const skirt = new THREE.ExtrudeGeometry(ring, {depth: 0.13, bevelEnabled: false, curveSegments: 10}); skirt.rotateX(-Math.PI / 2);
    const dome = new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    const shroud = new THREE.LatheGeometry([[0, 0], [0.15, 0], [0.155, 0.05], [0.15, 0.13], [0.135, 0.17], [0.1, 0.19], [0, 0.195]].map(([a, b]) => new THREE.Vector2(a, b)), 36);
    const recoil = new THREE.LatheGeometry([[0, 0], [0.11, 0], [0.115, 0.02], [0.112, 0.05], [0.09, 0.065], [0, 0.068]].map(([a, b]) => new THREE.Vector2(a, b)), 36);
    const flap = new THREE.ExtrudeGeometry(rrect(0.34, 0.03, 0.01), {depth: 0.16, bevelEnabled: false});
    // grass bag: a soft box that sags between its frame rails
    const bag = new THREE.BoxGeometry(0.44, 0.3, 0.42, 10, 8, 10), p = bag.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ex = 1 - Math.pow(Math.abs(x) / 0.22, 4), ez = 1 - Math.pow(Math.abs(z) / 0.21, 4);
      const sag = y < 0 ? -0.04 * ex * ez : 0, bulge = 0.025 * (1 - Math.pow(Math.abs(y) / 0.15, 2));
      p.setXYZ(i, x * (1 + bulge * 2), y + sag + (y > 0.14 ? -0.02 * ex * ez : 0), z * (1 + bulge * 1.6)); }
    bag.computeVertexNormals();
    const frame = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.21, 0.16, 0.2], [-0.22, 0.17, -0.2], [0, 0.2, -0.24], [0.22, 0.17, -0.2], [0.21, 0.16, 0.2]].map(([a, b, c]) => new THREE.Vector3(a, b, c))), 40, 0.008, 6);
    return {top, skirt, dome, shroud, recoil, flap, bag, frame};
  }, []);
  const vib = on ? Math.sin(f * 2.7) * 0.004 : 0, vr = on ? Math.sin(f * 3.3) * 0.006 : 0;
  return <group>
    {/* wheels: 7" front, 8" rear, on height-adjust brackets */}
    {[[-0.3, 0.24, 0.09], [0.3, 0.24, 0.09], [-0.31, -0.24, 0.1], [0.31, -0.24, 0.1]].map(([x, z, r], i) => <group key={i} position={[x, r, z]}>
      <Wheel r={r} w={0.05} M={M} spin={spin * (0.09 / r) * Math.sign(x)} />
      <mesh material={M.steel} position={[-Math.sign(x) * 0.02, 0.03, 0]} rotation={[0, 0, 0]}><boxGeometry args={[0.012, 0.11, 0.05]} /></mesh>
      <mesh material={M.plastic} position={[-Math.sign(x) * 0.02, 0.1, -0.02]} rotation={[0.5, 0, 0]}><boxGeometry args={[0.014, 0.1, 0.02]} /></mesh></group>)}
    <group position={[0, vib, 0]} rotation={[vr * 0.3, 0, vr * 0.2]}>
      {/* deck: skirt + top plate + dome + trim lip */}
      <mesh geometry={geo.skirt} material={M.paint} position={[0, 0.05, 0]} castShadow receiveShadow />
      <mesh geometry={geo.top} material={M.paint} position={[0, 0.18, 0]} castShadow receiveShadow />
      <mesh geometry={geo.dome} material={M.paint} position={[0, 0.22, -0.01]} scale={[0.22, 0.06, 0.24]} castShadow />
      {[-1, 1].map((s) => <mesh key={s} material={M.decal} position={[s * 0.292, 0.13, 0.02]} rotation={[0, s * Math.PI / 2, 0]}><planeGeometry args={[0.3, 0.075]} /></mesh>)}
      <mesh material={M.plastic} position={[0, 0.1, 0.33]}><boxGeometry args={[0.5, 0.05, 0.03]} /></mesh>
      {/* engine */}
      <group position={[0, 0.27, -0.02]}>
        <mesh material={M.alu} position={[0, 0.015, 0]}><cylinderGeometry args={[0.11, 0.12, 0.03, 30]} /></mesh>
        {Array.from({length: 5}, (_, i) => <mesh key={i} material={M.alu} position={[0, 0.035 + i * 0.012, 0.03]}><cylinderGeometry args={[0.07, 0.07, 0.005, 24]} /></mesh>)}
        <mesh geometry={geo.shroud} material={M.plastic} position={[0, 0.03, 0]} castShadow />
        <mesh geometry={geo.recoil} material={M.plastic2} position={[0, 0.225, -0.01]} castShadow />
        <mesh material={M.paint} position={[0, 0.294, -0.01]}><cylinderGeometry args={[0.06, 0.06, 0.004, 24]} /></mesh>
        <mesh material={M.yellow} position={[0.09, 0.2, 0.09]}><cylinderGeometry args={[0.028, 0.03, 0.03, 16]} /></mesh>
        <mesh material={M.plastic} position={[-0.12, 0.12, 0.04]}><boxGeometry args={[0.07, 0.12, 0.12]} /></mesh>
        <mesh material={M.plastic} position={[0, 0.1, 0.16]} rotation={[0.6, 0, 0]}><cylinderGeometry args={[0.014, 0.012, 0.06, 10]} /></mesh>
        <mesh material={M.steel} position={[0.13, 0.08, -0.06]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.035, 0.035, 0.08, 16]} /></mesh>
      </group>
      {/* headlight pod on the front lip */}
      <mesh material={M.plastic} position={[0, 0.2, 0.32]}><boxGeometry args={[0.16, 0.07, 0.05]} /></mesh>
      <mesh material={head && headM ? headM : M.steel} position={[0, 0.2, 0.346]}><boxGeometry args={[0.12, 0.045, 0.006]} /></mesh>
      {head && glow && <sprite material={glow} position={[0, 0.2, 0.4]} scale={0.55} />}
      {/* rear discharge chute, flap and the grass bag hanging on its frame */}
      <mesh material={M.plastic} position={[0, 0.17, -0.33]}><boxGeometry args={[0.26, 0.14, 0.08]} /></mesh>
      <mesh geometry={geo.flap} material={M.plastic} position={[0, 0.25, -0.33]} rotation={[-1.2, 0, 0]} />
      <group position={[0, 0.2, -0.56]} rotation={[0.12, 0, 0]}>
        <mesh geometry={geo.bag} material={M.fabric} castShadow receiveShadow />
        <mesh geometry={geo.frame} material={M.plastic} />
        <mesh material={M.plastic} position={[0, 0.2, 0.02]}><boxGeometry args={[0.18, 0.02, 0.03]} /></mesh>
        <mesh material={M.plastic2} position={[0, -0.04, -0.215]}><boxGeometry args={[0.42, 0.24, 0.006]} /></mesh>
      </group>
      {/* handle brackets at the rear corners */}
      {[-1, 1].map((s) => <mesh key={s} material={M.plastic} position={[s * 0.25, 0.22, -0.26]}><boxGeometry args={[0.03, 0.08, 0.06]} /></mesh>)}
    </group>
  </group>; };
export const MOWER_MATS = () => (MATS ??= build());
export type _V = V3;
