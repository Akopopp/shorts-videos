// PATH: code/src/videos/06_sun/street.tsx   (REPLACES v9 - WORLD v10)
//  - two full rows of buildings + a side street + background towers; real-depth facades, shopfronts with perspective interiors +
//    reflective glass, signs with thickness, awnings; pavements, kerbs, asphalt, markings; lamps (+ light pools), benches, bus
//    shelter, bins, hydrants, bike rack, news boxes, cafe, bollards, traffic lights; sharp stars + Milky Way at night
//  - v8 real cars (hatch / sedan / SUV / taxi / bus) to real dimensions; v9 delivery van + hazard lights
//  - v10 CARS less boxy: the lower body tucks in towards the sill (rounded cross-section), the floating A / C pillar planks are
//    gone (they stood off the tumblehome and read as a loose "boot lid"), leaf cards use their OWN uv (they were transparent)
// Static geometry is merged per material and per 40 m chunk (frustum culling keeps the CPU render fast).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, LOOK_FOG} from '../../engine/look/look';
import {daySkyMaterial} from './sky';
import * as LY from './layout';
import {hash, type V3} from './layout';
import {MATS, HEADPOOL, setCityTod, winSlot, shopSlot, posterSlot, signSlot, awnSlot, glowTex, skyDayTex, memo, R, TOWER_TILE, PI, type Slot} from './cityTex';

type P3 = [number, number, number];
type P2 = [number, number];
const GEO = {box: new THREE.BoxGeometry(1, 1, 1), plane: new THREE.PlaneGeometry(1, 1), cyl: new THREE.CylinderGeometry(1, 1, 1, 14), taper: new THREE.CylinderGeometry(0.62, 1, 1, 12),
  sph: new THREE.SphereGeometry(1, 10, 7), cone: new THREE.ConeGeometry(1, 1, 14), disc: new THREE.CircleGeometry(1, 20), torus: new THREE.TorusGeometry(1, 0.07, 6, 20),
  tyre: new THREE.CylinderGeometry(1, 1, 1, 28), rim: new THREE.CylinderGeometry(1, 1, 1, 24)};
const _m = new THREE.Matrix4(), _mm = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
type UV = 'world' | 'keep' | Slot;
const NO_RECV = ['win', 'shop', 'bulb', 'pool', 'glassClear', 'headOff', 'tailOff', 'headDyn', 'tailDyn', 'shopGlass', 'blinkMov', 'blinkVan'];
const K = (k: string, fb: string) => ((MATS() as Record<string, unknown>)[k] ? k : fb);

