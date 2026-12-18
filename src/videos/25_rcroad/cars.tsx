// 25_rcroad cars: RC-modelled bodies (carmesh.ts) with glossy paint (sky reflections from the set's environment), dark glass,
// black trim, silver rims, white LED lamps, red tail bars. One group per car; the stage poses them every frame.
import React, {useMemo, useEffect, useState} from 'react';
import {delayRender, continueRender} from 'remotion';
import {glbCar} from './glbcar';
import {prepDamage, setDamage, type Dent} from './damage';
import {useThree} from '@react-three/fiber';
import {CAR_ENV} from './set';
import * as THREE from 'three';
import {carMesh, type Body, type CarMats} from './carmesh';
import {rng} from '../../engine/kits/rcworld/mats';
import {redX, T_HIT as T_HIT_C} from './traffic';
import {ROAD} from './road';
import type {V3} from '../../engine/core/clock';

/** the audi-a6 model has no steering wheel: a plain dark wheel + column in front of the driver seat (left side, -z) */
function steerWheel() {
  const m = new THREE.MeshStandardMaterial({color: '#1d1e22', roughness: 0.6}), g = new THREE.Group(), w = new THREE.Group(); g.name = 'steer';
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 10, 32), m); rim.rotation.y = Math.PI / 2; w.add(rim);
  for (const a of [0, 2.1, 4.2]) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.18, 0.03), m); sp.position.set(0, Math.cos(a) * 0.09, Math.sin(a) * 0.09); sp.rotation.x = -a; w.add(sp); }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 16), m); hub.rotation.z = Math.PI / 2; w.add(hub);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.35, 10), m); col.rotation.z = Math.PI / 2; col.position.x = 0.18; w.add(col);
  w.rotation.z = 0.42; g.add(w); g.position.set(0.42, 0.96, -0.38); return g;
}
/** dusk headlights for the GLB cars: two white-hot lamp discs + soft additive glows at the front corners (nose = +x) */
let GLOW: THREE.Texture | null = null;
function glowTex() { if (GLOW) return GLOW; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.18, 'rgba(255,250,235,0.85)'); r.addColorStop(0.45, 'rgba(255,235,210,0.25)'); r.addColorStop(1, 'rgba(255,230,200,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); GLOW = new THREE.CanvasTexture(c); return GLOW; }
function headLamps(o: THREE.Object3D) {
  o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o), g = new THREE.Group(); g.name = 'lamps'; g.visible = false;
  const lamp = new THREE.MeshBasicMaterial({color: new THREE.Color(3, 3, 3.1), toneMapped: false});
  const sm = new THREE.SpriteMaterial({map: glowTex(), color: '#fff4e4', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.9});
  const y = b.min.y + 0.47 * (b.max.y - b.min.y), w = (b.max.z - b.min.z) / 2 - 0.4;
  for (const z of [-w, w]) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), lamp); d.scale.set(0.4, 0.45, 1.3); d.position.set(b.max.x - 0.1, y, z); g.add(d);
    const sp = new THREE.Sprite(sm); sp.scale.setScalar(0.5); sp.position.set(b.max.x + 0.05, y, z); g.add(sp); }
  o.add(g); }
