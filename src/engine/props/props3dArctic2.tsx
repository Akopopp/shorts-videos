// PATH: code/src/engine/props/props3dArctic2.tsx   (REPLACES the file - v7)
// ARCTIC 3D props 2/2: virus (cute green spiky blob, pops out of the snow, says BOO), polarBear (big simple bear, walks / rears up / roars)
// + ArcticProp3DRenderer for Stage.arctic3d. The police car lives in policeCar.tsx and is re-exported here under the same name.
// v7: virus.sq = hop squash-stretch (volume kept: x / z = 1 / sqrt(sq)); the body stays on the snow while it squashes. Default sq 1 = v6.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {cv, texOf} from '../kits/arctic/arcticMats';
import type {V3} from '../core/clock';
import type {ArcticProp3DSpec, Virus3DSpec, PolarBear3DSpec} from './types';
import {GEO, M, toonC, ryOf, TownSign3D, WarningSign3D, ClosedGate3D, PropPlane3D, Stretcher3D, IceBlock3D} from './props3dArctic';
import {PoliceCar3D} from './policeCar';
export {PoliceCar3D};

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const outBack = (t: number) => { t = cl(t); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

// ---------- virus ----------
const booTex = () => { const c = cv(512, 300), g = c.getContext('2d')!; g.lineJoin = 'round';
  g.beginPath(); g.ellipse(256, 130, 230, 115, 0, 0, 7); g.moveTo(120, 220); g.lineTo(80, 290); g.lineTo(190, 236); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 12; g.strokeStyle = '#241726'; g.stroke();
  g.fillStyle = '#2a8a3a'; g.font = '900 150px "Archivo Black", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BOO!', 256, 140);
  return texOf(c); };
const SPIKES: V3[] = Array.from({length: 16}, (_, i) => { const y = 1 - (i + 0.5) * (2 / 16), r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r] as V3; });
const SPIKE_E = SPIKES.map((d) => new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...d))));
export const Virus3D: React.FC<{spec: Virus3DSpec; f: number; cam?: THREE.Vector3}> = ({spec, f, cam}) => {
  const mats = useMemo(() => ({bubble: new THREE.MeshBasicMaterial({map: booTex(), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide})}), []);
  const body = toonC(spec.color ?? '#62c84a', 0.7), tip = toonC('#f06a9a', 0.8), stalk = toonC('#4aa83a', 0.5), white = toonC('#ffffff', 0.4), black = toonC('#1c1c22', 1.0), mouth = toonC('#5a1822', 0.4);
  const pop = outBack(spec.pop ?? 1), boo = cl(spec.boo ?? 0), sq = Math.max(0.5, Math.min(1.6, spec.sq ?? 1)), wob = 1 + 0.04 * Math.sin(f * 0.35), yaw = ryOf(spec.ry ?? 'cam', spec.p, cam), s = (spec.scale ?? 0.5) * pop;
  if (s < 0.01) return null;
  const sxz = wob / Math.sqrt(sq);
  return (
    <group position={[spec.p[0], spec.p[1] + 0.55 * s * sq - 0.4 * (1 - cl(spec.pop ?? 1)), spec.p[2]]} rotation={[0, yaw, 0]} scale={s}>
      <group scale={[sxz, sq / wob, sxz]}>
        <M g={GEO.sph} m={body} p={[0, 0, 0]} s={1.1} />
        {SPIKE_E.map((e, i) => { const k = 1 + 0.06 * Math.sin(f * 0.3 + i);
          return <group key={i} rotation={[e.x, e.y, e.z]}><M g={GEO.cyl} m={stalk} p={[0, 0.62 * k, 0]} s={[0.08, 0.28, 0.08]} /><M g={GEO.sph} m={tip} p={[0, 0.8 * k, 0]} s={0.18} /></group>; })}
        {[-0.2, 0.2].map((x) => <group key={x}><M g={GEO.sph} m={white} p={[x, 0.14, 0.47]} s={[0.24, 0.3 + boo * 0.06, 0.1]} sh={false} /><M g={GEO.sph} m={black} p={[x + 0.02, 0.12, 0.52]} s={[0.1, 0.14, 0.05]} sh={false} />
          <M m={black} p={[x, 0.36 + boo * 0.05, 0.47]} s={[0.2, 0.04, 0.03]} r={[0, 0, (x > 0 ? -1 : 1) * (0.25 + boo * 0.2)]} sh={false} /></group>)}
        <M g={GEO.sph} m={mouth} p={[0, -0.18, 0.5]} s={[0.22 + boo * 0.08, 0.05 + boo * 0.26, 0.06]} sh={false} />
      </group>
      {boo > 0.3 && <mesh geometry={GEO.plane} material={mats.bubble} position={[0.95, 1.15, 0.2]} scale={[1.3 * outBack((boo - 0.3) / 0.4), 0.76 * outBack((boo - 0.3) / 0.4), 1]} />}
    </group>
  );
};

