// Picture-based overlap audit (skill: master-animated-shorts/references/audit), adapted to this engine's layered card
// characters: each character is a top-level group with userData.cardVis = id. Per frame (input prop audit:true) it renders
// the world's depth with every character hidden, then each character alone, at 432x768. A painted character pixel is a
// hit when set geometry along the same ray sits within T of it (above the actor's feet). Pairs = two characters within T.
// Logs `AUDIT {...}` lines; render_audit.mjs collects them.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useFrame} from '@react-three/fiber';

export type AuditActor = {id: string; pos: [number, number, number]; s?: number};
export const AUDIT: {actors: AuditActor[]} = {actors: []};
const W = 432, H = 768;
const QV = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const COPY = `uniform sampler2D d; uniform float n, f; varying vec2 vUv;
void main(){ float z = texture2D(d, vUv).x; float lz = z >= 0.9999999 ? 1.0e9 : (n * f) / (f - z * (f - n)); gl_FragColor = vec4(lz, 0.0, 0.0, 1.0); }`;
const nameOf = (o: THREE.Object3D | null): string => {
  const parts: string[] = [];
  for (let k = o; k && parts.length < 3; k = k.parent) { const m = (k as THREE.Mesh).material as THREE.Material | undefined; const n = k.name || (m && !Array.isArray(m) ? m.name : '') || ''; if (n) parts.push(n); }
  if (parts.length) return parts.join('<');
  const m = o && ((o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined), g = o && ((o as THREE.Mesh).geometry as THREE.BufferGeometry | undefined);
  const p = new THREE.Vector3(); o?.getWorldPosition(p);
  return o ? `${o.type}:${g?.type ?? ''}:${m && !Array.isArray(m) && m.color ? '#' + m.color.getHexString() : ''}@${p.x.toFixed(1)},${p.y.toFixed(1)},${p.z.toFixed(1)}` : '?';
};
export const AuditPass: React.FC<{frame: number}> = ({frame}) => {
  const R = useMemo(() => {
    const rt = new THREE.WebGLRenderTarget(W, H, {depthBuffer: true, depthTexture: new THREE.DepthTexture(W, H)});
    const out = new THREE.WebGLRenderTarget(W, H, {type: THREE.FloatType, depthBuffer: false});
    const mat = new THREE.ShaderMaterial({vertexShader: QV, fragmentShader: COPY, uniforms: {d: {value: rt.depthTexture}, n: {value: 0.1}, f: {value: 100}}, depthTest: false, depthWrite: false});
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); q.frustumCulled = false; const qs = new THREE.Scene(); qs.add(q);
    return {rt, out, mat, qs, qc: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), buf: new Float32Array(W * H * 4)};
  }, []);
  useFrame(({gl, scene, camera}) => {
    const cam = camera as THREE.PerspectiveCamera; cam.layers.enable(3); cam.updateMatrixWorld();
    const cards: THREE.Object3D[] = [], skip: THREE.Object3D[] = [];
    scene.traverse((o) => { if (o.userData.cardVis) cards.push(o); if (o.userData.auditSkip || (o as THREE.Points).isPoints || (o as THREE.Sprite).isSprite) skip.push(o); else { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m && !Array.isArray(m) && ((m.transparent && m.opacity < 0.6) || m.depthWrite === false || (m as THREE.MeshBasicMaterial).blending === THREE.AdditiveBlending)) skip.push(o); } });
    const readDepth = () => { R.mat.uniforms.n.value = cam.near; R.mat.uniforms.f.value = cam.far; gl.setRenderTarget(R.out); gl.render(R.qs, R.qc); gl.readRenderTargetPixels(R.out, 0, 0, W, H, R.buf); const d = new Float32Array(W * H); for (let i = 0; i < W * H; i++) d[i] = R.buf[i * 4]; return d; };
    const skipVis = skip.map((o) => o.visible); skip.forEach((o) => (o.visible = false));
    cards.forEach((c) => (c.visible = false));
    const ac = gl.autoClear; gl.autoClear = true;
    gl.setRenderTarget(R.rt); gl.clear(); gl.render(scene, cam); const dw = readDepth();
    const kids = scene.children.slice(), kv = kids.map((k) => k.visible), dc: Float32Array[] = [];
    for (const c of cards) { kids.forEach((k) => (k.visible = false)); let t: THREE.Object3D = c; while (t.parent && t.parent !== scene) { t = t.parent; } t.visible = true; c.visible = true;
      gl.setRenderTarget(R.rt); gl.clear(); gl.render(scene, cam); dc.push(readDepth()); c.visible = false; }
    kids.forEach((k, i) => (k.visible = kv[i])); cards.forEach((c) => (c.visible = true));
    const inv = cam.projectionMatrixInverse, mw = cam.matrixWorld, v = new THREE.Vector3();
    const worldAt = (i: number, z: number) => { const x = ((i % W) + 0.5) / W * 2 - 1, y = (Math.floor(i / W) + 0.5) / H * 2 - 1; v.set(x, y, 0.5).applyMatrix4(inv); v.multiplyScalar(-z / v.z).applyMatrix4(mw); return v; };
    const dbg: object[] = [];
    // cam check (skill cam_check.ts, picture form): set geometry closer than 15 cm to the lens = the camera is inside / grazing the set
    let camNear = 0; for (let i = 0; i < W * H; i++) if (dw[i] < 0.15) camNear++;
    const act = new Map(AUDIT.actors.map((a) => [a.id, a])), hits: object[] = [], pairs: object[] = [], rc = new THREE.Raycaster(); rc.layers.enableAll();
    cards.forEach((c, k) => {
      const id = c.userData.cardVis as string, a = act.get(id); if (!a) return;
      const s = a.s ?? 1, T = 0.11 * s, floorY = a.pos[1] + 0.06, d = dc[k];
      let n = 0, nIn = 0, x0 = W, y0 = H, x1 = -1, y1 = -1, best = -1, bestGap = 9; const GX = 27, GY = 48, grid = new Uint8Array(GX * GY);
      for (let i = 0; i < W * H; i++) { const z = d[i]; if (z > 1e8) continue; const g = dw[i] - z; if (Math.abs(g) >= T) continue; if (worldAt(i, dw[i]).y <= floorY) continue;
        n++; const x = i % W, y = H - 1 - Math.floor(i / W); if (g < 0) nIn++; const gi = Math.floor(y / (H / GY)) * GX + Math.floor(x / (W / GX)); grid[gi] = g < 0 ? 2 : Math.max(1, grid[gi]);
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (Math.abs(g) < bestGap) { bestGap = Math.abs(g); best = i; } }
      if ((globalThis as any).AUDIT_DBG === true) { let pc = 0, mn = 1e9, mx = 0, gmin = 1e9; for (let i = 0; i < W * H; i++) { if (d[i] > 1e8) continue; pc++; mn = Math.min(mn, d[i]); mx = Math.max(mx, d[i]); if (dw[i] < 1e8) gmin = Math.min(gmin, Math.abs(dw[i] - d[i])); } dbg.push({id, pc, mn: +mn.toFixed(2), mx: +mx.toFixed(2), gmin: +gmin.toFixed(3)}); }
      if (n >= 4) { let what = '?';
        if (best >= 0) { rc.setFromCamera(new THREE.Vector2(((best % W) + 0.5) / W * 2 - 1, (Math.floor(best / W) + 0.5) / H * 2 - 1), cam); rc.near = Math.max(0, d[best] - 0.3); rc.far = d[best] + 0.6;
          const hit = rc.intersectObjects(kids.filter((o) => !o.userData.cardVis && !o.userData.qaChar), true).find((h) => h.object.visible && !(h.object.type === 'Sprite' || h.object.type === 'Points')); if (hit) what = nameOf(hit.object); }
        const wp = worldAt(best, dw[best]); hits.push({id, n, nIn, box: [x0, y0, x1, y1], what, at: [+wp.x.toFixed(2), +wp.y.toFixed(2), +wp.z.toFixed(2)], grid: Array.from(grid).join('')}); }
      for (let j = k + 1; j < cards.length; j++) { const id2 = cards[j].userData.cardVis as string, b = act.get(id2); if (!b) continue; const T2 = 0.1 * ((a.s ?? 1) + (b.s ?? 1)), d2 = dc[j]; let m = 0;
        for (let i = 0; i < W * H; i++) { if (d[i] > 1e8 || d2[i] > 1e8) continue; if (Math.abs(d[i] - d2[i]) < T2) m++; } if (m >= 4) pairs.push({a: id, b: id2, n: m}); }
    });
    // cover check (round 5): set pieces tagged userData.cover = '<who>' (the mower) drawn OVER that character's legs = the handle reads as through his legs
    const covers: object[] = [], coverFront: object[] = []; const coverOf = (o: THREE.Object3D | null) => { while (o) { if (o.userData.cover) return o.userData.cover as string; o = o.parent; } return null; };
    const rc2 = new THREE.Raycaster(); rc2.layers.enableAll(); const coverRoots: THREE.Object3D[] = []; scene.traverse((o) => { if (o.userData.cover) coverRoots.push(o); });
    if (coverRoots.length) cards.forEach((c, k) => { const id = c.userData.cardVis as string, a = act.get(id); if (!a) return; const who = id.split(':')[1], s = a.s ?? 1, d = dc[k]; let n = 0, nf = 0, tot = 0;
      for (let i = 0; i < W * H; i += 2) { const z = d[i]; if (z > 1e8) continue; const wy = worldAt(i, z).y; if (wy > a.pos[1] + 0.06 + 0.75 * s) continue; tot++;
        rc2.setFromCamera(new THREE.Vector2(((i % W) + 0.5) / W * 2 - 1, (Math.floor(i / W) + 0.5) / H * 2 - 1), cam); rc2.near = 0; rc2.far = z;
        const h = rc2.intersectObjects(coverRoots, true)[0]; if (h && coverOf(h.object) === who) { let o: THREE.Object3D | null = h.object; while (o && !o.userData.cover) o = o.parent; if (o && o.userData.coverBehind) n++; else nf++; } }
      if (n >= 3) covers.push({id, n, tot}); if (nf >= 3) coverFront.push({id, n: nf}); });
    // grip check: every held prop's grip point vs the drawn hand dot, on screen (px at the audit size)
    let gripPx = 0; { const gl2 = ((globalThis as any).__GRIPS ?? []) as number[][], pa = new THREE.Vector3(), pb = new THREE.Vector3();
      for (const g of gl2) { pa.set(g[0], g[1], g[2]).project(cam); pb.set(g[3], g[4], g[5]).project(cam); gripPx = Math.max(gripPx, Math.hypot((pa.x - pb.x) * W / 2, (pa.y - pb.y) * H / 2)); } }
    skip.forEach((o, i) => (o.visible = skipVis[i])); gl.setRenderTarget(null); gl.autoClear = ac;
    console.log('AUDIT ' + JSON.stringify({f: Math.round(frame), covers, coverFront, gripPx: +gripPx.toFixed(2), cards: cards.length, cam: [+cam.position.x.toFixed(2), +cam.position.y.toFixed(2), +cam.position.z.toFixed(2)], hits, pairs, camNear, dbg}));
  }, 1);
  return null;
};
