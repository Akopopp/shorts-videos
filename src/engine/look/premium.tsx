// PREMIUM LOOK LAYER (Stickman Facts Cartoons edition)
// Bloom threshold is 1.6 (linear) so only real light sources glow — never lit faces.
// Adds on top of the basic kit: mood-based light rig (warm key / cool fill / rim light / practical lamps),
// depth of field, bloom glow, colour grading (exposure, contrast, saturation, tint, shadow lift),
// vignette, film grain and floating dust/sparks. Everything is deterministic per frame (safe for Remotion).
//
// Use from a story: in src/videos/<id>/look.ts export
//   GRADE: [seconds, MoodName][]      -> mood timeline (blends over 1 s between keys)
//   PRACTICALS(f): Practical[]        -> extra point lights (candles, lamps, fire)  [optional, [] = none]
//   PFX: {dof?: boolean; bloom?: boolean; dust?: boolean; grain?: boolean}   -> per-video switches
import React from 'react';
import * as THREE from 'three';
import {useThree, useFrame} from '@react-three/fiber';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {BokehPass} from 'three/examples/jsm/postprocessing/BokehPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';

export type MoodName = 'clean' | 'day' | 'golden' | 'sunset' | 'night' | 'candle' | 'cold' | 'tense';
export type Mood = {
  key: string; keyI: number; keyDir: [number, number, number];      // sun / main light (direction relative to subject)
  fill: string; ground: string; fillI: number;                         // sky + ground bounce
  rim: string; rimI: number;                                           // back light that outlines characters
  amb: string; ambI: number;
  exposure: number; contrast: number; sat: number;                     // grade
  tint: [number, number, number]; lift: [number, number, number];      // highlight tint (mult), shadow lift (add)
  vignette: number; bloom: [number, number, number];                   // [strength, radius, threshold]
  dofAperture: number; dofMax: number;                                 // depth-of-field strength
  dust: string; dustN: number; bg: string;
};
const M = (m: Mood) => m;
export const MOODS: Record<MoodName, Mood> = {
  // DEFAULT (v1.2): the basic kit look (closest to the reference) + edge smoothing; glow only on lamps; whisper of far blur
  clean: M({key: '#fff3e0', keyI: 3.5, keyDir: [8, 9, 7], fill: '#a9c4ee', ground: '#c9a983', fillI: 0.9, rim: '#ffffff', rimI: 0.0, amb: '#ffffff', ambI: 0.25,
    exposure: 1.0, contrast: 1.0, sat: 1.0, tint: [1, 1, 1], lift: [0, 0, 0], vignette: 0.1, bloom: [0.3, 0.4, 1.6],
    dofAperture: 0.00012, dofMax: 0.0022, dust: '#ffffff', dustN: 0, bg: '#4a86d8'}),
  day: M({key: '#fff1dc', keyI: 3.1, keyDir: [8, 9, 7], fill: '#a9c4ee', ground: '#c9a983', fillI: 0.95, rim: '#ffffff', rimI: 0.7, amb: '#ffffff', ambI: 0.12,
    exposure: 0.97, contrast: 1.08, sat: 1.12, tint: [1.0, 0.99, 0.96], lift: [0.0, 0.004, 0.02], vignette: 0.28, bloom: [0.22, 0.4, 1.6],
    dofAperture: 0.00035, dofMax: 0.006, dust: '#fff6e0', dustN: 70, bg: '#4a86d8'}),
  golden: M({key: '#ffc27a', keyI: 3.2, keyDir: [10, 5, 4], fill: '#8fa6d8', ground: '#d29a6a', fillI: 0.8, rim: '#ffd29a', rimI: 1.2, amb: '#ffe2c0', ambI: 0.12,
    exposure: 0.97, contrast: 1.1, sat: 1.18, tint: [1.06, 0.98, 0.88], lift: [0.02, 0.0, 0.03], vignette: 0.34, bloom: [0.35, 0.45, 1.6],
    dofAperture: 0.0004, dofMax: 0.007, dust: '#ffd9a0', dustN: 110, bg: '#e8955a'}),
  sunset: M({key: '#ff9152', keyI: 2.9, keyDir: [12, 3, 2], fill: '#7a74c8', ground: '#c0705a', fillI: 0.75, rim: '#ffb070', rimI: 1.5, amb: '#ffc0a0', ambI: 0.15,
    exposure: 0.98, contrast: 1.14, sat: 1.2, tint: [1.1, 0.93, 0.85], lift: [0.03, 0.0, 0.05], vignette: 0.4, bloom: [0.35, 0.5, 1.6],
    dofAperture: 0.00045, dofMax: 0.008, dust: '#ffb37a', dustN: 120, bg: '#d86a4a'}),
  night: M({key: '#9fb8ff', keyI: 1.6, keyDir: [-6, 10, 5], fill: '#2a3a78', ground: '#1a1a30', fillI: 0.7, rim: '#7fa8ff', rimI: 1.8, amb: '#4a5a9a', ambI: 0.2,
    exposure: 0.9, contrast: 1.12, sat: 0.9, tint: [0.82, 0.9, 1.12], lift: [0.0, 0.01, 0.05], vignette: 0.5, bloom: [0.35, 0.5, 1.6],
    dofAperture: 0.0005, dofMax: 0.009, dust: '#bcd0ff', dustN: 60, bg: '#141a3a'}),
  candle: M({key: '#ffb45e', keyI: 2.2, keyDir: [4, 6, 6], fill: '#5a4a7a', ground: '#4a2a1a', fillI: 0.55, rim: '#ffcf8a', rimI: 1.6, amb: '#ffb070', ambI: 0.16,
    exposure: 0.98, contrast: 1.14, sat: 1.15, tint: [1.12, 0.96, 0.82], lift: [0.03, 0.01, 0.0], vignette: 0.55, bloom: [0.35, 0.55, 1.6],
    dofAperture: 0.0005, dofMax: 0.009, dust: '#ffc070', dustN: 140, bg: '#2a160c'}),
  cold: M({key: '#dfe9ff', keyI: 2.8, keyDir: [6, 10, 6], fill: '#8aa6d8', ground: '#8a96a8', fillI: 1.0, rim: '#cfe0ff', rimI: 0.8, amb: '#d8e4ff', ambI: 0.2,
    exposure: 1.0, contrast: 1.05, sat: 0.85, tint: [0.92, 0.98, 1.08], lift: [0.0, 0.01, 0.03], vignette: 0.32, bloom: [0.2, 0.4, 1.6],
    dofAperture: 0.00035, dofMax: 0.006, dust: '#e8f0ff', dustN: 50, bg: '#7f9ccc'}),
  tense: M({key: '#ffe0c0', keyI: 2.7, keyDir: [-7, 8, 5], fill: '#6a7ab0', ground: '#7a6050', fillI: 0.7, rim: '#ff6a4a', rimI: 2.2, amb: '#ffffff', ambI: 0.12,
    exposure: 0.95, contrast: 1.18, sat: 0.95, tint: [1.04, 0.96, 0.94], lift: [0.02, 0.0, 0.02], vignette: 0.55, bloom: [0.3, 0.45, 1.6],
    dofAperture: 0.0005, dofMax: 0.009, dust: '#ffd0b0', dustN: 60, bg: '#3a3a52'}),
};

