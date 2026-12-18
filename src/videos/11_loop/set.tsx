// PATH: code/src/videos/10_longyearbyen/set.tsx   (REPLACES the file - v7)
// 10_longyearbyen - Set composition: Longyearbyen at polar night under the aurora.
// PER-CHARACTER LIGHT (setCharLight): warm windows / lamps, red / blue police bar, else moonlight.
// v4: per-shot aurora boost + snow amount, GROUND CUT pit, dig site, carried stretcher + plane with a real cockpit, natural polar bear,
//     CLOUD_WIPES. v5: Stage.lights = practical point lights of a shot (gate lantern + moon fill); a glowing lantern mesh where glow is
//     set; characters within 4.5 m of a practical get its colour in their tint (the black-suited mayor read as a dark hole before).
// v7: the Arctic gag sprites (flying sweat drops of the panic run) take the scene light tint too (setArcticGagTint) - no glowing drops at
//     night. The plane (CockpitPlane3D v7: gull-wing door, open windscreen, squash, shadow switch) reads its new spec fields itself.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {ArcticTown, ArcticLights, arcticCharTint} from '../../engine/kits/arctic/town';
import {GroundCut} from '../../engine/kits/arctic/groundCut';
import {Footprints, stepsBetween} from '../../engine/kits/arctic/fx';
import {ArcticProp3DRenderer, ArcticHeldLayer, setHeldTint, type PropPlane3DSpec} from '../../engine/props';
import {DigSite3D, CarryStretcher3D, CockpitPlane3D, PolarBear2} from '../../engine/props/arcticV4';
import {GEO, toonC} from '../../engine/props/props3dArctic';
import {ArcticGagsLayer, setArcticGagTint} from '../../engine/gags/gagsArctic';
import {setGagTint} from '../../engine/gags/gags';
import {setCharTint, setCharLight} from '../../engine/chars/rig';
import {CUT} from './solids';
import {SHOT_REAL} from './timeline';
import type {Stage, PracticalLight} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const useSetData = () => null as any;
export const LAMP_GLOWS: [number, number, number][] = [];
export const SHAFTS: [number, number][] = [];
export const STORE_LIGHTS = false;
export const SHADOW_BOX: [number, number, number, number] = [-110, 140, -30, 40];
export const DOF_SCALE = 0.25;
/** a cloud drifts across the lens and fills the frame for ~0.3 s around t (hides the cut from the drone crane-up to the aurora sky) */
export const CLOUD_WIPES = [{t: SHOT_REAL.s1, d: 0.5}];

type P = {d: any; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const _v = new THREE.Vector3(), _w = new THREE.Color(), WHITE = new THREE.Color('#ffffff');
const OWN_RENDER = new Set(['propPlane', 'stretcher']);
const GLOW = (() => { let m: THREE.MeshBasicMaterial | null = null; return () => m ??= new THREE.MeshBasicMaterial({color: new THREE.Color(2.4, 1.8, 1.0), toneMapped: false}); })();
/** practicals warm / colour the characters close to them */
function lightUp(t: THREE.Color, x: number, z: number, ls?: PracticalLight[]) {
  for (const l of ls ?? []) { const d = Math.hypot(l.p[0] - x, l.p[2] - z); if (d < 4.5) t.lerp(_w.set(l.col).lerp(WHITE, 0.45), 0.6 * (1 - d / 4.5)); }
  return t;
}
const Lantern: React.FC<{p: [number, number, number]}> = ({p}) => (
  <group position={p}>
    <mesh geometry={GEO.sph} material={GLOW()} scale={0.18} />
    <mesh geometry={GEO.cone} material={toonC('#2e2e36', 1.0)} position={[0, 0.14, 0]} scale={[0.22, 0.12, 0.22]} />
    <mesh geometry={GEO.cyl} material={toonC('#2e2e36', 1.0)} position={[0, -0.11, 0]} scale={[0.16, 0.03, 0.16]} />
  </group>
);

export const SetBefore: React.FC<P> = ({f, st, cam, tod}) => {
  const at = st.people[0] ? new THREE.Vector3(st.people[0].p[0], 0, st.people[0].p[2]) : cam.clone();
  const police = st.police ? {p: st.police, f} : null, ls = st.lights;
  setCharLight((c) => lightUp(arcticCharTint(tod, _v.set(c.p[0], 0, c.p[2]), police), c.p[0], c.p[2], ls));
  const base = lightUp(arcticCharTint(tod, at, police), at.x, at.z, ls);
  setCharTint(base); setHeldTint(base); setGagTint(base); setArcticGagTint(base);
  return (
    <>
      <ArcticTown tod={tod} f={f} cam={cam} snow={st.snow ?? 1} plane={false} gate={false} aurora={st.aurora ?? 1} />
      <ArcticLights tod={tod} at={at} n={police ? 2 : (ls?.length || st.cut) ? 1 : 3} />
      {(ls ?? []).map((l, i) => <React.Fragment key={'pl' + i}>
        <pointLight position={l.p} intensity={l.i} distance={l.d} decay={1.5} color={l.col} />
        {l.glow && <Lantern p={l.p} />}
      </React.Fragment>)}
      {st.cut && <GroundCut c={CUT} f={f} lid={st.cut.lid} />}
      {st.dig && <DigSite3D spec={st.dig} f={f} />}
      {st.carry && <CarryStretcher3D spec={st.carry} />}
      {st.bear && <PolarBear2 spec={st.bear} f={f} />}
      {st.prints.map((pr, i) => <Footprints key={i} pts={stepsBetween(pr.from, pr.to)} upTo={pr.upTo} />)}
      <ArcticProp3DRenderer props={st.arctic3d.filter((a) => !OWN_RENDER.has(a.kind))} f={f} cam={cam} />
      {st.arctic3d.filter((a) => a.kind === 'propPlane').map((a, i) => <CockpitPlane3D key={'pl' + i} spec={a as PropPlane3DSpec} f={f} cam={cam} />)}
    </>
  );
};
export const SetAfter: React.FC<P> = ({f, st, cam, vel}) => (
  <>
    <ArcticHeldLayer people={st.people} held={st.held} f={f} cam={cam} vel={vel} />
    <ArcticGagsLayer gags={st.agags} f={f} cam={cam} people={st.people} vel={vel} />
  </>
);

