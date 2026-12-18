// PATH: code/src/videos/06_sun/life.tsx   (REPLACES v8 - WORLD v9: the street is alive)
// Everything that is not a stickman extra (those come from stage.ts):
//  v8: DOG on a lead (trot, wag, sniff; at the blackout it stops, pulls and barks), CYCLIST (pedals; brakes, wobbles, tips over),
//      PIGEONS (peck; take off when someone passes / all at the blackout), BLACKOUT FLOCK (~24 birds off the rooftops).
//  v9: PROPS IN THE HAND - read from the character solver (same hand position the rig draws): phone (screen glows at night;
//      at the blackout EVERY extra without another prop pulls a lit phone out, each with its own delay), coffee cup, walking
//      stick (to the ground), delivery box (both hands; drops at the blackout), PRAM pushed by the mum;
//      SPARROWS on two lamp heads (hop, fly off at the blackout); a PLASTIC BAG tumbling along the kerb by day; STEAM from a
//      manhole. All 2D props use the characters' cut-out style (flat + ink edge, facing the camera).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import * as LY from './layout';
import {glowTex, R} from './cityTex';
import {solveCard, type PersonP} from '../../engine/chars/rig';
import {LOOKS} from '../../engine/chars/charparts';

const NOINK = 3, INK = '#241726';
const CIRC = new THREE.CircleGeometry(1, 24), PLANE = new THREE.PlaneGeometry(1, 1), SPH = new THREE.SphereGeometry(1, 10, 8), CONE = new THREE.ConeGeometry(1, 1, 8), CYL = new THREE.CylinderGeometry(1, 1, 1, 8);
const RING = new THREE.TorusGeometry(1, 0.06, 6, 28);
const flat = new Map<string, THREE.MeshBasicMaterial>();
const fm = (c: string, op = 1) => { const k = c + op; let m = flat.get(k); if (!m) { m = new THREE.MeshBasicMaterial({color: c, side: THREE.DoubleSide, transparent: op < 1, opacity: op, depthWrite: op >= 1}); flat.set(k, m); } return m; };
const lit = new Map<string, THREE.MeshStandardMaterial>();
const lm = (c: string, rough = 0.8) => { const k = c + rough; let m = lit.get(k); if (!m) { m = new THREE.MeshStandardMaterial({color: c, roughness: rough}); lit.set(k, m); } return m; };
const AO = new THREE.MeshBasicMaterial({color: '#0c0e16', transparent: true, opacity: 0.45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5});
type Ctx = {f: number; t: number; cam: THREE.Vector3; night: boolean; bt?: number; t0: number};
const yawTo = (cam: THREE.Vector3, x: number, z: number) => Math.atan2(cam.x - x, cam.z - z);
const Shape: React.FC<{g?: THREE.BufferGeometry; col: string; p: [number, number]; s: [number, number]; r?: number; z?: number; ink?: number}> = ({g = CIRC, col, p, s, r = 0, z = 0, ink = 0.018}) => <>
  {ink > 0 && <mesh geometry={g} material={fm(INK)} position={[p[0], p[1], z - 0.002]} rotation={[0, 0, r]} scale={[s[0] + ink, s[1] + ink, 1]} layers={NOINK} />}
  <mesh geometry={g} material={fm(col)} position={[p[0], p[1], z]} rotation={[0, 0, r]} scale={[s[0], s[1], 1]} layers={NOINK} />
</>;
const Limb: React.FC<{a: [number, number]; b: [number, number]; w?: number; col?: string; z?: number}> = ({a, b, w = 0.03, col = INK, z = 0}) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
  return <mesh geometry={PLANE} material={fm(col)} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z]} rotation={[0, 0, Math.atan2(dy, dx)]} scale={[L + w, w, 1]} layers={NOINK} />;
};
const Contact: React.FC<{x: number; z: number; w: number; d: number}> = ({x, z, w, d}) => <mesh geometry={CIRC} material={AO} rotation={[-Math.PI / 2, 0, 0]} position={[x, LY.GROUND_AT(x, z) + 0.016, z]} scale={[w, d, 1]} />;