// ---------- mood timeline ----------
const lerpC = (a: string, b: string, t: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
const lerpN = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpA = <T extends number[]>(a: T, b: T, t: number) => a.map((v, i) => lerpN(v, b[i], t)) as T;
export function mixMood(a: Mood, b: Mood, t: number): Mood {
  const o: any = {};
  for (const k of Object.keys(a) as (keyof Mood)[]) {
    const va: any = a[k], vb: any = b[k];
    o[k] = typeof va === 'string' ? lerpC(va, vb, t) : Array.isArray(va) ? lerpA(va, vb, t) : lerpN(va, vb, t);
  }
  o.dustN = Math.round(o.dustN); return o as Mood;
}
export function moodAt(sec: number, grade: [number, MoodName][], blend = 1.0): Mood {
  if (!grade.length) return MOODS.clean;
  let i = 0; for (let k = 0; k < grade.length; k++) if (grade[k][0] <= sec) i = k;
  const cur = MOODS[grade[i][1]], next = grade[i + 1];
  if (!next) return cur;
  const t = (sec - (next[0] - blend)) / blend;
  if (t <= 0) return cur;
  const s = Math.min(1, t), e = s * s * (3 - 2 * s);
  return mixMood(cur, MOODS[next[1]], e);
}

// ---------- lights ----------
export type Practical = {p: [number, number, number]; col: string; I: number; dist?: number; flicker?: number};
export const PremiumLights: React.FC<{at: THREE.Vector3; cam: THREE.Vector3; m: Mood; practicals?: Practical[]; f: number}> = ({at, cam, m, practicals = [], f}) => {
  const target = React.useMemo(() => new THREE.Object3D(), []);
  target.position.set(at.x, 0.6, at.z);
  // rim light: from behind the subject, opposite the camera, a bit above
  const back = new THREE.Vector3(at.x - cam.x, 0, at.z - cam.z).normalize().multiplyScalar(7);
  return (<>
    <primitive object={target} />
    <ambientLight intensity={m.ambI} color={m.amb} />
    <hemisphereLight args={[m.fill, m.ground, m.fillI]} />
    <directionalLight position={[at.x + m.keyDir[0], m.keyDir[1], at.z + m.keyDir[2]]} target={target} intensity={m.keyI} color={m.key} castShadow
      shadow-mapSize={[2048, 2048]} shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20}
      shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-radius={4} />
    <directionalLight position={[at.x + back.x, 4.5, at.z + back.z]} target={target} intensity={m.rimI} color={m.rim} />
    {practicals.map((q, i) => {
      const fl = q.flicker ? 1 + q.flicker * (Math.sin(f * 0.9 + i * 7) * 0.5 + Math.sin(f * 2.3 + i) * 0.3) : 1;
      return <pointLight key={i} position={q.p} color={q.col} intensity={q.I * fl} distance={q.dist ?? 6} decay={2} />;
    })}
  </>);
};

