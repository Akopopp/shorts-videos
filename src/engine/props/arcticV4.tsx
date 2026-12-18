// PATH: code/src/engine/props/arcticV4.tsx   (REPLACES the file - v7)
// ARCTIC v4 props (lit toon, deterministic by frame):
//   DigSite3D        hole in the snow, dirt / snow piles that grow while digging, clumps flying on every shovel throw (DIG_P sync)
//   CarryStretcher3D a stretcher carried by hand (poles + handles, canvas, mattress, pillow, blanket, straps)
//   CockpitPlane3D   v7 REBUILT high-wing ski plane (FIX_LIST_v7):
//                    - OPEN windscreen (slanted glass, thin side pillars) - the old solid front "pillar" hid the pilot from the nose
//                    - lower cowling (top at 1.47 m) + the propeller parked HORIZONTAL (spec.spin) -> the pilot reads from in front of the nose
//                    - a hollow cabin: belly, dark floor, far wall with dark liner + 3 windows, front side window over the pilot, roof,
//                      dark rear bulkhead, instrument panel + dials, pilot seat back
//                    - GULL-WING CARGO DOOR on the +z side (PLANE_DOOR), hinged at the roof line, opens to just under the wing (spec.door
//                      0 shut .. 1 up); dark inner face, windows, stripe, handle, hinges
//                    - no wing struts; spec.sq = squash-stretch of the whole plane (lift-off bounce); spec.shadow = false switches the cast
//                      shadow off (airborne: its shadow on the terrain read as a stray dark plane); a little rock + bump while rolling
//                    Dimensions are mirrored in videos/10_longyearbyen/solids.ts PLANE_SOLIDS and beats.ts DOOR_X0 / DOOR_X1.
//   PolarBear2       natural polar bear on all fours (head straight forward, never twisted)
import React from 'react';
import * as THREE from 'three';
import type {V3} from '../core/clock';
import type {PropPlane3DSpec} from './types';
import {GEO, M, toonC, snowM, ryOf} from './props3dArctic';
import {DIG_P} from '../chars_full/pose_acts';

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------------- dig site ----------------
export type DigSiteSpec = {p: V3; r?: number; f0: number; f1: number; pile?: [number, number]; snowPile?: [number, number]};
const DISC = new THREE.CircleGeometry(1, 40);
const HOLE = (() => { let m: THREE.MeshBasicMaterial[] | null = null; return () => m ??= [
  new THREE.MeshBasicMaterial({color: '#1e1418', polygonOffset: true, polygonOffsetFactor: -4}),
  new THREE.MeshBasicMaterial({color: '#0a0608', polygonOffset: true, polygonOffsetFactor: -5})]; })();
