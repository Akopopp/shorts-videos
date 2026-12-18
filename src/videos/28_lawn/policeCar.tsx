// PATH: code/src/engine/props/policeCar.tsx   (REPLACES the file - v6)
// POLICE SEDAN (full-size 4-door, classic proportions; NO logos / badges / brand marks - only "POLITI" + the Norwegian checker stripe):
//  - two-tone so it never washes out on snow: DARK NAVY lower body, hood, trunk, bumpers; WHITE upper door band + cabin / roof
//  - extruded side profile: long hood, separate cabin with A / B / C pillars, trunk; wheel arches cut into the body
//  - dark tinted glass: windscreen, rear window, 2 side windows per side; door lines + handles; mirrors
//  - black grille, 2 headlights, bumpers, front + rear plates (blank), red tail lights
//  - black tyres + dark rims + hub caps, black arch trims
//  - roof light bar: red + blue halves, emissive + two real point lights while flashing
//  - "POLITI" on both doors (navy on the white band, blue / yellow checker strip under it) and on the hood (white on navy)
//  - lit toon (light / shadow sides, gloss on the paint), white kept below the bloom threshold
// Same spec as before (p, ry, scale, lights, flash, snow, arrive, headlights, door). Nose = local +x, driver door = +z side hinged at its
// front edge. Footprint 5.0 x 1.9 m, height 1.55 m (inside the camera keep-out box). Geometry / textures built once.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {LOOK_POLAR, lookToon} from '../../engine/look/look';
import {cv, texOf} from '../../engine/kits/arctic/arcticMats';
import type {V3} from '../../engine/core/clock';
import type {PoliceCar3DSpec} from '../../engine/props/types';
import {GEO, M, toonC, snowM, ryOf} from '../../engine/props/props3dArctic';
/** mix style: police light strength (1 = old look) */
export const POLICE_K = {k: 1};

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const FONT = '"Archivo Black", Impact, sans-serif';
const NAVY = '#1e2c4c', WHITE = '#d4dae4', TRIM = '#17191f';
/** side faces of the lower body / cabin (half widths, m) */
const HW = 0.93, CW = 0.79;

