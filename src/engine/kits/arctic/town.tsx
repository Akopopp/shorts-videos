// PATH: code/src/engine/kits/arctic/town.tsx   (REPLACES the file - v4 part C)
// <ArcticTown/>: the whole Longyearbyen set - valley + peaks (terrain), polar sky with aurora, the merged static town, signs / gate /
// parked plane, chimney smoke and falling snow. <ArcticLights/>: nearest practical lights. arcticCharTint(): per-character tint.
// v4: `aurora` prop (per-shot aurora boost, default 1) passed to the sky.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon, LOOK_CHAR_TINT, LOOK_POLAR, type Tod} from '../../look/look';
import {arcticMats, setArcticTod, Build} from './arcticMats';
import {BUILD_ALL} from './houses';
import {Terrain} from './terrain';
import {PolarSky} from './sky';
import {ChimneySmoke, SnowFall} from './fx';
import {LIGHT_SOURCES, TOWN_SIGN, WARN_SIGN, GATE, PLANE_PARK, type V3} from './arcticData';
import {TownSign3D, WarningSign3D, ClosedGate3D, PropPlane3D} from '../../props/props3dArctic';

const memoTown = (() => { let v: THREE.Mesh[] | null = null; return () => {
  if (v) return v;
  const b = new Build(); BUILD_ALL(b);
  const M = arcticMats();
  const mats: Record<string, THREE.Material> = {wood: M.wood, trim: M.trim, roof: M.roof, snow: M.snow, metal: M.metal, dark: M.dark, glass: M.glass, bulb: M.bulb, pool: M.pool,
    glassOff: lookToon({color: '#2a3352'}, 1.2), icicle: lookToon({vertexColors: true}, 1.5)};
  v = b.meshes(mats, ['glass', 'glassOff', 'bulb', 'pool']);
  for (const m of v) if (m.material === M.pool) { m.renderOrder = 2; m.castShadow = false; m.receiveShadow = false; }
  return v;
}; })();

export type ArcticTownProps = {tod: Tod; f: number; cam: THREE.Vector3; snow?: number; smoke?: boolean; signs?: boolean; plane?: boolean; gate?: boolean; aurora?: number};
export const ArcticTown: React.FC<ArcticTownProps> = ({tod, f, cam, snow = 1, smoke = true, signs = true, plane = true, gate = true, aurora = 1}) => {
  const night = tod === 'polar';
  setArcticTod(night);
  const meshes = useMemo(() => memoTown(), []);
  return (
    <group>
      <PolarSky tod={tod} f={f} cam={cam} aurora={aurora} />
      <Terrain />
      {meshes.map((m, i) => <primitive key={i} object={m} />)}
      {signs && <><TownSign3D spec={{kind: 'townSign', p: TOWN_SIGN.p, ry: TOWN_SIGN.ry}} /><WarningSign3D spec={{kind: 'warningSign', p: WARN_SIGN.p, ry: WARN_SIGN.ry}} /></>}
      {gate && <ClosedGate3D spec={{kind: 'closedGate', p: GATE, ry: 0}} f={f} />}
      {plane && <PropPlane3D spec={{kind: 'propPlane', p: PLANE_PARK, ry: -Math.PI / 2, spin: 0}} f={f} />}
      {smoke && <ChimneySmoke f={f} cam={cam} tod={tod} />}
      {snow > 0 && <SnowFall f={f} cam={cam} amount={snow} tod={tod} />}
    </group>
  );
};
export function nearestLights(p: THREE.Vector3, n: number): V3[] {
  return LIGHT_SOURCES.map((s) => ({s, d: (s[0] - p.x) ** 2 + (s[2] - p.z) ** 2})).sort((a, b) => a.d - b.d).slice(0, n).map((o) => o.s);
}
export const ArcticLights: React.FC<{tod: Tod; at: THREE.Vector3; n?: number}> = ({tod, at, n = 2}) => {
  if (tod !== 'polar') return null;
  const ls = nearestLights(at, Math.min(n, LOOK_POLAR.maxPointLights));
  return <>{ls.map((l, i) => <pointLight key={i} position={l} intensity={16} distance={10} decay={1.7} color={LOOK_POLAR.window} />)}</>;
};
const _c = new THREE.Color(), WARM = new THREE.Color('#ffc58a'), RED = new THREE.Color(LOOK_POLAR.police[0]), BLUE = new THREE.Color(LOOK_POLAR.police[1]);
export function arcticCharTint(tod: Tod, at: THREE.Vector3, police?: {p: V3; f: number} | null): THREE.Color {
  _c.set(LOOK_CHAR_TINT[tod]);
  if (tod === 'polar') {
    const l = nearestLights(at, 1)[0], d = l ? Math.hypot(l[0] - at.x, l[2] - at.z) : 99, k = Math.max(0, Math.min(1, (8 - d) / 5)) * 0.4;
    _c.lerp(WARM, k);
  }
  if (police) {
    const d = Math.hypot(police.p[0] - at.x, police.p[2] - at.z), k = Math.max(0, Math.min(1, (12 - d) / 8)) * 0.35, ph = Math.floor(police.f / 6) % 2;
    _c.lerp(ph ? RED : BLUE, k);
  }
  return _c.clone();
}

