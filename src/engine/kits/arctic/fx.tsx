// PATH: code/src/engine/kits/arctic/fx.tsx   (NEW FILE - part 10a of the Longyearbyen set)
// Arctic atmosphere effects, all pure functions of the frame:
//  SnowFall      ~1800 flakes in a box that travels with the camera (positions wrap, seeded per flake: fall speed, sway, size)
//  ChimneySmoke  soft puffs rising from every chimney near the camera, lit (Lambert) so the moon / windows colour them
//  Footprints    a trail of boot prints in the snow along given points (decals, no z-fighting)
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {type Tod} from '../../look/look';
import {cv, texOf} from './arcticMats';
import {CHIMNEYS, type V3} from './arcticData';

const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const softTex = (() => { let t: THREE.Texture | null = null; return () => { if (t) return t; const c = cv(64, 64), g = c.getContext('2d')!, gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return (t = texOf(c)); }; })();
const puffTex = (() => { let t: THREE.Texture | null = null; return () => { if (t) return t; const c = cv(128, 128), g = c.getContext('2d')!;
  for (const [x, y, r] of [[64, 70, 34], [42, 76, 24], [86, 74, 26], [56, 48, 24], [80, 50, 22]] as [number, number, number][]) { const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  return (t = texOf(c)); }; })();

const BOX: V3 = [70, 34, 70];
/** falling snow around the camera; amount 0..2 */
export const SnowFall: React.FC<{f: number; cam: THREE.Vector3; amount?: number; tod: Tod}> = ({f, cam, amount = 1, tod}) => {
  const N = Math.min(3600, Math.round(1800 * amount));
  const pts = useMemo(() => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3600 * 3), 3));
    const m = new THREE.PointsMaterial({map: softTex(), size: 0.11, sizeAttenuation: true, transparent: true, depthWrite: false, color: '#dfe6ff'});
    const p = new THREE.Points(g, m); p.frustumCulled = false; p.layers.set(3); return p;
  }, []);
  (pts.material as THREE.PointsMaterial).color.set(tod === 'polar' ? '#c9d4ff' : '#ffffff');
  const t = f / 30, A = pts.geometry.attributes.position as THREE.BufferAttribute;
  const wrap = (v: number, c: number, s: number) => { const r = ((v - c + s / 2) % s + s) % s; return c - s / 2 + r; };
  for (let i = 0; i < 3600; i++) {
    if (i >= N) { A.setXYZ(i, 0, -1000, 0); continue; }
    const h1 = hash(i * 1.31), h2 = hash(i * 2.17), h3 = hash(i * 3.71), v = 0.7 + h3 * 0.8, sway = Math.sin(t * (0.8 + h1) + i) * 0.35;
    A.setXYZ(i, wrap(h1 * 500 + sway + t * 0.6, cam.x, BOX[0]), wrap(h2 * 500 - v * t, cam.y, BOX[1]), wrap(h3 * 500 + Math.cos(t * 0.7 + i) * 0.3, cam.z, BOX[2]));
  }
  A.needsUpdate = true; pts.geometry.setDrawRange(0, 3600);
  return <primitive object={pts} />;
};

const PLANE = new THREE.PlaneGeometry(1, 1);
const smokeMats = new Map<number, THREE.MeshLambertMaterial>();
const smokeMat = (o: number, night: boolean) => { const q = Math.round(o * 10) + (night ? 100 : 0); let m = smokeMats.get(q);
  if (!m) { m = new THREE.MeshLambertMaterial({map: puffTex(), transparent: true, opacity: Math.round(o * 10) / 10, depthWrite: false, color: night ? '#9aa4c8' : '#e8ecf2', emissive: night ? '#1a1e36' : '#2a2e36'}); smokeMats.set(q, m); }
  return m; };
/** chimney smoke near the camera (within 90 m) */
export const ChimneySmoke: React.FC<{f: number; cam: THREE.Vector3; tod: Tod}> = ({f, cam, tod}) => {
  const t = f / 30, night = tod === 'polar', out: React.ReactElement[] = [];
  CHIMNEYS.forEach((c, i) => {
    if (Math.hypot(c[0] - cam.x, c[2] - cam.z) > 90) return;
    for (let k = 0; k < 5; k++) {
      const ph = (t * 0.28 + k / 5 + hash(i) * 0.9) % 1, s = 0.5 + ph * 1.9, o = 0.55 * (1 - ph) * Math.min(1, ph * 6);
      const p: V3 = [c[0] + ph * 1.6 + Math.sin(t + k + i) * 0.15, c[1] + ph * 4.2, c[2] + Math.cos(t * 0.7 + k) * 0.15];
      const ry = Math.atan2(cam.x - p[0], cam.z - p[2]);
      out.push(<mesh key={i + '_' + k} geometry={PLANE} material={smokeMat(o, night)} position={p} rotation={[0, ry, ph * 2 + k]} scale={s} />);
    }
  });
  return <>{out}</>;
};

const PRINT = new THREE.CircleGeometry(1, 12);
const printMat = (() => { let m: THREE.MeshBasicMaterial | null = null; return () => m ??= new THREE.MeshBasicMaterial({color: '#7a7fb8', transparent: true, opacity: 0.38, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3}); })();
/** boot prints along a path (points every step, alternating left / right of the path); upTo = how many prints exist (walk-in reveal) */
export const Footprints: React.FC<{pts: V3[]; upTo?: number; width?: number}> = ({pts, upTo, width = 0.14}) => {
  const n = Math.min(pts.length, upTo ?? pts.length), out: React.ReactElement[] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dir = Math.atan2(b[0] - a[0], b[2] - a[2]), s = i % 2 ? 1 : -1;
    const p: V3 = [pts[i][0] + Math.cos(dir) * width * s, 0.02, pts[i][2] - Math.sin(dir) * width * s];
    out.push(<mesh key={i} geometry={PRINT} material={printMat()} position={p} rotation={[-Math.PI / 2, 0, dir]} scale={[0.06, 0.13, 1]} renderOrder={3} />);
  }
  return <>{out}</>;
};
/** helper: evenly spaced footprint points between two positions */
export const stepsBetween = (a: V3, b: V3, step = 0.42): V3[] => { const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.floor(L / step)); return Array.from({length: n + 1}, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, 0, a[2] + ((b[2] - a[2]) * i) / n] as V3); };