const PLATES = ['LHR 482', 'ABC 123', 'KHI 907', 'SUN 808'];
const plateTex = memo(() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 64; const g = c.getContext('2d')!;
  PLATES.forEach((t, i) => { const x = i * 256; g.fillStyle = '#f4f2e8'; g.fillRect(x, 0, 256, 64); g.strokeStyle = '#1c1e26'; g.lineWidth = 5; g.strokeRect(x + 4, 4, 248, 56);
    g.fillStyle = '#2a3a8a'; g.fillRect(x + 6, 6, 26, 52); g.fillStyle = '#1c1e26'; g.font = '900 40px "Archivo Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x + 144, 34); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; });
const plateSlot = (i: number): Slot => [(i % 4) / 4, 0, (i % 4 + 1) / 4, 1];
const ensureExtra = () => { const M = MATS() as Record<string, THREE.Material>;
  if (!M.plate) M.plate = new THREE.MeshStandardMaterial({map: plateTex(), roughness: 0.35, metalness: 0.1});
  for (const k of ['blinkMov', 'blinkVan']) if (!M[k]) M[k] = new THREE.MeshBasicMaterial({color: new THREE.Color(0.3, 0.14, 0.02), toneMapped: false}); };

class Build {
  B = new Map<string, THREE.BufferGeometry[]>(); base = new THREE.Matrix4(); chunk = 40;
  add(k: string, g: THREE.BufferGeometry, col: string, p: P3, s: P3, r: P3 = [0, 0, 0], uv: UV = 'world', us = 1.5) {
    const c = g.index ? g.toNonIndexed() : g.clone();
    _m.compose(_p.set(p[0], p[1], p[2]), _q.setFromEuler(_e.set(r[0], r[1], r[2])), _s.set(s[0], s[1], s[2]));
    _mm.multiplyMatrices(this.base, _m); c.applyMatrix4(_mm);
    const n = c.attributes.position.count, P = c.attributes.position, N = c.attributes.normal, U = c.attributes.uv as THREE.BufferAttribute, cols = new Float32Array(n * 3);
    _c.copy(lookColor(col)); for (let i = 0; i < n; i++) cols.set([_c.r, _c.g, _c.b], i * 3);
    c.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    if (uv === 'world') for (let i = 0; i < n; i++) { const nx = Math.abs(N.getX(i)), ny = Math.abs(N.getY(i)), x = P.getX(i), y = P.getY(i), z = P.getZ(i);
      if (ny > 0.7) U.setXY(i, x / us, z / us); else if (nx > 0.7) U.setXY(i, z / us, y / us); else U.setXY(i, x / us, y / us); }
    else if (uv !== 'keep') for (let i = 0; i < n; i++) U.setXY(i, uv[0] + U.getX(i) * (uv[2] - uv[0]), uv[1] + U.getY(i) * (uv[3] - uv[1]));
    if (c.attributes.uv1) c.deleteAttribute('uv1');
    c.computeBoundingBox(); const bb = c.boundingBox!, cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2;
    const key = k + '@' + Math.floor(cx / this.chunk) + ',' + Math.floor(cz / this.chunk);
    if (!this.B.has(key)) this.B.set(key, []); this.B.get(key)!.push(c);
  }
  box(k: string, col: string, p: P3, s: P3, r?: P3, us?: number) { this.add(k, GEO.box, col, p, s, r, 'world', us); }
  quad(k: string, slot: Slot, p: P3, wh: [number, number], r?: P3) { this.add(k, GEO.plane, '#ffffff', p, [wh[0], wh[1], 1], r, slot); }
  meshes(noCast: string[]): THREE.Mesh[] {
    const M = MATS(), out: THREE.Mesh[] = [];
    for (const [key, list] of this.B) { const k = key.split('@')[0]; if (!M[k] || !list.length) continue;
      const mesh = new THREE.Mesh(mergeAll(list), M[k]); mesh.castShadow = !noCast.includes(k); mesh.receiveShadow = !NO_RECV.includes(k); out.push(mesh); }
    return out;
  }
}
function mergeAll(list: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const out = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', 'uv', 'color']) {
    const sz = k === 'uv' ? 2 : 3; let n = 0; for (const g of list) n += g.attributes.position.count;
    const arr = new Float32Array(n * sz); let o = 0;
    for (const g of list) { const a = g.attributes[k] as THREE.BufferAttribute | undefined, cnt = g.attributes.position.count; if (a) arr.set(a.array as Float32Array, o); o += cnt * sz; }
    out.setAttribute(k, new THREE.BufferAttribute(arr, sz));
  }
  out.computeBoundingSphere(); return out;
}

// ======================================= BUILDINGS =======================================
type Fr = (x0: number, x1: number, y0: number, y1: number, k?: string, c?: string, z0?: number, z1?: number) => void;
const RR = 0.24;
function building(B: Build, b: LY.Bldg) {
  const w = b.w, H = LY.bH(b), D = LY.DEPTH, hw = w / 2, wk = b.brick ? 'brick' : 'plaster', us = b.brick ? 1.2 : 2.5, gf = LY.GF_H, GL = K('shopGlass', '');
  const base = new THREE.Matrix4().makeTranslation(b.cx, 0, b.cz).multiply(new THREE.Matrix4().makeRotationY(b.ry));
  B.base = base;
  const fr: Fr = (x0, x1, y0, y1, k = wk, c = b.col, z0 = -RR, z1 = 0) => { if (x1 - x0 > 0.01 && y1 - y0 > 0.01) B.box(k, c, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], undefined, us); };
  B.box(wk, b.col, [0, H / 2, -(D + RR) / 2], [w, H, D - RR], undefined, us);
  fr(-hw, -hw + 0.4, 0, H); fr(hw - 0.4, hw, 0, H);
  const ix0 = -hw + 0.4, ix1 = hw - 0.4;
  if (b.shop) shopfront(B, b, ix0, ix1, fr); else homefront(B, b, ix0, ix1, fr);
  B.box('trim', b.trim, [0, gf + 0.05, (0.16 - RR) / 2], [w + 0.02, 0.2, RR + 0.16]);
  const n = Math.max(1, Math.floor((w - 0.8) / 1.75)), sp = (ix1 - ix0) / n, ww = Math.min(1.2, sp - 0.55), wh = 1.55;
  for (let k = 1; k < b.floors; k++) {
    const y0 = gf + (k - 1) * LY.FL_H, ya = y0 + 0.95, yb = ya + wh, y1 = y0 + LY.FL_H;
    fr(ix0, ix1, y0, ya); fr(ix0, ix1, yb, y1);
    let xe = ix0;
    for (let i = 0; i < n; i++) {
      const cx = ix0 + sp * (i + 0.5), x0 = cx - ww / 2, x1 = cx + ww / 2, z = -RR, slot = Math.floor(hash(b.id * 31.7 + k * 7.1 + i * 3.3) * 16);
      fr(xe, x0, ya, yb); xe = x1;
      B.quad('win', winSlot(slot), [cx, (ya + yb) / 2, z + 0.012], [ww, wh]);
      if (GL) B.quad(GL, [0, 0, 1, 1], [cx, (ya + yb) / 2, z + 0.024], [ww, wh]);
      for (const [px, py, sx, sy] of [[cx, yb - 0.03, ww, 0.06], [cx, ya + 0.03, ww, 0.06], [x0 + 0.03, (ya + yb) / 2, 0.06, wh], [x1 - 0.03, (ya + yb) / 2, 0.06, wh], [cx, (ya + yb) / 2, 0.05, wh], [cx, ya + wh * 0.68, ww, 0.05]])
        B.box('trim', b.frame, [px, py, z + 0.04], [sx, sy, 0.06]);
      B.box('trim', b.trim, [cx, ya - 0.04, (0.13 - RR) / 2], [ww + 0.26, 0.08, RR + 0.13]);
      B.box('trim', b.trim, [cx, yb + 0.08, 0.03], [ww + 0.3, 0.16, 0.1]);
      const hh = hash(b.id * 13.3 + k * 5.7 + i * 2.1);
      if (hh < 0.09) { B.box('metal', '#dcdee2', [cx + ww * 0.15, ya - 0.36, 0.24], [0.72, 0.46, 0.44]); B.box('dark', '#4a4e56', [cx + ww * 0.15, ya - 0.36, 0.465], [0.5, 0.32, 0.01]); }
      else if (hh < 0.24) { B.box('wood', '#6a4a36', [cx, ya + 0.02, 0.17], [ww, 0.18, 0.2]);
        for (let q = 0; q < 5; q++) B.add('leaf', GEO.sph, ['#e8c050', '#f2ece0', '#8f6aa8', '#5f8f4f', '#e88a3a'][(q + i) % 5], [cx - ww / 2 + 0.12 + (q * (ww - 0.24)) / 4, ya + 0.17, 0.17], [0.09, 0.09, 0.09]); }
    }
    fr(xe, ix1, ya, yb);
    if (k >= 2) B.box('trim', b.trim, [0, y0 + 0.02, (0.06 - RR) / 2], [w, 0.1, RR + 0.06]);
    if (b.balcony && k >= 2 && n >= 2) {
      const cx = ix0 + sp * (Math.floor(n / 2) + 0.5), bw = ww + 0.9;
      B.box('trim', b.trim, [cx, y0 + 0.02, 0.5], [bw, 0.12, 1.0]);
      B.box('dark', '#2a2e36', [cx, y0 + 1.02, 0.97], [bw, 0.05, 0.05]);
      for (const s of [-1, 1]) B.box('dark', '#2a2e36', [cx + (s * bw) / 2, y0 + 1.02, 0.5], [0.05, 0.05, 1.0]);
      for (let q = -bw / 2 + 0.07; q <= bw / 2; q += 0.15) B.box('dark', '#2a2e36', [cx + q, y0 + 0.55, 0.97], [0.025, 0.95, 0.025]);
      B.add('leaf', GEO.sph, '#5f8f4f', [cx - bw / 2 + 0.3, y0 + 0.4, 0.75], [0.25, 0.3, 0.25]); B.box('wood', '#a8683a', [cx - bw / 2 + 0.3, y0 + 0.22, 0.75], [0.3, 0.3, 0.3]);
    }
  }
  const top = gf + (b.floors - 1) * LY.FL_H;
  fr(ix0, ix1, top, H);
  B.box('trim', b.trim, [0, H - 0.5, (0.3 - RR) / 2], [w + 0.06, 0.24, RR + 0.3]);
  B.box('trim', b.trim, [0, H - 0.08, (0.08 - RR) / 2], [w + 0.02, 0.16, RR + 0.08]);
  B.add('metal', GEO.cyl, '#6a6e76', [hw - 0.14, H / 2, 0.07], [0.05, H - 0.4, 0.05]);
  if (b.tank) { const tx = hw * 0.35, tz = -D * 0.45;
    for (const [lx, lz] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) B.box('dark', '#3a3430', [tx + lx, H + 0.6, tz + lz], [0.12, 1.2, 0.12]);
    B.add('wood', GEO.cyl, '#8a6a4a', [tx, H + 2.0, tz], [1.1, 1.6, 1.1]); B.add('dark', GEO.cone, '#4a3a30', [tx, H + 3.05, tz], [1.2, 0.5, 1.2]); }
  else B.box('metal', '#c8ccd2', [-hw * 0.3, H + 0.5, -D * 0.35], [1.4, 1.0, 1.0]);
  if (hash(b.id * 9.9) > 0.55) B.add('metal', GEO.cyl, '#8a8e96', [hw * 0.6, H + 1.5, -D * 0.6], [0.04, 3, 0.04]);
  if (b.bill >= 0 && w > 5) { for (const s of [-1, 1]) B.box('dark', '#2a2e36', [s * 1.6, H + 1.4, -1.5], [0.14, 2.8, 0.14]);
    B.box('dark', '#2a2e36', [0, H + 3.4, -1.56], [4.0, 4.0, 0.1]); B.quad('shop', posterSlot(b.bill), [0, H + 3.4, -1.5], [3.8, 3.8]); }
  if (b.sideWin) { const ls = b.sideWin * (Math.abs(b.ry) < 0.1 ? 1 : -1);
    sideWall(B, base.clone().multiply(new THREE.Matrix4().makeTranslation(ls * hw, 0, -(D + RR) / 2)).multiply(new THREE.Matrix4().makeRotationY((ls * PI) / 2)), D - RR, b); }
}
function shopfront(B: Build, b: LY.Bldg, ix0: number, ix1: number, fr: Fr) {
  const gf = LY.GF_H, dw = 1.0, dx = b.door * ((ix1 - ix0) / 2 - 0.9), z = -RR, GL = K('shopGlass', '');
  fr(ix0, ix1, 3.05, gf, 'trim', b.fascia);
  fr(ix0, dx - dw / 2 - 0.08, 0, 0.9, 'trim', b.fascia); fr(dx + dw / 2 + 0.08, ix1, 0, 0.9, 'trim', b.fascia);
  B.quad('shop', shopSlot(b.sign % 8), [(ix0 + ix1) / 2, 1.97, z + 0.012], [ix1 - ix0, 2.16]);
  if (GL) B.quad(GL, [0, 0, 1, 1], [(ix0 + ix1) / 2, 1.97, z + 0.03], [ix1 - ix0, 2.16]);
  B.box('door', '#24323e', [dx, 1.05, z + 0.035], [dw, 2.1, 0.05]);
  B.box('metal', '#c9cdd3', [dx + b.door * dw * 0.3, 1.05, z + 0.08], [0.04, 0.55, 0.04]);
  B.box('dark', '#2a2c32', [dx, 2.14, z + 0.05], [dw + 0.16, 0.08, 0.1]);
  for (const s of [-1, 1]) B.box('dark', '#2a2c32', [dx + s * (dw / 2 + 0.04), 1.1, z + 0.05], [0.08, 2.2, 0.1]);
  const nm = Math.max(1, Math.round((ix1 - ix0) / 1.7));
  for (let i = 1; i < nm; i++) { const x = ix0 + ((ix1 - ix0) * i) / nm; if (Math.abs(x - dx) < dw / 2 + 0.25) continue; B.box('dark', '#2a2c32', [x, 1.97, z + 0.045], [0.06, 2.16, 0.06]); }
  B.box('dark', '#2a2c32', [(ix0 + ix1) / 2, 2.62, z + 0.045], [ix1 - ix0, 0.06, 0.06]);
  B.box('trim', b.trim, [(ix0 + ix1) / 2, 0.92, (0.1 - RR) / 2], [ix1 - ix0, 0.05, RR + 0.1]);
  const sw = Math.min(ix1 - ix0 - 0.4, 3.6);
  B.box('dark', '#2a2c32', [0, (3.05 + gf) / 2, 0.0], [sw + 0.08, sw / 4.4 + 0.08, 0.06]);
  B.quad('sign', signSlot(b.sign), [0, (3.05 + gf) / 2, 0.032], [sw, sw / 4.4]);
  for (const s of [-1, 1]) { B.box('dark', '#2a2c32', [s * (sw / 2 + 0.25), gf - 0.2, 0.18], [0.04, 0.04, 0.36]); B.box('bulb', '#ffffff', [s * (sw / 2 + 0.25), gf - 0.28, 0.34], [0.12, 0.08, 0.12]); }
  if (b.awn >= 0) { const aw = ix1 - ix0 - 0.2, d = 1.35, dy = 0.55, L = Math.hypot(d, dy), ang = Math.atan2(dy, d);
    B.quad('awn', awnSlot(b.awn, false), [0, 3.12 - dy / 2, d / 2], [aw, L], [-PI / 2 + ang, 0, 0]);
    B.quad('awn', awnSlot(b.awn, true), [0, 3.12 - dy - 0.14, d], [aw, 0.28]);
    for (const s of [-1, 1]) B.box('metal', '#3a3e46', [(s * aw) / 2, 3.12 - dy / 2, d / 2], [0.03, 0.03, L], [ang, 0, 0]); }
}
function homefront(B: Build, b: LY.Bldg, ix0: number, ix1: number, fr: Fr) {
  const dx = b.door * ((ix1 - ix0) / 2 - 1.0), GL = K('shopGlass', '');
  fr(ix0, ix1, 0, LY.GF_H);
  B.box('door', '#2f4a44', [dx, 1.05, 0.03], [0.95, 2.1, 0.06]); B.box('metal', '#d8b860', [dx + 0.32, 1.0, 0.08], [0.06, 0.06, 0.04]);
  B.box('trim', b.trim, [dx, 2.3, 0.15], [1.4, 0.12, 0.3]); B.box('trim', '#cfc9bd', [dx, 0.08, 0.35], [1.5, 0.16, 0.7]);
  for (const x of [-dx * 0.2 - b.door * 1.2, -dx * 0.2 - b.door * 2.7]) { if (x < ix0 + 0.7 || x > ix1 - 0.7) continue;
    B.quad('win', winSlot(Math.floor(hash(b.id + x) * 16)), [x, 1.65, 0.012], [1.1, 1.5]);
    if (GL) B.quad(GL, [0, 0, 1, 1], [x, 1.65, 0.024], [1.1, 1.5]);
    for (const [px, py, sx, sy] of [[x, 2.42, 1.26, 0.08], [x, 0.88, 1.32, 0.08], [x - 0.59, 1.65, 0.08, 1.5], [x + 0.59, 1.65, 0.08, 1.5], [x, 1.65, 0.05, 1.5]]) B.box('trim', b.frame, [px, py, 0.04], [sx, sy, 0.08]); }
}
function sideWall(B: Build, base: THREE.Matrix4, w: number, b: LY.Bldg) {
  B.base = base; const n = Math.max(1, Math.floor((w - 1) / 2.2)), sp = (w - 1) / n, ww = 1.0, wh = 1.5;
  for (let k = 1; k < b.floors; k++) { const ya = LY.GF_H + (k - 1) * LY.FL_H + 0.95;
    for (let i = 0; i < n; i++) { const cx = -w / 2 + 0.5 + sp * (i + 0.5);
      B.quad('win', winSlot(Math.floor(hash(b.id * 17.1 + k * 3.3 + i * 5.9) * 16)), [cx, ya + wh / 2, 0.012], [ww, wh]);
      for (const [px, py, sx, sy] of [[cx, ya + wh + 0.05, ww + 0.16, 0.1], [cx, ya - 0.05, ww + 0.2, 0.1], [cx - ww / 2 - 0.04, ya + wh / 2, 0.08, wh], [cx + ww / 2 + 0.04, ya + wh / 2, 0.08, wh], [cx, ya + wh / 2, 0.05, wh]])
        B.box('trim', b.frame, [px, py, 0.04], [sx, sy, 0.08]); } }
  B.box('dark', '#2a2e36', [0, 2.3, 0.01], [3.7, 3.7, 0.02]); B.quad('shop', posterSlot(b.id % 8), [0, 2.3, 0.024], [3.4, 3.4]);
}
function tower(B: Build, t: LY.Tower) {
  B.base = new THREE.Matrix4();
  B.box('tower', t.col, [t.cx, t.h / 2, t.cz], [t.w, t.h, t.d], undefined, TOWER_TILE);
  B.box('trim', '#8a8e96', [t.cx, t.h + 0.4, t.cz], [t.w - 1, 0.8, t.d - 1]);
  B.box('metal', '#b8bcc4', [t.cx + t.w * 0.2, t.h + 1.3, t.cz], [2.4, 1.0, 2.0]);
  if (t.h > 40) B.add('metal', GEO.cyl, '#9a9ea6', [t.cx - t.w * 0.2, t.h + 4, t.cz], [0.12, 8, 0.12]);
}

// ======================================= GROUND + MARKINGS =======================================
function ground(B: Build) {
  B.base = new THREE.Matrix4();
  const X = LY.WORLD_X, [c0, c1] = LY.CROSS;
  const slab = (k: string, col: string, x0: number, x1: number, z0: number, z1: number, top: number, us = 1.2) => B.box(k, col, [(x0 + x1) / 2, top - 0.2, (z0 + z1) / 2], [x1 - x0, 0.4, z1 - z0], undefined, us);
  slab('pave', '#ffffff', -X, c0, -X, LY.CURB_N, 0); slab('pave', '#ffffff', c1, X, -X, LY.CURB_N, 0);
  slab('pave', '#ffffff', -X, c0, LY.CURB_F, X, 0); slab('pave', '#ffffff', c1, X, LY.CURB_F, X, 0);
  slab('pave', '#ece7dd', c0, c1, LY.NEAR_F, LY.CURB_N, 0); slab('pave', '#ece7dd', c0, c1, LY.CURB_F, LY.FAR_F, 0);
  slab('road', '#ffffff', -X, X, LY.CURB_N, LY.CURB_F, LY.ROAD_Y, 6);
  slab('road', '#ffffff', c0, c1, -X, LY.NEAR_F, LY.ROAD_Y, 6); slab('road', '#ffffff', c0, c1, LY.FAR_F, X, LY.ROAD_Y, 6);
  const kerb = (x0: number, x1: number, z0: number, z1: number) => B.box('trim', '#c9c5bc', [(x0 + x1) / 2, -0.18, (z0 + z1) / 2], [x1 - x0, 0.37, z1 - z0]);
  kerb(-X, X, LY.CURB_N - 0.18, LY.CURB_N); kerb(-X, X, LY.CURB_F, LY.CURB_F + 0.18);
  kerb(c0 - 0.18, c0, -X, LY.NEAR_F); kerb(c1, c1 + 0.18, -X, LY.NEAR_F); kerb(c0 - 0.18, c0, LY.FAR_F, X); kerb(c1, c1 + 0.18, LY.FAR_F, X);
  kerb(c0, c1, LY.NEAR_F, LY.NEAR_F + 0.18); kerb(c0, c1, LY.FAR_F - 0.18, LY.FAR_F);
  B.box('ground', '#a8a194', [0, -0.47, 0], [1400, 0.2, 1400]);
}
function markings(B: Build) {
  B.base = new THREE.Matrix4();
  const y = LY.ROAD_Y + 0.006, X = LY.WORLD_X, [c0, c1] = LY.CROSS;
  const L = (x: number, z: number, sx: number, sz: number, yy = y) => B.box('line', '#ecebe4', [x, yy, z], [sx, 0.012, sz]);
  const inX = (x: number) => x > 18.6 && x < c1 + 0.5;
  for (let x = -X; x < X; x += 6) if (!inX(x) && !inX(x + 3)) L(x + 1.5, 16, 3, 0.14);
  for (const z of [12.3, 19.7]) { L((-X + 18.6) / 2, z, X + 18.6, 0.1); L((c1 + 0.5 + X) / 2, z, X - c1 - 0.5, 0.1); }
  for (let k = 0; k < 12; k++) L(20.1, 10.55 + k * 0.95, 2.6, 0.48);
  for (let k = 0; k < 12; k++) { const x = c0 + 0.5 + k * 0.95; L(x, 6.4, 0.48, 3.4, 0.006); L(x, 25.25, 0.48, 3.4, 0.006); }
  for (const [x, z] of [[-6, 13.6], [9, 18.4], [-30, 15.2], [52, 16.8], [30, -14]]) B.add('metal', GEO.disc, '#4a4c52', [x, LY.ROAD_Y + 0.008, z], [0.42, 0.42, 1], [-PI / 2, 0, 0]);
}

// ======================================= STREET FURNITURE =======================================
function lampPost(B: Build, p: V3) {
  const [x, , z] = p, Y = LY.LAMP_HEAD_Y, ink = '#262a32', toRoad = Math.sign(16 - z);
  B.add('dark', GEO.cyl, ink, [x, 0.25, z], [0.17, 0.5, 0.17]); B.add('dark', GEO.taper, ink, [x, 0.5 + (Y - 0.75) / 2, z], [0.075, Y - 0.75, 0.075]);
  B.add('dark', GEO.cyl, ink, [x, Y - 0.25, z], [0.11, 0.06, 0.11]); B.box('bulb', '#ffffff', [x, Y, z], [0.3, 0.42, 0.3]);
  for (const [dx, dz] of [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]]) B.box('dark', ink, [x + dx, Y, z + dz], [0.035, 0.44, 0.035]);
  B.add('dark', GEO.cone, ink, [x, Y + 0.33, z], [0.3, 0.24, 0.3]); B.add('dark', GEO.sph, ink, [x, Y + 0.5, z], [0.05, 0.05, 0.05]);
  B.quad('pool', [0, 0, 1, 1], [x, 0.016, z - toRoad * 0.6], [8, 5.4], [-PI / 2, 0, 0]);
  B.quad('pool', [0, 0, 1, 1], [x, LY.ROAD_Y + 0.016, z + toRoad * 3.4], [9, 4.6], [-PI / 2, 0, 0]);
}
/** street tree: bark trunk + branches + twigs, ~130 leaf-cluster cards (own 0..1 uv -> the leaf picture shows) on a hollow crown */
function tree(B: Build, p: V3, i: number) {
  const [x, , z] = p, r = R(300 + i * 31), s = 0.9 + 0.25 * r(), cy = 5.0 * s, BK = K('bark', 'wood');
  B.box('trim', '#bdb6aa', [x, 0.12, z], [1.3, 0.24, 1.3]); B.box('dark', '#3a2e26', [x, 0.245, z], [1.1, 0.02, 1.1]);
  B.add(BK, GEO.taper, '#5a4636', [x, 1.75 * s, z], [0.2, 3.5 * s, 0.2], [0.03, 0, -0.02]);
  for (let k = 0; k < 5; k++) { const a = k * 1.26 + r(), L = (1.5 + r() * 0.7) * s, tilt = 0.6 + r() * 0.35, y0 = (3.0 + r() * 0.6) * s;
    const bx = x + Math.cos(a) * Math.sin(tilt) * L * 0.5, bz = z + Math.sin(a) * Math.sin(tilt) * L * 0.5, by = y0 + Math.cos(tilt) * L * 0.5;
    B.add(BK, GEO.taper, '#5a4636', [bx, by, bz], [0.06, L, 0.06], [Math.sin(a) * tilt, 0, -Math.cos(a) * tilt]);
    for (let t = 0; t < 3; t++) { const a2 = a + (t - 1) * 0.7, L2 = 0.75 * s;
      B.add(BK, GEO.cyl, '#5a4636', [bx + Math.cos(a2) * 0.45 * s, by + 0.45 * s, bz + Math.sin(a2) * 0.45 * s], [0.022, L2, 0.022], [Math.sin(a2) * 0.9, 0, -Math.cos(a2) * 0.9]); } }
  const LC = ['#ffffff', '#e4eed2', '#cfe0bb', '#f2f5e0', '#d8e6b0', '#b8cfa0'];
  for (let k = 0; k < 140; k++) {
    const a = r() * PI * 2, el = Math.asin(Math.min(1, r() * 1.7 - 0.65)), u = 0.55 + 0.45 * Math.sqrt(r());
    const px = x + Math.cos(a) * Math.cos(el) * 2.5 * s * u, py = cy + Math.sin(el) * 2.0 * s * u, pz = z + Math.sin(a) * Math.cos(el) * 2.5 * s * u;
    B.add('leafCard', GEO.plane, LC[k % 6], [px, py, pz], [1.1 * s, 1.1 * s, 1], [r() * PI, r() * PI, r() * PI], 'keep');
  }
}
function bench(B: Build, p: V3) {
  const [bx, , bz] = p, S = LY.SEAT, wood = '#b0773e', iron = '#262c34';
  for (let i = 0; i < 4; i++) { const z0 = S.z0 + (i * (S.z1 - S.z0)) / 4 + 0.01, z1 = S.z0 + ((i + 1) * (S.z1 - S.z0)) / 4 - 0.01; B.box('wood', wood, [bx, S.top - S.th / 2, bz + (z0 + z1) / 2], [2 * S.hw, S.th, z1 - z0]); }
  for (let i = 0; i < 2; i++) B.box('wood', wood, [bx, S.top + 0.12 + i * 0.13, bz + S.z0 - 0.035], [2 * S.hw, 0.09, 0.035]);
  for (const sx of [-1, 1]) { const x = bx + sx * (S.hw - 0.12);
    B.box('dark', iron, [x, (S.top - S.th) / 2, bz + S.z1 - 0.06], [0.06, S.top - S.th, 0.06]); B.box('dark', iron, [x, (S.top - S.th) / 2, bz + S.z0 + 0.04], [0.06, S.top - S.th, 0.06]);
    B.box('dark', iron, [x, S.top - S.th - 0.03, bz], [0.06, 0.06, S.z1 - S.z0]);
    B.box('dark', iron, [x, (S.top + S.back) / 2 - 0.02, bz + S.z0 - 0.06], [0.06, S.back - S.top + 0.04, 0.05]); }
}
function furniture(B: Build) {
  B.base = new THREE.Matrix4();
  for (const l of LY.LAMPS) lampPost(B, l);
  LY.TREES.forEach((t, i) => tree(B, t, i));
  bench(B, LY.BENCH); bench(B, LY.BENCH2);
  const S = LY.SHELTER, H = 2.5, mx = (S.x0 + S.x1) / 2, mz = (S.z0 + S.z1) / 2;
  for (const [x, z] of [[S.x0, S.z0], [S.x1, S.z0], [S.x0, S.z1], [S.x1, S.z1]]) B.box('metal', '#4a525c', [x, H / 2, z], [0.08, H, 0.08]);
  B.box('metal', '#4a525c', [mx, H + 0.06, mz + 0.1], [S.x1 - S.x0 + 0.4, 0.1, S.z1 - S.z0 + 0.5]); B.box('trim', '#e8ecef', [mx, H + 0.13, mz + 0.1], [S.x1 - S.x0 + 0.36, 0.04, S.z1 - S.z0 + 0.46]);
  B.box('glassClear', '#ffffff', [mx, 1.35, S.z0 + 0.03], [S.x1 - S.x0 - 0.1, 2.0, 0.02]); B.box('glassClear', '#ffffff', [S.x0 + 0.03, 1.35, mz], [0.02, 2.0, S.z1 - S.z0 - 0.1]);
  B.box('dark', '#2a2e36', [S.x1, 1.3, mz], [0.16, 1.9, 1.3]);
  B.quad('shop', posterSlot(1), [S.x1 + 0.085, 1.4, mz], [1.15, 1.15], [0, PI / 2, 0]); B.quad('shop', posterSlot(5), [S.x1 - 0.085, 1.4, mz], [1.15, 1.15], [0, -PI / 2, 0]);
  B.box('wood', '#8a6a4a', [mx, 0.46, S.z0 + 0.28], [S.x1 - S.x0 - 0.4, 0.05, 0.36]); for (const s of [-1, 1]) B.box('dark', '#2a2e36', [mx + s * 1.4, 0.22, S.z0 + 0.28], [0.05, 0.44, 0.3]);
  B.add('metal', GEO.cyl, '#8a929c', [S.x0 - 0.6, 1.4, S.z1], [0.04, 2.8, 0.04]); B.quad('shop', posterSlot(1), [S.x0 - 0.6, 2.75, S.z1 + 0.03], [0.6, 0.6]);
  for (const p of LY.BINS) { B.add('gloss', GEO.cyl, '#3f6a5a', [p[0], 0.5, p[2]], [0.24, 1.0, 0.24]); B.add('dark', GEO.cyl, '#2a3a34', [p[0], 1.03, p[2]], [0.26, 0.06, 0.26]); }
  for (const p of LY.HYDRANTS) { B.add('gloss', GEO.taper, '#d8a22a', [p[0], 0.3, p[2]], [0.13, 0.56, 0.13]); B.add('gloss', GEO.sph, '#d8a22a', [p[0], 0.6, p[2]], [0.1, 0.11, 0.1]);
    B.box('gloss', '#d8a22a', [p[0], 0.38, p[2]], [0.32, 0.07, 0.07]); B.add('dark', GEO.cyl, '#2e2a33', [p[0], 0.04, p[2]], [0.15, 0.08, 0.15]); }
  { const {x, z} = LY.BIKES; for (const dx of [-0.5, 0, 0.5]) { for (const s of [-1, 1]) B.add('metal', GEO.cyl, '#8a929c', [x + dx, 0.42, z + s * 0.3], [0.025, 0.84, 0.025]); B.add('metal', GEO.cyl, '#8a929c', [x + dx, 0.84, z], [0.025, 0.6, 0.025], [PI / 2, 0, 0]); }
    for (const [bxo, col] of [[-0.25, '#2f6f73'], [0.32, '#e8c050']] as [number, string][]) { const bxp = x + bxo; for (const s of [-1, 1]) B.add('dark', GEO.torus, '#1c1e22', [bxp, 0.33, z + s * 0.52], [0.31, 0.31, 0.31], [0, PI / 2, 0]);
      B.add('gloss', GEO.cyl, col, [bxp, 0.55, z], [0.022, 1.0, 0.022], [PI / 2 - 0.35, 0, 0]); B.add('gloss', GEO.cyl, col, [bxp, 0.55, z + 0.25], [0.022, 0.5, 0.022], [0.3, 0, 0]);
      B.box('dark', '#26282e', [bxp, 0.86, z - 0.3], [0.1, 0.05, 0.22]); B.add('dark', GEO.cyl, '#26282e', [bxp, 0.95, z + 0.4], [0.02, 0.5, 0.02], [0, 0, PI / 2]); } }
  LY.NEWS.forEach((p, i) => { B.box('gloss', i ? '#2a5f9a' : '#e8c050', [p[0], 0.55, p[2]], [0.46, 1.1, 0.42]); B.box('carGlass', '#26323e', [p[0], 0.78, p[2] + 0.215], [0.34, 0.3, 0.01]); });
  for (const p of LY.CAFE) { const [x, , z] = p;
    B.add('wood', GEO.cyl, '#f2ece0', [x, 0.74, z], [0.38, 0.04, 0.38]); B.add('dark', GEO.cyl, '#2a2e36', [x, 0.37, z], [0.03, 0.74, 0.03]); B.add('dark', GEO.cyl, '#2a2e36', [x, 0.02, z], [0.22, 0.04, 0.22]);
    for (const s of [-1, 1]) { const cx = x + s * 0.62; B.box('wood', '#8a5a3a', [cx, 0.45, z], [0.4, 0.04, 0.4]); B.box('wood', '#8a5a3a', [cx + s * 0.18, 0.7, z], [0.04, 0.46, 0.4]);
      for (const [lx, lz] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) B.box('dark', '#2a2e36', [cx + lx, 0.22, z + lz], [0.03, 0.44, 0.03]); }
    B.add('metal', GEO.cyl, '#d8dce2', [x, 1.5, z], [0.025, 2.0, 0.025]); B.add('gloss', GEO.cone, '#2f6f73', [x, 2.55, z], [1.25, 0.45, 1.25]); B.add('trim', GEO.cyl, '#f2ece0', [x, 2.34, z], [1.25, 0.06, 1.25]); }
  for (const p of LY.BOLLARDS) { B.add('dark', GEO.cyl, '#2a2e36', [p[0], 0.45, p[2]], [0.1, 0.9, 0.1]); B.add('trim', GEO.cyl, '#f2ece0', [p[0], 0.72, p[2]], [0.105, 0.08, 0.105]); }
  for (const p of LY.TLIGHTS) { const [x, , z] = p, s = z < 16 ? 1 : -1;
    B.add('dark', GEO.cyl, '#2a2e36', [x, 1.7, z], [0.07, 3.4, 0.07]); B.box('gloss', '#2a2e36', [x, 3.05, z + s * 0.12], [0.34, 0.98, 0.24]);
    for (const dy of [0.3, 0, -0.3]) B.box('dark', '#1c1e22', [x, 3.05 + dy + 0.13, z + s * 0.29], [0.3, 0.035, 0.12]);
    B.box('gloss', '#2a2e36', [x, 1.3, z - s * 0.12], [0.22, 0.4, 0.16]); }
  LY.PLANTERS.forEach((p, i) => { const r = R(900 + i); B.box('trim', '#cfc8bb', [p[0], 0.25, p[2]], [0.9, 0.5, 0.9]); B.box('dark', '#3a2e26', [p[0], 0.505, p[2]], [0.8, 0.01, 0.8]);
    for (let k = 0; k < 14; k++) B.add('leafCard', GEO.plane, ['#ffffff', '#dfeccc', '#cfe0bb'][k % 3], [p[0] + (r() - 0.5) * 0.6, 0.7 + r() * 0.3, p[2] + (r() - 0.5) * 0.6], [0.55, 0.55, 1], [r() * PI, r() * PI, r() * PI], 'keep');
    for (let k = 0; k < 7; k++) B.add('leaf', GEO.sph, ['#e8c050', '#f2ece0', '#8f6aa8', '#e88a3a'][k % 4], [p[0] + (r() - 0.5) * 0.6, 0.86 + r() * 0.16, p[2] + (r() - 0.5) * 0.6], [0.045, 0.045, 0.045]); });
}