export type CarSpec = {id: string; kind: Body; col: string; glb?: string};
const shared = (() => { let s: Omit<CarMats, 'paint'> | null = null; return () => (s ??= {
  glass: new THREE.MeshStandardMaterial({color: '#3a4a5e', roughness: 0.02, metalness: 0.5, envMapIntensity: 2.0, transparent: true, opacity: 0.42, depthWrite: false}),
  seat: new THREE.MeshStandardMaterial({color: '#3a3c42', roughness: 0.8}),
  black: new THREE.MeshStandardMaterial({color: '#16171a', roughness: 0.35, metalness: 0.2, envMapIntensity: 0.8}),
  trim: new THREE.MeshStandardMaterial({color: '#1d1f24', roughness: 0.25, metalness: 0.3}),
  chrome: new THREE.MeshStandardMaterial({color: '#e8ecf0', roughness: 0.1, metalness: 1, envMapIntensity: 1.4}),
  tyre: new THREE.MeshStandardMaterial({color: '#1b1b1d', roughness: 0.85}),
  rim: new THREE.MeshStandardMaterial({color: '#aeb4bc', roughness: 0.22, metalness: 0.9, envMapIntensity: 1.3}),
  head: new THREE.MeshBasicMaterial({color: new THREE.Color(2.4, 2.4, 2.5), toneMapped: false}),
  tail: new THREE.MeshBasicMaterial({color: new THREE.Color(1.3, 0.05, 0.06), toneMapped: false}),
  plate: new THREE.MeshStandardMaterial({color: '#f4f2ea', roughness: 0.5}),
  grille: new THREE.MeshStandardMaterial({color: '#0f1012', roughness: 0.5, metalness: 0.4}),
}); })();
export function buildCar(s: CarSpec): THREE.Group {
  const paint = new THREE.MeshStandardMaterial({color: s.col, roughness: 0.14, metalness: 0.25, envMapIntensity: 1.5});
  const g = carMesh(s.kind, {...shared(), paint}); g.name = s.id; return g;
}
export type CarPose = {id: string; p: [number, number, number]; yaw: number; roll?: number; pitch?: number; door?: number; lamps?: boolean};
/** draws the cast at the given poses (cars not posed are hidden) */
/** RC 3.0: the SUV's front-left corner goes into the red car's rear corner (car space: nose +x, the SUV sits on the +z side) */
const DENTS: Record<string, Dent[]> = {
  // RC 30.83: the lime car's nose and the van's nose fold into each other
  lambo: [{p: [2.15, 0.45, 0.1], push: [-1, 0.1, 0.05], r: 0.95, depth: 0.24, seed: 12}],
  van: [{p: [2.85, 0.75, -0.1], push: [-1, 0.05, 0], r: 1.05, depth: 0.28, seed: 14}],
  red: [{p: [-2.42, 0.62, 0.72], push: [1, 0.05, -0.45], r: 0.85, depth: 0.16, seed: 3}, {p: [-2.2, 0.95, 0.85], push: [0.6, -0.2, -0.8], r: 0.45, depth: 0.1, seed: 5}],
  suv: [{p: [2.45, 0.62, -0.68], push: [-1, 0.08, 0.35], r: 0.9, depth: 0.26, seed: 8}, {p: [2.2, 1.0, -0.75], push: [-0.4, -0.5, 0.3], r: 0.55, depth: 0.12, seed: 9}],
};
/** RC 30.0-31.25: the near-side (right) door swings straight up on a hinge at its front edge, like a scissor door */
function scissor(o: THREE.Object3D, k: number) {
  let h = o.userData.hinge as THREE.Group | undefined;
  if (!h) { const side = (sd: string) => { const ps: THREE.Object3D[] = []; o.traverse((x) => { if (new RegExp(`gallardo_door(glass|panel|livery)?_${sd}`).test(x.name) && !/_0$/.test(x.name)) ps.push(x); }); return ps; };
    o.updateMatrixWorld(true); const inv0 = new THREE.Matrix4().copy(o.matrixWorld).invert(), cz = (ps: THREE.Object3D[]) => ps.length ? new THREE.Box3().setFromObject(ps[0]).applyMatrix4(inv0).getCenter(new THREE.Vector3()).z : -9;
    // the near (camera) side is the car's right, car-space +z
    const R = side('R'), Lp = side('L'), parts = cz(R) > cz(Lp) ? R : Lp;
    if (!parts.length) return; o.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(o.matrixWorld).invert(), b = new THREE.Box3();
    for (const x of parts) b.union(new THREE.Box3().setFromObject(x).applyMatrix4(inv));
    h = new THREE.Group(); h.position.set(b.max.x - 0.05, (b.min.y + b.max.y) / 2 + 0.1, (b.min.z + b.max.z) / 2); o.add(h); o.updateMatrixWorld(true);
    for (const x of parts) h.attach(x); o.userData.hinge = h; o.userData.hingeSide = Math.sign((b.min.z + b.max.z) / 2) || 1; }
  h.rotation.z = -k * 1.15; }