// ======================================= DOG =======================================
const DOG_WALKER = LY.WALKERS.find((w) => w.kind === 'dog')!;
function dogState(c: Ctx) {
  const w = DOG_WALKER, dark = c.bt !== undefined && c.t >= c.bt;
  const tw = dark ? c.bt! : c.t, x = LY.walkerX(w, tw), dir = LY.walkerDir(w, tw);
  const pull = dark ? Math.min(1, (c.t - c.bt!) / 0.8) : 0;
  return {x: x + dir * (LY.DOG_OFF.ahead + 0.35 * pull), z: w.z + LY.DOG_OFF.side, dir, moving: !dark, owner: [x, w.z] as [number, number], dist: w.v * tw, dark, dd: dark ? c.t - c.bt! : 0};
}
const Dog: React.FC<{c: Ctx}> = ({c}) => {
  const d = dogState(c), yaw = yawTo(c.cam, d.x, d.z), flip = Math.sign(d.dir * Math.cos(yaw)) || 1, ph = (d.dist / 0.42) * Math.PI;
  const sw = d.moving ? 0.5 : 0.06 * Math.sin(c.f * 1.3), bark = d.dark && Math.sin(d.dd * 9) > 0.55, jerk = bark ? 0.1 : 0, lean = d.dark ? -0.12 : 0;
  const legs: [number, number][] = [[0.19, 0], [0.23, Math.PI], [-0.18, Math.PI * 0.5], [-0.22, Math.PI * 1.5]];
  const tail = 0.5 + 0.35 * Math.sin(c.f * (d.dark ? 0.2 : 0.9));
  const camR = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  const hand = new THREE.Vector3(d.owner[0], 0.86, d.owner[1]).addScaledVector(camR, 0.16 * flip), collar = new THREE.Vector3(d.x, 0.46, d.z).addScaledVector(camR, 0.24 * flip);
  const mid = hand.clone().add(collar).multiplyScalar(0.5), len = hand.distanceTo(collar), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), collar.clone().sub(hand).normalize());
  return <>
    <Contact x={d.x} z={d.z} w={0.36} d={0.16} />
    <mesh geometry={CYL} material={fm('#3a2a20')} position={mid.toArray()} quaternion={q} scale={[0.008, len, 0.008]} />
    <group position={[d.x, 0, d.z]} rotation={[0, yaw, 0]}><group scale={[flip, 1, 1]} rotation={[0, 0, lean]}>
      {legs.map(([lx, p0], i) => { const a = Math.sin(ph + p0) * sw, hip: [number, number] = [lx, 0.3], foot: [number, number] = [lx + Math.sin(a) * 0.24, 0.3 - Math.cos(a) * 0.27];
        return <Limb key={i} a={hip} b={foot} w={0.045} col={i % 2 ? '#7a5028' : '#8f6232'} z={i % 2 ? -0.01 : 0.01} />; })}
      <Limb a={[-0.27, 0.38]} b={[-0.27 - 0.2 * Math.cos(tail), 0.38 + 0.2 * Math.sin(tail)]} w={0.04} col={'#a8743a'} />
      <Shape col="#a8743a" p={[0, 0.37]} s={[0.31, 0.14]} />
      <group position={[0.29, 0.5 + jerk * 0.3, 0.004]} rotation={[0, 0, jerk]}>
        <Shape col="#a8743a" p={[0, 0]} s={[0.12, 0.11]} z={0.002} />
        <Shape col="#b8844a" p={[0.1, -0.03]} s={[0.08, 0.055]} z={0.004} />
        <Shape col="#241726" p={[0.17, -0.02]} s={[0.022, 0.02]} z={0.006} ink={0} />
        <Shape col="#5a3a20" p={[-0.04, 0.06]} s={[0.05, 0.09]} r={0.5} z={0.006} />
        <Shape col="#ffffff" p={[0.04, 0.03]} s={[0.022, 0.022]} z={0.007} ink={0.01} />
        {bark && <Shape col="#ffffff" p={[0.3, 0.05]} s={[0.06, 0.04]} z={0.008} />}
      </group>
      <mesh geometry={PLANE} material={fm('#2f6f73')} position={[0.22, 0.44, 0.006]} rotation={[0, 0, 1.2]} scale={[0.12, 0.03, 1]} layers={NOINK} />
    </group></group>
  </>;
};

