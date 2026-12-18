// RC WORLD KIT - WWI TRENCH (measured on Rick Clips "The Strangest Tree of World War I", 5.9-9.1 s). We look ACROSS the trench at the
// front wall: pale concrete-plank revetment with dark seams + bolts, three rows of plump cream sandbags on the parapet, a ladder,
// crate stacks the soldiers stand on, a dark wooden box on the bags; beyond: a flat red-brown mud field with sky-blue puddles,
// rows of barbed-wire stakes, smoke columns, a far town, one dead tree; above: a PAINTED cel-shaded cloud sky.
//   const m = useTrenchMats();  <TrenchSet m={m} f={f} cam={[x,y,z]} />
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {paintedSky} from './skypaint';
import {paint, tex, normalTex, rng, sign, woodPlanks, pbr, radialTex, type Rnd} from './mats';

type G = CanvasRenderingContext2D;
type V3 = [number, number, number];
const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 12), PLANE = new THREE.PlaneGeometry(1, 1);

/** painted RC sky: deep blue, big cel-shaded clouds (white tops, lavender-grey undersides, soft wispy edges), warm haze at the horizon.
 *  Equirect canvas: u = azimuth, v = elevation (row 0 = zenith). */
function skyCanvas(seed: number) {
  const W = 4096, H = 2048, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!, r = rng(seed);
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1f5fd6'); gr.addColorStop(0.35, '#2f78e6'); gr.addColorStop(0.47, '#7fb0ee'); gr.addColorStop(0.5, '#e8e2d6'); gr.addColorStop(1, '#d8cbb8');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  /** one soft puff: radial falloff edge, white top, lavender-grey belly (vertical gradient), horizontally stretched */
  const puff = (x: number, y: number, rx: number, ry: number) => { g.save(); g.translate(x, y); g.scale(1, ry / rx);
    const gr = g.createRadialGradient(0, 0, rx * 0.62, 0, 0, rx); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.globalCompositeOperation = 'source-over'; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fill(); g.restore(); };
  const shade = (x: number, y: number, rx: number, ry: number) => { g.save(); g.translate(x, y + ry * 0.45); g.scale(1, ry / rx);
    const gr = g.createRadialGradient(0, 0, rx * 0.6, 0, 0, rx); gr.addColorStop(0, 'rgba(118,122,184,.9)'); gr.addColorStop(1, 'rgba(120,124,186,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fill(); g.restore(); };
  // clouds between ~4 and ~50 deg elevation: streaky bands of overlapping soft puffs; belly shading first, then the white bodies
  const clouds: [number, number, number, number][] = [];
  for (let k = 0; k < 70; k++) {
    const el = 3 + 40 * Math.pow(r(), 1.6), cy = (H / 2) * (1 - el / 90), cx = r() * W, s = 0.3 + 0.8 * (el / 45) * (0.6 + 0.6 * r()), n = 8 + Math.floor(r() * 12), slope = (r() - 0.5) * 0.25;
    for (let i = 0; i < n; i++) { const dx = (r() - 0.5) * 700 * s; clouds.push([cx + dx, cy + dx * slope + (r() - 0.5) * 40 * s, (34 + r() * 70) * s, (12 + r() * 22) * s]); }
  }
  for (const [x, y, rx, ry] of clouds) for (const dx of [-W, 0, W]) shade(x + dx, y, rx * 1.1, ry * 1.2);
  for (const [x, y, rx, ry] of clouds) for (const dx of [-W, 0, W]) puff(x + dx, y - ry * 0.25, rx, ry);
  // painterly brush streaks: thin blue-grey and white strokes dragged sideways through the lower halves of the clouds
  for (const [x, y, rx, ry] of clouds) { if (r() > 0.55) continue; for (let q = 0; q < 3; q++) { const yy = y + ry * (0.05 + 0.35 * r()), xx = x + (r() - 0.5) * rx, L = rx * (0.8 + r());
    g.strokeStyle = r() > 0.4 ? 'rgba(124,130,190,.35)' : 'rgba(255,255,255,.5)'; g.lineWidth = 2 + r() * 5; g.beginPath(); g.moveTo(xx - L, yy); g.quadraticCurveTo(xx, yy + (r() - 0.5) * 12, xx + L, yy + (r() - 0.5) * 8); g.stroke(); } }
  // wisps
  g.strokeStyle = 'rgba(255,255,255,.35)'; for (let k = 0; k < 160; k++) { const el = 6 + 40 * r(), y = (H / 2) * (1 - el / 90), x = r() * W, L = 80 + r() * 300;
    g.lineWidth = 2 + r() * 6; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + L * 0.3, y - 10 * r(), x + L * 0.7, y + 10 * r(), x + L, y + (r() - 0.5) * 20); g.stroke(); }
  { const c2 = document.createElement('canvas'); c2.width = W; c2.height = H; const g2 = c2.getContext('2d')!; g2.filter = 'blur(1.5px)'; g2.drawImage(c, 0, 0); g.clearRect(0, 0, W, H); g.drawImage(c2, 0, 0); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t;
}
/** sky dome shader: equirect lookup by view direction (no fog, no lighting) */
const skyMat = (map: THREE.Texture) => new THREE.ShaderMaterial({uniforms: {map: {value: map}}, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: 'uniform sampler2D map; varying vec3 vD; void main(){ float u = atan(vD.x, -vD.z) / 6.2831853 + 0.5; float el = asin(clamp(vD.y, -1.0, 1.0)); float v = clamp(0.5 + 0.5 * el / 1.5707963, 0.0, 1.0); gl_FragColor = texture2D(map, vec2(u, v));\n#include <colorspace_fragment>\n}'});
/** red-brown mud with blue sky puddles (puddles flat + glossy in the roughness by colour), tyre ruts / craters */
function mudPaint(seed: number) {
  return paint(1024, 1024, seed, (g, h, r: Rnd) => {
    g.fillStyle = '#8a5a44'; g.fillRect(0, 0, 1024, 1024);
    for (let k = 0; k < 90; k++) { const x = r() * 1024, y = r() * 1024, rr = 30 + r() * 120, gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, r() > 0.5 ? 'rgba(60,34,26,.35)' : 'rgba(170,120,90,.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, 2 * rr, 2 * rr); }
    for (let k = 0; k < 14000; k++) { const x = r() * 1024, y = r() * 1024; g.fillStyle = r() > 0.5 ? 'rgba(255,220,190,.12)' : 'rgba(40,20,14,.16)'; g.fillRect(x, y, 2, 2); h.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.2)' : 'rgba(0,0,0,.2)'; h.fillRect(x, y, 2, 2); }
    for (let k = 0; k < 16; k++) { const x = r() * 1024, y = r() * 1024, rx = 30 + r() * 90, ry = rx * (0.3 + 0.4 * r());
      g.fillStyle = '#9fbde6'; g.beginPath(); g.ellipse(x, y, rx, ry, r() * 3, 0, 7); g.fill(); g.strokeStyle = 'rgba(240,240,250,.8)'; g.lineWidth = 3; g.stroke();
      h.fillStyle = '#606060'; h.beginPath(); h.ellipse(x, y, rx, ry, 0, 0, 7); h.fill(); }
  });
}
/** concrete plank revetment: pale grey-lilac boards with dark vertical seams, bolt dots, grime at the bottom */
function wallPaint(seed: number) {
  return paint(512, 512, seed, (g, h, r: Rnd) => {
    g.fillStyle = '#e6e8ee'; g.fillRect(0, 0, 512, 512); const n = 4;
    for (let i = 0; i < n; i++) { const x = (i * 512) / n; g.fillStyle = `rgba(${215 + r() * 25},${218 + r() * 25},${226 + r() * 25},.6)`; g.fillRect(x, 0, 512 / n, 512);
      g.fillStyle = '#5a5866'; g.fillRect(x, 0, 3, 512); h.fillStyle = '#202020'; h.fillRect(x, 0, 4, 512);
      for (let j = 0; j < 3; j++) { const y = 60 + j * 170; g.fillStyle = '#3a3846'; g.beginPath(); g.arc(x + 512 / n / 2, y, 5, 0, 7); g.fill(); } }
    for (let k = 0; k < 6; k++) { const y = r() * 512; g.fillStyle = 'rgba(120,116,130,.35)'; g.fillRect(0, y, 512, 2); }
    const gr = g.createLinearGradient(0, 380, 0, 512); gr.addColorStop(0, 'rgba(90,70,60,0)'); gr.addColorStop(1, 'rgba(90,70,60,.45)'); g.fillStyle = gr; g.fillRect(0, 380, 512, 132);
  });
}
/** sandbag: a rounded pillow (squashed sphere) with a tied-end crease; cream canvas colour */
function sandbagGeo() { const g = new THREE.SphereGeometry(1, 20, 12), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), sq = Math.pow(Math.abs(x), 6);
    p.setXYZ(i, Math.sign(x) * Math.pow(Math.abs(x), 0.55) * 0.5, y * 0.2 * (1 - 0.35 * sq), z * 0.27 * (1 - 0.3 * sq)); }
  g.computeVertexNormals(); return g; }
export function useTrenchMats() {
  return useMemo(() => {
    const mp = mudPaint(51), wp = wallPaint(53);
    const mud = new THREE.MeshStandardMaterial({map: tex(mp.c, [30, 30]), normalMap: normalTex(mp.hc, 2, [30, 30]), roughness: 0.55, metalness: 0.0});
    const wall = new THREE.MeshStandardMaterial({map: tex(wp.c, [8, 1]), normalMap: normalTex(wp.hc, 2.5, [8, 1]), roughness: 0.85, color: '#dfe8f6'});
    const bag = new THREE.MeshStandardMaterial({color: '#efe3c6', roughness: 0.9, map: sign(128, 128, (g, w, h) => { g.fillStyle = '#f2e6ca'; g.fillRect(0, 0, w, h); const r = rng(3);
      for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.25)' : 'rgba(150,120,80,.18)'; g.fillRect(r() * w, r() * h, 2, 2); } })});
    const crate = pbr(woodPlanks(70, 30, 42, 3, 61), {rep: [1, 1], rough: 0.75, tint: '#c8d09a'});
    const wood = pbr(woodPlanks(32, 40, 46, 2, 63), {rep: [1, 2], rough: 0.7});
    const box = pbr(woodPlanks(25, 35, 20, 4, 65), {rep: [1, 1], rough: 0.6});
    const stake = new THREE.MeshStandardMaterial({color: '#a0603a', roughness: 0.8});
    const wire = new THREE.MeshStandardMaterial({color: '#3a2a22', roughness: 0.6, metalness: 0.4});
    const tree = pbr(woodPlanks(40, 45, 72, 9, 67, true), {rep: [3, 2], rough: 0.8, ns: 2, tint: '#f4e2b8'});
    const smoke = new THREE.MeshBasicMaterial({color: '#d8d4da', map: radialTex(0.3), transparent: true, depthWrite: false, opacity: 0.7, fog: false});
    const town = new THREE.MeshStandardMaterial({color: '#7a7488', roughness: 1});
    const sky = skyMat(paintedSky(71, {rot: -177}));   // v2 swirling painted masses (skypaint.ts; rot puts the big swirl + low band in the 19_rctrench view); v1 puffs: skyCanvas(71)
    return {mud, wall, bag, crate, wood, box, stake, wire, tree, smoke, town, sky, bagGeo: sandbagGeo()};
  }, []);
}
export type TrenchMats = ReturnType<typeof useTrenchMats>;
const Bx: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3}> = ({p, s, m, r}) => <mesh geometry={BOX} material={m} position={p} scale={s} rotation={r} castShadow receiveShadow />;
/** the trench layout (front wall face at z = 0, parapet top y = TOP, field level = TOP) */
export const TRENCH = {TOP: 1.72, X0: -14, X1: 30, BACK: 6.2};
export const TrenchSet: React.FC<{m: TrenchMats; f: number; cam: V3; tree?: V3}> = ({m, f, cam, tree = [7, 0, -48]}) => {
  const {TOP, X0, X1, BACK} = TRENCH, L = X1 - X0;
  /** sandbags: 3 staggered rows on the front parapet + 2 rows on the back parapet (foreground, out of focus) */
  const bags = useMemo(() => { const out: THREE.Matrix4[] = [], o = new THREE.Object3D(), r = rng(13);
    const row = (z: number, y: number, x0: number, x1: number, off: number) => { for (let x = x0 + off; x < x1; x += 0.82) { o.position.set(x + (r() - 0.5) * 0.06, y, z + (r() - 0.5) * 0.06);
      o.rotation.set((r() - 0.5) * 0.08, (r() - 0.5) * 0.15, (r() - 0.5) * 0.06); o.scale.set(0.8 + r() * 0.1, 1.15 + r() * 0.2, 1.05); o.updateMatrix(); out.push(o.matrix.clone()); } };
    for (let k = 0; k < 2; k++) { row(-0.25, TOP + 0.12 + k * 0.21, X0, X1, (k % 2) * 0.41); row(-0.75, TOP + 0.12 + k * 0.21, X0, X1, ((k + 1) % 2) * 0.41); }
    row(3.6, 1.62, -8.9, -5.6, 0); row(3.6, 1.83, -8.6, -6.3, 0.4); row(3.2, 1.62, -8.3, -6.0, 0.2);
    for (let k = 0; k < 2; k++) { row(BACK + 0.35, TOP - 0.25 + k * 0.21, X0, X1, (k % 2) * 0.41); row(BACK + 0.85, TOP - 0.25 + k * 0.21, X0, X1, ((k + 1) % 2) * 0.41); }
    const im = new THREE.InstancedMesh(m.bagGeo, m.bag, out.length); out.forEach((q, i) => im.setMatrixAt(i, q)); im.castShadow = true; im.receiveShadow = true; return im; }, [m]);
  /** barbed-wire stake rows out on the field */
  const stakes = useMemo(() => { const im = new THREE.InstancedMesh(CYL, m.stake, 900), o = new THREE.Object3D(), r = rng(17); let n = 0;
    for (let row = 0; row < 14; row++) { const z = -6 - row * 7 - r() * 3; for (let x = -60; x < 80 && n < 900; x += 1.6 + r()) { o.position.set(x, TOP + 0.45, z + (r() - 0.5));
      o.rotation.set((r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3); o.scale.set(0.045, 0.9 + r() * 0.3, 0.045); o.updateMatrix(); im.setMatrixAt(n++, o.matrix); } }
    im.count = n; im.castShadow = true; return im; }, [m]);
  const skyMesh = useMemo(() => new THREE.Mesh(new THREE.SphereGeometry(400, 48, 24), m.sky), [m]);
  skyMesh.position.set(cam[0], cam[1], cam[2]); skyMesh.renderOrder = -10;
  const t = f / 30;
  return <group>
    <primitive object={skyMesh} />
    {/* field + trench floor */}
    <mesh material={m.mud} position={[0, TOP, -150]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[500, 300]} /></mesh>
    <mesh material={m.wood} position={[(X0 + X1) / 2, 0.02, BACK / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[L, BACK]} /></mesh>
    <mesh material={m.mud} position={[0, TOP, BACK + 55]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[500, 110]} /></mesh>
    {/* front revetment wall (face at z = 0) + back wall */}
    <mesh material={m.wall} position={[(X0 + X1) / 2, TOP / 2, 0]} receiveShadow castShadow><planeGeometry args={[L, TOP]} /></mesh>
    <mesh material={m.wall} position={[(X0 + X1) / 2, TOP / 2, BACK]} rotation={[0, Math.PI, 0]} receiveShadow><planeGeometry args={[L, TOP]} /></mesh>
    {Array.from({length: Math.floor(L / 2.4)}, (_, i) => <Bx key={'pst' + i} p={[X0 + 1 + i * 2.4, TOP / 2, 0.05]} s={[0.12, TOP, 0.1]} m={m.wood} />)}
    <primitive object={bags} />
    {/* ladder, crate stacks, the dark box (field radio) on the bags */}
    <group position={[-1.45, 0, 0.32]} rotation={[-0.22, 0, 0]}>{[-0.24, 0.24].map((x) => <Bx key={x} p={[x, 1.25, 0]} s={[0.06, 2.6, 0.06]} m={m.wood} />)}
      {Array.from({length: 8}, (_, i) => <Bx key={'r' + i} p={[0, 0.2 + i * 0.32, 0]} s={[0.5, 0.04, 0.05]} m={m.wood} />)}</group>
    {[[-0.75, 0.55], [0.35, 0.62]].map(([x, z], i) => <group key={'cr' + i}>
      <Bx p={[x, 0.24, z]} s={[0.62, 0.46, 0.5]} m={m.crate} r={[0, 0.06 * (i ? 1 : -1), 0]} /><Bx p={[x + 0.02, 0.7, z]} s={[0.58, 0.44, 0.48]} m={m.crate} r={[0, -0.05, 0]} /></group>)}
    <Bx p={[2.2, TOP + 0.85, -0.45]} s={[0.75, 0.48, 0.42]} m={m.box} />
    <primitive object={stakes} />
    {/* the dead tree out in no-man's land */}
    <group position={tree}>
      <mesh material={m.tree} position={[0, TOP + 3.6, 0]} castShadow><cylinderGeometry args={[0.6, 0.85, 7.2, 20, 1]} /></mesh>
      <mesh material={m.tree} position={[0, TOP + 0.5, 0]} castShadow><cylinderGeometry args={[0.85, 1.6, 1.0, 20, 1]} /></mesh>
      <mesh material={m.tree} position={[0, TOP + 7.0, 0]} castShadow><cylinderGeometry args={[0.95, 0.6, 0.8, 20, 1]} /></mesh>
      {Array.from({length: 7}, (_, i) => <mesh key={i} material={m.tree} position={[Math.cos(i * 0.9) * 0.45, TOP + 7.6, Math.sin(i * 0.9) * 0.45]} rotation={[Math.sin(i) * 0.4, 0, Math.cos(i * 1.3) * 0.4]} castShadow>
        <coneGeometry args={[0.16, 1.4, 6]} /></mesh>)}
    </group>
    {/* smoke columns + far town silhouette on the left horizon */}
    {[[-70, -160], [-58, -170], [-40, -190]].map(([x, z], i) => Array.from({length: 7}, (_, k) => <mesh key={i + ':' + k} geometry={PLANE} material={m.smoke}
      position={[x + k * 1.6 + Math.sin(t + k) * 0.5, TOP + 3 + k * 4.2, z]} scale={6 + k * 2.2} onUpdate={(o) => o.lookAt(cam[0], cam[1], cam[2])} />))}
    {Array.from({length: 18}, (_, i) => <Bx key={'tw' + i} p={[-90 + i * 4.2, TOP + 2 + (i % 3) * 1.5, -210 - (i % 4) * 5]} s={[3.5, 4 + (i % 3) * 3, 3]} m={m.town} />)}
  </group>;
};
