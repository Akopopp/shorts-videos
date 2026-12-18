// PATH: code/src/engine/props/props3dArctic.tsx   (REPLACES the file - part 12 of the Longyearbyen video)
// ARCTIC 3D props 1/2: townSign, warningSign (polar bear triangle), closedGate (cemetery gate, CLOSED sign + padlock; v2: `slam` swings
// both leaves shut with a bounce), propPlane (high-wing plane on skis, spinning propeller, take-off path), stretcher (wheeled), iceBlock
// (translucent, grows round a character, tips over, snow puff). Lit toon materials everywhere; emissive only for lights; decals on their
// own plane a few mm in front. Props are placed on the snow by the stage (p.y = snow surface; stage.ts snaps them with groundH).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {lookToon} from '../look/look';
import {panelTex, iceMaterial, snowTex, cv, texOf} from '../kits/arctic/arcticMats';
import type {V3} from '../core/clock';
import type {TownSign3DSpec, WarningSign3DSpec, ClosedGate3DSpec, PropPlane3DSpec, Stretcher3DSpec, IceBlock3DSpec} from './types';

export const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 18), sph: new THREE.SphereGeometry(0.5, 20, 14), plane: new THREE.PlaneGeometry(1, 1),
  cone: new THREE.ConeGeometry(0.5, 1, 18), hemi: new THREE.SphereGeometry(0.5, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), torus: new THREE.TorusGeometry(0.5, 0.12, 8, 16),
  rbox: new RoundedBoxGeometry(1, 1, 1, 3, 0.12),
};
const MATS = new Map<string, THREE.Material>();
export const toonC = (c: string, gloss = 0) => { const k = c + '|' + gloss; let m = MATS.get(k); if (!m) { m = lookToon({color: c}, gloss); MATS.set(k, m); } return m; };
export const snowM = () => { let m = MATS.get('#snow'); if (!m) { const t = snowTex().clone(); t.repeat.set(2, 2); t.needsUpdate = true; m = lookToon({map: t, color: '#f2f4fa'}); MATS.set('#snow', m); } return m; };
export const ryOf = (ry: number | 'cam' | undefined, p: V3, cam?: THREE.Vector3) => ry === 'cam' ? (cam ? Math.atan2(cam.x - p[0], cam.z - p[2]) : 0) : (ry ?? 0);
type MP = {g?: THREE.BufferGeometry; m: THREE.Material; p: V3; s: V3 | number; r?: V3; sh?: boolean; rc?: boolean};
export const M: React.FC<MP> = ({g = GEO.box, m, p, s, r, sh = true, rc = true}) => <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow={rc} />;
const WOOD = '#6a4a36', DARK = '#2a2a32', SNOW_CAP = (p: V3, s: V3) => <M g={GEO.hemi} m={snowM()} p={p} s={s} />;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const outBack = (t: number, c = 1.8) => { t = cl(t); return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

export const TownSign3D: React.FC<{spec: TownSign3DSpec; cam?: THREE.Vector3}> = ({spec, cam}) => {
  const face = useMemo(() => lookToon({map: panelTex([[spec.text ?? 'LONGYEARBYEN', 1.5, '#f2eee4'], [spec.sub ?? 'SVALBARD  78°N', 0.8, '#e0a83a']], {bg: '#2a4a78', border: '#f2eee4', w: 2048, h: 512})}), [spec.text, spec.sub]);
  return (
    <group position={spec.p} rotation={[0, ryOf(spec.ry, spec.p, cam), 0]} scale={spec.scale ?? 1}>
      {[-1.3, 1.3].map((x) => <group key={x}><M m={toonC(WOOD)} p={[x, 1.1, 0]} s={[0.16, 2.2, 0.16]} />{SNOW_CAP([x, 0, 0], [0.7, 0.35, 0.6])}</group>)}
      <M m={toonC('#3a2a22')} p={[0, 1.75, -0.04]} s={[3.2, 0.95, 0.08]} />
      <M g={GEO.plane} m={face} p={[0, 1.75, 0.006]} s={[3.05, 0.82, 1]} sh={false} />
      <M g={GEO.rbox} m={snowM()} p={[0, 2.26, -0.03]} s={[3.25, 0.12, 0.18]} />
      {[-0.9, 0.2, 1.1].map((x, i) => <React.Fragment key={x}>{SNOW_CAP([x, 2.3, -0.03], [0.5 + i * 0.1, 0.12, 0.16])}</React.Fragment>)}
    </group>
  );
};
const bearTriTex = () => { const c = cv(1024, 920), g = c.getContext('2d')!; g.scale(2, 2);
  g.beginPath(); g.moveTo(256, 14); g.lineTo(500, 446); g.lineTo(12, 446); g.closePath(); g.fillStyle = '#c8282a'; g.fill(); g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = '#241726'; g.stroke();
  g.beginPath(); g.moveTo(256, 92); g.lineTo(432, 404); g.lineTo(80, 404); g.closePath(); g.fillStyle = '#f6f2ea'; g.fill();
  g.fillStyle = '#1c1c22'; g.beginPath(); g.ellipse(250, 310, 92, 44, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(340, 282, 38, 28, -0.3, 0, 7); g.fill();
  g.beginPath(); g.ellipse(372, 290, 22, 14, 0, 0, 7); g.fill(); g.beginPath(); g.arc(326, 258, 10, 0, 7); g.fill();
  for (const x of [180, 214, 286, 316]) g.fillRect(x - 12, 320, 24, 62);
  return texOf(c); };
export const WarningSign3D: React.FC<{spec: WarningSign3DSpec; cam?: THREE.Vector3}> = ({spec, cam}) => {
  const mats = useMemo(() => ({tri: lookToon({map: bearTriTex(), transparent: true, alphaTest: 0.5}), plate: lookToon({map: panelTex([[spec.text ?? 'GJELDER HELE SVALBARD', 1, '#241726']], {bg: '#f6f2ea', border: '#241726', h: 256, w: 1024})})}), [spec.text]);
  return (
    <group position={spec.p} rotation={[0, ryOf(spec.ry, spec.p, cam), 0]} scale={spec.scale ?? 1}>
      <M g={GEO.cyl} m={toonC('#8a929e', 1.2)} p={[0, 1.2, -0.03]} s={[0.07, 2.4, 0.07]} />
      <M g={GEO.plane} m={mats.tri} p={[0, 2.0, 0]} s={[1.1, 0.99, 1]} />
      <M g={GEO.plane} m={toonC('#9aa2ae', 0.8)} p={[0, 2.0, -0.012]} s={[1.08, 0.97, 1]} r={[0, Math.PI, 0]} sh={false} />
      <M m={toonC('#9aa2ae', 0.8)} p={[0, 1.33, -0.02]} s={[0.9, 0.24, 0.02]} />
      <M g={GEO.plane} m={mats.plate} p={[0, 1.33, -0.008]} s={[0.86, 0.2, 1]} sh={false} />
      {SNOW_CAP([0, 2.45, 0], [0.22, 0.08, 0.1])}{SNOW_CAP([0, 0, 0], [0.5, 0.25, 0.5])}
    </group>
  );
};
export const ClosedGate3D: React.FC<{spec: ClosedGate3DSpec; f: number; cam?: THREE.Vector3}> = ({spec, f, cam}) => {
  const sign = useMemo(() => lookToon({map: panelTex([[spec.text ?? 'CLOSED', 1.5, '#c8282a']], {bg: '#e8dcc4', border: '#5a3a2a', w: 1024, h: 340})}), [spec.text]);
  const slam = spec.slam ?? 1, open = (1 - outBack(slam)) * 1.2;   // leaves: 1.2 rad open -> shut with a bounce
  const sw = (0.06 + (spec.swing ?? 0)) * Math.sin(f * 0.075) + 0.02 * Math.sin(f * 0.19), wood = toonC('#5a4a42'), iron = toonC('#2e2e36', 1.3), brass = toonC('#d8a83a', 1.5);
  const leaf = (s: number) => <group position={[s * 0.02, 0, 0]}>
    {[0.15, 0.4, 0.65, 0.9].map((x) => <M key={x} m={wood} p={[s * x, 0.85, 0]} s={[0.16, 1.5 - (x > 0.8 ? 0.1 : 0), 0.05]} />)}
    <M m={wood} p={[s * 0.55, 0.45, 0.04]} s={[1.05, 0.12, 0.05]} /><M m={wood} p={[s * 0.55, 1.3, 0.04]} s={[1.05, 0.12, 0.05]} />
    <M m={wood} p={[s * 0.55, 0.88, 0.06]} s={[1.15, 0.1, 0.04]} r={[0, 0, s * 0.72]} />
    {[0.45, 1.3].map((y) => <M key={y} m={iron} p={[s * 0.05, y, 0.05]} s={[0.22, 0.07, 0.03]} />)}
    <M m={snowM()} p={[s * 0.55, 1.62, 0]} s={[1.0, 0.06, 0.08]} />
  </group>;
  const shut = slam > 0.85;
  return (
    <group position={spec.p} rotation={[0, ryOf(spec.ry, spec.p, cam), 0]} scale={spec.scale ?? 1}>
      {[-1.15, 1.15].map((x) => <group key={x}><M m={toonC('#4a3a34')} p={[x, 1.0, 0]} s={[0.22, 2.0, 0.22]} /><M m={toonC('#3a2e2a')} p={[x, 2.04, 0]} s={[0.3, 0.08, 0.3]} />{SNOW_CAP([x, 2.08, 0], [0.32, 0.14, 0.32])}{SNOW_CAP([x, 0, 0], [0.8, 0.4, 0.7])}</group>)}
      <group position={[-1.04, 0, 0]} rotation={[0, open, 0]}>{leaf(1)}</group>
      <group position={[1.04, 0, 0]} rotation={[0, -open, 0]}>{leaf(-1)}</group>
      {shut && <>
        {[-0.12, -0.04, 0.04, 0.12].map((x, i) => <M key={x} g={GEO.torus} m={iron} p={[x, 0.92 + (i % 2) * 0.02, 0.09]} s={0.07} r={[0, i % 2 ? Math.PI / 2 : 0, 0]} />)}
        <group position={[0.02, 0.78, 0.1]}><M g={GEO.torus} m={iron} p={[0, 0.06, 0]} s={[0.08, 0.1, 0.08]} /><M g={GEO.rbox} m={brass} p={[0, -0.02, 0]} s={[0.12, 0.13, 0.05]} /></group>
        <group position={[0, 1.48, 0.12]} rotation={[sw * 0.6, 0, sw]}>
          {[-0.28, 0.28].map((x) => <M key={x} g={GEO.cyl} m={iron} p={[x, -0.12, 0]} s={[0.012, 0.24, 0.012]} sh={false} />)}
          <M m={toonC('#5a3a2a')} p={[0, -0.42, -0.012]} s={[0.86, 0.36, 0.03]} />
          <M g={GEO.plane} m={sign} p={[0, -0.42, 0.006]} s={[0.8, 0.3, 1]} sh={false} />
          <M m={snowM()} p={[0, -0.22, -0.01]} s={[0.8, 0.04, 0.05]} />
        </group>
      </>}
    </group>
  );
};
const easeIn = (t: number) => t * t;
function along(pts: V3[], u: number): {p: V3; yaw: number; pitch: number} {
  const segs = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1], q[2] - pts[i][2])), tot = segs.reduce((a, b) => a + b, 0) || 1;
  let d = Math.min(1, Math.max(0, u)) * tot, i = 0; while (i < segs.length - 1 && d > segs[i]) { d -= segs[i]; i++; }
  const a = pts[i], b = pts[i + 1] ?? pts[i], k = segs[i] ? d / segs[i] : 0, dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  return {p: [a[0] + dx * k, a[1] + dy * k, a[2] + dz * k], yaw: Math.atan2(dx, dz) - Math.PI / 2, pitch: Math.atan2(dy, Math.hypot(dx, dz))};
}
export const PropPlane3D: React.FC<{spec: PropPlane3DSpec; f: number; cam?: THREE.Vector3}> = ({spec, f, cam}) => {
  const body = toonC(spec.color ?? '#c8342a', 0.9), white = toonC('#f2eee4', 0.9), glass = toonC('#1e2a44', 1.6), metal = toonC('#8a929e', 1.4), dark = toonC(DARK, 0.6);
  let p = spec.p, yaw = ryOf(spec.ry, spec.p, cam), pitch = 0;
  if (spec.path && f >= spec.path.f0) { const o = along(spec.path.pts, easeIn((f - spec.path.f0) / Math.max(1, spec.path.f1 - spec.path.f0))); p = [o.p[0], o.p[1] + spec.p[1], o.p[2]]; yaw = o.yaw; pitch = o.pitch; }
  const spin = spec.spin ?? 0;
  return (
    <group position={p} rotation={[0, yaw, 0]} scale={spec.scale ?? 1}>
      <group rotation={[0, 0, pitch]}>
        {[-0.95, 0.95].map((z) => <group key={z}><M g={GEO.rbox} m={metal} p={[0.2, 0.12, z]} s={[2.6, 0.08, 0.28]} /><M m={metal} p={[1.55, 0.22, z]} s={[0.4, 0.06, 0.26]} r={[0, 0, 0.5]} />
          <M g={GEO.cyl} m={dark} p={[0.4, 0.55, z * 0.7]} s={[0.06, 0.8, 0.06]} r={[z * 0.5, 0, 0]} /><M g={GEO.cyl} m={dark} p={[-0.3, 0.55, z * 0.7]} s={[0.06, 0.8, 0.06]} r={[z * 0.5, 0, 0]} /></group>)}
        <M g={GEO.rbox} m={white} p={[0.3, 1.25, 0]} s={[3.0, 1.1, 1.1]} />
        <M g={GEO.cone} m={white} p={[-2.25, 1.38, 0]} s={[0.9, 2.4, 0.9]} r={[0, 0, Math.PI / 2]} />
        <M g={GEO.rbox} m={body} p={[0.3, 1.0, 0]} s={[3.05, 0.22, 1.13]} sh={false} />
        <M g={GEO.cone} m={body} p={[-2.2, 1.28, 0]} s={[0.62, 2.0, 0.62]} r={[0, 0, Math.PI / 2]} sh={false} />
        <M g={GEO.cyl} m={body} p={[2.0, 1.25, 0]} s={[0.95, 0.5, 0.95]} r={[0, 0, Math.PI / 2]} />
        {[-0.56, 0.56].map((z) => <group key={'w' + z}><M m={glass} p={[1.15, 1.55, z]} s={[0.7, 0.36, 0.02]} /><M m={glass} p={[0.25, 1.55, z]} s={[0.6, 0.34, 0.02]} /><M m={glass} p={[-0.55, 1.55, z]} s={[0.5, 0.3, 0.02]} /></group>)}
        <M m={glass} p={[1.62, 1.6, 0]} s={[0.04, 0.4, 0.9]} r={[0, 0, -0.5]} />
        <M g={GEO.rbox} m={body} p={[0.6, 1.9, 0]} s={[1.4, 0.14, 9.2]} />
        <M m={snowM()} p={[0.55, 1.99, 0]} s={[1.1, 0.06, 7.6]} />
        {[-1, 1].map((s) => <M key={'st' + s} g={GEO.cyl} m={metal} p={[0.6, 1.4, s * 1.6]} s={[0.05, 1.3, 0.05]} r={[s * 0.95, 0, 0]} />)}
        <M g={GEO.rbox} m={body} p={[-3.1, 2.0, 0]} s={[1.0, 1.1, 0.1]} r={[0, 0, -0.35]} />
        <M g={GEO.rbox} m={white} p={[-3.15, 1.45, 0]} s={[0.8, 0.08, 2.8]} />
        <group position={[2.5, 1.25, 0]} rotation={[spin, 0, 0]}>
          <M g={GEO.cone} m={body} p={[0.15, 0, 0]} s={[0.36, 0.4, 0.36]} r={[0, 0, -Math.PI / 2]} />
          <M g={GEO.rbox} m={dark} p={[0.08, 0, 0]} s={[0.05, 2.0, 0.16]} />
          <M g={GEO.rbox} m={toonC('#e8c040', 0.8)} p={[0.08, 0.96, 0]} s={[0.055, 0.1, 0.165]} sh={false} /><M g={GEO.rbox} m={toonC('#e8c040', 0.8)} p={[0.08, -0.96, 0]} s={[0.055, 0.1, 0.165]} sh={false} />
        </group>
      </group>
    </group>
  );
};
export const Stretcher3D: React.FC<{spec: Stretcher3DSpec; cam?: THREE.Vector3}> = ({spec, cam}) => {
  const metal = toonC('#c8ccd4', 1.5), dark = toonC(DARK, 0.6), mattress = toonC('#e8eef2'), blanket = toonC(spec.blanket ?? '#3a7ab0'), spin = spec.spin ?? 0;
  return (
    <group position={spec.p} rotation={[0, ryOf(spec.ry, spec.p, cam), 0]} scale={spec.scale ?? 1}>
      {[-0.8, 0.8].map((x) => [-0.24, 0.24].map((z) => <group key={x + '_' + z}>
        <M g={GEO.cyl} m={metal} p={[x, 0.4, z]} s={[0.04, 0.62, 0.04]} />
        <group position={[x, 0.08, z]} rotation={[Math.PI / 2, 0, spin]}><M g={GEO.cyl} m={dark} p={[0, 0, 0]} s={[0.15, 0.05, 0.15]} /><M g={GEO.cyl} m={metal} p={[0, 0, 0]} s={[0.06, 0.06, 0.06]} sh={false} /></group>
      </group>))}
      <M m={metal} p={[0, 0.72, 0]} s={[2.0, 0.05, 0.62]} />
      {[-0.32, 0.32].map((z) => <M key={z} g={GEO.cyl} m={metal} p={[0, 0.92, z]} s={[0.03, 1.8, 0.03]} r={[0, 0, Math.PI / 2]} />)}
      {[-0.32, 0.32].map((z) => [-0.85, 0.85].map((x) => <M key={z + '' + x} g={GEO.cyl} m={metal} p={[x, 0.82, z]} s={[0.025, 0.2, 0.025]} sh={false} />))}
      <M g={GEO.rbox} m={mattress} p={[0, 0.81, 0]} s={[1.9, 0.14, 0.58]} />
      <M g={GEO.rbox} m={toonC('#ffffff')} p={[0.72, 0.92, 0]} s={[0.36, 0.1, 0.48]} />
      <M g={GEO.rbox} m={blanket} p={[-0.45, 0.9, 0]} s={[0.7, 0.06, 0.6]} />
      {[-0.95, 0.95].map((x) => <M key={x} g={GEO.cyl} m={metal} p={[x * 1.08, 0.82, 0]} s={[0.03, 0.62, 0.03]} r={[Math.PI / 2, 0, 0]} />)}
    </group>
  );
};
const s5 = (t: number) => { t = Math.min(1, Math.max(0, t)); return t * t * t * (t * (t * 6 - 15) + 10); };
const puffMat = (() => { let m: THREE.MeshToonMaterial | null = null; return () => m ??= lookToon({map: snowTex().clone(), color: '#f4f6fb', transparent: true, depthWrite: false}); })();
const ICE = (() => { let v: {ice: THREE.MeshPhongMaterial; inner: THREE.MeshPhongMaterial; glint: THREE.MeshBasicMaterial} | null = null;
  return () => v ??= {ice: iceMaterial(0.5), inner: iceMaterial(0.25), glint: new THREE.MeshBasicMaterial({color: new THREE.Color(1.8, 1.9, 2.0), transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false})}; })();