// ======================================= VEHICLES (real dimensions, metres) =======================================
type Kind = 'hatch' | 'sedan' | 'suv' | 'van';
type CarT = {L: number; W: number; H: number; wb: number; r: number; bot: number; belt: number; up: P2[]; ws: [P2, P2]; rw: [P2, P2]; head: number; tail: number; plF: number; plR: number; doors4: boolean; tumble?: number; tuck?: number};
const CARS: Record<Kind, CarT> = {
  hatch: {L: 4.1, W: 1.75, H: 1.45, wb: 2.55, r: 0.31, bot: 0.2, belt: 0.95, head: 0.74, tail: 0.96, plF: 0.46, plR: 0.62, doors4: true,
    up: [[2.05, 0.4], [2.07, 0.68], [1.93, 0.82], [1.02, 0.95], [0.18, 1.42], [-1.36, 1.43], [-1.86, 1.2], [-2.03, 0.98], [-2.05, 0.4]], ws: [[1.02, 0.95], [0.18, 1.42]], rw: [[-1.36, 1.43], [-1.86, 1.2]]},
  sedan: {L: 4.6, W: 1.8, H: 1.43, wb: 2.7, r: 0.32, bot: 0.2, belt: 0.95, head: 0.72, tail: 0.86, plF: 0.45, plR: 0.66, doors4: true,
    up: [[2.3, 0.4], [2.32, 0.66], [2.15, 0.82], [1.25, 0.93], [0.3, 1.41], [-0.75, 1.43], [-1.55, 1.05], [-2.2, 1.0], [-2.3, 0.86], [-2.3, 0.4]], ws: [[1.25, 0.93], [0.3, 1.41]], rw: [[-0.75, 1.43], [-1.55, 1.05]]},
  suv: {L: 4.6, W: 1.85, H: 1.7, wb: 2.69, r: 0.35, bot: 0.32, belt: 1.12, head: 0.92, tail: 1.08, plF: 0.56, plR: 0.78, doors4: true,
    up: [[2.3, 0.5], [2.32, 0.84], [2.18, 1.0], [1.25, 1.12], [0.45, 1.66], [-1.85, 1.68], [-2.25, 1.5], [-2.3, 1.15], [-2.3, 0.5]], ws: [[1.25, 1.12], [0.45, 1.66]], rw: [[-1.85, 1.68], [-2.27, 1.22]]},
  van: {L: 5.9, W: 2.0, H: 2.5, wb: 3.66, r: 0.36, bot: 0.3, belt: 1.22, head: 0.98, tail: 1.05, plF: 0.6, plR: 0.62, doors4: false, tumble: 0.04, tuck: 0.03,
    up: [[2.95, 0.5], [2.97, 0.92], [2.78, 1.16], [2.2, 1.3], [1.45, 2.22], [1.0, 2.46], [-2.85, 2.49], [-2.95, 2.3], [-2.95, 0.5]], ws: [[2.2, 1.3], [1.45, 2.22]], rw: [[0.95, 2.4], [0.8, 1.26]]},
};
const BEV = 0.06;
function surfX(up: P2[], y: number, side: 1 | -1): number {
  const half = side > 0 ? up.slice(0, Math.ceil(up.length / 2) + 1) : up.slice(Math.floor(up.length / 2) - 1).reverse();
  for (let i = 0; i < half.length - 1; i++) { const a = half[i], b = half[i + 1]; if ((y - a[1]) * (y - b[1]) <= 0 && a[1] !== b[1]) return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + side * BEV; }
  return half[0][0] + side * BEV;
}
const fillet = (pts: P2[], rad: number, seg = 8): P2[] => {
  const out: P2[] = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1], b = pts[i], c = pts[i + 1], la = Math.hypot(b[0] - a[0], b[1] - a[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.min(rad, la / 2.2, lc / 2.2);
    const p0: P2 = [b[0] + ((a[0] - b[0]) / la) * k, b[1] + ((a[1] - b[1]) / la) * k], p2: P2 = [b[0] + ((c[0] - b[0]) / lc) * k, b[1] + ((c[1] - b[1]) / lc) * k];
    for (let s = 0; s <= seg; s++) { const u = s / seg, v = 1 - u; out.push([v * v * p0[0] + 2 * v * u * b[0] + u * u * p2[0], v * v * p0[1] + 2 * v * u * b[1] + u * u * p2[1]]); }
  }
  out.push(pts[pts.length - 1]); return out;
};
/** v12: the REAL outer surface x at height y (front: side 1, rear: side -1) of the body as it is built (fillet 0.22 + extrude bevel).
 *  surfX read the un-filleted polyline, so lamps/plates sat off the rounded nose and tail (the "floating tail-light slab"). */
