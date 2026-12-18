// 28_lawn REALISTIC POLICE CRUISER (Dec 18, world realism pass).
// Real reference: US black-and-white patrol sedan (Ford Crown Victoria Police Interceptor / LAPD-style livery):
//   black hood, trunk, fenders and bumpers; white front + rear doors and white roof; a low LED light bar on roof feet
//   (red on the driver side, blue on the passenger side, white take-down lights in the middle); a black push bar on the front;
//   an A-pillar spotlight on the driver side; a roof antenna; "POLICE" on the doors over a gold star badge; a unit number on the roof
//   and trunk; "DIAL 911" on the rear fenders. Fictional town ("MAPLE GROVE"), no real department marks.
// Body = the ready "2003 Volvo S60 R" sedan by tonielpro520 (CC BY 4.0, Sketchfab; see rc_road_world/MODEL_CREDITS.md), the same
// car set used in the RC road video (detailed: interior, gauges, calipers). Livery = a paint shader in car space; decals = DecalGeometry projected on the body.
import React, {useEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {delayRender, continueRender} from 'remotion';
import {DecalGeometry} from 'three/examples/jsm/geometries/DecalGeometry.js';
import {glbCar} from '../25_rcroad/glbcar';
import {LOOK_POLAR} from '../../engine/look/look';
import type {V3} from '../../engine/core/clock';

export const CRUISER = {on: true};
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const FONT = '"Archivo Black", Impact, sans-serif';

// ---------- night reflections for paint, chrome and glass ----------
let ENV: THREE.Texture | null = null;
function nightEnv(gl: THREE.WebGLRenderer) {
  if (ENV) return ENV;
  const s = new THREE.Scene(), g = new THREE.SphereGeometry(10, 48, 24);
  const m = new THREE.ShaderMaterial({side: THREE.BackSide, vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec3 vD;
      float spot(vec3 d, vec3 c, float a, float b){ return smoothstep(a, b, dot(d, normalize(c))); }
      void main(){ float y = vD.y;
        vec3 c = y > 0. ? mix(vec3(.10,.11,.20), vec3(.03,.04,.10), smoothstep(0.,.7,y)) : mix(vec3(.07,.07,.09), vec3(.02,.02,.03), smoothstep(0.,-.4,y));
        c += vec3(.20,.14,.22) * exp(-abs(y) * 14.);                    // town glow on the horizon
        c += vec3(3.2,2.2,1.2) * spot(vD, vec3(.8,.35,.3), .995, .9993);  // street lamps
        c += vec3(3.0,2.0,1.1) * spot(vD, vec3(-.7,.3,.5), .996, .9993);
        c += vec3(2.4,1.6,0.9) * spot(vD, vec3(.1,.28,-.95), .996, .9994);
        c += vec3(.9,.55,.3) * spot(vD, vec3(-.3,.08,-.9), .97, .995);     // a lit window
        c += vec3(.35,.4,.7) * spot(vD, vec3(-.2,.25,.96), .98, .999);     // the moon side of the sky
        gl_FragColor = vec4(c,1.); }`});
  s.add(new THREE.Mesh(g, m)); const pm = new THREE.PMREMGenerator(gl); ENV = pm.fromScene(s, 0.01).texture; pm.dispose(); return ENV;
}

// ---------- decal textures ----------
function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!; draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const star = (g: CanvasRenderingContext2D, cx: number, cy: number, r: number, n = 7) => { g.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + (i * Math.PI) / n, rr = i % 2 ? r * 0.5 : r; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); };
/** door livery strip: a gold 7-point star badge (fictional town) beside "POLICE"; badgeFirst = badge on the canvas left */
const doorTex = (badgeFirst: boolean) => canvasTex(2048, 320, (g) => {
  const cx = badgeFirst ? 170 : 2048 - 170, cy = 160;
  g.fillStyle = '#1a1a1a'; star(g, cx, cy, 150); g.fill();
  const gr = g.createLinearGradient(cx - 130, cy - 130, cx + 130, cy + 130); gr.addColorStop(0, '#f5d77a'); gr.addColorStop(0.5, '#c89a2c'); gr.addColorStop(1, '#f0cf6a');
  g.fillStyle = gr; star(g, cx, cy, 138); g.fill();
  g.fillStyle = '#f2f0ea'; g.beginPath(); g.arc(cx, cy, 64, 0, 7); g.fill(); g.strokeStyle = '#1a2a5a'; g.lineWidth = 7; g.stroke();
  g.fillStyle = '#1a2a5a'; g.font = `900 27px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MAPLE', cx, cy - 15); g.fillText('GROVE', cx, cy + 17);
  g.fillStyle = '#111'; g.font = `900 236px ${FONT}`; g.fillText('POLICE', badgeFirst ? 1150 : 2048 - 1150, 172);
});
const textTex = (txt: string, px: number, col = '#111', w = 512, h = 256) => canvasTex(w, h, (g) => { g.fillStyle = col; g.font = `900 ${px}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4); });
const plateTex = () => canvasTex(512, 256, (g) => { g.fillStyle = '#f2f1ea'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#2a3a7a'; g.lineWidth = 10; g.strokeRect(8, 8, 496, 240);
  g.fillStyle = '#2a3a7a'; g.font = `900 34px ${FONT}`; g.textAlign = 'center'; g.fillText('EXEMPT', 256, 52); g.fillStyle = '#7a1a1a'; g.font = `900 120px ${FONT}`; g.fillText('1E 27', 256, 190); });
const decalMat = (map: THREE.Texture, rough = 0.35) => new THREE.MeshPhysicalMaterial({map, transparent: true, alphaTest: 0.08, roughness: rough, clearcoat: 0.6, clearcoatRoughness: 0.08,
  polygonOffset: true, polygonOffsetFactor: -4, depthWrite: false});

/** livery: white doors + roof on a black body, worked out from the car-space position (nose = +x) */
function liveryPaint(src: THREE.Material, carInv: {value: THREE.Matrix4}, box: THREE.Box3) {
  const p = new THREE.MeshPhysicalMaterial({color: '#ffffff', roughness: 0.3, metalness: 0.0, clearcoat: 1.0, clearcoatRoughness: 0.05, envMapIntensity: 1.0});
  const s0 = src as THREE.MeshStandardMaterial; if (s0.normalMap) p.normalMap = s0.normalMap;
  const L = box.max.x - box.min.x, x0 = box.min.x, H = box.max.y;
  p.onBeforeCompile = (sh) => {
    sh.uniforms.uCarInv = carInv;
    sh.uniforms.uDoor = {value: new THREE.Vector2(x0 + L * 0.27, x0 + L * 0.665)};   // rear edge of the rear door .. front edge of the front door
    sh.uniforms.uRoof = {value: H * 0.79};
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uCarInv; varying vec3 vCar;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvCar = (uCarInv * modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCar; uniform vec2 uDoor; uniform float uRoof;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float door = smoothstep(uDoor.x - .006, uDoor.x + .006, vCar.x) * (1. - smoothstep(uDoor.y - .006, uDoor.y + .006, vCar.x)) * smoothstep(.36, .372, vCar.y);
        float roof = smoothstep(uRoof - .01, uRoof + .01, vCar.y);
        float w = max(door, roof);
        diffuseColor.rgb *= mix(vec3(.012,.013,.016), vec3(.86,.87,.88), w);`);
  };
  p.customProgramCacheKey = () => 'livery1'; return p;
}

type Loaded = {root: THREE.Group; wheels: THREE.Group[]; bar: {red: THREE.MeshBasicMaterial; blue: THREE.MeshBasicMaterial; white: THREE.MeshBasicMaterial}; head: THREE.MeshBasicMaterial; tail: THREE.MeshBasicMaterial; glows: THREE.SpriteMaterial[]; carInv: {value: THREE.Matrix4}; box: THREE.Box3};
let LOADED: Promise<Loaded> | null = null;
let GLOWT: THREE.Texture | null = null;
const glowTex = () => GLOWT ??= canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.2, 'rgba(255,255,255,.7)'); r.addColorStop(0.5, 'rgba(255,255,255,.15)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });

async function buildCruiser(gl: THREE.WebGLRenderer): Promise<Loaded> {
  const root = await glbCar('volvo-s60', '#ffffff');
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root), carInv = {value: new THREE.Matrix4()};
  const env = nightEnv(gl);
  let body: THREE.Mesh | null = null; const wheelMeshes: THREE.Mesh[] = [];
  root.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return;
    const mats = (Array.isArray(m.material) ? m.material : [m.material]).map((mm) => {
      const x = mm as THREE.MeshStandardMaterial, nm = x.name ?? '';
      if (x instanceof THREE.MeshPhysicalMaterial && !x.transparent) { const vol = (o: THREE.Object3D) => { const s = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()); return s.x * s.y * s.z; };
        if (!body || vol(m) > vol(body)) body = m; const lv = liveryPaint(x, carInv, box); lv.envMap = env; return lv; }
      if ('envMap' in x) { x.envMap = env; x.envMapIntensity = x.transparent ? 0.9 : Math.max(0.6, x.envMapIntensity ?? 1); x.needsUpdate = true; }
      if (x.transparent) { x.color?.set('#1a2230'); x.opacity = 0.55; x.roughness = 0.02; }
      return x; });
    m.material = Array.isArray(m.material) ? mats : mats[0]; });
  // wheel parts = meshes on the tyre's own node position (tyre, rims, disc, nuts); the calipers stay put
  let tyre: THREE.Mesh | null = null; root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && (m.material as THREE.Material).name === 'Tyre') tyre = m; });
  if (tyre) { const tp = (tyre as THREE.Mesh).position; root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && m.position.distanceTo(tp) < 0.004 && (m.material as THREE.Material).name !== 'caliper') wheelMeshes.push(m); }); }
  // the model merges all four wheels into one mesh per material: split them by quadrant so each wheel spins round its own hub
  const wheels: THREE.Group[] = []; const quad = new Map<string, THREE.Group>();
  const bc = box.getCenter(new THREE.Vector3());
  for (const w of wheelMeshes) { const g = w.geometry, pos = g.getAttribute('position'), nor = g.getAttribute('normal'), uv = g.getAttribute('uv'), idx = g.getIndex();
    const M = w.matrixWorld, N = new THREE.Matrix3().getNormalMatrix(M), tri = idx ? idx.count / 3 : pos.count / 3, at = (i: number) => idx ? idx.getX(i) : i;
    const buck: Record<string, {p: number[]; n: number[]; u: number[]}> = {}; const v = new THREE.Vector3(), c = new THREE.Vector3();
    for (let t = 0; t < tri; t++) { c.set(0, 0, 0); const vs: THREE.Vector3[] = [];
      for (let k = 0; k < 3; k++) { v.fromBufferAttribute(pos, at(3 * t + k)).applyMatrix4(M); vs.push(v.clone()); c.add(v); }
      c.multiplyScalar(1 / 3); const key = (c.x > bc.x ? 'F' : 'R') + (c.z > bc.z ? 'P' : 'D'); const b = (buck[key] ??= {p: [], n: [], u: []});
      for (let k = 0; k < 3; k++) { const i = at(3 * t + k); b.p.push(vs[k].x, vs[k].y, vs[k].z);
        if (nor) { v.fromBufferAttribute(nor, i).applyMatrix3(N).normalize(); b.n.push(v.x, v.y, v.z); } if (uv) b.u.push(uv.getX(i), uv.getY(i)); } }
    for (const [key, b] of Object.entries(buck)) { const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3));
      if (b.n.length) ng.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); if (b.u.length) ng.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2));
      ng.computeBoundingBox(); let pv = quad.get(key);
      if (!pv) { pv = new THREE.Group(); quad.set(key, pv); root.add(pv); wheels.push(pv); pv.userData.geos = []; }
      const nm = new THREE.Mesh(ng, w.material); nm.castShadow = true; nm.receiveShadow = true; pv.add(nm); (pv.userData.geos as THREE.BufferGeometry[]).push(ng); }
    w.visible = false; }
  // hub centre of each wheel = the centre of its tyre's box; geometry moved so the pivot sits on the hub
  for (const pv of wheels) { const b = new THREE.Box3(); for (const g of pv.userData.geos as THREE.BufferGeometry[]) b.union(g.boundingBox!); const c = b.getCenter(new THREE.Vector3());
    for (const g of pv.userData.geos as THREE.BufferGeometry[]) g.translate(-c.x, -c.y, -c.z); pv.position.copy(c); }
  const X0 = box.min.x, X1 = box.max.x, L = X1 - X0, HW = (box.max.z - box.min.z) / 2, H = box.max.y;
  const add = (o: THREE.Object3D) => { root.add(o); return o; };
  const std = (c: string, r = 0.5, me = 0) => new THREE.MeshStandardMaterial({color: c, roughness: r, metalness: me, envMap: env, envMapIntensity: 0.8});
  const blackPC = std('#121316', 0.45, 0.3), alu = std('#8e949c', 0.3, 0.9), rubber = std('#0c0c0d', 0.9), chrome = std('#d8dde3', 0.08, 1);
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, p: V3, r: V3 = [0, 0, 0], cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(...p); o.rotation.set(...r); o.castShadow = cast; o.receiveShadow = true; return add(o) as THREE.Mesh; };
  const tube = (a: V3, b: V3, r: number, m: THREE.Material) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 14), m);
    o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); o.castShadow = true; add(o); };
  // roof height under the light bar (ray down at the B-pillar)
  const ray = new THREE.Raycaster(new THREE.Vector3(X0 + L * 0.47, H + 1, 0), new THREE.Vector3(0, -1, 0)); const hit = body ? ray.intersectObject(body, false)[0] : null;
  const roofY = hit ? hit.point.y : H - 0.02, bx = X0 + L * 0.47;
  // ---- light bar: feet + base + clear lens with LED modules ----
  const bar = {red: new THREE.MeshBasicMaterial({color: '#ff2030', toneMapped: false}), blue: new THREE.MeshBasicMaterial({color: '#2050ff', toneMapped: false}), white: new THREE.MeshBasicMaterial({color: '#ffffff', toneMapped: false})};
  for (const z of [-0.5, 0.5]) { mesh(new THREE.BoxGeometry(0.2, 0.035, 0.06), blackPC, [bx, roofY + 0.012, z]); mesh(new THREE.BoxGeometry(0.06, 0.04, 0.05), blackPC, [bx, roofY + 0.04, z]); }
  const barW = 2 * HW * 0.74, by = roofY + 0.06;
  mesh(RoundedBoxGeometryLite(0.3, 0.05, barW), blackPC, [bx, by - 0.02, 0]);
  const lens = new THREE.MeshPhysicalMaterial({color: '#ffffff', roughness: 0.05, transmission: 0, transparent: true, opacity: 0.28, envMap: env, envMapIntensity: 1.2, depthWrite: false, clearcoat: 1});
  const lensBox = mesh(RoundedBoxGeometryLite(0.27, 0.07, barW - 0.02), lens, [bx, by + 0.045, 0], [0, 0, 0], false); lensBox.renderOrder = 5;
  const nMod = 6, mw = (barW - 0.1) / nMod;
  for (let i = 0; i < nMod; i++) { const z = -barW / 2 + 0.05 + mw * (i + 0.5), side = z < 0 ? 'red' : 'blue', mid = i === 2 || i === 3;
    for (const sx of [-1, 1]) { const mm = mid && sx > 0 ? bar.white : bar[side as 'red' | 'blue'];
      const led = mesh(new THREE.BoxGeometry(0.012, 0.045, mw * 0.78), mm, [bx + sx * 0.125, by + 0.045, z], [0, 0, 0], false); led.userData.side = mid && sx > 0 ? 'white' : side;
      // reflector behind each LED row
      mesh(new THREE.BoxGeometry(0.01, 0.06, mw * 0.9), chrome, [bx + sx * 0.112, by + 0.045, z], [0, 0, 0], false); } }
  // ---- push bar: two uprights from below the bumper, a top rail, rubber pads ----
  const px = X1 + 0.07, pz = 0.36;
  for (const z of [-pz, pz]) { tube([px, 0.28, z], [px, 0.78, z], 0.028, blackPC); tube([px - 0.2, 0.32, z], [px, 0.34, z], 0.022, blackPC); mesh(new THREE.BoxGeometry(0.03, 0.34, 0.09), rubber, [px + 0.03, 0.56, z]); }
  tube([px, 0.78, -pz - 0.03], [px, 0.78, pz + 0.03], 0.028, blackPC); tube([px, 0.5, -pz], [px, 0.5, pz], 0.022, blackPC);
  // ---- A-pillar spotlight (driver side = -z) ----
  const sp = new THREE.Group(); sp.position.set(X0 + L * 0.63, H * 0.66, -HW + 0.04); add(sp);
  const sB = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.13, 20), chrome); sB.rotation.z = Math.PI / 2; sB.position.x = 0.05; sp.add(sB);
  const sL = new THREE.Mesh(new THREE.CircleGeometry(0.068, 20), new THREE.MeshBasicMaterial({color: '#d8d4c8'})); sL.rotation.y = Math.PI / 2; sL.position.x = 0.12; sp.add(sL);
  const sS = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.25, 8), chrome); sS.rotation.x = Math.PI / 2; sS.position.z = 0.1; sp.add(sS);
  // ---- antenna on the trunk ----
  tube([X0 + L * 0.12, H * 0.72, 0.15], [X0 + L * 0.1, H * 0.72 + 0.55, 0.15], 0.004, blackPC); mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.03, 10), blackPC, [X0 + L * 0.12, H * 0.72, 0.15]);
  // ---- decals projected on the body ----
  if (body) { const B: THREE.Mesh = body; B.updateMatrixWorld(true);
    const dec = (pos: V3, rot: V3, size: V3, mat: THREE.Material) => { const g = new DecalGeometry(B, new THREE.Vector3(...pos), new THREE.Euler(...rot), new THREE.Vector3(...size)); const o = new THREE.Mesh(g, mat); o.renderOrder = 3; o.receiveShadow = true; add(o); };
    const doorA = decalMat(doorTex(false)), doorB = decalMat(doorTex(true)), d911 = decalMat(textTex('DIAL 911', 110)), unit = decalMat(textTex('27', 220, '#111', 512, 256)), plate = decalMat(plateTex(), 0.5);
    const dx = X0 + L * 0.48;
    for (const sd of [-1, 1]) {
      dec([dx, 0.7, sd * HW], [0, sd > 0 ? 0 : Math.PI, 0], [1.7, 0.27, 0.6], sd > 0 ? doorA : doorB);
      dec([X0 + L * 0.17, 0.78, sd * HW], [0, sd > 0 ? 0 : Math.PI, 0], [0.62, 0.3, 0.5], d911); }
    dec([X0 + L * 0.42, H, 0], [-Math.PI / 2, 0, Math.PI / 2], [0.9, 0.45, 0.6], unit);                 // roof number (helicopter view)
    dec([X0 + L * 0.06, H * 0.72, 0], [-Math.PI / 2, 0, Math.PI / 2], [0.6, 0.3, 0.5], unit);          // trunk number
    dec([X0, 0.55, 0], [0, -Math.PI / 2, 0], [0.42, 0.21, 0.5], plate); }
  // ---- head / tail lamp glows ----
  const head = new THREE.MeshBasicMaterial({color: new THREE.Color(2.6, 2.6, 2.7), toneMapped: false}), tail = new THREE.MeshBasicMaterial({color: new THREE.Color(1.6, 0.06, 0.06), toneMapped: false});
  const glows: THREE.SpriteMaterial[] = [];
  for (const z of [-HW + 0.28, HW - 0.28]) {
    const hl = mesh(new THREE.SphereGeometry(0.07, 14, 10), head, [X1 - 0.12, 0.68, z], [0, 0, 0], false); hl.scale.set(0.5, 0.6, 1.5);
    const g = new THREE.SpriteMaterial({map: glowTex(), color: '#fff2dc', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.85}); glows.push(g);
    const s = new THREE.Sprite(g); s.scale.setScalar(0.65); s.position.set(X1 + 0.02, 0.68, z); add(s);
    const tl = mesh(new THREE.SphereGeometry(0.07, 14, 10), tail, [X0 + 0.06, 0.78, z], [0, 0, 0], false); tl.scale.set(0.4, 0.8, 1.8); }
  return {root, wheels, bar, head, tail, glows, carInv, box};
}
/** a box with softly rounded edges (cheap: a scaled capsule-ish lathe would be heavier) */
function RoundedBoxGeometryLite(w: number, h: number, d: number) { return roundedBox(w, h, d, Math.min(w, h, d) * 0.35); }
function roundedBox(w: number, h: number, d: number, r: number) {
  const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r;
  s.moveTo(-x, -h / 2); s.lineTo(x, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -y); s.lineTo(w / 2, y); s.quadraticCurveTo(w / 2, h / 2, x, h / 2);
  s.lineTo(-x, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, y); s.lineTo(-w / 2, -y); s.quadraticCurveTo(-w / 2, -h / 2, -x, -h / 2);
  const g = new THREE.ExtrudeGeometry(s, {depth: d - 2 * r, bevelEnabled: true, bevelSize: r * 0.6, bevelThickness: r, bevelSegments: 3, curveSegments: 6}); g.translate(0, 0, -(d - 2 * r) / 2); g.computeVertexNormals(); return g;
}