// ======================================= CYCLIST =======================================
const Cyclist: React.FC<{c: Ctx}> = ({c}) => {
  const te = LY.brakeT(c.t, c.bt, 1.2), x = LY.cycleX(te), z = LY.CYCLE.z, y0 = LY.ROAD_Y;
  const dd = c.bt !== undefined ? c.t - c.bt : -1, fall = dd > 1.0 ? Math.min(1, (dd - 1.0) / 0.6) : 0, wob = dd > 0 && dd < 1.0 ? 0.12 * Math.sin(dd * 18) * (1 - dd) : 0;
  const yaw = yawTo(c.cam, x, z), flip = Math.sign(Math.cos(yaw)) || 1, dist = LY.CYCLE.v * (te - c.t0), wr = 0.34, crank = dist / (wr * 2.6);
  const pedal = (k: number): [number, number] => [0.02 + Math.cos(crank + k) * 0.16, 0.36 + Math.sin(crank + k) * 0.16];
  const hip: [number, number] = [-0.1, 1.0], leg = (k: number) => { const pd = pedal(k), mx = (hip[0] + pd[0]) / 2 + 0.16, my = (hip[1] + pd[1]) / 2 + 0.06; return [[hip, [mx, my]], [[mx, my], pd]] as [number, number][][]; };
  return <>
    {!fall && <Contact x={x} z={z} w={0.75} d={0.18} />}
    <group position={[x, y0, z]} rotation={[0, yaw, 0]}><group scale={[flip, 1, 1]} rotation={[0, 0, wob + fall * 1.1]}>
      {[-0.52, 0.52].map((wx, i) => <group key={i} position={[wx, wr, 0]}>
        <mesh geometry={RING} material={fm('#1a1b20')} scale={[wr, wr, wr]} layers={NOINK} />
        {[0, 1, 2].map((k) => <mesh key={k} geometry={PLANE} material={fm('#9aa0a8')} rotation={[0, 0, crank * 0.6 + (k * Math.PI) / 3]} scale={[wr * 1.9, 0.008, 1]} layers={NOINK} />)}
      </group>)}
      <Limb a={[-0.52, wr]} b={[0.02, 0.36]} w={0.035} col="#2f6f73" /><Limb a={[0.02, 0.36]} b={[0.42, 0.86]} w={0.035} col="#2f6f73" />
      <Limb a={[-0.52, wr]} b={[-0.12, 0.88]} w={0.035} col="#2f6f73" /><Limb a={[-0.12, 0.88]} b={[0.42, 0.86]} w={0.035} col="#2f6f73" />
      <Limb a={[0.02, 0.36]} b={[-0.12, 0.9]} w={0.035} col="#2f6f73" /><Limb a={[0.42, 0.86]} b={[0.52, wr]} w={0.035} col="#2f6f73" />
      <Limb a={[0.42, 0.86]} b={[0.46, 1.02]} w={0.03} /><Limb a={[0.4, 1.02]} b={[0.54, 1.02]} w={0.03} />
      <Shape g={PLANE} col="#26282e" p={[-0.12, 0.93]} s={[0.18, 0.05]} />
      {leg(Math.PI).map(([a, b], i) => <Limb key={'f' + i} a={a} b={b} w={0.04} col="#3a3f4a" z={-0.01} />)}
      <Shape col="#4a5a7a" p={[0.0, 1.22]} s={[0.15, 0.24]} r={-0.45} z={0.004} />
      {leg(0).map(([a, b], i) => <Limb key={'n' + i} a={a} b={b} w={0.045} col="#3a3f4a" z={0.012} />)}
      <Limb a={[0.08, 1.36]} b={[0.46, 1.03]} w={0.035} z={0.014} />
      <Shape col="#ffffff" p={[0.14, 1.56]} s={[0.13, 0.12]} z={0.016} />
      <Shape col="#2a1f1a" p={[0.1, 1.64]} s={[0.12, 0.06]} z={0.017} ink={0.01} />
      <Shape col="#241726" p={[0.2, 1.57]} s={[0.016, 0.022]} z={0.018} ink={0} />
    </group></group>
  </>;
};