export const Cars: React.FC<{cast: CarSpec[]; poses: CarPose[]; lamps?: boolean; dmg?: Record<string, number>}> = ({cast, poses, lamps = false, dmg = {}}) => {
  const [glbs, setGlbs] = useState<Record<string, THREE.Group> | null>(null);
  const [h] = useState(() => delayRender('glb cars'));
  const invalidate = useThree((x) => x.invalidate), advance = useThree((x) => x.advance);
  useEffect(() => { if (glbs) { invalidate(); } if (glbs) requestAnimationFrame(() => requestAnimationFrame(() => { invalidate(); advance(performance.now()); requestAnimationFrame(() => continueRender(h)); })); }, [glbs, h, invalidate, advance]);
  useEffect(() => { Promise.all(cast.filter((c) => c.glb).map(async (c) => [c.id, await glbCar(c.glb!, c.col)] as const))
    .then((r) => { setGlbs(Object.fromEntries(r)); }).catch((e) => { console.error('[glb] fail', e); setGlbs({}); }); }, [cast]);
    const objs = useMemo(() => glbs ? cast.map((c) => { const o = c.glb ? glbs[c.id] ?? buildCar(c) : buildCar(c); o.name = c.id; if (c.glb === 'audi-a6' && !o.getObjectByName('steer')) o.add(steerWheel()); if (c.glb && !o.getObjectByName('lamps')) headLamps(o); if (DENTS[c.id] && !o.userData.dmg) prepDamage(o, DENTS[c.id]); return o; }) : [], [cast, glbs]);
  if (CAR_ENV.tex) for (const o of objs) if (o.userData.env !== CAR_ENV.tex) { o.userData.env = CAR_ENV.tex; o.traverse((m) => { const mm = (m as THREE.Mesh).material; for (const x of (Array.isArray(mm) ? mm : mm ? [mm] : []) as THREE.MeshStandardMaterial[]) if (x.isMeshStandardMaterial) { x.envMap = CAR_ENV.tex; x.needsUpdate = true; } }); }
  objs.forEach((o, i) => setDamage(o, dmg[cast[i].id] ?? 0));
  objs.forEach((o, i) => { const ps = poses.find((p) => p.id === cast[i].id); o.visible = !!ps; const lp = o.getObjectByName('lamps'); if (lp) lp.visible = ps?.lamps ?? lamps; if (ps?.door !== undefined) scissor(o, ps.door); if (ps) { o.position.set(...ps.p); o.rotation.set(ps.roll ?? 0, ps.yaw, ps.pitch ?? 0, 'YXZ'); } });
  return <>{objs.map((o, i) => <primitive key={i} object={o} />)}</>;
};

/** RC 3.2-4.7: red plastic + dark bits thrown from the red car's rear bumper at the hit; they fly, land and slide out */
const DEB = (() => { const r = rng(91); return Array.from({length: 110}, (_, i) => ({red: i % 3 === 0 ? 2 : i % 4 !== 0 ? 0 : 1, s: 0.025 + r() * 0.05, y0: 0.3 + r() * 0.3, z0: 0.1 + r() * 1.6, vx: 16 + r() * 10, vy: 0.4 + r() * 2.2, vz: (r() - 0.35) * 3.5, spin: [r() * 9, r() * 9, r() * 9] as V3, dt: r() * 0.12})); })();
export const Debris: React.FC<{t: number}> = ({t}) => {
  const mats = useMemo(() => [new THREE.MeshStandardMaterial({color: '#d0141c', roughness: 0.35}), new THREE.MeshStandardMaterial({color: '#1c1c20', roughness: 0.6}), new THREE.MeshStandardMaterial({color: '#e8eef2', roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.8})], []);
  const tt = t - T_HIT_C; if (tt < 0 || tt > 4) return null;
  const hx = redX(T_HIT_C) - 2.45, L0 = ROAD.lane(0);
  return <group>{DEB.map((d, i) => { const u = Math.max(0, tt - d.dt); if (u <= 0) return null;
    const tl = (d.vy + Math.sqrt(d.vy * d.vy + 2 * 9.8 * d.y0)) / 9.8, air = Math.min(u, tl), slide = Math.max(0, u - tl), v1 = d.vx * 0.7, ds = Math.min(v1 * slide - 6 * slide * slide, (v1 * v1) / 12);
    const x = hx + d.vx * air + ds, y = Math.max(0.02, d.y0 + d.vy * air - 4.9 * air * air), z = L0 + d.z0 + d.vz * air + d.vz * 0.3 * Math.min(slide, 0.5), k = u < tl ? u : tl;
    return <mesh key={i} material={mats[d.red]} position={[x, y, z]} rotation={[d.spin[0] * k, d.spin[1] * k, d.spin[2] * k]} scale={d.red === 2 ? [d.s * 0.8, d.s * 0.2, d.s * 0.6] : [d.s * 1.6, d.s * 0.35, d.s]} castShadow><boxGeometry /></mesh>; })}</group>;
};

