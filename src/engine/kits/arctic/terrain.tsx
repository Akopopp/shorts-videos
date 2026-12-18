// PATH: code/src/engine/kits/arctic/terrain.tsx   (REPLACES the file - part 9b of the Longyearbyen video)
// The VALLEY: one 900 x 900 m snow ground, flat in town, rising into big layered peaks (groundH in arcticData.ts), smooth normals.
// MOUNTAINS v2 (they read as flat dark silhouettes before - the scene fog turned everything past 260 m into fog colour):
//  - lit toon material (the moon key shades lit faces vs shaded faces), NO scene fog on the terrain; instead the haze is painted into the
//    vertex colours by distance from the town, so far layers go lighter blue-violet instead of black and separate from each other
//  - bright snow caps above ~45 m, dark rock bands on steep faces, sharper ridgelines (rock on the steepest slopes), snow fields on ledges
//  - far peak ring (360-400 m) with snow caps + its own haze, so the horizon is a soft layered range, never an edge
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon, lookColor} from '../../look/look';
import {snowTex, trackTex} from './arcticMats';
import {groundH, snowBump, STREET} from './arcticData';

const SIZE = 900, SEG = 220;
const sst = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** painted aerial haze (night): far terrain fades toward this, not toward the dark fog colour */
const HAZE = lookColor('#6a76b4'), HAZE_FAR = lookColor('#7e88c0');

function buildGround(): THREE.Mesh {
  const g = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG); g.rotateX(-Math.PI / 2);
  const P = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, groundH(x, z) + snowBump(x, z)); }
  g.computeVertexNormals();
  const N = g.attributes.normal as THREE.BufferAttribute, col = new Float32Array(P.count * 3);
  const snow = lookColor('#eef1f8'), cap = lookColor('#f6f8fc'), rock = lookColor('#353a54'), rockL = lookColor('#575d7e'), c = new THREE.Color();
  for (let i = 0; i < P.count; i++) {
    const y = P.getY(i), ny = N.getY(i), x = P.getX(i), z = P.getZ(i), dist = Math.hypot(x, z);
    const steep = sst(0.86, 0.6, ny) * sst(4, 12, y);                                     // rock shows on steep faces / ridges
    const band = sst(0.55, 0.88, Math.sin(y * 0.3 + Math.sin(x * 0.02) * 2 + z * 0.004)) * sst(8, 26, y) * sst(0.95, 0.78, ny);
    c.copy(snow).lerp(cap, sst(35, 70, y));
    c.lerp(rockL, Math.min(1, band * 0.6)); c.lerp(rock, steep * (0.7 + 0.3 * hash(Math.floor(y * 0.5) + Math.floor(x * 0.05))));
    const hz = sst(70, 430, dist) * 0.62; c.lerp(dist > 300 ? HAZE_FAR : HAZE, hz);
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const t = snowTex().clone(); t.repeat.set(SIZE / 6, SIZE / 6); t.needsUpdate = true;
  const m = new THREE.Mesh(g, lookToon({map: t, vertexColors: true, fog: false}));
  m.receiveShadow = true; m.castShadow = false; m.frustumCulled = false; return m;
}
function buildFarPeaks(): THREE.Mesh {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2 + hash(i) * 0.1, r = 360 + hash(i + 5) * 45, h = 80 + hash(i + 9) * 100, rad = 40 + hash(i + 13) * 34;
    const g = new THREE.ConeGeometry(rad, h, 9, 6); const P0 = g.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < P0.count; k++) { const yy = P0.getY(k), jag = 1 + 0.18 * (hash(k * 1.7 + i) - 0.5) * sst(-h / 2, h / 2, yy); P0.setX(k, P0.getX(k) * jag); P0.setZ(k, P0.getZ(k) * jag); }
    g.translate(Math.cos(a) * r, h / 2 - 10, Math.sin(a) * r); g.computeVertexNormals();
    const P = g.attributes.position as THREE.BufferAttribute, N = g.attributes.normal as THREE.BufferAttribute, col = new Float32Array(P.count * 3);
    const cs = lookColor('#eef1f8'), cr = lookColor('#3c4262'), c = new THREE.Color();
    for (let k = 0; k < P.count; k++) { const yy = P.getY(k) + 10;
      c.copy(cr).lerp(cs, sst(h * 0.38, h * 0.62, yy) * (0.7 + 0.3 * sst(0.2, 0.7, N.getY(k)))); c.lerp(HAZE_FAR, 0.48);
      col.set([c.r, c.g, c.b], k * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); parts.push(g.toNonIndexed());
  }
  const out = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', 'color'] as const) { let n = 0; for (const p of parts) n += p.attributes[k].array.length; const arr = new Float32Array(n); let o = 0; for (const p of parts) { arr.set(p.attributes[k].array as Float32Array, o); o += p.attributes[k].array.length; } out.setAttribute(k, new THREE.BufferAttribute(arr, 3)); }
  out.computeBoundingSphere();
  const m = new THREE.Mesh(out, lookToon({vertexColors: true, fog: false})); m.frustumCulled = false; return m;
}
function buildStreet(): THREE.Mesh {
  const w = STREET.x1 - STREET.x0, d = STREET.z1 - STREET.z0, g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  const t = trackTex().clone(); t.repeat.set(w / 9, 1); t.needsUpdate = true;
  const m = new THREE.Mesh(g, lookToon({map: t, polygonOffset: true, polygonOffsetFactor: -1}));
  m.position.set((STREET.x0 + STREET.x1) / 2, 0.012, (STREET.z0 + STREET.z1) / 2); m.receiveShadow = true; m.frustumCulled = false; return m;
}
const MEMO = (() => { let v: THREE.Mesh[] | null = null; return () => (v ??= [buildGround(), buildFarPeaks(), buildStreet()]); })();
/** the whole valley (static, built once per process) */
export const Terrain: React.FC = () => {
  const objs = useMemo(() => MEMO(), []);
  return <>{objs.map((o, i) => <primitive key={i} object={o} />)}</>;
};

