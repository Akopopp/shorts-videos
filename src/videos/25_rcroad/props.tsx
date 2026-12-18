// 25_rcroad props for the suburb shots (RC 10.4-16.2): the hospital bed on the lawn, the insurance man's PAID stamp and briefcase
// of cash, and the money burst (RC 15.33: the bed erupts into a hill of green bills, bills fluttering over the whole frame).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useFrame} from '@react-three/fiber';
import {sign} from '../../engine/kits/rcworld/mats';
import {Briefcase, useMoneyMats} from '../../engine/kits/rcworld/money';

type V3 = [number, number, number];
const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 14);
const Bx: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3}> = ({p, s, m, r}) => <mesh geometry={BOX} material={m} position={p} scale={s} rotation={r} castShadow receiveShadow />;
const Rod: React.FC<{a: V3; b: V3; r: number; m: THREE.Material}> = ({a, b, r, m}) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return <mesh geometry={CYL} material={m} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} scale={[r, L, r]} castShadow />; };

function clipCanvas(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = '#f7f7f4'; g.fillRect(0, 0, w, h); g.fillStyle = '#9aa3ad'; g.fillRect(w * 0.35, 0, w * 0.3, h * 0.08);
  g.fillStyle = '#3a4a6a'; g.fillRect(w * 0.1, h * 0.16, w * 0.5, h * 0.06);
  for (let i = 0; i < 6; i++) { g.fillStyle = '#b8bec6'; g.fillRect(w * 0.1, h * (0.32 + i * 0.1), w * (0.5 + (i % 3) * 0.12), h * 0.035); }
}
function paidCanvas(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = '#c7202b'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f6efe6'; g.lineWidth = h * 0.07; g.strokeRect(h * 0.1, h * 0.1, w - h * 0.2, h * 0.8);
  g.fillStyle = '#f6efe6'; g.font = `900 ${h * 0.58}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PAID', w / 2, h * 0.54);
}
/** a bill: mid green with a pale oval, darker border, white edge (RC bills read light green / white when they flutter) */
function billCanvas(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = '#f2f6ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#6fb262'; g.fillRect(3, 3, w - 6, h - 6);
  g.fillStyle = '#8fcb7c'; g.beginPath(); g.ellipse(w / 2, h / 2, w * 0.18, h * 0.32, 0, 0, 7); g.fill();
  g.strokeStyle = '#3f8a44'; g.lineWidth = 3; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = '#3f8a44'; g.fillRect(12, 12, w * 0.12, h * 0.2); g.fillRect(w - 12 - w * 0.12, h - 12 - h * 0.2, w * 0.12, h * 0.2);
}

export function usePropMats() {
  return useMemo(() => {
    const s = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.6, envMapIntensity: 0, ...o});
    return {
      white: s({color: '#f6f7f6', emissive: '#e8eef2', emissiveIntensity: 0.12}), teal: s({color: '#2fc4c8', roughness: 0.35, emissive: '#1a7f86', emissiveIntensity: 0.25}),
      grey: s({color: '#8d959f', roughness: 0.4, metalness: 0.5}), dark: s({color: '#2a2d33', roughness: 0.5}), sheet: s({color: '#bfe0f4', roughness: 0.85}),
      clip: s({map: sign(128, 160, clipCanvas), roughness: 0.7}), wood: s({color: '#7a4a2a', roughness: 0.7}), paid: s({map: sign(256, 128, paidCanvas), roughness: 0.6}),
      bill: new THREE.MeshStandardMaterial({map: sign(128, 64, billCanvas), side: THREE.DoubleSide, roughness: 0.8, envMapIntensity: 0, emissive: '#b8e6a8', emissiveIntensity: 0.45}),
    };
  }, []);
}
export type PropMats = ReturnType<typeof usePropMats>;

/** hospital bed (RC 13.0-16.2): head toward -z local. Mattress top at y 0.62 */
export const BED_TOP = 0.62;
export const HospitalBed: React.FC<{m: PropMats; p: V3; ry: number}> = ({m, p, ry}) => <group position={p} rotation={[0, ry, 0]}>
  {/* wheels, legs, frame */}
  {[[-0.4, -0.9], [0.4, -0.9], [-0.4, 0.9], [0.4, 0.9]].map(([x, z]) => <React.Fragment key={x + ',' + z}>
    <mesh geometry={CYL} material={m.dark} position={[x, 0.06, z]} rotation={[0, 0, Math.PI / 2]} scale={[0.06, 0.04, 0.06]} castShadow />
    <Bx p={[x, 0.23, z]} s={[0.05, 0.3, 0.05]} m={m.grey} /></React.Fragment>)}
  <Bx p={[0, 0.4, 0]} s={[0.92, 0.07, 2.0]} m={m.grey} />
  <Bx p={[0, 0.5, 0]} s={[0.96, 0.12, 2.04]} m={m.white} />
  {/* mattress, sheet over the lower 2/3, pillow */}
  <Bx p={[0, 0.58, 0]} s={[0.88, 0.1, 1.92]} m={m.white} />
  <Bx p={[0, 0.62, 0.3]} s={[0.92, 0.06, 1.32]} m={m.sheet} />
  <Bx p={[0, 0.68, -0.72]} s={[0.6, 0.1, 0.34]} m={m.white} r={[0.25, 0, 0]} />
  {/* head end: teal rails on two posts */}
  {[-0.44, 0.44].map((x) => <Bx key={x} p={[x, 0.82, -1.0]} s={[0.05, 0.7, 0.05]} m={m.teal} />)}
  <Bx p={[0, 1.15, -1.0]} s={[0.94, 0.06, 0.06]} m={m.teal} /><Bx p={[0, 0.95, -1.0]} s={[0.9, 0.04, 0.04]} m={m.teal} />
  {/* side rails near the head */}
  {[-0.48, 0.48].map((x) => <React.Fragment key={'s' + x}><Bx p={[x, 0.86, -0.55]} s={[0.04, 0.05, 0.7]} m={m.teal} /><Bx p={[x, 0.72, -0.3]} s={[0.04, 0.24, 0.04]} m={m.teal} /><Bx p={[x, 0.72, -0.82]} s={[0.04, 0.24, 0.04]} m={m.teal} /></React.Fragment>)}
  {/* foot board: white panel, teal top bar, clipboard hung on it */}
  <Bx p={[0, 0.72, 1.0]} s={[0.96, 0.46, 0.06]} m={m.white} /><Bx p={[0, 0.97, 1.0]} s={[0.98, 0.05, 0.08]} m={m.teal} />
  <Bx p={[0, 0.52, 1.0]} s={[0.98, 0.05, 0.08]} m={m.teal} />
  <mesh geometry={BOX} material={m.clip} position={[-0.12, 0.74, 1.04]} scale={[0.24, 0.3, 0.01]} />
</group>;

/** the insurance man's big PAID stamp (RC 11.9-12.7), held up by its handle */
export const PaidStamp: React.FC<{m: PropMats; p: V3; ry: number; tilt?: number}> = ({m, p, ry, tilt = 0}) => <group position={p} rotation={[0, ry, tilt]}>
  <mesh geometry={CYL} material={m.wood} position={[0, -0.12, 0]} scale={[0.025, 0.16, 0.025]} castShadow />
  <mesh geometry={new THREE.SphereGeometry(1, 12, 8)} material={m.wood} position={[0, -0.22, 0]} scale={0.045} />
  <Bx p={[0, 0.04, 0]} s={[0.34, 0.17, 0.06]} m={m.wood} />
  <mesh geometry={BOX} material={m.paid} position={[0, 0.04, 0.031]} scale={[0.32, 0.15, 0.002]} />
</group>;

export const CaseProp: React.FC<{p: V3; ry: number; rx?: number; open: number}> = ({p, ry, rx = 0, open}) => { const mm = useMoneyMats(); return <group scale={0.5}><Briefcase m={mm} p={[p[0] / 0.5, p[1] / 0.5, p[2] / 0.5]} ry={ry} rx={rx} open={open} stacks={open > 0.3 ? 10 : 0} /></group>; };

/** RC 15.33-16.2: the money burst. Heap bills fly from the bed to a mound (radius R, height H) round it; flyers shoot up and flutter down */
export const T_BURST = 15.22;
const rnd = (i: number, k: number) => { const x = Math.sin((i + 1) * 12.9898 * k + 78.233) * 43758.5453; return x - Math.floor(x); };
export const MoneyBurst: React.FC<{m: PropMats; c: V3; t: number}> = ({m, c, t}) => {
  const NH = 3200, NF = 900, R = 1.15, H = 1.25;
  const geo = useMemo(() => new THREE.PlaneGeometry(0.17, 0.075), []);
  const ims = useMemo(() => [NH, NF].map((n) => { const im = new THREE.InstancedMesh(geo, m.bill, n); im.frustumCulled = false; im.castShadow = true;
    const col = new THREE.Color(); for (let i = 0; i < n; i++) im.setColorAt(i, col.setScalar(0.78 + rnd(i, n === NH ? 9 : 19) * 0.3)); return im; }), [geo, m.bill]);
  const M = useMemo(() => new THREE.Matrix4(), []), q = useMemo(() => new THREE.Quaternion(), []), e = useMemo(() => new THREE.Euler(), []), v = useMemo(() => new THREE.Vector3(), []), one = useMemo(() => new THREE.Vector3(1, 1, 1), []), zero = useMemo(() => new THREE.Vector3(0, 0, 0), []);
  useFrame(() => {
    const tau = t - T_BURST;
    const [hm, fm] = ims;
    for (let i = 0; i < NH; i++) {
      const t0 = rnd(i, 1) * 0.25, u = tau - t0;
      if (u < 0) { hm.setMatrixAt(i, M.compose(v.set(0, -50, 0), q, zero)); continue; }
      // mound target: cone with a lumpy surface, biased toward the driveway side (+x) and the camera (+z) as in RC
      const a = rnd(i, 2) * 6.283, rr = Math.sqrt(rnd(i, 3)) * R, hs = H * (1 - rr / R) * (0.55 + 0.45 * rnd(i, 4)) + 0.1;
      const tx = c[0] + Math.cos(a) * rr * 1.15 - 0.3, tz = c[2] + Math.sin(a) * rr + 0.2, ty = Math.max(0.02, hs * Math.min(1, 0.45 + tau * 3));
      const k = Math.min(1, u / 0.18), arc = Math.sin(k * Math.PI) * 1.2;
      v.set(c[0] + (tx - c[0]) * k, 0.8 + (ty - 0.8) * k + arc, c[2] + (tz - c[2]) * k);
      e.set(rnd(i, 5) * 3 * (k < 1 ? 1 + u * 8 : 1), rnd(i, 6) * 6.28, rnd(i, 7) * 3 * (k < 1 ? 1 + u * 6 : 1)); q.setFromEuler(e);
      hm.setMatrixAt(i, M.compose(v, q, one));
    }
    for (let i = 0; i < NF; i++) {
      const t0 = rnd(i, 11) * 0.7, u = tau - t0;
      if (u < 0) { fm.setMatrixAt(i, M.compose(v.set(0, -50, 0), q, zero)); continue; }
      const a = rnd(i, 12) * 6.283, sp = 1.5 + rnd(i, 13) * 3.5, up = 6 + rnd(i, 14) * 7, T = 0.35;
      const rise = up * T * (1 - Math.exp(-u / T)), fall = 0.9 * u, dr = sp * 0.35 * (1 - Math.exp(-u / 0.5)) + 0.22 * u;
      v.set(c[0] + Math.cos(a) * dr + Math.sin(u * 3 + i) * 0.15, 0.9 + rise - fall, c[2] + Math.sin(a) * dr);
      e.set(u * (4 + rnd(i, 15) * 6), u * (3 + rnd(i, 16) * 5) + a, u * (5 + rnd(i, 17) * 4)); q.setFromEuler(e);
      fm.setMatrixAt(i, M.compose(v, q, one));
    }
    hm.instanceMatrix.needsUpdate = true; fm.instanceMatrix.needsUpdate = true;
  });
  if (t < T_BURST) return null;
  return <group>{ims.map((im, i) => <primitive key={i} object={im} />)}</group>;
};

/** a banded bundle seen from above: light-green bill face with a dark border and a white paper band across the middle (RC 28.7+ pile) */
function bundleCanvas(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = '#1f5e3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#7cc58a'; g.fillRect(4, 4, w - 8, h - 8);
  g.fillStyle = '#a9dcab'; g.beginPath(); g.ellipse(w * 0.3, h / 2, w * 0.1, h * 0.28, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(w * 0.72, h / 2, w * 0.08, h * 0.24, 0, 0, 7); g.fill();
  g.strokeStyle = '#2f7a4a'; g.lineWidth = 3; g.strokeRect(9, 9, w - 18, h - 18);
  g.fillStyle = '#f6f3ea'; g.fillRect(w * 0.47, 0, w * 0.09, h); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(w * 0.47, 0, 2, h); g.fillRect(w * 0.56 - 2, 0, 2, h);
}
let BUNDLE: THREE.MeshStandardMaterial | null = null;
const bundleMat = () => BUNDLE ??= new THREE.MeshStandardMaterial({map: sign(128, 64, bundleCanvas), roughness: 0.75, envMapIntensity: 0, emissive: '#c4f28a', emissiveIntensity: 0.32});
/** RC 28.3-32.4: the garage door goes up and a hill of banded bundles pours out over the driveway.
 *  h(x, z) = pile height; bundles fly from the door mouth (src) to their spot in the hill, nearest first, between t0 and t0 + dur;
 *  loose bills flutter over it. Bundles land on the hill surface (two layers so no gaps show). */
export const MoneyPile: React.FC<{t: number; t0: number; dur: number; src: V3; n: number; h: (x: number, z: number) => number; box: [number, number, number, number]; flyers?: number; seed?: number}> =
  ({t, t0, dur, src, n, h, box, flyers = 260, seed = 1}) => {
  const geo = useMemo(() => new THREE.BoxGeometry(0.2, 0.05, 0.09), []), bgeo = useMemo(() => new THREE.PlaneGeometry(0.16, 0.07), []);
  const spots = useMemo(() => { const a: [number, number, number, number][] = []; let i = 0, k = 0;
    while (a.length < n && k < n * 30) { k++; const x = box[0] + rnd(k, seed) * (box[1] - box[0]), z = box[2] + rnd(k, seed + 1) * (box[3] - box[2]), y = h(x, z);
      if (y <= 0.005) continue; const d = Math.hypot(x - src[0], z - src[2]); a.push([x, y - rnd(k, seed + 2) * 0.06, z, d]); i++; }
    // the money wall standing in the door: bundles stacked through the full height of the front face, not just its top
    for (let j = 0; j < n * 0.15; j++) { k++; const x = box[0] + rnd(k, seed) * (box[1] - box[0]), z = src[2] + 0.45 + rnd(k, seed + 1) * 0.15, y = h(x, z);
      if (y <= 0.005) continue; a.push([x, y * rnd(k, seed + 2), z, 0]); }
    const dm = Math.max(...a.map((s) => s[3])); return a.map((s) => [s[0], s[1], s[2], s[3] / dm] as [number, number, number, number]); }, [n, seed, box, h, src]);
  const [im, fm] = useMemo(() => { const a = new THREE.InstancedMesh(geo, bundleMat(), spots.length); a.frustumCulled = false; a.castShadow = true; a.receiveShadow = true;
    const col = new THREE.Color(); for (let i = 0; i < spots.length; i++) a.setColorAt(i, col.setScalar(0.82 + rnd(i, 7) * 0.25));
    const b = new THREE.InstancedMesh(bgeo, bundleMat(), flyers); b.frustumCulled = false; return [a, b]; }, [geo, bgeo, spots, flyers]);
  const M = useMemo(() => new THREE.Matrix4(), []), q = useMemo(() => new THREE.Quaternion(), []), e = useMemo(() => new THREE.Euler(), []), v = useMemo(() => new THREE.Vector3(), []);
  const one = useMemo(() => new THREE.Vector3(1, 1, 1), []), zero = useMemo(() => new THREE.Vector3(0, 0, 0), []);
  useFrame(() => {
    for (let i = 0; i < spots.length; i++) { const [x, y, z, d] = spots[i], wall = z < src[2] + 0.6, ta = wall ? t0 + 0.04 * rnd(i, 3) : t0 + dur * (0.8 * d + 0.2 * rnd(i, 3)), u = Math.min(1, (t - ta) / (wall ? 0.08 : 0.15));
      if (u < 0) { im.setMatrixAt(i, M.compose(v.set(0, -50, 0), q, zero)); continue; }
      const arc = Math.sin(u * Math.PI) * 0.7 * (1 - d * 0.5);
      v.set(src[0] + (x - src[0]) * u, src[1] + (y - src[1]) * u + arc, src[2] + (z - src[2]) * u);
      e.set((rnd(i, 4) - 0.5) * 0.9 + (1 - u) * 4, rnd(i, 5) * 6.28, (rnd(i, 6) - 0.5) * 0.9 + (1 - u) * 3); q.setFromEuler(e); im.setMatrixAt(i, M.compose(v, q, one)); }
    for (let i = 0; i < flyers; i++) { const ta = t0 + rnd(i, 21) * (dur + 1.2), u = t - ta;
      if (u < 0) { fm.setMatrixAt(i, M.compose(v.set(0, -50, 0), q, zero)); continue; }
      const a = rnd(i, 22) * 6.283, sp = 0.3 + rnd(i, 23) * 1.2, T = 0.4, rise = (2.0 + rnd(i, 24) * 2.5) * T * (1 - Math.exp(-u / T)), fall = 0.7 * u;
      const x = src[0] + Math.cos(a) * sp * (1 - Math.exp(-u / 0.6)) + Math.sin(u * 3 + i) * 0.12, z = src[2] + 1.2 + Math.abs(Math.sin(a)) * sp * 1.5 * (1 - Math.exp(-u / 0.6)), y = src[1] + 0.5 + rise - fall;
      const floor = Math.max(0.02, h(x, z) + 0.03); v.set(x, Math.max(floor, y), z);
      e.set(u * (4 + rnd(i, 25) * 6) * (y > floor ? 1 : 0) + 1.57, u * (3 + rnd(i, 26) * 5) + a, u * (5 + rnd(i, 27) * 4) * (y > floor ? 1 : 0)); q.setFromEuler(e); fm.setMatrixAt(i, M.compose(v, q, one)); }
    im.instanceMatrix.needsUpdate = true; fm.instanceMatrix.needsUpdate = true;
  });
  if (t < t0) return null;
  return <group><primitive object={im} />{t < t0 + 1.4 && <primitive object={fm} />}</group>;
};
/** loose bundles lying on the ground (RC 28.17: a row along the garage door's foot) */
export const Bundles: React.FC<{list: [number, number, number][]}> = ({list}) => <group>
  {list.map(([x, z, ry], i) => <mesh key={i} position={[x, 0.016, z]} rotation={[0, ry, 0]} material={bundleMat()} castShadow><boxGeometry args={[0.16, 0.032, 0.07]} /></mesh>)}</group>;
