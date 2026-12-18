// 25_rcroad WORLD A - the sunny RC highway ("Why Drivers Started Filming The Road" 1.5-19.3 s), measured on the RC frames:
// light grey fine-grain asphalt with dark tyre streaks, short white dashes, a yellow inner edge line, a white concrete median barrier,
// a solid white outer edge, a paved shoulder, a grass verge, a long beige sound wall, green round trees + dark conifers, wooden power
// poles, a green overhead sign gantry far down the road, a saturated blue sky that goes almost white at the horizon, small puffy
// cartoon clouds with flat blue-grey bellies.
// Axes: the road runs along x; traffic in "our" carriageway drives toward +x. z: median barrier at -2, lanes 0..11.1, verge, wall.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {rng, sign} from '../../engine/kits/rcworld/mats';
import {Trees3D, RAIN_TINT} from './trees3d';

export type V3 = [number, number, number];
export const ROAD = {LANE: 3.7, N: 3, MED: -1.9, X0: -700, X1: 700, SHO: 2.6, VERGE: 7, WALL: 17,
  lane: (i: number) => (i + 0.5) * 3.7, edge: 11.1};
const BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1);

function asphaltCanvas(g: CanvasRenderingContext2D, w: number, h: number) {
  // base: light grey (RC reads ~#9a9ca2 in sun), fine salt-and-pepper grain
  g.fillStyle = '#8e949c'; g.fillRect(0, 0, w, h); const r = rng(41), img = g.getImageData(0, 0, w, h), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 34 + (r() > 0.985 ? 40 : 0) - (r() > 0.97 ? 35 : 0); d[i] += n; d[i + 1] += n; d[i + 2] += n + 2; }
  g.putImageData(img, 0, 0);
  // tyre streaks: long darker bands along the travel direction (u = along x) in each wheel track
  for (const v of [0.18, 0.34, 0.66, 0.82]) for (let k = 0; k < 6; k++) { const y = (v + (r() - 0.5) * 0.05) * h;
    g.strokeStyle = `rgba(40,42,48,${0.025 + r() * 0.04})`; g.lineWidth = 4 + r() * 9; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 64) g.lineTo(x, y + Math.sin(x / 90 + k) * 6); g.stroke(); }
  // a few thin skid arcs (RC has faint curved black marks)
  for (let k = 0; k < 5; k++) { g.strokeStyle = `rgba(25,25,30,${0.12 + r() * 0.1})`; g.lineWidth = 2 + r() * 2; g.beginPath(); const y = r() * h, x = r() * w; g.moveTo(x, y);
    g.quadraticCurveTo(x + 200, y + (r() - 0.5) * 120, x + 420, y + (r() - 0.5) * 60); g.stroke(); }
}
function grassCanvas(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = '#6aa83a'; g.fillRect(0, 0, w, h); const r = rng(53);
  for (let k = 0; k < 9000; k++) { const l = 30 + r() * 30; g.fillStyle = `hsl(${88 + r() * 18},${45 + r() * 20}%,${l}%)`; g.fillRect(r() * w, r() * h, 2, 3 + r() * 4); }
}
function wallCanvas(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = '#ece9e1'; g.fillRect(0, 0, w, h); const r = rng(61);
  for (let i = 0; i < 4; i++) { const x = (i * w) / 4; g.fillStyle = 'rgba(150,145,135,.22)'; g.fillRect(x, 0, 2, h); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x + 2, 0, 2, h); }
  for (let k = 0; k < 2500; k++) { g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.12)' : 'rgba(90,80,70,.08)'; g.fillRect(r() * w, r() * h, 2, 2); }
  g.fillStyle = 'rgba(80,72,60,.25)'; g.fillRect(0, h - 10, w, 10);
}
function leafCanvas(g: CanvasRenderingContext2D, w: number, h: number) {
  // leafy speckle: many small leaves in light and dark greens, so a clump reads as foliage, not a smooth ball
  g.fillStyle = '#4c8a30'; g.fillRect(0, 0, w, h); const r = rng(77);
  for (let k = 0; k < 7000; k++) { const l = 18 + r() * 34; g.fillStyle = `hsl(${92 + r() * 22},${42 + r() * 22}%,${l}%)`; g.beginPath(); g.ellipse(r() * w, r() * h, 2 + r() * 3, 1 + r() * 2, r() * 3, 0, 7); g.fill(); }
}
function cloudCanvas(g: CanvasRenderingContext2D, w: number, h: number, seed: number) {
  // RC cumulus: a tall rounded crown in the middle, smaller domes stepping down to each side, a dead-flat base, the lower third shaded blue-grey
  const r = rng(seed), base = h * 0.78, cx = w * (0.42 + r() * 0.16);
  const puffs: {x: number; y: number; rad: number}[] = [];
  for (let i = 0; i < 22; i++) { const u = (r() - 0.5) * 2, x = cx + u * w * 0.4, fall = 1 - Math.abs(u) * 0.72, rad = h * (0.1 + r() * 0.1) * (0.55 + fall * 0.75);
    puffs.push({x, rad, y: base - rad * 0.25 - fall * h * (0.12 + r() * 0.16)}); }
  for (const p of puffs) { const gr = g.createRadialGradient(p.x - p.rad * 0.2, p.y - p.rad * 0.35, p.rad * 0.15, p.x, p.y, p.rad);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(250,252,255,.92)'); gr.addColorStop(0.82, 'rgba(244,248,255,.45)'); gr.addColorStop(1, 'rgba(240,246,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, p.rad, 0, 7); g.fill(); }
  g.globalCompositeOperation = 'source-atop'; const bl = g.createLinearGradient(0, base - h * 0.3, 0, base); bl.addColorStop(0, 'rgba(170,192,228,0)'); bl.addColorStop(0.55, 'rgba(176,196,228,.32)'); bl.addColorStop(1, 'rgba(158,180,220,.55)');
  g.fillStyle = bl; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fillRect(0, base, w, h - base); g.globalCompositeOperation = 'source-over';
}
function signCanvas(g: CanvasRenderingContext2D, w: number, h: number, txt: string[]) {
  g.fillStyle = '#16794a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2f2f2'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = '#f4f4f4'; g.font = `bold ${h * 0.24}px sans-serif`; g.textAlign = 'center'; txt.forEach((t, i) => g.fillText(t, w / 2, h * (0.4 + i * 0.32)));
}