const SURF_CACHE = new Map<P2[], P2[]>();
function surfF(up: P2[], y: number, side: 1 | -1): number {
  let f = SURF_CACHE.get(up); if (!f) { f = fillet(up, 0.22); SURF_CACHE.set(up, f); }
  let best = side > 0 ? -1e9 : 1e9;
  for (let i = 0; i < f.length - 1; i++) { const a = f[i], b = f[i + 1];
    if ((y - a[1]) * (y - b[1]) <= 0 && a[1] !== b[1]) { const x = a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]); best = side > 0 ? Math.max(best, x) : Math.min(best, x); } }
  return Math.abs(best) > 1e8 ? surfX(up, y, side) : best + side * BEV;
}
function profile(t: {L: number; wb: number; r: number; bot: number; up: P2[]}, upR = 0.22): P2[] {
  const ar = t.r + 0.07, pts: P2[] = [[-t.L / 2 + 0.12, t.bot]];
  for (const cx of [-t.wb / 2, t.wb / 2]) { pts.push([cx - ar, t.bot]); for (let s = 0; s <= 14; s++) { const a = PI - (s / 14) * PI; pts.push([cx + ar * Math.cos(a), t.r + ar * Math.sin(a)]); } pts.push([cx + ar, t.bot]); }
  pts.push([t.L / 2 - 0.12, t.bot]);
  return [...pts, ...fillet(t.up, upR)];
}
/** extrude, then: cabin narrower above the belt (tumblehome), lower body tucked towards the sill (rounded section), nose / tail
 *  tapered in plan; smooth creased normals */
