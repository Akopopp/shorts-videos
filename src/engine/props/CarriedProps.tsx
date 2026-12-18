// ENGINE props/CarriedProps: renders 2D cut-out props attached to a character's hand or under-arm
// using the rig's exact forward kinematics (charPts + viewOf). Works in both Lite and Full look tiers.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {LOOKS} from '../chars/charparts';
import type {PersonP} from '../chars/rig';
import {charPts, viewOf} from '../camera/camera';
import {carrySwing, getProp2DCard} from './props2d';
import type {CarriedAttachment} from './types';

const plane = new THREE.PlaneGeometry(1, 1);
const UP = new THREE.Vector3(0, 1, 0);

type Props = {
  people: PersonP[];
  carried?: CarriedAttachment[];
  f: number;
  cam: THREE.Vector3;
  vel: (THREE.Vector3 | null)[];
};

const OneCarriedProp: React.FC<{
  person: PersonP;
  att: CarriedAttachment;
  f: number;
  cam: THREE.Vector3;
  vel: THREE.Vector3 | null;
}> = ({person, att, f, cam, vel}) => {
  const spec = att.prop;
  const card = useMemo(() => getProp2DCard(spec), [spec.kind, spec.color, spec.accent, spec.count]);
  const mat = useMemo(
    () =>
      card
        ? new THREE.MeshBasicMaterial({
            map: card.tex,
            transparent: true,
            alphaTest: 0.4,
            side: THREE.DoubleSide,
          })
        : null,
    [card],
  );

  if (!card || !mat) return null;
  if (spec.frames && (f < spec.frames[0] || f > spec.frames[1])) return null;

  const q = charPts(person, f, cam, vel);
  const {yaw, dir} = viewOf(person, cam, vel);
  const charScale = LOOKS[person.who]?.scale ?? 1;
  const sc = (spec.scale ?? 1) * charScale;

  const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  const toCam = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));

  let anchor = q.handR.clone();
  if (spec.attach === 'handL') {
    anchor = q.handL.clone();
  } else if (spec.attach === 'underArmR' || spec.attach === 'underArmL') {
    const sideSign = (spec.attach === 'underArmR' ? 1 : -1) * dir;
    anchor = q.hips.clone().lerp(q.shoulders, 0.56).addScaledVector(right, 0.19 * charScale * sideSign);
  }

  // Push slightly toward camera so 2D cut-out card layers cleanly in front of the body plane
  anchor.addScaledVector(toCam, 0.035 * charScale);

  if (spec.offset) {
    anchor
      .addScaledVector(right, spec.offset[0] * dir * charScale)
      .addScaledVector(UP, spec.offset[1] * charScale)
      .addScaledVector(toCam, spec.offset[2] * charScale);
  }

  const speed = vel ? Math.hypot(vel.x, vel.z) : 0;
  const swing = carrySwing(f, speed, spec) * dir;

  return (
    <group position={[anchor.x, anchor.y, anchor.z]} rotation={[0, yaw, swing]}>
      <mesh
        geometry={plane}
        material={mat}
        position={[card.pivot[0] * sc * dir, card.pivot[1] * sc, 0]}
        scale={[card.w * sc * dir, card.h * sc, 1]}
      />
    </group>
  );
};

export const CarriedPropsLayer: React.FC<Props> = ({people, carried, f, cam, vel}) => {
  if (!carried || carried.length === 0) return null;
  return (
    <group>
      {carried.map((att, idx) => {
        const pi =
          att.personIndex !== undefined
            ? att.personIndex
            : att.who
              ? people.findIndex((p) => p.who === att.who)
              : -1;
        if (pi < 0 || pi >= people.length) return null;
        return <OneCarriedProp key={idx} person={people[pi]} att={att} f={f} cam={cam} vel={vel[pi] ?? null} />;
      })}
    </group>
  );
};