export function useRoadMats() {
  return useMemo(() => {
    const T = (m: THREE.MeshStandardMaterial, rx: number, ry: number) => { m.map!.wrapS = m.map!.wrapT = THREE.RepeatWrapping; m.map!.repeat.set(rx, ry); m.map!.anisotropy = 16; return m; };
    // asphalt tile = 16 m along x, 11.1 m across (one carriageway)
    const asphalt = T(new THREE.MeshStandardMaterial({map: sign(1024, 712, asphaltCanvas), roughness: 0.92, envMapIntensity: 0}), (ROAD.X1 - ROAD.X0) / 16, 1);
    const shoulder = T(new THREE.MeshStandardMaterial({map: sign(1024, 712, asphaltCanvas), roughness: 0.95, envMapIntensity: 0, color: '#e6e6e6'}), (ROAD.X1 - ROAD.X0) / 16, 1);
    const grass = T(new THREE.MeshStandardMaterial({map: sign(512, 512, grassCanvas), roughness: 1, envMapIntensity: 0}), (ROAD.X1 - ROAD.X0) / 6, 3);
    const wall = T(new THREE.MeshStandardMaterial({map: sign(512, 256, wallCanvas), roughness: 0.9, envMapIntensity: 0, emissive: '#a6a399', emissiveIntensity: 0.72}), (ROAD.X1 - ROAD.X0) / 16, 1);
    const white = new THREE.MeshStandardMaterial({color: '#f2f2ee', roughness: 0.6, envMapIntensity: 0}), yellow = new THREE.MeshStandardMaterial({color: '#f0c419', roughness: 0.6, envMapIntensity: 0});
    const barrier = new THREE.MeshStandardMaterial({color: '#e4e2dc', roughness: 0.85, envMapIntensity: 0});
    const pole = new THREE.MeshStandardMaterial({color: '#5a4636', roughness: 0.9}), steel = new THREE.MeshStandardMaterial({color: '#b9bec6', roughness: 0.35, metalness: 0.7});
    const lmap = sign(512, 512, leafCanvas); lmap.wrapS = lmap.wrapT = THREE.RepeatWrapping;
    const leaf = ['#6a9e4c', '#a6cf74', '#4a8040', '#88bb5c'].map((c) => new THREE.MeshStandardMaterial({color: c, map: lmap, roughness: 0.95, envMapIntensity: 0, flatShading: true, emissive: '#4f8a34', emissiveIntensity: 0.34}));
    const pine = new THREE.MeshStandardMaterial({color: '#2a5a2c', roughness: 0.95, envMapIntensity: 0.15}), trunk = new THREE.MeshStandardMaterial({color: '#6b5240', roughness: 0.9});
    const clouds = [0, 1, 2, 3].map((i) => new THREE.MeshBasicMaterial({map: sign(512, 256, (g, w, h) => cloudCanvas(g, w, h, 70 + i)), transparent: true, depthWrite: false, fog: false}));
    const signs = [['NORTH', 'EXIT 24'], ['DOWNTOWN', '1 MILE']].map((t) => new THREE.MeshStandardMaterial({map: sign(512, 256, (g, w, h) => signCanvas(g, w, h, t)), roughness: 0.5}));
    const wire = new THREE.LineBasicMaterial({color: '#2a2a2e'});
    return {asphalt, shoulder, grass, wall, white, yellow, barrier, pole, steel, leaf, pine, trunk, clouds, signs, wire};
  }, []);
}
export type RoadMats = ReturnType<typeof useRoadMats>;