function lofted(pts: P2[], W: number, bevel: number, belt: number, top: number, L: number, tumble = 0.13, tuck = 0, bot = 0): THREE.BufferGeometry {
  const sh = new THREE.Shape(); sh.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]); sh.closePath();
  const depth = Math.max(0.02, W - 2 * bevel);
  let g: THREE.BufferGeometry = new THREE.ExtrudeGeometry(sh, {depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 10});
  g.translate(0, 0, -depth / 2);
  const P = g.attributes.position as THREE.BufferAttribute, ym = (bot + belt) / 2;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i); let k = 1;
    if (y > belt) k *= 1 - tumble * Math.min(1, (y - belt) / Math.max(0.1, top - belt));
    if (tuck > 0 && y < ym) k *= 1 - tuck * Math.min(1, (ym - y) / Math.max(0.05, ym - bot)) ** 2;
    const ax = Math.abs(x) / (L / 2); if (ax > 0.8) k *= 1 - 0.08 * ((ax - 0.8) / 0.2) ** 2;
    P.setZ(i, P.getZ(i) * k); }
  g = toCreasedNormals(g, 0.6);
  return g;
}
const cabinK = (t: CarT, y: number) => 1 - (t.tumble ?? 0.13) * Math.max(0, Math.min(1, (y - t.belt) / (t.H - t.belt)));
const CAR_GEO = memo(() => {
  const o: Record<string, {body: THREE.BufferGeometry; glass: THREE.BufferGeometry; arch: THREE.BufferGeometry}> = {};
  for (const [name, t] of Object.entries(CARS)) {
    const along = (seg: [P2, P2], y: number): P2 => { const [a, b] = seg, u = (y - a[1]) / (b[1] - a[1]); return [a[0] + (b[0] - a[0]) * u, y]; };
    const top = t.H - 0.075, gp: P2[] = [t.ws[0], along(t.ws, top), along(t.rw, top), t.rw[1]], cx = gp.reduce((s, q) => s + q[0], 0) / 4, cy = gp.reduce((s, q) => s + q[1], 0) / 4;
    const gOut = gp.map(([x, y]): P2 => { const dx = x - cx, dy = y - cy, n = Math.hypot(dx, dy) || 1; return [x + (dx / n) * 0.018, y + (dy / n) * 0.018]; });
    o[name] = {body: lofted(profile(t), t.W, BEV, t.belt, t.H, t.L, t.tumble, t.tuck ?? 0.08, t.bot), glass: lofted(fillet([...gOut, gOut[0]], 0.06), t.W + 0.02, 0, t.belt - 0.02, t.H, t.L, t.tumble),
      arch: new THREE.CylinderGeometry(t.r + 0.065, t.r + 0.065, t.W - 0.2, 20, 1, true, Math.PI / 2, Math.PI)};
  }
  return o;
});
const carKind = (i: number): Kind => (['hatch', 'sedan', 'suv', 'sedan', 'hatch'] as const)[((i % 5) + 5) % 5];
function wheel(B: Build, x: number, r: number, zc: number, TY: string) {
  const sg = Math.sign(zc);
  B.add(TY, GEO.tyre, '#1a1b1f', [x, r, zc], [r, 0.21, r], [PI / 2, 0, 0], 'keep');
  B.add('dark', GEO.rim, '#3a3e46', [x, r, zc + sg * 0.07], [r * 0.52, 0.02, r * 0.52], [PI / 2, 0, 0]);
  B.add('metal', GEO.rim, '#c2c6cc', [x, r, zc + sg * 0.1], [r * 0.68, 0.02, r * 0.68], [PI / 2, 0, 0]);
  B.add('dark', GEO.cyl, '#2a2e36', [x, r, zc + sg * 0.112], [r * 0.18, 0.012, r * 0.18], [PI / 2, 0, 0]);
  for (let s = 0; s < 5; s++) { const a = (s / 5) * PI * 2 + 0.3; B.box('metal', '#dadde2', [x + Math.cos(a) * r * 0.36, r + Math.sin(a) * r * 0.36, zc + sg * 0.114], [r * 0.6, r * 0.13, 0.012], [0, 0, a]); }
}
function carInto(B: Build, p: V3, ry: number, col: string, dyn: boolean, kind: Kind, idx: number, taxi = false, blink: string | null = null) {
  B.base = new THREE.Matrix4().makeTranslation(p[0], p[1], p[2]).multiply(new THREE.Matrix4().makeRotationY(ry));
  const t = CARS[kind], G = CAR_GEO()[kind], head = dyn ? 'headDyn' : 'headOff', tail = dyn ? 'tailDyn' : 'tailOff', TY = K('tyre', 'dark'), hw = t.W / 2, F = t.L / 2 + BEV;
  const fH = surfF(t.up, t.head, 1), rT = surfF(t.up, t.tail, -1), fP = surfF(t.up, t.plF, 1), rP = surfF(t.up, t.plR, -1);
  B.add('gloss', G.body, col, [0, 0, 0], [1, 1, 1], [0, 0, 0], 'world', 1);
  B.add('carGlass', G.glass, '#0b1016', [0, 0, 0], [1, 1, 1], [0, 0, 0], 'world', 1);
  const wsA = Math.atan2(t.ws[1][1] - t.ws[0][1], t.ws[1][0] - t.ws[0][0]);
  // v13: windscreen + rear window as their own panes ON the body. The cabin glass slab sat 1.8 cm out from the polyline but the
  // extrude bevel pushes the body 6 cm out, so the front and rear glass were buried inside the paint (cars with no windscreen).
  const pane = (seg: [P2, P2], inset: number) => { const [a, b] = seg, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = dy / L, ny = -dx / L, o = BEV + 0.012;
    const w = 2 * hw * (1 - (t.tumble ?? 0.13)) - 0.1;
    B.box('carGlass', '#0b1016', [(a[0] + b[0]) / 2 + nx * o, (a[1] + b[1]) / 2 + ny * o, 0], [L - inset, 0.012, w], [0, 0, Math.atan2(dy, dx)]);
    B.box('dark', '#0c0e11', [(a[0] + b[0]) / 2 + nx * (o - 0.006), (a[1] + b[1]) / 2 + ny * (o - 0.006), 0], [L - inset + 0.07, 0.008, w + 0.07], [0, 0, Math.atan2(dy, dx)]); };
  pane(t.ws, 0.16);
  if (kind !== 'van') pane(t.rw, 0.14);
  const bx = kind === 'van' ? t.rw[1][0] + 0.06 : (t.ws[0][0] + t.rw[1][0]) / 2 + 0.05, yMid = (t.belt + t.H) / 2;
  for (const zs of [-1, 1]) {
    if (kind !== 'van') B.box('gloss', col, [bx, yMid, zs * (hw * cabinK(t, yMid) + 0.012)], [0.08, t.H - t.belt - 0.12, 0.02]);
    const zd = zs * (hw + 0.004);
    const gaps = kind === 'van' ? [t.ws[0][0] - 0.06, t.rw[1][0] + 0.02, -0.25, -1.55] : t.doors4 ? [t.ws[0][0] - 0.06, bx - 0.04, bx + 0.04, t.rw[1][0] + 0.18] : [t.ws[0][0] - 0.06, t.rw[1][0] + 0.25];
    const gTop = kind === 'van' ? t.H - 0.25 : t.belt, gBot = t.bot + 0.22;
    for (const x of gaps) B.box('dark', '#101216', [x, (gBot + gTop) / 2, zd], [0.01, gTop - gBot, 0.006]);
    B.box('dark', '#101216', [(t.ws[0][0] + t.rw[1][0]) / 2, t.belt - 0.005, zd], [Math.abs(t.ws[0][0] - t.rw[1][0]), 0.012, 0.006]);
    for (const x of kind === 'van' ? [t.rw[1][0] + 0.2, -0.45] : [bx - 0.22, t.rw[1][0] + 0.4]) B.box('metal', '#c9cdd3', [x, t.belt - 0.12, zs * (hw + 0.012)], [0.16, 0.035, 0.02]);
    if (kind === 'van') B.box('gloss', '#2f6f73', [-0.9, 1.35, zs * (hw + 0.005)], [3.6, 0.2, 0.008]);
    B.box('gloss', col, [t.ws[0][0] - 0.1, t.belt + 0.07, zs * (hw + 0.09)], [0.13, 0.1, 0.17]); B.box('carGlass', '#26323e', [t.ws[0][0] - 0.165, t.belt + 0.07, zs * (hw + 0.1)], [0.005, 0.08, 0.13]);
    for (const x of [t.wb / 2, -t.wb / 2]) wheel(B, x, t.r, zs * (hw - 0.19), TY);
  }
  for (const x of [t.wb / 2, -t.wb / 2]) B.add('dark', G.arch, '#121418', [x, t.r, 0], [1, 1, 1], [PI / 2, 0, 0]);
  B.box('dark', '#16181d', [0, t.bot + 0.04, 0], [t.wb - 2 * (t.r + 0.07) - 0.06, 0.06, t.W - 0.24]);
  for (const zs of [-0.32, 0.32]) B.box('dark', '#14161a', [t.ws[0][0] - 0.06, t.ws[0][1] + 0.04, zs], [0.012, 0.012, 0.5], [0, 0, wsA]);
  B.box('dark', '#1c1e24', [F - 0.04, t.bot + 0.14, 0], [0.08, 0.15, t.W - 0.34]); B.box('dark', '#1c1e24', [-F + 0.04, t.bot + 0.14, 0], [0.08, 0.15, t.W - 0.34]);
  B.box('dark', '#202228', [fH - 0.01, t.head - 0.05, 0], [0.04, 0.13, t.W * 0.42]);
  for (const z of [-1, 1]) { B.box(head, '#ffffff', [fH - 0.02, t.head, z * (hw - 0.3)], [0.05, 0.11, 0.36]); B.box(tail, '#ffffff', [rT + 0.02, t.tail, z * (hw - 0.36)], [0.05, 0.09, 0.26]);
    if (blink) { B.box(blink, '#ffffff', [fH - 0.012, t.head + 0.02, z * (hw - 0.09)], [0.05, 0.06, 0.1]); B.box(blink, '#ffffff', [rT + 0.015, t.tail + 0.1, z * (hw - 0.09)], [0.05, 0.06, 0.1]); } }
  B.quad('plate', plateSlot(idx), [fP + 0.004, t.plF, 0], [0.52, 0.12], [0, PI / 2, 0]); B.quad('plate', plateSlot(idx + 1), [rP - 0.004, t.plR, 0], [0.52, 0.12], [0, -PI / 2, 0]);
  B.add('dark', GEO.cyl, '#2a2c30', [-F + 0.02, t.bot + 0.03, 0.45], [0.035, 0.2, 0.035], [0, 0, PI / 2]);
  B.add('metal', GEO.cyl, '#3a3e46', [t.rw[0][0] + 0.15, t.H + 0.14, 0.3], [0.006, 0.3, 0.006], [0, 0, 0.35]);
  if (kind === 'van') B.box('dark', '#101216', [-t.L / 2 - BEV + 0.002, (t.bot + t.H) / 2, 0], [0.006, t.H - t.bot - 0.3, 0.01]);
  if (taxi) { B.box('gloss', '#26282e', [-0.1, t.H + 0.07, 0], [0.55, 0.12, 0.3]); B.box('bulb', '#ffffff', [-0.1, t.H + 0.08, 0], [0.47, 0.07, 0.31]);
    for (let k = 0; k < 9; k++) for (const zs of [-1, 1]) B.box('dark', '#1a1a1a', [-1.3 + k * 0.3, t.belt - 0.22, zs * (hw + 0.005)], [0.15, 0.07, 0.006]); }
}
const BUS = {L: 12, W: 2.55, H: 3.1, wb: 7.9, r: 0.5, bot: 0.35, up: [[6.0, 0.55], [6.02, 2.75], [5.85, 3.1], [-5.85, 3.12], [-6.0, 2.85], [-6.0, 0.55]] as P2[]};
const BUS_GEO = memo(() => ({body: lofted(profile(BUS, 0.3), BUS.W, 0.08, 3.0, 3.1, BUS.L, 0.03, 0.03, BUS.bot), arch: new THREE.CylinderGeometry(0.57, 0.57, BUS.W - 0.2, 20, 1, true, Math.PI / 2, Math.PI)}));
function busInto(B: Build, col: string) {
  B.base = new THREE.Matrix4(); const G = BUS_GEO(), TY = K('tyre', 'dark'), hw = BUS.W / 2;
  B.add('gloss', G.body, col, [0, 0, 0], [1, 1, 1], [0, 0, 0], 'world', 1);
  for (const zs of [-1, 1]) { B.box('carGlass', '#1e2a36', [-0.2, 2.1, zs * (hw + 0.008)], [10.6, 1.0, 0.02]);
    for (let k = 0; k < 7; k++) B.box('gloss', col, [-5.2 + k * 1.6, 2.1, zs * (hw + 0.02)], [0.08, 1.0, 0.02]);
    for (const x of [BUS.wb / 2, -BUS.wb / 2]) wheel(B, x, BUS.r, zs * (hw - 0.22), TY); }
  for (const x of [BUS.wb / 2, -BUS.wb / 2]) B.add('dark', G.arch, '#121418', [x, BUS.r, 0], [1, 1, 1], [PI / 2, 0, 0]);
  B.box('carGlass', '#1e2a36', [6.07, 1.95, 0], [0.02, 1.5, 2.2]); B.box('carGlass', '#1e2a36', [-6.07, 2.3, 0], [0.02, 0.8, 2.0]);
  B.box('bulb', '#ffffff', [6.08, 2.85, 0], [0.02, 0.24, 1.5]); B.box('trim', '#f2f0ea', [0, 3.16, 0], [10.6, 0.08, 2.2]);
  for (const x of [3.9, -0.6]) B.box('dark', '#2a2e36', [x, 1.45, hw + 0.012], [1.1, 2.2, 0.02]);
  for (const z of [-1, 1]) { B.box('headDyn', '#ffffff', [6.07, 0.8, z * 0.95], [0.04, 0.16, 0.36]); B.box('tailDyn', '#ffffff', [-6.07, 0.9, z * 0.95], [0.04, 0.22, 0.3]);
    B.box('blinkMov', '#ffffff', [6.07, 1.0, z * 1.15], [0.04, 0.08, 0.12]); B.box('blinkMov', '#ffffff', [-6.07, 1.15, z * 1.15], [0.04, 0.08, 0.12]); }
  B.quad('plate', plateSlot(2), [6.1, 0.6, 0], [0.52, 0.12], [0, PI / 2, 0]); B.quad('plate', plateSlot(3), [-6.1, 0.65, 0], [0.52, 0.12], [0, -PI / 2, 0]);
}