export const DigSite3D: React.FC<{spec: DigSiteSpec; f: number}> = ({spec, f}) => {
  const r = spec.r ?? 0.55, k = cl((f - spec.f0) / Math.max(1, spec.f1 - spec.f0)), pile = spec.pile ?? [0.35, -1.25], sp = spec.snowPile ?? [-1.35, -0.95];
  const dirt = toonC('#5a4034', 0.2), dirtD = toonC('#3e2c26', 0.2), clod = toonC('#4a352c', 0.3), snow = snowM(), [hm, hm2] = HOLE();
  const dl = Math.hypot(pile[0], pile[1]) || 1, ux = pile[0] / dl, uz = pile[1] / dl, flying: React.ReactElement[] = [];
  for (let n = 0; ; n++) {
    const tk = spec.f0 + n * DIG_P + Math.round(0.55 * DIG_P); if (tk > spec.f1) break;
    const t = (f - tk) / 30; if (t < 0 || t > 0.7) continue;
    for (let j = 0; j < 6; j++) {
      const h1 = hash(n * 7.3 + j), h2 = hash(n * 3.1 + j * 5.7), vh = 1.5 + 0.8 * h1, vy = 2.4 + 0.9 * h2, sx = (h2 - 0.5) * 0.6;
      const y = Math.max(0.04, 0.15 + vy * t - 4.9 * t * t), s = 0.1 + 0.1 * h1;
      flying.push(<M key={'c' + n + '_' + j} g={GEO.sph} m={j % 3 ? clod : snow} p={[ux * vh * t + uz * sx * t, y, uz * vh * t - ux * sx * t]} s={s} r={[t * 6 + j, t * 4, 0]} />);
    }
  }
  const g = 0.55 + 0.45 * k;
  return (
    <group position={spec.p}>
      <M g={GEO.torus} m={dirt} p={[0, 0.03, 0]} s={[r * 2.1, r * 1.65, 0.9]} r={[Math.PI / 2, 0, 0]} />
      <mesh geometry={DISC} material={hm} position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[r, r * 0.8, 1]} />
      <mesh geometry={DISC} material={hm2} position={[0.03, 0.026, -0.02]} rotation={[-Math.PI / 2, 0, 0]} scale={[r * 0.66, r * 0.5, 1]} />
      {[0, 1, 2].map((i) => <M key={'p' + i} g={GEO.hemi} m={i === 1 ? dirtD : dirt} p={[pile[0] + (i - 1) * 0.34, 0, pile[1] + (i % 2) * 0.2]}
        s={[(1.1 - i * 0.16) * g, (0.72 - i * 0.12) * g, (0.9 - i * 0.1) * g]} />)}
      {[0, 1, 2, 3, 4].map((i) => <M key={'q' + i} g={GEO.sph} m={clod} p={[pile[0] + (hash(i) - 0.5) * 0.9, 0.25 * g + hash(i + 3) * 0.1, pile[1] + (hash(i + 7) - 0.5) * 0.5]} s={0.12 + hash(i + 9) * 0.08} />)}
      {[0, 1].map((i) => <M key={'s' + i} g={GEO.hemi} m={snow} p={[sp[0] + i * 0.4, 0, sp[1] - i * 0.25]} s={[(0.9 - i * 0.2) * g, (0.5 - i * 0.1) * g, (0.8 - i * 0.15) * g]} />)}
      {flying}
    </group>
  );
};

// ---------------- carried stretcher ----------------
export type CarryStretcherSpec = {p: V3; ry?: number; h?: number; blanket?: string};
export const CarryStretcher3D: React.FC<{spec: CarryStretcherSpec}> = ({spec}) => {
  const h = spec.h ?? 0.86, metal = toonC('#c8ccd4', 1.5), canvas = toonC('#d8d2c0'), mat = toonC('#e8eef2'), blanket = toonC(spec.blanket ?? '#3a7ab0'), grip = toonC('#24242a', 0.4), strap = toonC('#2f3a4a');
  return (
    <group position={spec.p} rotation={[0, spec.ry ?? 0, 0]}>
      {[-0.32, 0.32].map((z) => <group key={z}>
        <M g={GEO.cyl} m={metal} p={[0, h, z]} s={[0.045, 2.7, 0.045]} r={[0, 0, Math.PI / 2]} />
        {[-1.28, 1.28].map((x) => <M key={x} g={GEO.cyl} m={grip} p={[x, h, z]} s={[0.065, 0.22, 0.065]} r={[0, 0, Math.PI / 2]} />)}
      </group>)}
      {[-0.85, 0.85].map((x) => <M key={'b' + x} m={metal} p={[x, h - 0.03, 0]} s={[0.04, 0.04, 0.66]} />)}
      <M m={canvas} p={[0, h + 0.01, 0]} s={[1.95, 0.035, 0.62]} />
      <M g={GEO.rbox} m={mat} p={[0, h + 0.07, 0]} s={[1.9, 0.1, 0.56]} />
      <M g={GEO.rbox} m={toonC('#ffffff')} p={[0.72, h + 0.135, -0.06]} s={[0.34, 0.06, 0.4]} />
      <M g={GEO.rbox} m={blanket} p={[-0.38, h + 0.3, 0.14]} s={[1.0, 0.34, 0.1]} />
      <M g={GEO.rbox} m={blanket} p={[-0.38, h + 0.15, 0]} s={[1.0, 0.06, 0.6]} />
      {[-0.62, 0.32].map((x) => <M key={'s' + x} m={strap} p={[x, h + 0.2, 0.2]} s={[0.07, 0.3, 0.02]} sh={false} />)}
    </group>
  );
};