const Bx: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean}> = ({p, s, m, r, cast = true}) =>
  <mesh geometry={BOX} material={m} position={p} scale={s} rotation={r} castShadow={cast} receiveShadow />;
// v3 (Dec 15): long flats are split into 8 m pieces. One 1400 m triangle pair made the GPU's clipping/UV interpolation lose precision, so the
// asphalt texture slid a few cm back and forth from frame to frame (the "ground shaking" in motion) while the geometry stood still.
const SEG = new Map<number, THREE.PlaneGeometry>();
const segPlane = (n: number) => { let g = SEG.get(n); if (!g) { g = new THREE.PlaneGeometry(1, 1, n, 1); SEG.set(n, g); } return g; };
const Flat: React.FC<{x0: number; x1: number; z0: number; z1: number; y?: number; m: THREE.Material}> = ({x0, x1, z0, z1, y = 0, m}) =>
  <mesh geometry={x1 - x0 > 16 ? segPlane(Math.ceil((x1 - x0) / 8)) : PLANE} material={m} position={[(x0 + x1) / 2, y, (z0 + z1) / 2]} rotation={[-Math.PI / 2, 0, 0]} scale={[x1 - x0, z1 - z0, 1]} receiveShadow />;

/** a jersey barrier run (cross-section: wide foot, sloped face, narrow top) */
const Jersey: React.FC<{z: number; m: THREE.Material}> = ({z, m}) => {
  const geo = useMemo(() => { const s = new THREE.Shape([[-0.3, 0], [0.3, 0], [0.3, 0.08], [0.2, 0.33], [0.1, 0.82], [-0.1, 0.82], [-0.2, 0.33], [-0.3, 0.08]].map(([a, b]) => new THREE.Vector2(a, b)));
    const g = new THREE.ExtrudeGeometry(s, {depth: ROAD.X1 - ROAD.X0, bevelEnabled: false}); g.rotateY(Math.PI / 2); g.translate(ROAD.X0, 0, 0); return g; }, []);
  return <mesh geometry={geo} material={m} position={[0, 0, z]} castShadow receiveShadow />;
};