// ======================================= ASSEMBLY =======================================
const NO_CAST = ['ground', 'pave', 'road', 'line', 'win', 'shop', 'pool', 'sign', 'bulb', 'glassClear', 'headOff', 'tailOff', 'shopGlass', 'plate', 'blinkMov', 'blinkVan'];
const CITY = memo(() => {
  ensureExtra();
  const B = new Build();
  ground(B); markings(B);
  for (const b of LY.BUILDINGS) building(B, b);
  for (const t of LY.TOWERS) tower(B, t);
  furniture(B);
  LY.PARKED.forEach((c, i) => carInto(B, c.p, c.ry, c.col, false, carKind(i + Math.floor(hash(i * 3.3) * 5)), i));
  carInto(B, LY.VAN.p, LY.VAN.ry, LY.VAN.col, false, 'van', 3, false, 'blinkVan');
  return B.meshes(NO_CAST);
});
const MOVER_OBJS = memo(() => { ensureExtra(); return LY.MOVERS.map((mv, i) => {
  const B = new Build(); B.chunk = 1e6; if (mv.bus) busInto(B, mv.col); else carInto(B, [0, 0, 0], 0, mv.col, true, mv.taxi ? 'sedan' : carKind(i + 1), i + 3, mv.taxi, 'blinkMov');
  const grp = new THREE.Group(); for (const m of B.meshes(['headDyn', 'tailDyn', 'plate', 'blinkMov'])) grp.add(m);
  const pool = new THREE.Mesh(GEO.plane, HEADPOOL()); pool.rotation.x = -PI / 2; pool.position.set(mv.bus ? 9.5 : 6.5, 0.03, 0); pool.scale.set(9, mv.bus ? 4 : 3.4, 1); grp.add(pool);
  return grp; }); });