export const IceBlock3D: React.FC<{spec: IceBlock3DSpec; f: number; cam?: THREE.Vector3}> = ({spec, f, cam}) => {
  const mats = ICE();
  const w = spec.w ?? 0.85, h = spec.h ?? 1.95, d = spec.d ?? 0.7, g = outBack(spec.grow, 1.6), dir = spec.tipDir ?? 1, tip = s5(spec.tip ?? 0) * (Math.PI / 2);
  if (spec.grow <= 0.001) return null;
  const sy = Math.max(0.02, Math.min(1.08, g)), sxz = 0.82 + 0.18 * Math.min(1, g);
  const pf = spec.puffF !== undefined ? f - spec.puffF : -1, puff = pf >= 0 && pf < 20;
  puffMat().opacity = puff ? 1 - pf / 20 : 0;
  return (
    <group position={spec.p} rotation={[0, ryOf(spec.ry, spec.p, cam), 0]}>
      <group position={[dir * w / 2, 0, 0]} rotation={[0, 0, -dir * tip]}>
        <group position={[-dir * w / 2, 0, 0]}>
          <mesh geometry={GEO.rbox} material={mats.inner} position={[0, (h * sy) / 2, 0]} scale={[w * sxz * 0.9, h * sy * 0.96, d * sxz * 0.9]} />
          <mesh geometry={GEO.rbox} material={mats.ice} position={[0, (h * sy) / 2, 0]} scale={[w * sxz, h * sy, d * sxz]} castShadow />
          {[0.3, 0.62, 0.85].map((v, i) => <mesh key={i} geometry={GEO.plane} material={mats.glint} position={[(i - 1) * w * 0.28, h * sy * v, d * sxz / 2 + 0.01]} rotation={[0, 0, f * 0.05 + i]}
            scale={0.05 + 0.05 * Math.max(0, Math.sin(f * 0.15 + i * 2))} />)}
        </group>
      </group>
      {puff && Array.from({length: 7}, (_, i) => { const a = (i / 7) * Math.PI * 2, r = (0.3 + pf * 0.06) * (0.8 + 0.4 * ((i * 0.37) % 1)), cx = dir * h * 0.55;
        return <mesh key={'p' + i} geometry={GEO.sph} material={puffMat()} position={[cx + Math.cos(a) * r * 1.6, 0.15 + pf * 0.012, Math.sin(a) * r]} scale={0.35 + pf * 0.03} />; })}
    </group>
  );
};