// ======================================= BIRDS =======================================
function disturbers(t: number): [number, number][] {
  const o: [number, number][] = LY.WALKERS.filter((w) => w.z < 15).map((w) => [LY.walkerX(w, t), w.z]);
  o.push([LY.walkerX(DOG_WALKER, t) + LY.walkerDir(DOG_WALKER, t) * LY.DOG_OFF.ahead, DOG_WALKER.z + LY.DOG_OFF.side]);
  return o;
}
function takeOff(home: LY.V3, i: number, c: Ctx): {tt: number; from: [number, number]} | null {
  if (c.bt !== undefined) return {tt: c.bt + 0.08 * i, from: [home[0] - 1, home[2] - 1]};
  for (let s = c.t0; s <= c.t; s += 0.2) for (const p of disturbers(s)) if (Math.hypot(p[0] - home[0], p[1] - home[2]) < 1.6) return {tt: s, from: p};
  return null;
}
const PG = {body: '#7a7f8c', dark: '#565c6a', head: '#4e5566', neck: '#5f8a7a', beak: '#d8a050'}, SP = {body: '#8a6a4a', dark: '#5a4432', head: '#6a4a32', neck: '#9a8064', beak: '#3a3020'};
const Bird3: React.FC<{p: THREE.Vector3; yaw: number; flap: number; peck?: number; fly: boolean; s?: number; pal?: typeof PG}> = ({p, yaw, flap, peck = 0, fly, s = 1, pal = PG}) =>
  <group position={p.toArray()} rotation={[0, yaw, 0]} scale={s}>
    <mesh geometry={SPH} material={lm(pal.body)} scale={[0.13, 0.085, 0.075]} position={[0, 0.12, 0]} castShadow />
    <mesh geometry={SPH} material={lm(pal.neck, 0.4)} scale={[0.055, 0.06, 0.05]} position={[0.1, 0.18 - peck * 0.06, 0]} />
    <mesh geometry={SPH} material={lm(pal.head)} scale={[0.045, 0.045, 0.042]} position={[0.14 + peck * 0.04, 0.23 - peck * 0.12, 0]} />
    <mesh geometry={CONE} material={lm(pal.beak)} scale={[0.012, 0.035, 0.012]} position={[0.19 + peck * 0.05, 0.22 - peck * 0.13, 0]} rotation={[0, 0, -Math.PI / 2 - peck * 0.8]} />
    <mesh geometry={PLANE} material={lm(pal.dark)} scale={[0.1, 0.05, 1]} position={[-0.14, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]} />
    {[-1, 1].map((sd) => <group key={sd} position={[0, 0.15, sd * 0.05]} rotation={[sd * (fly ? 0.2 + flap : 1.35), 0, 0]}>
      <mesh geometry={PLANE} material={lm(pal.dark)} position={[0, 0, sd * (fly ? 0.12 : 0.05)]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.16, fly ? 0.26 : 0.1, 1]} />
    </group>)}
    {!fly && [-1, 1].map((sd) => <mesh key={'l' + sd} geometry={CYL} material={lm('#c86a5a')} scale={[0.006, 0.05, 0.006]} position={[0, 0.03, sd * 0.025]} />)}
  </group>;
const Pigeons: React.FC<{c: Ctx}> = ({c}) => <>{LY.PIGEONS.map((h, i) => {
  const r = R(70 + i), ph = r() * 6.28, to = takeOff(h, i, c);
  if (to && c.t >= to.tt) {
    const dt = c.t - to.tt; if (dt > 3.2) return null;
    const away = new THREE.Vector2(h[0] - to.from[0], h[2] - to.from[1]).normalize(), sp = 3.5 + r() * 2;
    const p = new THREE.Vector3(h[0] + away.x * sp * dt, 0.05 + 1.6 * dt + 0.9 * dt * dt, h[2] + away.y * sp * dt);
    return <Bird3 key={i} p={p} yaw={Math.atan2(-away.y, away.x)} flap={0.9 * Math.sin(c.f * 1.9 + i)} fly />;
  }
  const a = ph + c.t * 0.35, p = new THREE.Vector3(h[0] + Math.cos(a) * 0.22, 0, h[2] + Math.sin(a) * 0.16), peck = Math.max(0, Math.sin(c.t * 4.2 + ph * 3)) ** 6;
  return <React.Fragment key={i}><Contact x={p.x} z={p.z} w={0.11} d={0.06} /><Bird3 p={p} yaw={-a - Math.PI / 2} flap={0} peck={peck} fly={false} /></React.Fragment>;
})}</>;
const Sparrows: React.FC<{c: Ctx}> = ({c}) => <>{LY.SPARROW_LAMPS.flatMap((l, li) => [0, 1, 2].map((k) => {
  const i = li * 3 + k, r = R(500 + i), a0 = r() * 6.28, y0 = LY.LAMP_HEAD_Y + 0.42, hop = Math.max(0, Math.sin(c.t * 2.2 + a0 * 3)) ** 8 * 0.05;
  const base = new THREE.Vector3(l[0] + Math.cos(a0) * 0.12, y0 + hop, l[2] + Math.sin(a0) * 0.12);
  if (c.bt !== undefined && c.t >= c.bt + 0.05 * i) { const dt = c.t - c.bt - 0.05 * i; if (dt > 3) return null;
    return <Bird3 key={i} p={base.clone().add(new THREE.Vector3((r() - 0.5) * 4 * dt, 1.5 * dt + 0.6 * dt * dt, -2.5 * dt))} yaw={a0} flap={0.9 * Math.sin(c.f * 2.3 + i)} fly s={0.55} pal={SP} />; }
  return <Bird3 key={i} p={base} yaw={a0 + 0.6 * Math.sin(c.t * 0.9 + i)} flap={0} peck={0} fly={false} s={0.55} pal={SP} />; }))}</>;