// ---------- textures ----------
function bandTex(): THREE.Texture {
  const W = 1024, H = 136, c = cv(W, H), g = c.getContext('2d')!, sq = 22, y0 = H - 2 * sq;
  g.fillStyle = WHITE; g.fillRect(0, 0, W, H);
  for (let r = 0; r < 2; r++) for (let i = 0; i < W / sq; i++) { g.fillStyle = (i + r) % 2 ? '#f2c21a' : '#1a3a9a'; g.fillRect(i * sq, y0 + r * sq, sq, sq); }
  g.fillStyle = '#1a2c5a'; g.font = `900 66px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('POLICE', W * 0.48, y0 / 2 + 2);
  return texOf(c);
}
function hoodTex(): THREE.Texture {
  const c = cv(512, 128), g = c.getContext('2d')!;
  g.fillStyle = '#e8ecf2'; g.font = `900 92px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('POLICE', 256, 68);
  return texOf(c);
}
// ---------- geometry ----------
function lowerShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-2.4, 0.32); s.lineTo(-1.84, 0.32); s.absarc(-1.45, 0.33, 0.39, Math.PI, 0, true);
  s.lineTo(1.06, 0.32); s.absarc(1.45, 0.33, 0.39, Math.PI, 0, true); s.lineTo(2.4, 0.32);
  s.quadraticCurveTo(2.5, 0.34, 2.5, 0.52); s.lineTo(2.47, 0.74); s.quadraticCurveTo(2.44, 0.8, 2.3, 0.81);
  s.lineTo(1.1, 0.93); s.lineTo(-1.6, 0.95); s.lineTo(-2.3, 0.92); s.quadraticCurveTo(-2.46, 0.9, -2.48, 0.76);
  s.lineTo(-2.47, 0.5); s.quadraticCurveTo(-2.46, 0.33, -2.4, 0.32);
  return s;
}
function cabinShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(1.1, 0.9); s.lineTo(0.38, 1.38); s.quadraticCurveTo(0.3, 1.45, 0.15, 1.45); s.lineTo(-0.85, 1.44);
  s.quadraticCurveTo(-0.98, 1.43, -1.05, 1.37); s.lineTo(-1.6, 0.93); s.closePath();
  return s;
}
const poly = (pts: [number, number][]) => { const s = new THREE.Shape(); s.moveTo(...pts[0]); for (const p of pts.slice(1)) s.lineTo(...p); s.closePath(); return new THREE.ShapeGeometry(s); };
const KIT = (() => { let k: ReturnType<typeof build> | null = null; return () => (k ??= build()); })();
function build() {
  const lower = new THREE.ExtrudeGeometry(lowerShape(), {depth: 2 * HW - 0.1, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 3, curveSegments: 14});
  lower.translate(0, 0, -(HW - 0.05)); lower.computeVertexNormals();
  const cabin = new THREE.ExtrudeGeometry(cabinShape(), {depth: 2 * CW - 0.08, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3, curveSegments: 8});
  cabin.translate(0, 0, -(CW - 0.04)); cabin.computeVertexNormals();
  const winF = poly([[1.0, 0.98], [0.42, 1.37], [-0.22, 1.38], [-0.22, 0.98]]), winR = poly([[-0.34, 0.98], [-0.34, 1.38], [-0.86, 1.38], [-1.44, 0.98]]);
  const mats = {
    navy: lookToon({color: NAVY}, 0.9), white: lookToon({color: WHITE}, 0.8), trim: toonC(TRIM, 0.4), rubber: toonC('#141418', 0.2), rim: toonC('#3a3e46', 1.2),
    cap: toonC('#b8bec8', 1.6), chrome: toonC('#c8ccd4', 1.6), plate: toonC('#c8ccd4', 0.4),
    glass: lookToon({color: '#121a28', side: THREE.DoubleSide}, 1.8),
    band: lookToon({map: bandTex(), polygonOffset: true, polygonOffsetFactor: -2}),
    hood: lookToon({map: hoodTex(), transparent: true, alphaTest: 0.25, polygonOffset: true, polygonOffsetFactor: -2}),
  };
  return {lower, cabin, winF, winR, tyre: new THREE.CylinderGeometry(0.33, 0.33, 0.24, 28), rimG: new THREE.CylinderGeometry(0.2, 0.2, 0.25, 20),
    arch: new THREE.TorusGeometry(0.41, 0.04, 8, 22, Math.PI), mats};
}
export const PoliceCar3D: React.FC<{spec: PoliceCar3DSpec; f: number; cam?: THREE.Vector3}> = ({spec, f, cam}) => {
  const K = KIT(), m = K.mats;
  const L = useMemo(() => ({red: new THREE.MeshBasicMaterial({color: '#ff2a3a', toneMapped: false}), blue: new THREE.MeshBasicMaterial({color: '#2a6aff', toneMapped: false}),
    head: new THREE.MeshBasicMaterial({color: new THREE.Color(2.0, 1.95, 1.8), toneMapped: false}),
    tail: new THREE.MeshBasicMaterial({color: new THREE.Color(1.7, 0.12, 0.12), toneMapped: false})}), []);
  let p: V3 = spec.p, yawK = 0, pitch = 0, roll = 0, spin = 0;
  const A = spec.arrive;
  if (A) {
    const u = cl((f - A.f0) / Math.max(1, A.f1 - A.f0)), e = 1 - Math.pow(1 - u, 3);
    p = [A.from[0] + (spec.p[0] - A.from[0]) * e, spec.p[1], A.from[2] + (spec.p[2] - A.from[2]) * e];
    yawK = 0.22 * Math.sin(u * Math.PI) * (1 - u * 0.6); roll = 0.03 * Math.sin(u * Math.PI);
    spin = Math.hypot(spec.p[0] - A.from[0], spec.p[2] - A.from[2]) * e / 0.33;
    pitch = f > A.f1 ? -0.045 * Math.exp(-(f - A.f1) / 6) * Math.sin((f - A.f1) * 0.7) : -0.03 * u;
  }
  const yaw = ryOf(spec.ry, p, cam);
  const fl = spec.flash ?? 6, ph = Math.floor(f / fl) % 2, dbl = (f % fl) < fl * 0.35 || ((f % fl) > fl * 0.55 && (f % fl) < fl * 0.85) ? 1 : 0.15, on = !!spec.lights;
  const kR = on ? (ph === 0 ? dbl : 0.06) : 0.05, kB = on ? (ph === 1 ? dbl : 0.06) : 0.05;
  L.red.color.set(LOOK_POLAR.police[0]).multiplyScalar(0.3 + 1.8 * kR); L.blue.color.set(LOOK_POLAR.police[1]).multiplyScalar(0.3 + 1.8 * kB);
  L.head.color.setScalar((spec.headlights ?? true) ? 1.6 : 0.45);
  const door = cl(spec.door ?? 0);
  const ws = {mid: [0.741, 1.167] as [number, number], ang: 2.56, len: 0.84}, rs = {mid: [-1.328, 1.16] as [number, number], ang: -2.46, len: 0.68};
  return (
    <group position={p} rotation={[0, yaw + yawK, 0]} scale={spec.scale ?? 1}>
      <group rotation={[roll, 0, pitch]}>
        {/* body: navy lower (hood + trunk + doors), white cabin / roof */}
        <mesh geometry={K.lower} material={m.navy} castShadow receiveShadow />
        <mesh geometry={K.cabin} material={m.white} castShadow receiveShadow />
        {/* windscreen + rear window (dark tinted) */}
        <M m={m.glass} p={[ws.mid[0], ws.mid[1], 0]} s={[ws.len, 0.02, 2 * CW - 0.12]} r={[0, 0, ws.ang]} sh={false} />
        <M m={m.glass} p={[rs.mid[0], rs.mid[1], 0]} s={[rs.len, 0.02, 2 * CW - 0.12]} r={[0, 0, rs.ang]} sh={false} />
        {[-1, 1].map((sd) => <group key={'side' + sd}>
          {/* side windows (front + rear door) */}
          <mesh geometry={K.winF} material={m.glass} position={[0, 0, sd * (CW + 0.006)]} scale={[1, 1, sd]} />
          <mesh geometry={K.winR} material={m.glass} position={[0, 0, sd * (CW + 0.006)]} scale={[1, 1, sd]} />
          {/* white door band with POLITI + checker */}
          <M g={GEO.plane} m={m.band} p={[-0.24, 0.765, sd * (HW + 0.006)]} s={[2.48, 0.33, 1]} r={[0, sd > 0 ? 0 : Math.PI, 0]} sh={false} />
          {/* door lines + handles */}
          {([[1.05, 0.38, 0.93], [-0.28, 0.36, 0.95], [-1.5, 0.42, 0.95]] as [number, number, number][]).map(([x, y0, y1]) =>
            <M key={'dl' + x} m={m.trim} p={[x, (y0 + y1) / 2, sd * (HW + 0.009)]} s={[0.016, y1 - y0, 0.006]} sh={false} />)}
          {[0.25, -1.05].map((x) => <M key={'h' + x} m={m.chrome} p={[x, 0.84, sd * (HW + 0.012)]} s={[0.15, 0.03, 0.02]} sh={false} />)}
          {/* mirror */}
          <M g={GEO.rbox} m={m.navy} p={[0.98, 1.0, sd * (HW + 0.06)]} s={[0.1, 0.09, 0.14]} />
          {/* rocker trim */}
          <M m={m.trim} p={[-0.2, 0.36, sd * (HW + 0.004)]} s={[2.3, 0.05, 0.01]} sh={false} />
        </group>)}
        {/* wheels */}
        {[-1.45, 1.45].map((x) => [-0.82, 0.82].map((z) => <group key={x + '_' + z}>
          <group position={[x, 0.33, z]} rotation={[Math.PI / 2, -spin, 0]}>
            <mesh geometry={K.tyre} material={m.rubber} castShadow />
            <mesh geometry={K.rimG} material={m.rim} />
            <M g={GEO.cyl} m={m.cap} p={[0, Math.sign(z) * 0.13, 0]} s={[0.12, 0.02, 0.12]} sh={false} />
            {[0, 1, 2, 3, 4].map((i) => <M key={i} m={m.cap} p={[Math.cos(i * 1.2566) * 0.12, Math.sign(z) * 0.128, Math.sin(i * 1.2566) * 0.12]} s={[0.04, 0.01, 0.12]} r={[0, -i * 1.2566 + Math.PI / 2, 0]} sh={false} />)}
          </group>
          <mesh geometry={K.arch} material={m.trim} position={[x, 0.33, Math.sign(z) * (HW + 0.01)]} />
        </group>))}
        {/* front: grille, headlights, bumper, plate; hood POLITI */}
        <M m={m.trim} p={[2.5, 0.63, 0]} s={[0.04, 0.17, 0.82]} sh={false} />
        {[0.58, 0.63, 0.68].map((y) => <M key={'g' + y} m={m.chrome} p={[2.52, y, 0]} s={[0.01, 0.012, 0.78]} sh={false} />)}
        {[-1, 1].map((z) => <M key={'hl' + z} m={L.head} p={[2.49, 0.71, z * 0.63]} s={[0.04, 0.1, 0.32]} sh={false} />)}
        <M g={GEO.rbox} m={m.trim} p={[2.5, 0.42, 0]} s={[0.16, 0.18, 1.88]} />
        <M m={m.plate} p={[2.585, 0.42, 0]} s={[0.012, 0.11, 0.4]} sh={false} />
        <M g={GEO.plane} m={m.hood} p={[1.75, 0.882, 0]} s={[0.72, 0.18, 1]} r={[-Math.PI / 2, 0, -Math.PI / 2]} sh={false} />
        {/* back: tail lights, bumper, plate */}
        {[-1, 1].map((z) => <M key={'tl' + z} m={L.tail} p={[-2.485, 0.75, z * 0.64]} s={[0.04, 0.12, 0.34]} sh={false} />)}
        <M g={GEO.rbox} m={m.trim} p={[-2.5, 0.42, 0]} s={[0.16, 0.18, 1.88]} />
        <M m={m.plate} p={[-2.485, 0.6, 0]} s={[0.012, 0.12, 0.42]} sh={false} />
        {/* roof light bar */}
        <M g={GEO.rbox} m={m.trim} p={[-0.35, 1.49, 0]} s={[0.28, 0.06, 1.3]} />
        <M g={GEO.rbox} m={L.red} p={[-0.35, 1.535, -0.33]} s={[0.24, 0.06, 0.6]} sh={false} />
        <M g={GEO.rbox} m={L.blue} p={[-0.35, 1.535, 0.33]} s={[0.24, 0.06, 0.6]} sh={false} />
        {/* driver door (+z) hinged at its front edge: dark opening + swinging two-tone door */}
        {door > 0.01 && <M m={m.trim} p={[0.38, 0.87, HW - 0.03]} s={[1.3, 1.02, 0.08]} sh={false} />}
        {door > 0.01 && <group position={[1.03, 0, HW + 0.01]} rotation={[0, door * 1.05, 0]}>
          <group position={[-0.645, 0, 0.03]}>
            <M m={m.navy} p={[0, 0.48, 0]} s={[1.29, 0.24, 0.05]} />
            <M m={m.white} p={[0, 0.765, 0]} s={[1.29, 0.33, 0.05]} />
            <M m={m.white} p={[0, 1.15, -0.01]} s={[1.25, 0.44, 0.03]} />
            <M m={m.glass} p={[0, 1.15, 0.006]} s={[1.1, 0.34, 0.03]} sh={false} />
            <M m={m.chrome} p={[0.4, 0.84, 0.03]} s={[0.15, 0.03, 0.02]} sh={false} />
          </group>
        </group>}
        {/* snow on roof + hood */}
        {spec.snow !== false && <>
          <M g={GEO.rbox} m={snowM()} p={[-0.95, 1.475, 0]} s={[0.7, 0.06, 1.3]} />
          {[-1.0, -0.75].map((x, i) => <M key={x} g={GEO.hemi} m={snowM()} p={[x, 1.49, (i - 0.5) * 0.4]} s={[0.4, 0.1, 0.42]} />)}
          <M g={GEO.hemi} m={snowM()} p={[1.55, 0.9, -0.35]} s={[0.55, 0.05, 0.5]} />
        </>}
        {on && <>
          <pointLight position={[-0.35, 2.1, -0.9]} color={LOOK_POLAR.police[0]} intensity={7 * kR * POLICE_K.k} distance={11} decay={1.6} />
          <pointLight position={[-0.35, 2.1, 0.9]} color={LOOK_POLAR.police[1]} intensity={7 * kB * POLICE_K.k} distance={11} decay={1.6} />
        </>}
      </group>
    </group>
  );
};