export type CruiserSpec = {p: V3; ry: number; lights?: boolean; headlights?: boolean; arrive?: {from: V3; f0: number; f1: number}; k?: number};
export const Cruiser: React.FC<{spec: CruiserSpec; f: number}> = ({spec, f}) => {
  const gl = useThree((s) => s.gl), invalidate = useThree((s) => s.invalidate), advance = useThree((s) => s.advance);
  const [car, setCar] = useState<Loaded | null>(null);
  const [h] = useState(() => delayRender('cruiser'));
  useEffect(() => { (LOADED ??= buildCruiser(gl)).then((c) => setCar(c)).catch((e) => { console.error('[cruiser] fail', e); continueRender(h); }); }, [gl, h]);
  useEffect(() => { if (car) requestAnimationFrame(() => requestAnimationFrame(() => { invalidate(); advance(performance.now()); requestAnimationFrame(() => continueRender(h)); })); }, [car, h, invalidate, advance]);
  const grp = useMemo(() => new THREE.Group(), []);
  if (!car) return null;
  if (car.root.parent !== grp) grp.add(car.root);
  // pose (same arrive move as the old car: ease-out slide, a little yaw and nose dip as it stops)
  let p: V3 = spec.p, yawK = 0, pitch = 0, roll = 0, spin = 0; const A = spec.arrive;
  if (A) { const u = cl((f - A.f0) / Math.max(1, A.f1 - A.f0)), e = 1 - Math.pow(1 - u, 3);
    p = [A.from[0] + (spec.p[0] - A.from[0]) * e, spec.p[1], A.from[2] + (spec.p[2] - A.from[2]) * e];
    yawK = 0.18 * Math.sin(u * Math.PI) * (1 - u * 0.6); roll = 0.025 * Math.sin(u * Math.PI);
    spin = Math.hypot(spec.p[0] - A.from[0], spec.p[2] - A.from[2]) * e / 0.34;
    pitch = f > A.f1 ? -0.03 * Math.exp(-(f - A.f1) / 6) * Math.sin((f - A.f1) * 0.7) : -0.02 * u; }
  grp.position.set(...p); grp.rotation.set(0, spec.ry + yawK, 0); car.root.rotation.set(roll, 0, pitch);
  grp.updateMatrixWorld(true); car.carInv.value.copy(car.root.matrixWorld).invert();
  car.wheels.forEach((w) => { w.rotation.z = -spin; });
  // light bar: quad-flash pattern, red / blue alternating, white take-downs steady dim
  const on = spec.lights ?? true, fl = 6, ph = Math.floor(f / fl) % 2, q = f % fl, dbl = q < fl * 0.35 || (q > fl * 0.55 && q < fl * 0.85) ? 1 : 0.1;
  const kR = on ? (ph === 0 ? dbl : 0.04) : 0.03, kB = on ? (ph === 1 ? dbl : 0.04) : 0.03, K = spec.k ?? 1;
  car.bar.red.color.set(LOOK_POLAR.police[0]).multiplyScalar(0.25 + 2.4 * kR); car.bar.blue.color.set(LOOK_POLAR.police[1]).multiplyScalar(0.25 + 2.4 * kB); car.bar.white.color.setScalar(on ? 0.5 : 0.2);
  const hd = spec.headlights ?? true; car.head.color.setScalar(hd ? 2.6 : 0.5); car.glows.forEach((g) => { g.opacity = hd ? 0.85 : 0; });
  const by = car.box.max.y + 0.3, bx = car.box.min.x + (car.box.max.x - car.box.min.x) * 0.47;
  return <group>
    <primitive object={grp} />
    {on && <group position={p} rotation={[0, spec.ry + yawK, 0]}>
      <pointLight position={[bx, by, -1.0]} color={LOOK_POLAR.police[0]} intensity={7 * kR * K} distance={11} decay={1.6} />
      <pointLight position={[bx, by, 1.0]} color={LOOK_POLAR.police[1]} intensity={7 * kB * K} distance={11} decay={1.6} />
    </group>}
  </group>;
};