const FLOCK = (() => { const r = R(808), o: {p: THREE.Vector3; v: THREE.Vector3; d: number}[] = [];
  for (let i = 0; i < 24; i++) { const far = i % 3 === 0, x = -22 + r() * 44, z = far ? LY.FAR_F + 0.5 : LY.NEAR_F - 0.5, y = 9 + r() * 6;
    o.push({p: new THREE.Vector3(x, y, z), v: new THREE.Vector3((r() - 0.5) * 6, 2.5 + r() * 2, (far ? 1 : -1) * (2 + r() * 3)), d: r() * 0.5}); }
  return o; })();
const Flock: React.FC<{c: Ctx}> = ({c}) => { if (c.bt === undefined) return null; const dt0 = c.t - c.bt; if (dt0 < 0 || dt0 > 7) return null;
  return <>{FLOCK.map((b, i) => { const dt = Math.max(0, dt0 - b.d); const p = b.p.clone().addScaledVector(b.v, dt).add(new THREE.Vector3(Math.sin(dt * 1.3 + i) * 2, 0.15 * dt * dt, Math.cos(dt * 1.1 + i) * 2));
    return <Bird3 key={i} p={p} yaw={Math.atan2(-b.v.z, b.v.x)} flap={0.9 * Math.sin(c.f * 1.7 + i * 1.3)} fly s={1.3} />; })}</>; };

// ======================================= AMBIENT =======================================
const Bag: React.FC<{c: Ctx}> = ({c}) => { if (c.night) return null; const lt = c.t - c.t0, x = LY.BAG.x0 + LY.BAG.v * lt, z = LY.BAG.z + 0.3 * Math.sin(lt * 0.9);
  const y = 0.08 + Math.abs(Math.sin(lt * 2.1)) * 0.45, yaw = yawTo(c.cam, x, z), spin = lt * 3.1;
  return <><Contact x={x} z={z} w={0.18} d={0.1} />
    <group position={[x, y, z]} rotation={[0, yaw, spin]}><Shape col="#f4f4f0" p={[0, 0]} s={[0.16, 0.2]} ink={0.012} /><Shape g={PLANE} col="#dcdcd6" p={[0, 0.17]} s={[0.12, 0.05]} z={0.002} ink={0.01} /></group></>; };
const PUFF = new THREE.SpriteMaterial({map: glowTex(), color: new THREE.Color(0.78, 0.8, 0.84), transparent: true, opacity: 0.13, depthWrite: false}); // v13: was 0.32 - read as a glowing yellow blob, at night under the lamp most of all
const Steam: React.FC<{c: Ctx}> = ({c}) => c.night ? null : <>{Array.from({length: 9}, (_, i) => { const u = ((c.t * 0.35 + i / 9) % 1), s = 0.4 + u * 1.6;
  return <sprite key={i} material={PUFF} position={[LY.STEAM[0] + u * 0.9 + Math.sin(i * 2.1 + c.t) * 0.15, LY.STEAM[1] + 0.1 + u * 2.6, LY.STEAM[2] + Math.cos(i * 1.7) * 0.2]} scale={[s, s, 1]} renderOrder={40} />; })}</>;