const Traffic: React.FC<{f: number; brake?: number}> = ({f, brake}) => {
  const objs = MOVER_OBJS(), t = LY.brakeT(f / 30, brake);
  objs.forEach((g, i) => { const mv = LY.MOVERS[i]; g.position.set(LY.moverX(mv, t), LY.ROAD_Y, mv.lane > 0 ? LY.LANE_E : LY.LANE_W); g.rotation.set(0, mv.lane > 0 ? 0 : PI, 0); });
  return <>{objs.map((g, i) => <primitive key={i} object={g} />)}</>;
};
const TLM = memo(() => { const mk = (r: number, g: number, b: number) => new THREE.MeshBasicMaterial({color: new THREE.Color(r, g, b), toneMapped: false});
  return {r: [mk(0.12, 0.02, 0.02), mk(2.4, 0.25, 0.18)], y: [mk(0.12, 0.09, 0.02), mk(2.4, 1.7, 0.25)], g: [mk(0.02, 0.1, 0.05), mk(0.25, 2.3, 0.9)]}; });
const TrafficLights: React.FC<{f: number; dead?: boolean}> = ({f, dead}) => {
  const M = TLM(), ph = f % 600, st = dead ? '-' : ph < 360 ? 'g' : ph < 420 ? 'y' : 'r';
  return <>{LY.TLIGHTS.map((p, i) => { const s = p[2] < 16 ? 1 : -1;
    return <group key={i}>{(['r', 'y', 'g'] as const).map((k, j) => <mesh key={k} geometry={GEO.disc} material={M[k][st === k ? 1 : 0]} position={[p[0], 3.35 - j * 0.3, p[2] + s * 0.245]} rotation={[0, s > 0 ? 0 : PI, 0]} scale={[0.1, 0.1, 1]} />)}</group>; })}</>;
};
const BIRD = memo(() => new THREE.MeshBasicMaterial({color: '#2c2c36', side: THREE.DoubleSide}));
const Birds: React.FC<{f: number}> = ({f}) => {
  const t = f / 30;
  return <>{[0, 1, 2, 3, 4, 5].map((i) => { const x = -70 + ((t * 5.5 + i * 23) % 150), y = 24 + i * 1.6 + Math.sin(t * 0.8 + i) * 0.8, z = -28 - (i % 3) * 7, fl = 0.5 * Math.sin(f * 0.55 + i * 1.7);
    return <group key={i} position={[x, y, z]}>{[-1, 1].map((s) => <mesh key={s} geometry={GEO.plane} material={BIRD()} position={[0, 0, s * 0.3]} rotation={[s * (PI / 2 - 0.2 + fl), 0, 0]} scale={[0.32, 0.6, 1]} />)}</group>; })}</>;
};
const BLINK_ON = new THREE.Color(2.6, 1.25, 0.12), BLINK_OFF = new THREE.Color(0.3, 0.14, 0.02);

