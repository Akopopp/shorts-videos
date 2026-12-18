// 25_rcroad crash damage (RC 3.0-7.0): at the hit the SUV's front corner and the red car's rear corner crumple in,
// and the paint around the dent turns to grey scrapes. Done on cloned geometry per car, blended by an amount 0..1.
import * as THREE from 'three';

export type Dent = {p: [number, number, number]; push: [number, number, number]; r: number; depth: number; seed: number};
type Prep = {geo: THREE.BufferGeometry; base: Float32Array; hit: Float32Array; cBase: Float32Array; cHit: Float32Array; nBase: Float32Array | null}[];

const hash = (x: number, y: number, z: number, s: number) => { const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + s * 19.3) * 43758.5453; return h - Math.floor(h); };
/** smooth 3D value noise, enough for crumple bumps */
function noise(x: number, y: number, z: number, s: number) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz); let o = 0;
  for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) o += hash(ix + a, iy + b, iz + c, s) * (a ? u : 1 - u) * (b ? v : 1 - v) * (c ? w : 1 - w);
  return o;
}

/** clone and pre-compute the dented positions and scrape colours of every mesh near the dent (car space: nose +x, y up) */
export function prepDamage(car: THREE.Object3D, dents: Dent[]) {
  car.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(car.matrixWorld).invert(), out: Prep = [];
  const P = new THREE.Vector3(), Q = new THREE.Vector3(), toCar = new THREE.Matrix4(), toMesh = new THREE.Matrix4();
  car.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh || !m.visible) return;
    toCar.multiplyMatrices(inv, m.matrixWorld); toMesh.copy(toCar).invert();
    const pos = m.geometry.getAttribute('position'); if (!pos) return; let near = false;
    for (let i = 0; i < pos.count && !near; i += 3) { P.fromBufferAttribute(pos, i).applyMatrix4(toCar); for (const d of dents) if (P.distanceTo(Q.set(...d.p)) < d.r) { near = true; break; } }
    if (!near) return;
    const geo = m.geometry.clone();
    // plain float copies (the GLB may store quantised or interleaved positions / normals)
    const flat = (a: THREE.BufferAttribute | THREE.InterleavedBufferAttribute) => { const f = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { f[3 * i] = a.getX(i); f[3 * i + 1] = a.getY(i); f[3 * i + 2] = a.getZ(i); } return f; };
    geo.setAttribute('position', new THREE.BufferAttribute(flat(geo.getAttribute('position')), 3));
    const gn = geo.getAttribute('normal'); let nBase: Float32Array | null = null; if (gn) { nBase = flat(gn); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nBase), 3)); }
    const gp = geo.getAttribute('position') as THREE.BufferAttribute, n = gp.count;
    const base = new Float32Array(gp.array as ArrayLike<number>), hit = new Float32Array(base), cBase = new Float32Array(n * 3).fill(1), cHit = new Float32Array(n * 3).fill(1);
    const old = geo.getAttribute('color'); if (old) { for (let i = 0; i < n; i++) { cBase[3 * i] = old.getX(i); cBase[3 * i + 1] = old.getY(i); cBase[3 * i + 2] = old.getZ(i); } cHit.set(cBase); }
    for (let i = 0; i < n; i++) { P.fromBufferAttribute(gp, i).applyMatrix4(toCar); let moved = false;
      for (const d of dents) { const dist = P.distanceTo(Q.set(...d.p)); if (dist >= d.r) continue;
        const f = (1 - dist / d.r) ** 1.6, crumple = 0.75 + 0.5 * noise(P.x * 7, P.y * 7, P.z * 7, d.seed);
        P.x += d.push[0] * d.depth * f * crumple; P.y += d.push[1] * d.depth * f * crumple - 0.03 * f * noise(P.x * 11, P.z * 11, 1, d.seed + 3); P.z += d.push[2] * d.depth * f * crumple; moved = true;
        // scrapes: long streaks along the car, grey where the paint is gone, darker in the folds
        const streak = noise(P.x * 2.5, P.y * 38, P.z * 4, d.seed + 7), k = Math.min(1, f * 1.8) * (0.35 + 0.65 * (streak > 0.55 ? 1 : streak * 0.6));
        const grey = 0.62 - 0.35 * noise(P.x * 9, P.y * 9, P.z * 9, d.seed + 11);
        for (let c = 0; c < 3; c++) cHit[3 * i + c] = cBase[3 * i + c] * (1 - k) + grey * k; }
      if (moved) { Q.copy(P).applyMatrix4(toMesh); hit[3 * i] = Q.x; hit[3 * i + 1] = Q.y; hit[3 * i + 2] = Q.z; } }
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(cBase), 3)); m.geometry = geo;
    const mats = (Array.isArray(m.material) ? m.material : [m.material]).map((x) => { const c = (x as THREE.MeshStandardMaterial).clone(); c.vertexColors = true; return c; });
    m.material = Array.isArray(m.material) ? mats : mats[0];
    out.push({geo, base, hit, cBase, cHit, nBase}); });
  car.userData.dmg = out; car.userData.dmgAmt = 0;
}

/** blend the car between clean (0) and dented (1) */
export function setDamage(car: THREE.Object3D, amt: number) {
  const prep = car.userData.dmg as Prep | undefined; if (!prep || car.userData.dmgAmt === amt) return; car.userData.dmgAmt = amt;
  for (const p of prep) { const a = p.geo.getAttribute('position') as THREE.BufferAttribute, c = p.geo.getAttribute('color') as THREE.BufferAttribute;
    const A = a.array as Float32Array, C = c.array as Float32Array;
    for (let i = 0; i < A.length; i++) A[i] = p.base[i] + (p.hit[i] - p.base[i]) * amt;
    for (let i = 0; i < C.length; i++) C[i] = p.cBase[i] + (p.cHit[i] - p.cBase[i]) * amt;
    a.needsUpdate = true; c.needsUpdate = true;
    if (amt > 0) p.geo.computeVertexNormals(); else if (p.nBase) { const nn = p.geo.getAttribute('normal') as THREE.BufferAttribute; (nn.array as Float32Array).set(p.nBase); nn.needsUpdate = true; } }
}
