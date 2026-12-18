// PATH: code/src/videos/06_sun/realism.tsx   (REPLACES v7 - realism step 3)
// PBR city: MeshStandard / MeshPhysical with procedural NORMAL + ROUGHNESS maps, worn lane paint, city reflection probe,
// tyre / bark / shop-glass materials, grime near the ground.
// v9: WIND - tree leaf clusters sway and flutter, awning valances ripple (vertex shader driven by WIND.value = seconds,
//     set every frame by set.tsx). Only the crowns move (smooth fade-in above the trunk), planters stay still.
// Characters stay 2D (MeshBasic cards - untouched). applyRealism() must run before the city is built (set.tsx does it at load).
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {MATS, plasterTex, brickTex, paveTex, roadTex, leafTex, towerDay, towerEmit, signTex, awnTex, skyDayTex, R, memo} from './cityTex';

const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function normalFromHeight(hc: HTMLCanvasElement, strength: number): THREE.Texture {
  const w = hc.width, h = hc.height, src = hc.getContext('2d')!.getImageData(0, 0, w, h).data, out = cv(w, h), og = out.getContext('2d')!, img = og.createImageData(w, h);
  const H = (x: number, y: number) => src[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (H(x + 1, y) - H(x - 1, y)) * strength, dy = (H(x, y + 1) - H(x, y - 1)) * strength, n = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    img.data[i] = (-dx / n * 0.5 + 0.5) * 255; img.data[i + 1] = (dy / n * 0.5 + 0.5) * 255; img.data[i + 2] = (1 / n * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
  }
  og.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(out); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; return t;
}
const grey = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; return t; };
const noise = (g: CanvasRenderingContext2D, w: number, h: number, n: number, a: number, s: number, seed: number) => { const r = R(seed);
  for (let i = 0; i < n; i++) { const l = r() > 0.5 ? 255 : 0; g.fillStyle = `rgba(${l},${l},${l},${a * r()})`; const z = 1 + r() * s; g.fillRect(r() * w, r() * h, z, z); } };

const brickN = memo(() => { const c = cv(256, 256), g = c.getContext('2d')!; g.fillStyle = '#181818'; g.fillRect(0, 0, 256, 256); const rh = 256 / 12, r = R(9);
  for (let row = 0; row < 12; row++) for (let i = -1; i < 5; i++) { const x = i * 56 + (row % 2 ? 28 : 0), y = row * rh, v = 200 + Math.floor(r() * 40);
    const gr = g.createLinearGradient(0, y + 2, 0, y + rh - 1.5); gr.addColorStop(0, `rgb(${v},${v},${v})`); gr.addColorStop(1, `rgb(${v - 45},${v - 45},${v - 45})`); g.fillStyle = gr; g.fillRect(x + 2, y + 2, 52, rh - 3.5);
    for (let k = 0; k < 3; k++) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(x + 2 + r() * 52, y + 2 + r() * (rh - 4), 1 + r() * 2, 0, Math.PI * 2); g.fill(); } }
  noise(g, 256, 256, 3000, 0.25, 2, 19); return normalFromHeight(c, 4.0); });
const paveN = memo(() => { const c = cv(256, 256), g = c.getContext('2d')!; g.fillStyle = '#d0d0d0'; g.fillRect(0, 0, 256, 256); noise(g, 256, 256, 4000, 0.35, 2, 33);
  const r = R(34); for (let k = 0; k < 18; k++) { g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.arc(r() * 256, r() * 256, 1 + r() * 3, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = '#202020'; g.lineWidth = 5; g.strokeRect(0, 0, 256, 256); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.moveTo(0, 128); g.lineTo(256, 128); g.lineWidth = 4; g.stroke();
  return normalFromHeight(c, 3.2); });
const roadN = memo(() => { const c = cv(512, 512), g = c.getContext('2d')!; g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512); noise(g, 512, 512, 22000, 0.55, 2.5, 21);
  g.strokeStyle = '#202020'; g.lineWidth = 2.5; const r = R(22);
  for (let k = 0; k < 5; k++) { g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y); for (let s = 0; s < 7; s++) { x += r() * 50 - 20; y += r() * 50 - 20; g.lineTo(x, y); } g.stroke(); }
  return normalFromHeight(c, 2.0); });
const roadR = memo(() => { const c = cv(256, 256), g = c.getContext('2d')!; g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, 256, 256); const r = R(23);
  for (let i = 0; i < 7; i++) { g.fillStyle = `rgba(90,90,90,${0.3 + r() * 0.3})`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 10 + r() * 30, 6 + r() * 14, r() * 3, 0, Math.PI * 2); g.fill(); }
  noise(g, 256, 256, 3000, 0.2, 2, 24); return grey(c); });