// ---------- polar bear ----------
export const PolarBear3D: React.FC<{spec: PolarBear3DSpec; f: number; cam?: THREE.Vector3}> = ({spec, cam}) => {
  const fur = toonC('#f2ecdc', 0.3), furL = toonC('#fbf8ee', 0.3), black = toonC('#1c1c22', 1.2), pink = toonC('#7a2a34', 0.3);
  const st = cl(spec.stand ?? 0), wk = spec.walk ?? 0, TAU = Math.PI * 2, roar = cl(spec.roar ?? 0);
  const leg = (x: number, z: number, ph: number, front: boolean) => { const a = wk ? 0.38 * Math.sin(TAU * wk + ph) : 0, dangle = front ? st * 0.9 : 0;
    return <group key={x + '_' + z} position={[x, 0.95, z]} rotation={[0, 0, a + dangle]}>
      <M g={GEO.cyl} m={fur} p={[0, -0.42, 0]} s={[0.34, 0.86, 0.34]} /><M g={GEO.sph} m={fur} p={[0.06, -0.86, 0]} s={[0.4, 0.18, 0.36]} />
      {[-0.1, 0, 0.1].map((dz) => <M key={dz} g={GEO.sph} m={black} p={[0.24, -0.9, dz]} s={0.05} sh={false} />)}
    </group>; };
  const bob = wk ? 0.04 * Math.abs(Math.sin(TAU * wk)) : 0;
  return (
    <group position={spec.p} rotation={[0, ryOf(spec.ry, spec.p, cam), 0]} scale={spec.scale ?? 1}>
      {leg(-0.7, -0.32, Math.PI, false)}{leg(-0.7, 0.32, 0, false)}
      <group position={[-0.7, 0.95 + bob, 0]} rotation={[0, 0, st * 1.15]}>
        <group position={[0.7, 0, 0]}>
          <M g={GEO.sph} m={fur} p={[-0.15, 0.1, 0]} s={[2.1, 1.25, 1.15]} />
          <M g={GEO.sph} m={fur} p={[-0.85, 0.05, 0]} s={[0.9, 1.05, 1.0]} />
          <M g={GEO.sph} m={fur} p={[-1.25, 0.18, 0]} s={0.22} />
          {Array.from({length: 9}, (_, i) => <M key={'t' + i} g={GEO.cone} m={furL} p={[-0.8 + i * 0.2, 0.68 - Math.abs(i - 4) * 0.02, ((i * 0.37) % 1 - 0.5) * 0.3]} s={[0.12, 0.2, 0.12]} r={[0, 0, -0.3 + i * 0.05]} />)}
          {leg(0.7, -0.32, 0, true)}{leg(0.7, 0.32, Math.PI, true)}
          <group position={[0.95, 0.35, 0]} rotation={[0, 0, -st * 0.85]}>
            <M g={GEO.sph} m={fur} p={[0.15, 0.05, 0]} s={[0.75, 0.62, 0.66]} />
            <M g={GEO.sph} m={furL} p={[0.5, -0.05, 0]} s={[0.46, 0.32, 0.36]} />
            <M g={GEO.sph} m={black} p={[0.72, 0.0, 0]} s={[0.12, 0.1, 0.16]} />
            {[-0.16, 0.16].map((z) => <group key={z}><M g={GEO.sph} m={black} p={[0.4, 0.18, z]} s={0.07} sh={false} /><M g={GEO.sph} m={fur} p={[0.02, 0.36, z * 1.5]} s={[0.14, 0.16, 0.1]} /><M g={GEO.sph} m={pink} p={[0.04, 0.36, z * 1.55]} s={[0.06, 0.08, 0.04]} sh={false} />
              <M g={GEO.cone} m={furL} p={[0.05, -0.18, z * 2.0]} s={[0.1, 0.18, 0.1]} r={[z > 0 ? 1.2 : -1.2, 0, 0]} /></group>)}
            <group position={[0.4, -0.18, 0]} rotation={[0, 0, -roar * 0.5]}><M g={GEO.sph} m={furL} p={[0.12, -0.04, 0]} s={[0.36, 0.12, 0.3]} /><M g={GEO.sph} m={pink} p={[0.14, 0.02, 0]} s={[0.26, 0.04 + roar * 0.06, 0.2]} sh={false} /></group>
          </group>
        </group>
      </group>
    </group>
  );
};

export const ArcticProp3DRenderer: React.FC<{props?: ArcticProp3DSpec[]; f: number; cam?: THREE.Vector3}> = ({props, f, cam}) => {
  if (!props || !props.length) return null;
  return <group>{props.map((s, i) => {
    switch (s.kind) {
      case 'policeCar': return <PoliceCar3D key={i} spec={s} f={f} cam={cam} />;
      case 'iceBlock': return <IceBlock3D key={i} spec={s} f={f} cam={cam} />;
      case 'stretcher': return <Stretcher3D key={i} spec={s} cam={cam} />;
      case 'propPlane': return <PropPlane3D key={i} spec={s} f={f} cam={cam} />;
      case 'virus': return <Virus3D key={i} spec={s} f={f} cam={cam} />;
      case 'polarBear': return <PolarBear3D key={i} spec={s} f={f} cam={cam} />;
      case 'townSign': return <TownSign3D key={i} spec={s} cam={cam} />;
      case 'warningSign': return <WarningSign3D key={i} spec={s} cam={cam} />;
      case 'closedGate': return <ClosedGate3D key={i} spec={s} f={f} cam={cam} />;
      default: return null;
    }
  })}</group>;
};