// ---------------- plane with a real cockpit (v7) ----------------
const GLASS = (() => { let m: THREE.MeshPhongMaterial | null = null; return () => m ??= new THREE.MeshPhongMaterial({color: '#9ec4e8', specular: new THREE.Color('#ffffff'), shininess: 80,
  transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide}); })();
function along(pts: V3[], u: number): {p: V3; yaw: number; pitch: number} {
  const segs = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1], q[2] - pts[i][2])), tot = segs.reduce((a, b) => a + b, 0) || 1;
  let d = cl(u) * tot, i = 0; while (i < segs.length - 1 && d > segs[i]) { d -= segs[i]; i++; }
  const a = pts[i], b = pts[i + 1] ?? pts[i], k = segs[i] ? d / segs[i] : 0, dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  return {p: [a[0] + dx * k, a[1] + dy * k, a[2] + dz * k], yaw: Math.atan2(dx, dz) - Math.PI / 2, pitch: Math.atan2(dy, Math.hypot(dx, dz))};
}
/** v7 cabin layout (local metres; nose +x, door side +z, ski base y 0) */
export const PLANE_DOOR: [number, number] = [-2.22, 0.6];
export const PILOT_SEAT: V3 = [1.15, 0.42, 0];
const HW = 0.6, XB = -2.3, XF = 1.75, Y_BELLY = 0.32, Y_FLOOR = 0.46, Y_WIN = 1.22, Y_SILL = 1.45, Y_ROOF = 2.0, WS_TILT = 0.3;
const XC = (XB + XF) / 2, LEN = XF - XB, WS_LEN = (Y_ROOF - Y_SILL) / Math.cos(WS_TILT), WS_X = XF - ((Y_ROOF - Y_SILL) * Math.tan(WS_TILT)) / 2, DOOR_OPEN = 1.45;
const FAR_WIN: [number, number][] = [[-1.95, -0.95], [-0.65, 0.35], [0.7, 1.6]];
const FAR_PIL: [number, number][] = (() => { const o: [number, number][] = []; let x = XB; for (const [a, b] of FAR_WIN) { o.push([x, a]); x = b; } o.push([x, XF]); return o; })();
export const CockpitPlane3D: React.FC<{spec: PropPlane3DSpec; f: number; cam?: THREE.Vector3}> = ({spec, f, cam}) => {
  const body = toonC(spec.color ?? '#c8342a', 0.9), white = toonC('#f2eee4', 0.9), metal = toonC('#8a929e', 1.4), dark = toonC('#2a2a32', 0.6), cabin = toonC('#262a36', 0.2),
    yel = toonC('#e8c040', 0.8), seat = toonC('#5a3a2a', 0.3), winD = toonC('#1e2a44', 1.6);
  const S = spec.shadow !== false, k = spec.scale ?? 1, sq = Math.max(0.6, spec.sq ?? 1), door = cl(spec.door ?? 0), [D0, D1] = PLANE_DOOR, DW = D1 - D0, DH = Y_ROOF - Y_FLOOR;
  let p = spec.p, yaw = ryOf(spec.ry, spec.p, cam), pitch = 0, rolling = false;
  if (spec.path && f >= spec.path.f0) {
    const u = (f - spec.path.f0) / Math.max(1, spec.path.f1 - spec.path.f0), o = along(spec.path.pts, u * u);
    p = [o.p[0], o.p[1] + spec.p[1], o.p[2]]; yaw = o.yaw; pitch = o.pitch; rolling = o.p[1] < 0.05;
  }
  const rock = rolling ? 0.02 * Math.sin(f * 0.85) + 0.01 * Math.sin(f * 1.9 + 1) : 0, bump = rolling ? 0.016 * Math.abs(Math.sin(f * 0.9)) : 0;
  const spin = spec.spin ?? 0, xs = k / Math.sqrt(sq);
  /** a thin wall panel: x0..x1, y0..y1 at depth z (thickness t along z) */
  const W = (key: string, x0: number, x1: number, y0: number, y1: number, z: number, m: THREE.Material, t = 0.04, sh = S) =>
    <M key={key} m={m} p={[(x0 + x1) / 2, (y0 + y1) / 2, z]} s={[x1 - x0, y1 - y0, t]} sh={sh} />;
  return (
    <group position={p} rotation={[0, yaw, 0]} scale={[xs, k * sq, xs]}>
      <group position={[0, bump, 0]} rotation={[rock, 0, pitch]}>
        {/* skis + splayed gear legs */}
        {[-1, 1].map((sd) => <group key={'ski' + sd}>
          <M g={GEO.rbox} m={metal} p={[0.25, 0.12, sd * 0.85]} s={[2.5, 0.08, 0.28]} sh={S} />
          <M m={metal} p={[1.55, 0.22, sd * 0.85]} s={[0.4, 0.06, 0.26]} r={[0, 0, 0.5]} sh={S} />
          {[0.55, -0.45].map((x) => <M key={x} g={GEO.cyl} m={dark} p={[x, 0.24, sd * 0.725]} s={[0.06, 0.3, 0.06]} r={[-sd * 1.0, 0, 0]} sh={S} />)}
        </group>)}
        {/* belly, dark cabin floor, far wall (lower + dark liner + stripe), far window band */}
        <M m={white} p={[XC, (Y_BELLY + Y_FLOOR) / 2, 0]} s={[LEN, Y_FLOOR - Y_BELLY, 2 * HW]} sh={S} />
        <M m={cabin} p={[XC, Y_FLOOR + 0.006, 0]} s={[LEN - 0.1, 0.012, 2 * HW - 0.1]} sh={false} />
        {W('fl', XB, XF, Y_FLOOR, Y_WIN, -HW + 0.02, white)}
        <M m={cabin} p={[XC, (Y_FLOOR + Y_WIN) / 2, -HW + 0.045]} s={[LEN - 0.1, Y_WIN - Y_FLOOR, 0.01]} sh={false} />
        {[-1.5, -0.6].map((x) => <M key={'strap' + x} m={dark} p={[x, (Y_FLOOR + Y_WIN) / 2 + 0.1, -HW + 0.052]} s={[0.05, 0.6, 0.006]} sh={false} />)}
        <M m={body} p={[XC, 0.86, -HW - 0.004]} s={[LEN + 0.01, 0.2, 0.012]} sh={false} />
        {FAR_PIL.map(([a, b]) => W('fp' + a, a, b, Y_WIN, Y_ROOF, -HW + 0.02, white))}
        {FAR_WIN.map(([a, b]) => <mesh key={'fw' + a} geometry={GEO.plane} material={GLASS()} position={[(a + b) / 2, (Y_WIN + Y_ROOF) / 2, -HW]} rotation={[0, Math.PI, 0]} scale={[b - a, Y_ROOF - Y_WIN, 1]} />)}
        {/* near (door) side: rear strip, front panel + stripe + liner, side window over the pilot; the door opening lies between */}
        {W('nr', XB, D0, Y_FLOOR, Y_ROOF, HW - 0.02, white)}
        {W('nf', D1, XF, Y_FLOOR, Y_WIN, HW - 0.02, white)}
        <M m={body} p={[(D1 + XF) / 2, 0.86, HW + 0.004]} s={[XF - D1, 0.2, 0.012]} sh={false} />
        <M m={body} p={[(XB + D0) / 2, 0.86, HW + 0.004]} s={[D0 - XB, 0.2, 0.012]} sh={false} />
        <M m={cabin} p={[(D1 + XF) / 2, (Y_FLOOR + Y_WIN) / 2, HW - 0.045]} s={[XF - D1 - 0.05, Y_WIN - Y_FLOOR, 0.01]} sh={false} />
        {W('np0', D1, D1 + 0.08, Y_WIN, Y_ROOF, HW - 0.02, white, 0.05)}
        {W('np1', XF - 0.07, XF, Y_WIN, Y_ROOF, HW - 0.02, white, 0.05)}
        <mesh geometry={GEO.plane} material={GLASS()} position={[(D1 + 0.08 + XF - 0.07) / 2, (Y_WIN + Y_ROOF) / 2, HW]} scale={[XF - 0.07 - D1 - 0.08, Y_ROOF - Y_WIN, 1]} />
        {/* GULL-WING CARGO DOOR: hinged at the roof line, swings up and out to just under the wing */}
        <group position={[(D0 + D1) / 2, Y_ROOF, HW]} rotation={[-door * DOOR_OPEN, 0, 0]}>
          <M m={white} p={[0, -DH / 2, 0.02]} s={[DW, DH, 0.04]} sh={S} />
          <M m={cabin} p={[0, -DH / 2, -0.002]} s={[DW - 0.06, DH - 0.06, 0.004]} sh={false} />
          <M m={body} p={[0, 0.86 - Y_ROOF, 0.044]} s={[DW, 0.2, 0.012]} sh={false} />
          <M m={winD} p={[-0.6, (Y_WIN + Y_ROOF) / 2 - Y_ROOF, 0.043]} s={[1.05, 0.56, 0.01]} sh={false} />
          <M m={winD} p={[0.7, (Y_WIN + Y_ROOF) / 2 - Y_ROOF, 0.043]} s={[0.95, 0.56, 0.01]} sh={false} />
          <M m={dark} p={[DW / 2 - 0.28, 1.05 - Y_ROOF, 0.05]} s={[0.22, 0.045, 0.03]} sh={false} />
          {[-1, 1].map((sd) => <M key={'hinge' + sd} m={metal} p={[sd * (DW / 2 - 0.18), -0.025, 0.035]} s={[0.14, 0.05, 0.05]} sh={false} />)}
        </group>
        {/* roof, rear wall + dark bulkhead */}
        <M m={white} p={[XC, Y_ROOF + 0.03, 0]} s={[LEN, 0.06, 2 * HW]} sh={S} />
        <M m={white} p={[XB - 0.03, (Y_BELLY + Y_ROOF + 0.06) / 2, 0]} s={[0.06, Y_ROOF + 0.06 - Y_BELLY, 2 * HW]} sh={S} />
        <M m={cabin} p={[XB + 0.015, (Y_FLOOR + Y_ROOF) / 2, 0]} s={[0.01, DH, 2 * HW - 0.1]} sh={false} />
        {/* front: firewall under the windscreen + sill, instrument panel (kept low - the pilot's chin stays visible from the nose), dials */}
        <M m={white} p={[XF - 0.02, (Y_FLOOR + Y_SILL) / 2, 0]} s={[0.04, Y_SILL - Y_FLOOR, 2 * HW]} sh={S} />
        <M m={white} p={[XF - 0.09, Y_SILL + 0.012, 0]} s={[0.2, 0.024, 2 * HW]} sh={S} />
        <M m={dark} p={[XF - 0.13, 1.3, 0]} s={[0.18, 0.14, 2 * HW - 0.12]} sh={false} />
        {[-0.25, 0, 0.25].map((z) => <M key={'d' + z} g={GEO.cyl} m={yel} p={[XF - 0.225, 1.31, z]} s={[0.06, 0.012, 0.06]} r={[0, 0, Math.PI / 2]} sh={false} />)}
        {/* OPEN slanted windscreen: glass + two thin side pillars (nothing solid in front of the pilot's face) */}
        <group position={[WS_X, (Y_SILL + Y_ROOF) / 2, 0]} rotation={[0, 0, WS_TILT]}>
          <mesh geometry={GEO.plane} material={GLASS()} rotation={[0, Math.PI / 2, 0]} scale={[2 * HW - 0.1, WS_LEN, 1]} />
          {[-1, 1].map((sd) => <M key={'wp' + sd} m={white} p={[0, 0, sd * (HW - 0.025)]} s={[0.05, WS_LEN, 0.05]} sh={S} />)}
        </group>
        {/* pilot seat back (behind the pilot) */}
        <M m={seat} p={[0.78, 1.02, -0.04]} s={[0.1, 0.62, 0.46]} sh={false} />
        {/* lower cowling + white lip */}
        <M g={GEO.cyl} m={body} p={[2.05, 1.0, 0]} s={[0.94, 0.6, 0.94]} r={[0, 0, Math.PI / 2]} sh={S} />
        <M g={GEO.torus} m={white} p={[2.35, 1.0, 0]} s={[0.78, 0.78, 0.6]} r={[0, Math.PI / 2, 0]} sh={false} />
        {/* propeller (spec.spin = angle; PI / 2 = parked horizontal) */}
        <group position={[2.52, 1.0, 0]} rotation={[spin, 0, 0]}>
          <M g={GEO.cone} m={body} p={[0.14, 0, 0]} s={[0.34, 0.34, 0.34]} r={[0, 0, -Math.PI / 2]} sh={S} />
          <M g={GEO.rbox} m={dark} p={[0.04, 0, 0]} s={[0.05, 1.8, 0.16]} sh={S} />
          {[-1, 1].map((sd) => <M key={'tip' + sd} g={GEO.rbox} m={yel} p={[0.04, sd * 0.86, 0]} s={[0.055, 0.09, 0.165]} sh={false} />)}
        </group>
        {/* high wing (no struts) + snow, tail cone, fin + stripe, tailplane */}
        <M g={GEO.rbox} m={body} p={[0.6, 2.13, 0]} s={[1.4, 0.16, 9.2]} sh={S} />
        <M m={snowM()} p={[0.55, 2.225, 0]} s={[1.1, 0.04, 7.6]} sh={false} />
        {[-1, 1].map((sd) => <M key={'wt' + sd} g={GEO.rbox} m={white} p={[0.6, 2.13, sd * 4.5]} s={[1.42, 0.17, 0.2]} sh={false} />)}
        <M g={GEO.cone} m={white} p={[-3.35, 1.35, 0]} s={[1.16, 2.1, 1.16]} r={[0, 0, Math.PI / 2]} sh={S} />
        <M g={GEO.rbox} m={body} p={[-4.0, 2.02, 0]} s={[1.0, 1.15, 0.1]} r={[0, 0, -0.35]} sh={S} />
        <M m={white} p={[-3.98, 2.2, 0]} s={[0.92, 0.12, 0.106]} r={[0, 0, -0.35]} sh={false} />
        <M g={GEO.rbox} m={white} p={[-4.05, 1.45, 0]} s={[0.8, 0.08, 2.8]} sh={S} />
      </group>
    </group>
  );
};