type Tree = {p: V3; h: number; kind: 'round' | 'pine'; c: number};
function trees(seed: number, z0: number, z1: number, n: number, hs = 1, xa = -80, xb = 480): Tree[] {
  const r = rng(seed); return Array.from({length: n}, () => ({p: [xa + r() * (xb - xa), 0, z0 + r() * (z1 - z0)] as V3, h: (9 + r() * 8) * hs, kind: r() > 0.88 ? 'pine' : 'round', c: Math.floor(r() * 4)}));
}
const SPH = new THREE.IcosahedronGeometry(1, 1), CONE = new THREE.ConeGeometry(1, 1, 9), CYL = new THREE.CylinderGeometry(1, 1, 1, 8);
/** RC broadleaf trees: each crown is ~26 small leafy clumps (lighter on top, darker underneath), drawn as instanced meshes */
const Forest: React.FC<{list: Tree[]; m: RoadMats}> = ({list, m}) => {
  const meshes = useMemo(() => {
    const blobs: THREE.Matrix4[][] = [[], [], [], []], trunks: THREE.Matrix4[] = [], cones: THREE.Matrix4[] = [], M = (p: V3, s: V3) => new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion(), new THREE.Vector3(...s));
    for (const t of list) {
      const [x, , z] = t.p, r = rng(1 + Math.abs(Math.floor(x * 13 + z * 7)));
      if (t.kind === 'pine') { trunks.push(M([x, 0.8, z], [0.18, 1.6, 0.18])); cones.push(M([x, t.h * 0.55, z], [t.h * 0.1, t.h * 0.95, t.h * 0.1])); continue; }
      // RC oaks: a tall bare trunk, 3-5 branches, each ending in its own small cluster of leafy clumps, sky between the clusters
      trunks.push(M([x, t.h * 0.3, z], [0.17, t.h * 0.6, 0.17]));
      const far = x < -80 || x > 480, n = far ? 3 : 4 + Math.floor(r() * 3), up = new THREE.Vector3(0, 1, 0);
      if (!far) for (let i = 0; i < 6; i++) { const s = t.h * (0.13 + r() * 0.05), a = r() * 6.28, q = t.h * 0.12; blobs[i < 2 ? 3 : i < 4 ? 1 : 0].push(M([x + Math.cos(a) * q, t.h * (0.66 + r() * 0.14), z + Math.sin(a) * q], [s, s * 0.8, s])); }
      for (let b = 0; b < n; b++) { const a = (b / n) * 6.28 + r() * 0.9, d = t.h * (0.1 + r() * 0.2), y = t.h * (0.42 + r() * 0.48), y0 = t.h * (0.28 + r() * 0.12);
        const cx = x + Math.cos(a) * d, cz = z + Math.sin(a) * d, dir = new THREE.Vector3(cx - x, y - y0, cz - z), len = dir.length();
        trunks.push(new THREE.Matrix4().compose(new THREE.Vector3((x + cx) / 2, (y0 + y) / 2, (z + cz) / 2), new THREE.Quaternion().setFromUnitVectors(up, dir.normalize()), new THREE.Vector3(0.07, len, 0.07)));
        const top = (y / t.h - 0.42) / 0.48;
        for (let i = 0; i < (far ? 4 : 10); i++) { const s = t.h * (far ? 0.1 : 0.06 + r() * 0.04), q = t.h * 0.09;
          const k = top > 0.6 ? (r() > 0.4 ? 3 : 1) : top > 0.3 ? (r() > 0.5 ? 1 : 0) : (r() > 0.4 ? 0 : 2);
          blobs[k].push(M([cx + (r() - 0.5) * 2 * q, y + (r() - 0.4) * q, cz + (r() - 0.5) * 2 * q], [s, s * 0.85, s])); } }
    }
    const inst = (g: THREE.BufferGeometry, mat: THREE.Material, L: THREE.Matrix4[]) => { const im = new THREE.InstancedMesh(g, mat, Math.max(1, L.length)); L.forEach((x, i) => im.setMatrixAt(i, x)); im.count = L.length; im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; return im; };
    return [...blobs.map((L, i) => inst(SPH, m.leaf[i], L)), inst(CYL, m.trunk, trunks), inst(CONE, m.pine, cones)];
  }, [list, m]);
  return <group>{meshes.map((o, i) => <primitive key={i} object={o} />)}</group>;
};
const Pole: React.FC<{x: number; z: number; m: RoadMats}> = ({x, z, m}) => <group position={[x, 0, z]}>
  <mesh geometry={CYL} material={m.pole} position={[0, 5.5, 0]} scale={[0.13, 11, 0.13]} castShadow /><Bx p={[0, 10.3, 0]} s={[0.12, 0.12, 2.2]} m={m.pole} /></group>;

/** the green overhead gantry (RC POV shot 5.0-7.0 s): two signs over the lanes */
const Gantry: React.FC<{x: number; m: RoadMats}> = ({x, m}) => <group position={[x, 0, 0]}>
  {[ROAD.MED - 0.6, ROAD.edge + 1.8].map((z) => <mesh key={z} geometry={CYL} material={m.steel} position={[0, 3.8, z]} scale={[0.18, 7.6, 0.18]} castShadow />)}
  <Bx p={[0, 7.4, (ROAD.MED + ROAD.edge) / 2 + 0.6]} s={[0.25, 0.25, ROAD.edge - ROAD.MED + 2.4]} m={m.steel} />
  {[2.4, 7.6].map((z, i) => <mesh key={z} material={m.signs[i]} position={[-0.16, 6.6, z]} rotation={[0, -Math.PI / 2, 0]} scale={[3.8, 1.9, 1]} geometry={PLANE} />)}</group>;

export const CLOUDS = (() => { const r = rng(88); return Array.from({length: 26}, (_, i) => { const a = r() * 6.283, d = 300 + r() * 60;
  return {p: [Math.cos(a) * d, 16 + r() * 80, Math.sin(a) * d] as V3, s: 14 + r() * 22, k: i % 4}; }); })();

/** RC rain (43.7+): long heavy dark-blue cloud bands across the whole sky, ahead of the road above all */
const CLOUDS_R = (() => { const r = rng(91); return Array.from({length: 40}, (_, i) => { const a = (i < 24 ? -0.9 + r() * 1.8 : r() * 6.283), d = 280 + r() * 70;
  return {p: [Math.cos(a) * d, 22 + r() * 120, Math.sin(a) * d] as V3, s: 30 + r() * 40, k: i % 4}; }); })();
const RAIN_C = new Map<THREE.Material, THREE.Material>();
const rainCloud = (src: THREE.Material) => { let o = RAIN_C.get(src); if (!o) { const c = (src as THREE.MeshBasicMaterial).clone(); c.color.set('#5a7898'); c.opacity = 0.62; RAIN_C.set(src, c); o = c; } return o; };

