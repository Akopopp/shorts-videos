// PATH: code/src/engine/kits/arctic/sky.tsx   (REPLACES the file - v4 part C)
// POLAR SKY: dome (radius 400, follows the camera) with the blue-purple gradient, stars, moon and the dome aurora shader (v2) +
// v4 AURORA RING: a ring of curtain strips round the camera (radius ~230 m, 22..53 deg elevation) drawn additively (bloom: colours > 1),
// depth-tested so houses / valley walls hide it, NOINK layer. Strength = LOOK_POLAR.aurora.strength x the `aurora` prop (per shot boost).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {LOOK_LIGHT, LOOK_POLAR, LOOK_SKY, type Tod} from '../../look/look';

const VERT = /* glsl */`
varying vec3 vDir;
void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const NOISE = /* glsl */`
float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h1(i), h1(i + vec2(1.0, 0.0)), u.x), mix(h1(i + vec2(0.0, 1.0)), h1(i + vec2(1.0, 1.0)), u.x), u.y); }
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * n2(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return v; }
`;
const FRAG = /* glsl */`
uniform float uT, uNight, uAur, uStar;
uniform vec3 cTop, cMid, cHor, aLow, aMid, aHigh, uMoon;
varying vec3 vDir;
` + NOISE + /* glsl */`
void main() {
  vec3 d = normalize(vDir);
  float h = clamp(d.y, -0.3, 1.0), az = atan(d.z, d.x);
  vec3 col = mix(cHor, cMid, smoothstep(-0.02, 0.28, h));
  col = mix(col, cTop, smoothstep(0.28, 0.95, h));
  vec2 uv = vec2(az * 70.0, asin(clamp(d.y, -1.0, 1.0)) * 70.0), id = floor(uv), fr = fract(uv) - 0.5;
  float r = h1(id), star = step(0.982, r) * smoothstep(0.12, 0.0, length(fr)) * (0.55 + 0.45 * sin(uT * (2.0 + r * 3.0) + r * 60.0));
  col += vec3(0.85, 0.9, 1.0) * star * uStar * smoothstep(0.03, 0.25, h) * uNight;
  vec3 aur = vec3(0.0);
  float t = uT;
  for (int i = 0; i < 4; i++) {
    float k = float(i), amp = i < 2 ? 1.0 : 0.35;
    float x = az + k * 0.9;
    float base = 0.26 + 0.1 * k + 0.07 * sin(x * 1.7 + t * 0.12 + k * 2.1) + 0.04 * sin(x * 4.3 - t * 0.21 + k) + 0.04 * (fbm(vec2(x * 2.5 + t * 0.04, k * 3.0)) - 0.5);
    float fold = sin(x * 5.5 + 1.4 * sin(x * 1.9 + t * 0.15) + t * 0.22 + k * 1.7);
    float dy = h - base;
    float lower = smoothstep(-0.02, 0.004, dy);
    float body = exp(-max(dy, 0.0) / (0.16 + 0.06 * k));
    float edge = exp(-max(dy, 0.0) / 0.025) * 1.1;
    float rx = x * 48.0 + dy * 22.0 * fold + t * 0.5;
    float rays = 0.45 + 0.55 * fbm(vec2(rx, dy * 2.5 - t * 0.12));
    float bright = (0.55 + 0.45 * abs(fold)) * smoothstep(-0.9, 0.3, sin(x * 0.85 + k * 1.9 + t * 0.04));
    vec3 ac = mix(aLow, aMid, smoothstep(0.0, 0.1, dy)); ac = mix(ac, aHigh, smoothstep(0.1, 0.4, dy));
    aur += ac * lower * (body + edge) * rays * bright * amp;
  }
  col += aur * uAur * 2.0 * uNight * smoothstep(-0.03, 0.08, h);
  col += aLow * 0.12 * uAur * uNight * smoothstep(0.45, 0.0, abs(h - 0.22));
  float m = max(dot(d, uMoon), 0.0);
  col += uNight * (vec3(0.92, 0.95, 1.0) * smoothstep(0.99955, 0.9998, m) * 1.5 + vec3(0.55, 0.62, 0.9) * pow(m, 220.0) * 0.45);
  col += (1.0 - uNight) * vec3(1.0, 0.98, 0.94) * pow(m, 40.0) * 0.25;
  gl_FragColor = vec4(col, 1.0);
}
`;
// ---------- v4 aurora ring ----------
const RING_V = /* glsl */`
uniform float uT; uniform vec3 uCam;
varying vec2 vUv;
void main() {
  float a = position.x * 6.2831853, v = position.y;
  float r = 230.0 * (1.0 + 0.08 * sin(a * 3.0 + uT * 0.05) + 0.05 * sin(a * 7.0 - uT * 0.07));
  float e0 = 0.38 + 0.05 * sin(a * 2.0 + 1.3) + 0.03 * sin(a * 5.0 + uT * 0.09);
  float e = e0 + v * (0.4 + 0.07 * sin(a * 3.0 + 2.0));
  float fold = 0.035 * sin(a * 13.0 + uT * 0.35 + v * 2.5) + 0.02 * sin(a * 29.0 - uT * 0.5);
  float aa = a + fold;
  vec3 p = uCam + vec3(cos(aa) * r, tan(e) * r, sin(aa) * r);
  vUv = vec2(position.x, v);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`;
const RING_F = /* glsl */`
uniform float uT, uK;
uniform vec3 aLow, aMid, aHigh;
varying vec2 vUv;
` + NOISE + /* glsl */`
void main() {
  float v = vUv.y, x = vUv.x;
  float curt = smoothstep(0.32, 0.62, fbm(vec2(x * 9.0 + uT * 0.015, 1.7)));
  float rays = 0.45 + 0.55 * fbm(vec2(x * 260.0 + uT * 0.6, v * 1.2 - uT * 0.2));
  float edge = exp(-v / 0.07) * smoothstep(0.0, 0.015, v);
  float body = exp(-v / 0.38) * smoothstep(0.0, 0.04, v);
  float top = 1.0 - smoothstep(0.75, 1.0, v);
  vec3 c = mix(aLow, aMid, smoothstep(0.05, 0.4, v)); c = mix(c, aHigh, smoothstep(0.4, 0.95, v));
  float k = (0.9 * body + 1.1 * edge) * rays * (0.18 + 0.82 * curt) * top * uK;
  gl_FragColor = vec4(c * k, 1.0);
}
`;
function ringGeo(N = 480, M = 18): THREE.BufferGeometry {
  const pos = new Float32Array((N + 1) * (M + 1) * 3), idx: number[] = [];
  for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const k = (j * (N + 1) + i) * 3; pos[k] = i / N; pos[k + 1] = j / M; pos[k + 2] = 0; }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); return g;
}
const hex = (s: string) => new THREE.Color(s);
export const PolarSky: React.FC<{tod: Tod; f: number; cam: THREE.Vector3; aurora?: number}> = ({tod, f, cam, aurora = 1}) => {
  const mesh = useMemo(() => {
    const A = LOOK_POLAR.aurora;
    const mat = new THREE.ShaderMaterial({vertexShader: VERT, fragmentShader: FRAG, side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {uT: {value: 0}, uNight: {value: 1}, uAur: {value: A.strength}, uStar: {value: LOOK_POLAR.stars.bright},
        cTop: {value: hex('#070a24')}, cMid: {value: hex('#1c2058')}, cHor: {value: hex('#3a3a78')},
        aLow: {value: hex(A.low).multiplyScalar(1.9)}, aMid: {value: hex(A.mid).multiplyScalar(1.5)}, aHigh: {value: hex(A.high).multiplyScalar(1.4)}, uMoon: {value: new THREE.Vector3(0, 1, 0)}}});
    const m = new THREE.Mesh(new THREE.SphereGeometry(400, 64, 32), mat); m.frustumCulled = false; m.renderOrder = -10; m.layers.set(3);
    return m;
  }, []);
  const ring = useMemo(() => {
    const A = LOOK_POLAR.aurora;
    const mat = new THREE.ShaderMaterial({vertexShader: RING_V, fragmentShader: RING_F, transparent: true, depthWrite: false, depthTest: true,
      blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, toneMapped: false,
      uniforms: {uT: {value: 0}, uK: {value: 1}, uCam: {value: new THREE.Vector3()},
        aLow: {value: hex(A.low).multiplyScalar(1.5)}, aMid: {value: hex(A.mid).multiplyScalar(1.2)}, aHigh: {value: hex(A.high).multiplyScalar(1.1)}}});
    const m = new THREE.Mesh(ringGeo(), mat); m.frustumCulled = false; m.renderOrder = -8; m.layers.set(3);
    return m;
  }, []);
  const U = (mesh.material as THREE.ShaderMaterial).uniforms, night = tod === 'polar', S = LOOK_SKY[tod], str = Math.max(1, LOOK_POLAR.aurora.strength);
  U.uT.value = (f / 30) * LOOK_POLAR.aurora.speed; U.uNight.value = night ? 1 : 0; U.uAur.value = str * Math.min(2, Math.max(0.5, aurora));
  const st = S.stops; U.cTop.value.set(st[0][1]); U.cMid.value.set(st[Math.min(2, st.length - 1)][1]); U.cHor.value.set(st[st.length - 1][1]);
  U.uMoon.value.set(...LOOK_LIGHT[tod].sunOff).normalize();
  mesh.position.copy(cam);
  const RU = (ring.material as THREE.ShaderMaterial).uniforms;
  RU.uT.value = U.uT.value; RU.uK.value = 0.85 * str * aurora; RU.uCam.value.copy(cam);
  return <><primitive object={mesh} />{night && aurora > 0.01 && <primitive object={ring} />}</>;
};