const plasterN = memo(() => { const c = cv(256, 256), g = c.getContext('2d')!; g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256); const r = R(5);
  for (let i = 0; i < 260; i++) { const l = r() > 0.5 ? 255 : 0; g.fillStyle = `rgba(${l},${l},${l},0.1)`; g.beginPath(); g.arc(r() * 256, r() * 256, 3 + r() * 12, 0, Math.PI * 2); g.fill(); }
  noise(g, 256, 256, 5000, 0.25, 1.5, 6); return normalFromHeight(c, 1.8); });
const woodN = memo(() => { const c = cv(256, 256), g = c.getContext('2d')!; g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256); const r = R(41);
  for (let i = 0; i < 90; i++) { const y = r() * 256, l = r() > 0.5 ? 200 : 60; g.strokeStyle = `rgba(${l},${l},${l},0.35)`; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= 256; x += 32) g.lineTo(x, y + Math.sin(x * 0.03 + i) * 3); g.stroke(); }
  return normalFromHeight(c, 1.8); });
const barkN = memo(() => { const c = cv(256, 256), g = c.getContext('2d')!; g.fillStyle = '#909090'; g.fillRect(0, 0, 256, 256); const r = R(51);
  for (let i = 0; i < 26; i++) { const x = r() * 256; g.strokeStyle = 'rgba(10,10,10,.8)'; g.lineWidth = 2 + r() * 4; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= 256; y += 16) g.lineTo(x + Math.sin(y * 0.05 + i) * 5 + (r() - 0.5) * 4, y); g.stroke(); }
  for (let i = 0; i < 60; i++) { g.strokeStyle = 'rgba(20,20,20,.6)'; g.lineWidth = 1.5; const x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 8 + r() * 10, y + (r() - 0.5) * 4); g.stroke(); }
  noise(g, 256, 256, 3000, 0.3, 2, 52); return normalFromHeight(c, 3.0); });
const barkC = memo(() => { const c = cv(256, 256), g = c.getContext('2d')!; g.fillStyle = '#d8ccc0'; g.fillRect(0, 0, 256, 256); const r = R(53);
  for (let i = 0; i < 26; i++) { const x = r() * 256; g.strokeStyle = 'rgba(40,28,20,.55)'; g.lineWidth = 3 + r() * 4; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= 256; y += 16) g.lineTo(x + Math.sin(y * 0.05 + i) * 5, y); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; });
const treadN = memo(() => { const c = cv(256, 64), g = c.getContext('2d')!; g.fillStyle = '#c0c0c0'; g.fillRect(0, 0, 256, 64);
  for (let x = 0; x < 256; x += 8) { g.fillStyle = '#303030'; g.fillRect(x, 8, 3, 48); } g.fillStyle = '#505050'; g.fillRect(0, 30, 256, 4);
  return normalFromHeight(c, 3.0); });
const metalN = memo(() => { const c = cv(128, 128), g = c.getContext('2d')!; g.fillStyle = '#808080'; g.fillRect(0, 0, 128, 128); const r = R(77);
  for (let i = 0; i < 400; i++) { const y = r() * 128, l = r() > 0.5 ? 170 : 90; g.fillStyle = `rgba(${l},${l},${l},.4)`; g.fillRect(0, y, 128, 0.7); } return normalFromHeight(c, 0.8); });
const wearA = memo(() => { const c = cv(256, 256), g = c.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); const r = R(88);
  for (let i = 0; i < 900; i++) { g.fillStyle = '#000'; g.beginPath(); g.ellipse(r() * 256, r() * 256, 1 + r() * 5, 1 + r() * 3, r() * 3, 0, Math.PI * 2); g.fill(); } return grey(c); });