export const City: React.FC<{night: boolean; lampK: number; f: number; cam: THREE.Vector3; brake?: number; dead?: boolean; grid?: number}> = ({night, lampK, f, cam, brake, dead, grid = 1}) => {
  const meshes = useMemo(() => CITY(), []);
  setCityTod(night, lampK, grid);
  const M = MATS() as Record<string, any>, on = Math.floor(f / 12) % 2 === 0;
  M.pool.opacity = 0.62 * Math.max(0, Math.min(1, lampK));
  if (M.blinkVan) M.blinkVan.color.copy(on ? BLINK_ON : BLINK_OFF);
  if (M.blinkMov) M.blinkMov.color.copy(brake !== undefined && f / 30 > brake + 0.6 && on ? BLINK_ON : BLINK_OFF);
  const lamps = lampK > 0.02;
  const spotT = useMemo(() => { const o = new THREE.Object3D(); o.position.set(LY.RAY_P[0], 0.7, LY.RAY_P[2]); return o; }, []);
  const near = lamps ? LY.LAMPS.filter((l) => l[0] !== LY.KEY_LAMP[0] || l[2] !== LY.KEY_LAMP[2]).map((l) => ({l, d: (l[0] - cam.x) ** 2 + (l[2] - cam.z) ** 2})).sort((a, b) => a.d - b.d).slice(0, 3).map((o) => o.l) : [];
  return (
    <group>
      {meshes.map((m, i) => <primitive key={i} object={m} />)}
      <primitive object={spotT} />
      {lamps && <spotLight position={[LY.KEY_LAMP[0], LY.LAMP_HEAD_Y - 0.1, LY.KEY_LAMP[2]]} target={spotT} color="#ffc98a" intensity={30 * lampK} angle={0.95} penumbra={0.8} distance={17} decay={1.5} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-radius={1.5} />}
      {near.map((l, i) => <pointLight key={i} position={[l[0], LY.LAMP_HEAD_Y - 0.1, l[2]]} color="#ffc483" intensity={14 * lampK} distance={16} decay={1.5} />)}
      <Traffic f={f} brake={brake} />
      <TrafficLights f={f} dead={dead} />
      {!night && <Birds f={f} />}
    </group>
  );
};

// ======================================= SKY =======================================
const skyNight2 = memo(() => {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const g = c.getContext('2d')!, r = R(55), gr = g.createLinearGradient(0, 0, 0, 1024);
  ([[0, '#01020a'], [0.35, '#02051a'], [0.47, '#060a22'], [0.5, '#0b1029'], [0.53, '#06081a'], [1, '#03040a']] as [number, string][]).forEach(([k, col]) => gr.addColorStop(k, col));
  g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024);
  const band = (x: number) => 110 + x * 0.14 + Math.sin(x * 0.004) * 30;
  for (let x = 0; x < 2048; x += 4) { const y = band(x), w = 70 + 25 * Math.sin(x * 0.007), bg = g.createLinearGradient(0, y - w, 0, y + w);
    bg.addColorStop(0, 'rgba(170,180,230,0)'); bg.addColorStop(0.5, `rgba(190,196,240,${0.09 + 0.05 * Math.sin(x * 0.011) ** 2})`); bg.addColorStop(1, 'rgba(170,180,230,0)');
    g.fillStyle = bg; g.fillRect(x, y - w, 4, 2 * w); }
  for (let i = 0; i < 16000; i++) { const x = r() * 2048, y = band(x) + (r() + r() + r() - 1.5) * 60; g.fillStyle = `rgba(225,230,255,${0.08 + r() * 0.25})`; g.fillRect(x, y, 1, 1); }
  g.strokeStyle = 'rgba(2,3,10,.35)'; g.lineWidth = 6;
  for (let k = 0; k < 5; k++) { const x0 = r() * 2048; g.beginPath(); g.moveTo(x0, band(x0) + 8); for (let s = 1; s < 8; s++) { const x = x0 + s * 30; g.lineTo(x, band(x) + 8 + (r() - 0.5) * 18); } g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t;
});
function starPoints(n: number, seed: number, size: number, bright: [number, number]) {
  const r = R(seed), pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const y = Math.max(-0.03, r() * 1.03 - 0.03), th = r() * PI * 2, ph = Math.acos(Math.min(1, y)), R0 = 360;
    pos.set([R0 * Math.sin(ph) * Math.cos(th), R0 * Math.cos(ph), R0 * Math.sin(ph) * Math.sin(th)], i * 3);
    const b = bright[0] + r() * (bright[1] - bright[0]), warm = r() < 0.2;
    col.set([b * (warm ? 1.05 : 0.93), b * 0.96, b * (warm ? 0.84 : 1.06)], i * 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({size, sizeAttenuation: false, vertexColors: true, toneMapped: false, fog: false, depthWrite: false}));
  p.frustumCulled = false; p.renderOrder = -9; return p;
}
const STARS = memo(() => [starPoints(15000, 909, 1.4, [0.32, 0.95]), starPoints(1400, 913, 1.6, [0.6, 1.05]), starPoints(320, 911, 2.2, [0.9, 1.35])]);
const SUN_DIR = new THREE.Vector3(...LY.SUN_OFF_DAY).normalize();
export const SkyDome: React.FC<{night: boolean; f: number; cam: THREE.Vector3; sun?: boolean; sunK?: number}> = ({night, f, cam, sun = true, sunK = 1}) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({map: skyNight2(), side: THREE.BackSide, fog: false, depthWrite: false}), []);
  // v12: the DAY sky is a real HDR sky shader (gradient + haze = fog colour, Mie glow, HDR sun disc, sun-lit cumulus) - see sky.ts
  const day = useMemo(() => daySkyMaterial(SUN_DIR, LOOK_FOG.day.color), []);
  const glowMat = useMemo(() => new THREE.SpriteMaterial({map: glowTex(), depthWrite: false, toneMapped: false, fog: false, blending: THREE.AdditiveBlending,
    color: new THREE.Color(1.0, 0.86, 0.62)}), []);
  day.u.uTime.value = f / 30; day.u.uSunK.value = sunK; day.u.uCloud.value = sun ? 1 : 0.85;
  const sp = SUN_DIR.clone().multiplyScalar(340).toArray() as P3;
  return (
    <group position={[cam.x, cam.y, cam.z]}>
      {night ? <mesh material={mat} renderOrder={-10} rotation={[0, f * 0.00004, 0]}><sphereGeometry args={[380, 48, 32]} /></mesh>
        : <mesh material={day.mat} renderOrder={-10}><sphereGeometry args={[380, 64, 48]} /></mesh>}
      {night && STARS().map((p, i) => <primitive key={i} object={p} />)}
      {sun && !night && sunK > 0.01 && <sprite material={glowMat} position={sp} scale={[52 * sunK, 52 * sunK, 1]} renderOrder={-9} />}
    </group>
  );
};

/** 25_rcroad: one car's merged geometry per material key (front = +x, ground y 0), for kits that bring their own materials */
export type CarKind = Kind;
export function carGeoms(kind: Kind, col: string, idx = 0): Map<string, THREE.BufferGeometry> {
  const B = new Build(); B.chunk = 1e6; carInto(B, [0, 0, 0], 0, col, true, kind, idx);
  const lists = new Map<string, THREE.BufferGeometry[]>();
  for (const [key, list] of B.B) { const k = key.split('@')[0]; lists.set(k, [...(lists.get(k) ?? []), ...list]); }
  const out = new Map<string, THREE.BufferGeometry>(); for (const [k, list] of lists) if (list.length) out.set(k, mergeAll(list));
  return out;
}
export const CAR_DIMS = (k: Kind) => ({L: CARS[k].L, W: CARS[k].W, H: CARS[k].H});