// ======================================= PROPS IN HANDS =======================================
const PHONE = new THREE.SpriteMaterial({map: glowTex(), color: new THREE.Color(1.6, 1.8, 2.2), depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending});
const PHONE_POOL = new THREE.MeshBasicMaterial({map: glowTex(), color: new THREE.Color(0.55, 0.62, 0.8), transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -6});
const SCREEN = new THREE.MeshBasicMaterial({color: new THREE.Color(1.3, 1.5, 1.9), toneMapped: false, side: THREE.DoubleSide});
type PropT = LY.Prop | undefined;
const toWorld = (c: PersonP, cam: THREE.Vector3, q: number[]) => { const yaw = yawTo(cam, c.p[0], c.p[2]);
  return new THREE.Vector3(c.p[0] + q[0] * Math.cos(yaw) + 0.05 * Math.sin(yaw), c.p[1] + q[1], c.p[2] - q[0] * Math.sin(yaw) + 0.05 * Math.cos(yaw)); };
const PropAt: React.FC<{c: PersonP; f: number; cam: THREE.Vector3; vel: THREE.Vector3 | null; night: boolean; lit: number; t: number}> = ({c, f, cam, vel, night, lit, t}) => {
  const own = (c as PersonP & {prop?: PropT}).prop, drop = (c as PersonP & {boxDrop?: number}).boxDrop ?? -1;
  const prop: PropT = own ?? (night && lit > 0 && drop < 0 ? 'phone' : undefined);
  if (!prop && drop < 0) return null;
  const j = solveCard(c, f, cam, vel), S = (LOOKS as unknown as Record<string, {scale?: number}>)[c.who]?.scale ?? 1, yaw = yawTo(cam, c.p[0], c.p[2]);
  const hR = toWorld(c, cam, j.arms[1].hand), hL = toWorld(c, cam, j.arms[0].hand), mid = hR.clone().add(hL).multiplyScalar(0.5);
  const dir = Math.sign(j.arms[1].hand[0] - j.arms[0].hand[0]) || 1;
  if (drop >= 0) { const dt = drop / 30, y = Math.max(0.14, mid.y - 4.9 * dt * dt);
    return <group position={[mid.x, y, mid.z]} rotation={[0, yaw, y <= 0.14 ? 0.25 : dt * 4]}><Shape g={PLANE} col="#b8874a" p={[0, 0]} s={[0.36 * S, 0.26 * S]} /><Shape g={PLANE} col="#e8d8a0" p={[0, 0]} s={[0.08 * S, 0.26 * S]} z={0.003} ink={0} /></group>; }
  if (prop === 'box') return <group position={[mid.x, mid.y + 0.02, mid.z]} rotation={[0, yaw, 0]}>
    <Shape g={PLANE} col="#b8874a" p={[0, 0]} s={[0.36 * S, 0.26 * S]} z={0.03} /><Shape g={PLANE} col="#e8d8a0" p={[0, 0]} s={[0.08 * S, 0.26 * S]} z={0.033} ink={0} /></group>;
  if (prop === 'phone') return <>
    <group position={[hR.x, hR.y + 0.05, hR.z]} rotation={[0, yaw, 0.15 * dir]}><Shape g={PLANE} col="#1c1e26" p={[0, 0]} s={[0.065 * S, 0.12 * S]} z={0.03} ink={0.01} />
      <mesh geometry={PLANE} material={night && lit > 0 ? SCREEN : fm('#3a4a6a')} position={[0, 0, 0.034]} scale={[0.05 * S, 0.1 * S, 1]} layers={NOINK} /></group>
    {night && lit > 0 && <><sprite material={PHONE} position={[hR.x, hR.y + 0.06, hR.z]} scale={[0.26 * lit, 0.26 * lit, 1]} renderOrder={60} />
      <mesh geometry={PLANE} material={PHONE_POOL} rotation={[-Math.PI / 2, 0, 0]} position={[hR.x + Math.sin(yaw) * 0.5, LY.GROUND_AT(hR.x, hR.z) + 0.02, hR.z + Math.cos(yaw) * 0.5]} scale={[1.3 * lit, 1.3 * lit, 1]} /></>}
  </>;
  if (prop === 'sandwich') return <group position={[hR.x, hR.y + 0.03, hR.z]} rotation={[0, yaw, -0.12 * dir]}>
    <Shape g={PLANE} col="#d9a35a" p={[0, -0.022 * S]} s={[0.15 * S, 0.034 * S]} z={0.03} ink={0.01} />
    <Shape g={PLANE} col="#e6c49a" p={[0, -0.004 * S]} s={[0.12 * S, 0.012 * S]} z={0.031} ink={0} />
    <Shape g={PLANE} col="#d4472e" p={[0.012 * S, 0.006 * S]} s={[0.13 * S, 0.012 * S]} z={0.032} ink={0} />
    <Shape g={PLANE} col="#62a83c" p={[-0.006 * S, 0.016 * S]} s={[0.158 * S, 0.014 * S]} z={0.033} ink={0} />
    <Shape g={PLANE} col="#e0aa5e" p={[0, 0.036 * S]} s={[0.15 * S, 0.036 * S]} z={0.034} ink={0.01} /></group>;
  if (prop === 'coffee') return <group position={[hR.x, hR.y + 0.05, hR.z]} rotation={[0, yaw, 0]}>
    <Shape g={PLANE} col="#f4f2ec" p={[0, 0]} s={[0.07 * S, 0.11 * S]} z={0.03} ink={0.012} /><Shape g={PLANE} col="#8a5a3a" p={[0, -0.005]} s={[0.072 * S, 0.04 * S]} z={0.033} ink={0} />
    <Shape g={PLANE} col="#3a2a20" p={[0, 0.06 * S]} s={[0.075 * S, 0.018 * S]} z={0.034} ink={0} /></group>;
  if (prop === 'stick') { const foot = new THREE.Vector3(hR.x + Math.cos(yaw) * 0.12 * dir, LY.GROUND_AT(hR.x, hR.z), hR.z - Math.sin(yaw) * 0.12 * dir);
    const m = hR.clone().add(foot).multiplyScalar(0.5), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), hR.clone().sub(foot).normalize());
    return <mesh geometry={CYL} material={fm('#5a3a24')} position={m.toArray()} quaternion={q} scale={[0.014, hR.distanceTo(foot), 0.014]} />; }
  if (prop === 'pram') { const moving = (c.act ?? '') === 'walk', fwd = Math.sign(vel?.x ?? -1) || -1, px = c.p[0] + fwd * 0.75, pz = c.p[2];
    const camYaw = yawTo(cam, px, pz), flip = Math.sign(fwd * Math.cos(camYaw)) || 1, roll = moving ? t * 4 : 0;
    return <><Contact x={px} z={pz} w={0.5} d={0.2} /><group position={[px, 0, pz]} rotation={[0, camYaw, 0]}><group scale={[flip, 1, 1]}>
      {[-0.22, 0.22].map((wx, i) => <group key={i} position={[wx, 0.13, 0]} rotation={[0, 0, roll]}><mesh geometry={RING} material={fm('#1c1e24')} scale={[0.12, 0.12, 0.12]} layers={NOINK} /><Limb a={[-0.11, 0]} b={[0.11, 0]} w={0.012} col="#9aa0a8" /></group>)}
      <Shape col="#2f5a6a" p={[0, 0.5]} s={[0.32, 0.2]} /><Shape col="#3f7a8a" p={[0.12, 0.62]} s={[0.2, 0.17]} z={0.004} />
      <Limb a={[-0.28, 0.5]} b={[-0.55, 0.92]} w={0.03} /><Limb a={[-0.6, 0.92]} b={[-0.5, 0.92]} w={0.035} />
      <Limb a={[-0.18, 0.35]} b={[-0.22, 0.13]} w={0.025} /><Limb a={[0.18, 0.35]} b={[0.22, 0.13]} w={0.025} />
    </group></group></>; }
  return null;
};

export const Life: React.FC<{f: number; cam: THREE.Vector3; night: boolean; bt?: number; t0: number; people: PersonP[]; vel: (THREE.Vector3 | null)[]}> = ({f, cam, night, bt, t0, people, vel}) => {
  const c = useMemo(() => ({f, t: f / 30, cam, night, bt, t0}), [f, cam, night, bt, t0]);
  const lf = bt !== undefined ? (c.t - bt) * 30 : -1;
  return <>
    <Dog c={c} />
    <Cyclist c={c} />
    <Pigeons c={c} />
    <Sparrows c={c} />
    <Flock c={c} />
    <Bag c={c} />
    <Steam c={c} />
    {people.map((p, i) => (p.who as string) === 'ray' && (p as PersonP & {prop?: string}).prop !== 'sandwich' ? null : <PropAt key={i} c={p} f={f} cam={cam} vel={vel[i] ?? null} night={night} t={c.t}
      lit={night && lf > 24 + ((i * 11) % 60) ? Math.min(1, (lf - 24 - ((i * 11) % 60)) / 10) : 0} />)}
  </>;
};