// ---------- floating dust / sparks (deterministic) ----------
const dotTex = (() => {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t;
})();
export const Dust: React.FC<{at: THREE.Vector3; f: number; m: Mood; n?: number}> = ({at, f, m, n}) => {
  const N = n ?? m.dustN; if (!N) return null;
  const geo = React.useMemo(() => new THREE.BufferGeometry(), []);
  const mat = React.useMemo(() => new THREE.PointsMaterial({size: 0.05, map: dotTex ?? undefined, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.75}), []);
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const r = (k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
    const t = f / 30;
    pos[i * 3] = at.x + (r(1) - 0.5) * 9 + Math.sin(t * 0.4 + i) * 0.25;
    pos[i * 3 + 1] = ((r(2) * 4 + t * (0.05 + r(4) * 0.12)) % 4) + 0.1;
    pos[i * 3 + 2] = at.z + (r(3) - 0.5) * 9 + Math.cos(t * 0.3 + i) * 0.25;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  mat.color.set(m.dust);
  return <points geometry={geo} material={mat} frustumCulled={false} />;
};

// ---------- post: DOF -> bloom -> tone map -> grade/vignette/grain ----------
const GradeShader = {
  uniforms: {tDiffuse: {value: null}, exposure: {value: 1}, contrast: {value: 1}, sat: {value: 1}, tint: {value: new THREE.Vector3(1, 1, 1)},
    lift: {value: new THREE.Vector3()}, vignette: {value: 0.3}, grain: {value: 0.035}, seed: {value: 0}, aspect: {value: 0.5625}},
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float exposure, contrast, sat, vignette, grain, seed, aspect; uniform vec3 tint, lift; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + seed) * 43758.5453); }
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb * exposure;
      c = (c - 0.5) * contrast + 0.5;
      float l = dot(c, vec3(0.299,0.587,0.114));
      c = mix(vec3(l), c, sat);
      c *= tint;
      c += lift * (1.0 - smoothstep(0.0, 0.6, l));
      vec2 d = (vUv - 0.5) * vec2(1.0, 1.0/aspect*0.5625*1.6);
      c *= 1.0 - vignette * smoothstep(0.35, 0.95, length(d));
      c += (h(vUv * 1000.0) - 0.5) * grain;
      gl_FragColor = vec4(clamp(c,0.0,1.0), 1.0);
    }`,
};

export const Post: React.FC<{m: Mood; focus: THREE.Vector3; f: number; dof?: boolean; bloom?: boolean; grain?: boolean}> = ({m, focus, f, dof = true, bloom = true, grain = true}) => {
  const {gl, scene, camera, size} = useThree();
  const pipe = React.useMemo(() => {
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const rt = new THREE.WebGLRenderTarget(size.width * gl.getPixelRatio(), size.height * gl.getPixelRatio(), {type: THREE.HalfFloatType, samples: 4});   // MSAA: smooth edges
    const comp = new EffectComposer(gl, rt);
    const rp = new RenderPass(scene, camera); comp.addPass(rp);
    const bok = new BokehPass(scene, camera, {focus: 8, aperture: 0.0004, maxblur: 0.006}); comp.addPass(bok);
    const blo = new UnrealBloomPass(new THREE.Vector2(size.width, size.height), 0.4, 0.5, 0.85); comp.addPass(blo);
    comp.addPass(new OutputPass());
    const gr = new ShaderPass(GradeShader); comp.addPass(gr);
    return {comp, rp, bok, blo, gr};
  }, [gl, scene, camera]);
  React.useEffect(() => { pipe.comp.setPixelRatio(gl.getPixelRatio()); pipe.comp.setSize(size.width, size.height); }, [pipe, size.width, size.height, gl]);
  // update every frame from props
  const dist = camera.position.distanceTo(focus);
  const bu: any = (pipe.bok as any).uniforms;
  pipe.bok.enabled = dof; bu.focus.value = dist; bu.aperture.value = m.dofAperture; bu.maxblur.value = m.dofMax;
  pipe.blo.enabled = bloom; pipe.blo.strength = m.bloom[0]; pipe.blo.radius = m.bloom[1]; pipe.blo.threshold = m.bloom[2];
  const g = pipe.gr.uniforms;
  g.exposure.value = m.exposure; g.contrast.value = m.contrast; g.sat.value = m.sat;
  (g.tint.value as THREE.Vector3).set(...m.tint); (g.lift.value as THREE.Vector3).set(...m.lift);
  g.vignette.value = m.vignette; g.grain.value = grain ? 0.012 : 0; g.seed.value = (f % 97) * 1.37; g.aspect.value = size.width / size.height;
  useFrame(() => { pipe.comp.render(); }, 1);
  return null;
};