/** sky dome: RC day blue, nearly white at the horizon (strong haze), no warm golden band */
export const SKY_MIX = {stars: false};
export const RoadSky: React.FC<{cam: V3; m: RoadMats; dusk?: boolean; night?: boolean; clouds?: boolean; rain?: boolean}> = ({cam, m, dusk = false, night = false, clouds = true, rain = false}) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, fog: false, uniforms: {uDusk: {value: 0}, uNight: {value: 0}, uRain: {value: 0}, uStars: {value: 0}},
    vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uDusk; uniform float uNight; uniform float uRain; uniform float uStars; varying vec3 vD;
    float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float stars(vec3 d){ float el = asin(clamp(d.y, -1.0, 1.0)), az = atan(d.z, d.x); vec2 g = vec2(az * 46.0, el * 46.0), id = floor(g), f = fract(g) - 0.5;
      if (h21(id) < 0.62) return 0.0; vec2 o = vec2(h21(id + 3.1), h21(id + 7.7)) - 0.5; float r = length((f - o * 0.7) * vec2(max(cos(el), 0.2), 1.0));
      return smoothstep(0.075, 0.0, r) * (0.25 + 0.75 * pow(h21(id + 1.7), 2.0)); }
    void main(){ float y = clamp(vD.y, -0.2, 1.0);
      vec3 top = vec3(0.0, 0.24, 0.70), mid = vec3(0.02, 0.44, 0.95), hor = vec3(0.80, 0.90, 0.99);
      vec3 c = y > 0.12 ? mix(mid, top, smoothstep(0.12, 0.75, y)) : mix(hor, mid, smoothstep(-0.02, 0.12, y));
      // RC dusk (19.3-27.7): deep blue-violet top, lavender, pink, a pale orange band on the horizon
      vec3 dt = vec3(0.07, 0.07, 0.52), dm = vec3(0.24, 0.18, 0.80), dp = vec3(0.70, 0.52, 0.88), dh = vec3(1.0, 0.78, 0.60);
      vec3 d = y > 0.32 ? mix(dm, dt, smoothstep(0.32, 0.9, y)) : y > 0.07 ? mix(dp, dm, smoothstep(0.07, 0.32, y)) : mix(dh, dp, smoothstep(-0.02, 0.07, y));
      // RC night (27.7+): deep royal blue overhead, a lighter blue band on the horizon
      vec3 nt = vec3(0.01, 0.03, 0.22), nm = vec3(0.03, 0.09, 0.42), nh = vec3(0.16, 0.26, 0.62);
      vec3 n = y > 0.15 ? mix(nm, nt, smoothstep(0.15, 0.8, y)) : mix(nh, nm, smoothstep(-0.02, 0.15, y));
      // RC rain (43.7+): overcast steel blue overhead, pale grey-blue haze at the horizon
      vec3 rt = vec3(0.04, 0.30, 0.50), rm = vec3(0.36, 0.56, 0.66), rh = vec3(0.74, 0.84, 0.85);
      vec3 rr = y > 0.1 ? mix(rm, rt, smoothstep(0.1, 0.7, y)) : mix(rh, rm, smoothstep(-0.02, 0.1, y));
      vec3 col = mix(mix(mix(c, d, uDusk), n, uNight), rr, uRain);
      if (uStars > 0.5) { vec3 D = normalize(vD); col += vec3(0.82, 0.86, 1.0) * 1.3 * stars(D) * smoothstep(0.1, 0.32, y);
        vec3 M = normalize(vec3(-0.2, 0.2, 0.96)); float a = acos(clamp(dot(D, M), -1.0, 1.0));
        col += vec3(0.55, 0.55, 0.9) * 0.22 * exp(-a * 7.0) + vec3(1.0, 0.97, 0.88) * 2.2 * smoothstep(0.034, 0.03, a); }
      gl_FragColor = vec4(col, 1.0); }`}), []);
  mat.uniforms.uStars.value = night && SKY_MIX.stars ? 1 : 0; mat.uniforms.uDusk.value = dusk ? 1 : 0; mat.uniforms.uNight.value = night ? 1 : 0; mat.uniforms.uRain.value = rain ? 1 : 0;
  for (const cm of m.clouds) { cm.color.set(night ? '#3a4a8a' : dusk ? '#eadcf4' : rain ? '#8aa1b6' : '#ffffff'); cm.opacity = night ? 0.25 : 1; }
  return <group position={cam}>
    <mesh material={mat} scale={400} renderOrder={-10}><sphereGeometry args={[1, 32, 16]} /></mesh>
    {clouds && CLOUDS.map((c, i) => <mesh key={i} geometry={PLANE} material={m.clouds[c.k]} position={c.p} scale={[c.s * (dusk ? 5.2 : 2.9), c.s * (dusk ? 1.6 : 0.72), 1]} renderOrder={-9} onUpdate={(o) => o.lookAt(0, c.p[1] * 0.5, 0)} />)}
    {rain && CLOUDS_R.map((c, i) => <mesh key={'r' + i} geometry={PLANE} material={rainCloud(m.clouds[c.k])} position={c.p} scale={[c.s * 3.4, c.s * 0.5, 1]} renderOrder={-9} onUpdate={(o) => o.lookAt(0, c.p[1] * 0.5, 0)} />)}
  </group>;
};

/** RC 23-27.7 suburb row behind the guardrail: two-storey gable houses, cream / white / pale grey walls, dark roofs, white trim */
const HOUSES = (() => { const r = rng(41); const a: {x: number; z: number; w: number; d: number; h: number; c: number; rc: number; yaw: number}[] = [];
  for (let x = 120; x < 460; x += 13 + r() * 12) a.push({x, z: ROAD.edge + ROAD.SHO + 34 + r() * 10, w: 7 + r() * 3, d: 6 + r() * 1.5, h: 3.0 + r() * 0.6, c: Math.floor(r() * 4), rc: Math.floor(r() * 2), yaw: (r() - 0.5) * 0.12});
  return a; })();
const HOUSE_WALL = ['#f2ead8', '#f6f4ee', '#e2dccf', '#efe3c9'].map((c) => new THREE.MeshStandardMaterial({color: c, roughness: 0.85, emissive: c, emissiveIntensity: 0.22}));
const HOUSE_ROOF = ['#3d3a40', '#4a3c38'].map((c) => new THREE.MeshStandardMaterial({color: c, roughness: 0.8}));
const HOUSE_WIN = new THREE.MeshStandardMaterial({color: '#3a4556', roughness: 0.2, metalness: 0.3, emissive: '#ffcf8a', emissiveIntensity: 0.35});
const HOUSE_TRIM = new THREE.MeshStandardMaterial({color: '#fbfaf6', roughness: 0.7, emissive: '#fbfaf6', emissiveIntensity: 0.3});
const HOUSE_DOOR = new THREE.MeshStandardMaterial({color: '#6a4a3a', roughness: 0.7});
const ROOF = (() => { const sh = new THREE.Shape([new THREE.Vector2(-0.5, 0), new THREE.Vector2(0.5, 0), new THREE.Vector2(0, 0.45)]);
  const g = new THREE.ExtrudeGeometry(sh, {depth: 1, bevelEnabled: false}); g.translate(0, 0, -0.5); return g; })();
const Houses: React.FC<{m: RoadMats}> = () => <group>
  {HOUSES.map((h, i) => <group key={i} position={[h.x, 0, h.z]} rotation={[0, h.yaw, 0]}>
    <mesh geometry={BOX} material={HOUSE_WALL[h.c]} position={[0, h.h / 2, 0]} scale={[h.w, h.h, h.d]} castShadow receiveShadow />
    <mesh geometry={ROOF} material={HOUSE_ROOF[h.rc]} position={[0, h.h, 0]} rotation={[0, Math.PI / 2, 0]} scale={[h.d + 0.8, h.d + 0.8, h.w + 0.6]} castShadow />
    {/* two storeys of white-framed windows facing the road, a door, a chimney (RC 25-27) */}
    {[-0.33, 0, 0.33].flatMap((u) => [0.42].filter(() => u !== 0).map((v) => <group key={u + ':' + v} position={[u * h.w, v * h.h, -h.d / 2 - 0.03]}>
      <mesh geometry={BOX} material={HOUSE_TRIM} scale={[1.25, 1.35, 0.06]} /><mesh geometry={BOX} material={HOUSE_WIN} position={[0, 0, -0.02]} scale={[1.0, 1.1, 0.06]} />
      <mesh geometry={BOX} material={HOUSE_TRIM} position={[0, 0, -0.05]} scale={[0.08, 1.1, 0.04]} /></group>))}
    <mesh geometry={BOX} material={HOUSE_DOOR} position={[0, 1.05, -h.d / 2 - 0.04]} scale={[1.0, 2.1, 0.06]} />
    <mesh geometry={BOX} material={HOUSE_TRIM} position={[0, h.h * 0.47, -h.d / 2 - 0.05]} scale={[h.w + 0.1, 0.12, 0.1]} />
    <mesh geometry={BOX} material={HOUSE_ROOF[h.rc]} position={[h.w * 0.3, h.h + h.d * 0.45, 0.4]} scale={[0.7, 1.6, 0.7]} castShadow />
  </group>)}</group>;

/** far-side fence runs (x ranges) and small far houses [x, z, w, h] on the median side (RC 2.0 s) */
const OFENCE: [number, number][] = [[ROAD.X0, 4], [60, ROAD.X1]];
const FARHOUSES: [number, number, number, number][] = (() => { const r = rng(77), a: [number, number, number, number][] = []; for (let x = -120; x < 480; x += 18 + r() * 30) a.push([x, -58 - r() * 14, 5 + r() * 3, 3 + r() * 2.5]); return a; })();
export const Highway: React.FC<{m: RoadMats; open?: boolean; houses?: boolean; dusk?: boolean; rain?: boolean; wet?: boolean}> = ({m, open, houses, dusk, rain, wet}) => {
  const {X0, X1, MED, edge, SHO, VERGE, WALL} = ROAD, OPP = MED - 0.3 - edge, OWALL = OPP - SHO - 3.4;
  // RC dusk asphalt is a deep navy-violet, much darker than the day road
  m.asphalt.emissive.set(wet ? '#7d8a9c' : '#000000'); m.asphalt.color.set(wet ? '#b4bfcc' : rain ? '#47506a' : dusk || houses ? '#9a96bc' : '#ffffff');
  const near = useMemo(() => [...trees(19, WALL + 3, WALL + 10, 260, 0.75), ...trees(20, OWALL - 46, OWALL - 30, 160, 0.8), ...trees(5, WALL + 2, WALL + 40, 420), ...trees(6, -120, -62, 300), ...trees(15, WALL + 2, WALL + 45, 520, 1.1, -700, -80), ...trees(16, -120, -62, 300, 1.1, -700, -80), ...trees(17, WALL + 2, WALL + 45, 200, 1.1, 480, 700), ...trees(18, -120, -62, 140, 1.1, 480, 700)], []);
  // 'open' road (RC 16.2-19.3, the next week): no sound wall, dense trees right down to both verges
  const openT = useMemo(() => [...trees(21, edge + SHO + 26, edge + SHO + 46, 380, 0.95), ...trees(9, WALL + 34, WALL + 95, 620, 1.15), ...trees(11, edge + SHO + 10, edge + SHO + 28, 650, 0.5), ...trees(10, -60, OPP - SHO - 6, 380, 1.25), ...trees(12, OPP - SHO - 8, OPP - SHO - 2, 260, 0.4)], []);
  // dusk open road (RC 19.3-23): tall trees close on the far-side verge (screen left looking back), the median side only a low distant line
  const openD = useMemo(() => [...trees(23, edge + SHO + 22, edge + SHO + 40, 520, 0.9), ...trees(24, edge + SHO + 40, edge + SHO + 70, 420, 0.85), ...trees(10, -130, -60, 300, 0.85), ...trees(12, OPP - SHO - 30, OPP - SHO - 20, 160, 0.4)], []);
  // dusk suburb (RC 23-27.7): no undergrowth in front of the houses, tall trees standing behind and between them
  const openH = useMemo(() => [...trees(22, edge + SHO + 50, edge + SHO + 75, 300, 0.85), ...trees(9, WALL + 45, WALL + 100, 520, 0.8), ...trees(10, -60, OPP - SHO - 6, 380, 1.25), ...trees(12, OPP - SHO - 8, OPP - SHO - 2, 260, 0.4)], []);
  // RC rain (43.7+): dense woods right behind the outer guardrail, the median side as the open road
  const openR = useMemo(() => [...trees(31, edge + SHO + 8, edge + SHO + 22, 620, 0.45, 440, 720), ...trees(32, edge + SHO + 16, edge + SHO + 60, 700, 1.1, 440, 720), ...trees(33, -110, OPP - SHO - 6, 420, 1.2, 440, 720), ...trees(34, OPP - SHO - 8, OPP - SHO - 2, 200, 0.4, 440, 720)], []);
  m.grass.color.set(rain ? '#8aa294' : '#ffffff'); m.trunk.color.set(rain ? '#3e3a38' : '#6b5240');
  m.asphalt.roughness = rain ? 0.38 : 0.92; m.asphalt.envMapIntensity = rain ? 0.7 : 0;
  const dashes = useMemo(() => { const a: [number, number][] = []; for (let x = X0; x < X1; x += 12) for (const z of [3.7, 7.4]) a.push([x, z]); return a; }, []);
  return <group>
    {/* our carriageway + shoulders */}
    <Flat x0={X0} x1={X1} z0={0} z1={edge} m={m.asphalt} />
    <Flat x0={X0} x1={X1} z0={MED + 0.3} z1={0} m={m.shoulder} /><Flat x0={X0} x1={X1} z0={edge} z1={edge + SHO} m={m.shoulder} />
    {/* markings: yellow inner edge, white outer edge, 3 m dashes every 12 m */}
    <Flat x0={X0} x1={X1} z0={-0.25} z1={-0.1} y={0.006} m={m.yellow} /><Flat x0={X0} x1={X1} z0={edge - 0.15} z1={edge} y={0.006} m={m.white} />
    {dashes.map(([x, z], i) => <mesh key={i} geometry={PLANE} material={m.white} position={[x + 1.5, 0.006, z]} rotation={[-Math.PI / 2, 0, 0]} scale={[3, 0.15, 1]} />)}
    {/* median barrier, then the other carriageway (plain asphalt) and its verge */}
    <Jersey z={MED} m={m.barrier} />
    {/* far carriageway (oncoming), its shoulders and markings, then its verge and its own sound wall (RC 4.2, 8.6) */}
    <Flat x0={X0} x1={X1} z0={OPP} z1={MED - 0.3} m={m.asphalt} />
    <Flat x0={X0} x1={X1} z0={OPP - SHO} z1={OPP} m={m.shoulder} />
    <Flat x0={X0} x1={X1} z0={MED - 0.45} z1={MED - 0.3} y={0.006} m={m.yellow} /><Flat x0={X0} x1={X1} z0={OPP} z1={OPP + 0.15} y={0.006} m={m.white} />
    {dashes.map(([x, z], i) => <mesh key={'o' + i} geometry={PLANE} material={m.white} position={[x + 1.5, 0.006, MED - 0.3 - z]} rotation={[-Math.PI / 2, 0, 0]} scale={[3, 0.15, 1]} />)}
    <Flat x0={X0} x1={X1} z0={-90} z1={OPP - SHO} y={-0.01} m={m.grass} />
    {/* RC 1.5-3.3: beyond the far carriageway only a low panel fence that stops (gap 4..60 m), then open meadow, poles, far trees and small white houses */}
    {!open && OFENCE.map(([a, b]) => <React.Fragment key={'of' + a}><Bx p={[(a + b) / 2, 1.0, OWALL]} s={[b - a, 2.0, 0.2]} m={m.wall} />
      {Array.from({length: Math.floor((b - a) / 4)}, (_, i) => <Bx key={'ofp' + i} p={[a + i * 4, 1.05, OWALL + 0.12]} s={[0.22, 2.1, 0.2]} m={m.wall} />)}</React.Fragment>)}
    {!open && FARHOUSES.map((h, i) => <group key={'fh' + i} position={[h[0], 0, h[1]]}><Bx p={[0, h[3] / 2, 0]} s={[h[2], h[3], h[2] * 0.8]} m={m.wall} /><Bx p={[0, h[3] + 0.3, 0]} s={[h[2] + 0.4, 0.6, h[2] * 0.8 + 0.4]} m={m.pole} /></group>)}
    {!open && Array.from({length: 24}, (_, i) => <Pole key={'op' + i} x={X0 + 57 + i * 55} z={OWALL - 6} m={m} />)}
    {/* verge, sound wall */}
    <Flat x0={X0} x1={X1} z0={edge + SHO} z1={WALL + 50} y={-0.01} m={m.grass} />
    {!open && <Bx p={[(X0 + X1) / 2, 2.2, WALL]} s={[X1 - X0, 4.4, 0.3]} m={m.wall} />}
    {!open && Array.from({length: Math.floor((X1 - X0) / 8)}, (_, i) => <Bx key={'wp' + i} p={[X0 + i * 8, 2.25, WALL - 0.2]} s={[0.35, 4.5, 0.3]} m={m.wall} />)}
    <Trees3D list={open ? (houses ? openH : dusk ? openD : rain ? openR : openT) : near} tint={rain ? RAIN_TINT : dusk || houses ? '#ecd8a6' : '#ffffff'} />
    {/* open road: a steel guardrail along the outer verge (RC 16.4) */}
    {open && <><Bx p={[(X0 + X1) / 2, 0.62, edge + SHO + 1.2]} s={[X1 - X0, 0.32, 0.06]} m={m.steel} />
      {Array.from({length: Math.floor((X1 - X0) / 4)}, (_, i) => <Bx key={'gr' + i} p={[X0 + i * 4, 0.38, edge + SHO + 1.28]} s={[0.1, 0.76, 0.1]} m={m.steel} />)}</>}
    {!open && Array.from({length: 24}, (_, i) => <Pole key={'p' + i} x={X0 + 30 + i * 55} z={WALL + 6} m={m} />)}
    {!houses && <Gantry x={280} m={m} />}
    {houses && <Houses m={m} />}
  </group>;
};