function grime<T extends THREE.Material>(m: T, k0 = 0.6, h = 1.6): T {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vGrimeY;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvGrimeY = (modelMatrix * vec4(transformed, 1.0)).y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGrimeY;')
      .replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.rgb *= mix(${k0.toFixed(2)}, 1.0, smoothstep(0.0, ${h.toFixed(2)}, vGrimeY));`);
  };
  m.customProgramCacheKey = () => 'grime' + k0 + h;
  return m;
}
/** wind time (seconds) - set.tsx writes it every frame */
export const WIND = {value: 0};
/** sway vertices above yMin (fades in over 2 m): amp metres, plus a fast flutter */
function wind<T extends THREE.Material>(m: T, amp: number, yMin: number): T {
  m.onBeforeCompile = (s) => {
    s.uniforms.uWind = WIND;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
{ vec4 wp = modelMatrix * vec4(transformed, 1.0); float k = smoothstep(${yMin.toFixed(2)}, ${(yMin + 2).toFixed(2)}, wp.y);
  float slow = sin(uWind * 1.1 + wp.x * 0.15 + wp.z * 0.1);
  transformed.x += ${amp.toFixed(3)} * k * (0.7 * slow + 0.3 * sin(uWind * 5.3 + wp.x * 2.1 + wp.y * 1.7));
  transformed.z += ${amp.toFixed(3)} * k * (0.5 * slow + 0.3 * cos(uWind * 4.7 + wp.z * 1.9 + wp.y * 1.3));
  transformed.y += ${(amp * 0.4).toFixed(3)} * k * sin(uWind * 6.1 + wp.x * 2.7 + wp.z * 2.3); }`);
  };
  m.customProgramCacheKey = () => 'wind' + amp + yMin;
  return m;
}
const rep = (t: THREE.Texture) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
type Std = THREE.MeshStandardMaterialParameters;
const std = (p: Std) => new THREE.MeshStandardMaterial({vertexColors: true, ...p});
let DONE = false;
export function applyRealism() {
  if (DONE) return; DONE = true;
  const M = MATS() as Record<string, THREE.Material>;
  const n2 = (s: number) => new THREE.Vector2(s, s);
  M.plaster = grime(std({map: rep(plasterTex()), normalMap: plasterN(), normalScale: n2(0.8), roughness: 0.92}));
  M.brick = grime(std({map: rep(brickTex()), normalMap: brickN(), normalScale: n2(1.4), roughness: 0.88}));
  M.pave = std({map: rep(paveTex()), normalMap: paveN(), normalScale: n2(1.2), roughness: 0.82});
  M.road = std({map: rep(roadTex()), normalMap: roadN(), normalScale: n2(0.7), roughness: 1.0, roughnessMap: roadR()});
  M.trim = grime(std({normalMap: plasterN(), normalScale: n2(0.4), roughness: 0.75}), 0.72, 0.9);
  M.wood = std({normalMap: woodN(), normalScale: n2(0.8), roughness: 0.62});
  M.bark = std({map: barkC(), normalMap: barkN(), normalScale: n2(1.6), roughness: 0.95});
  M.dark = std({normalMap: metalN(), normalScale: n2(0.4), roughness: 0.48, metalness: 0.35});
  M.metal = std({normalMap: metalN(), normalScale: n2(0.5), roughness: 0.25, metalness: 0.9, envMapIntensity: 1.3});
  M.tyre = std({normalMap: treadN(), normalScale: n2(1.5), roughness: 0.92, metalness: 0});
  M.gloss = new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: 0.32, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.25}); // v13: was metal 0.5 (every paint read dark grey)
  M.carGlass = new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: 0.05, metalness: 0.0, clearcoat: 0, specularIntensity: 0.35, envMapIntensity: 0.55}); // v13: dark tinted glass, sky only at grazing angles (metal glass mirrored the sky and read as grey paint)
  M.shopGlass = new THREE.MeshPhysicalMaterial({color: '#ffffff', vertexColors: true, roughness: 0.03, metalness: 1.0, transparent: true, opacity: 0.32, depthWrite: false, envMapIntensity: 1.6});
  M.door = new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: 0.3, metalness: 0.1, clearcoat: 0.6, envMapIntensity: 1.0});
  M.leaf = std({roughness: 0.85});
  M.leafCard = wind(std({map: leafTex(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.8}), 0.06, 2.6);
  M.line = std({alphaMap: wearA(), alphaTest: 0.5, roughness: 0.6});
  M.ground = std({roughness: 1});
  M.tower = std({map: rep(towerDay()), emissiveMap: rep(towerEmit()), emissive: new THREE.Color(0, 0, 0), roughness: 0.3, metalness: 0.35, envMapIntensity: 1.3});
  M.sign = std({map: signTex(), emissiveMap: signTex(), emissive: new THREE.Color(0, 0, 0), vertexColors: false, roughness: 0.45});
  M.awn = wind(std({map: awnTex(), side: THREE.DoubleSide, alphaTest: 0.5, vertexColors: false, roughness: 0.95}), 0.018, 1.6);
}
export const PROBE_P: [number, number, number] = [0, 1.8, 16];
export const RealismEnv: React.FC<{night: boolean}> = ({night}) => {
  const {gl, scene} = useThree();
  const sky = useMemo(() => { const pm = new THREE.PMREMGenerator(gl), t = skyDayTex(); t.mapping = THREE.EquirectangularReflectionMapping;
    const rt = pm.fromEquirectangular(t); pm.dispose(); return rt.texture; }, [gl]);
  const probes = useRef<{day?: THREE.WebGLCubeRenderTarget; night?: THREE.WebGLCubeRenderTarget}>({});
  const key = night ? 'night' : 'day';
  const have = probes.current[key];
  scene.environment = have ? have.texture : night ? null : sky;
  (scene as unknown as {environmentIntensity?: number}).environmentIntensity = night ? 0.35 : 0.6;
  useLayoutEffect(() => {
    if (probes.current[key]) return;
    const rt = new THREE.WebGLCubeRenderTarget(256, {type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter});
    const cc = new THREE.CubeCamera(0.3, 600, rt); cc.position.set(PROBE_P[0], PROBE_P[1], PROBE_P[2]);
    const prev = scene.environment; scene.environment = night ? null : sky;
    scene.add(cc); cc.update(gl, scene); scene.remove(cc);
    probes.current[key] = rt; scene.environment = rt.texture ?? prev;
  });
  return null;
};