// ---------------- natural polar bear ----------------
export type Bear2Spec = {p: V3; ry?: number; scale?: number; walk?: number; sniff?: number; lookUp?: number; look?: number; roar?: number};
export const PolarBear2: React.FC<{spec: Bear2Spec; f: number}> = ({spec, f}) => {
  const fur = toonC('#f2ecdc', 0.35), furL = toonC('#fbf8ee', 0.35), furD = toonC('#d6cdb8', 0.2), black = toonC('#1c1c22', 1.2), pink = toonC('#7a2a34', 0.3), eyeW = toonC('#ffffff', 0.6);
  const TAU = Math.PI * 2, wk = spec.walk ?? 0, sn = spec.sniff ?? 0, up = cl(spec.lookUp ?? 0), roar = cl(spec.roar ?? 0), br = 1 + 0.018 * Math.sin(f * 0.11);
  const bob = wk ? 0.03 * Math.abs(Math.sin(TAU * wk)) : 0, sniffY = sn * 0.035 * Math.sin(f * 0.45), sniffR = sn * 0.06 * Math.sin(f * 0.45 + 0.6);
  const leg = (x: number, z: number, ph: number, front: boolean) => {
    const a = wk ? 0.34 * Math.sin(TAU * wk + ph) : 0, w = front ? 0.34 : 0.38;
    return <group key={x + '_' + z} position={[x, 0.92, z]} rotation={[0, 0, a]}>
      <M g={GEO.cyl} m={fur} p={[0, -0.42, 0]} s={[w, 0.86, w]} />
      <M g={GEO.sph} m={fur} p={[0.07, -0.86, 0]} s={[0.44, 0.18, 0.38]} />
      {[-0.1, 0, 0.1].map((dz) => <M key={dz} g={GEO.sph} m={black} p={[0.28, -0.9, dz]} s={0.045} sh={false} />)}
    </group>;
  };
  return (
    <group position={spec.p} rotation={[0, spec.ry ?? 0, 0]} scale={spec.scale ?? 1}>
      <group position={[0, bob, 0]}>
        {leg(-0.68, -0.3, Math.PI, false)}{leg(-0.68, 0.3, 0, false)}{leg(0.62, -0.3, 0, true)}{leg(0.62, 0.3, Math.PI, true)}
        <group scale={[1, br, 1]}>
          <M g={GEO.sph} m={fur} p={[-0.05, 1.08, 0]} s={[2.15, 1.05, 0.98]} />
          <M g={GEO.sph} m={fur} p={[0.5, 1.22, 0]} s={[1.05, 0.95, 0.92]} />
          <M g={GEO.sph} m={fur} p={[-0.72, 1.12, 0]} s={[1.05, 1.0, 0.95]} />
          <M g={GEO.sph} m={furD} p={[0, 0.78, 0]} s={[1.7, 0.42, 0.8]} />
          <M g={GEO.sph} m={furL} p={[0.15, 1.52, 0]} s={[1.3, 0.16, 0.5]} sh={false} />
          <M g={GEO.sph} m={fur} p={[-1.15, 1.22, 0]} s={0.22} />
        </group>
        <M g={GEO.sph} m={fur} p={[1.0, 1.1 + 0.12 * up, 0]} s={[0.8, 0.62, 0.62]} r={[0, 0, -0.35 + 0.4 * up]} />
        <group position={[1.32, 1.02 + 0.28 * up + sniffY, 0]} rotation={[0, spec.look ?? 0, -0.12 + 0.42 * up + sniffR]}>
          <M g={GEO.sph} m={fur} p={[0.02, 0, 0]} s={[0.64, 0.54, 0.54]} />
          <M g={GEO.sph} m={furL} p={[0.36, -0.07, 0]} s={[0.44, 0.3, 0.32]} />
          <M g={GEO.sph} m={black} p={[0.57, -0.03, 0]} s={[0.12, 0.09, 0.15]} />
          {[-1, 1].map((s) => <group key={s}>
            <M g={GEO.sph} m={eyeW} p={[0.21, 0.1, s * 0.17]} s={[0.05, 0.06, 0.05]} sh={false} />
            <M g={GEO.sph} m={black} p={[0.23, 0.1, s * 0.18]} s={[0.04, 0.05, 0.04]} sh={false} />
            <M g={GEO.sph} m={fur} p={[-0.08, 0.24, s * 0.2]} s={[0.13, 0.15, 0.09]} />
            <M g={GEO.sph} m={pink} p={[-0.06, 0.24, s * 0.21]} s={[0.06, 0.08, 0.04]} sh={false} />
          </group>)}
          <group position={[0.3, -0.16, 0]} rotation={[0, 0, -roar * 0.45]}>
            <M g={GEO.sph} m={furL} p={[0.1, -0.03, 0]} s={[0.34, 0.1, 0.26]} />
            <M g={GEO.sph} m={pink} p={[0.12, 0.02, 0]} s={[0.26, 0.03 + roar * 0.1, 0.2]} sh={false} />
          </group>
        </group>
      </group>
    </group>
  );
};