/** RC 3.0-7.0: a burst of road dust where the cars meet, then thin white steam off the SUV's crushed nose */
let SMOKE: THREE.Texture | null = null;
export function smokeTex() { if (SMOKE) return SMOKE; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!, r = rng(13);
  for (let i = 0; i < 14; i++) { const x = 64 + (r() - 0.5) * 46, y = 64 + (r() - 0.5) * 46, rad = 22 + r() * 26, gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, 'rgba(255,255,255,0.32)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
  SMOKE = new THREE.CanvasTexture(c); return SMOKE; }
const DUST = (() => { const r = rng(57); return Array.from({length: 18}, () => ({dt: r() * 0.25, v: [(r() - 0.6) * 3, 0.4 + r() * 1.2, (r() - 0.5) * 3] as V3, s: 0.7 + r() * 0.8, life: 2.0 + r() * 1.6, rot: r() * 6})); })();
const STEAM = (() => { const r = rng(61); return Array.from({length: 60}, (_, i) => ({tb: 0.35 + i * 0.2 + r() * 0.1, dx: (r() - 0.5) * 0.5, dz: (r() - 0.5) * 0.6, s: 0.5 + r() * 0.5, rot: r() * 6})); })();
export const Smoke: React.FC<{t: number; poses: CarPose[]}> = ({t, poses}) => {
  const mats = useMemo(() => Array.from({length: 24}, () => new THREE.SpriteMaterial({map: smokeTex(), color: '#dcdcd8', transparent: true, depthWrite: false})), []);
  const k = t - T_HIT_C; if (k < 0 || t >= 16.2 || (t >= 4.9 && t < 7.0)) return null; // none in the SUV-driver view (RC 5.0-6.9 is clear)
  const suv = poses.find((p) => p.id === 'suv'); if (!suv) return null;
  const at = (lx: number, ly: number, lz: number, p: CarPose): V3 => { const c = Math.cos(p.yaw), s = Math.sin(p.yaw); return [p.p[0] + lx * c + lz * s, p.p[1] + ly, p.p[2] - lx * s + lz * c]; };
  // the dust is left where it was thrown up (the cars drive on through it), so its origin is the contact point at the hit
  const out: React.ReactNode[] = [], o0 = at(2.45, 0, -0.65, suv);
  DUST.forEach((d, i) => { const u = k - d.dt; if (u <= 0 || u > d.life) return; const e = 1 - Math.exp(-u * 2.2), f = u / d.life, m = mats[i % 12];
    m.opacity = 0.42 * Math.sin(Math.min(1, f * 4) * Math.PI / 2) * (1 - f) ** 1.4; m.rotation = d.rot + u * 0.4;
    out.push(<sprite key={'d' + i} material={m} position={[o0[0] + d.v[0] * e, 0.25 + d.v[1] * 0.5 * e, o0[2] + d.v[2] * e]} scale={d.s * (0.8 + 1.3 * e)} />); });
  STEAM.forEach((d, i) => { const u = k - d.tb, life = 1.6; if (u <= 0 || u > life) return; const f = u / life, m = mats[12 + (i % 12)], p = at(2.05 + d.dx, 1.05 + u * 0.55, -0.45 + d.dz, suv);
    m.opacity = 0.5 * Math.sin(f * Math.PI); m.rotation = d.rot + u * 0.6;
    out.push(<sprite key={'s' + i} material={m} position={p} scale={d.s * (1 + 1.6 * f)} />); });
  return <group>{out}</group>;
};
