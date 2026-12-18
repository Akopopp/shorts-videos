// PATH: code/src/engine/kits/arctic/arcticMats.ts   (NEW FILE - part 5 of the Longyearbyen set)
// Materials, painted textures and the merged-geometry builder of the Arctic kit. EVERY surface is lit (lookToon = the engine's soft toon
// ramp + premium terms, so it takes the moon key, the aurora fill, the lamp point lights and the shadows, and gets the world ink outline);
// only light sources are emissive (window glass, bulbs, aurora, police bar). Snow: a painted micro-texture (soft lilac grain + sparse
// sparkle specks) on a near-white base that stays below the bloom threshold; the toon ramp's violet core shadow makes it blue-lilac in shade.
// Ice: lit Phong with a fresnel rim, sharp specular, translucent body and painted frost cracks.
import * as THREE from 'three';
import {lookToon, lookColor, LOOK_POLAR} from '../../look/look';

export const INK = '#241726';
export const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const texOf = (c: HTMLCanvasElement, rep = false, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
/** seeded random (deterministic) */
export const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const memo = <T,>(fn: () => T) => { let v: T | undefined; return () => (v ??= fn()); };

// ---------- painted textures ----------
/** horizontal wood planks (white base, tinted per house by vertex colour): plank seams, grain, a few knots, slight per-plank value change */
export const plankTex = memo(() => {
  const c = cv(256, 256), g = c.getContext('2d')!, r = R(7);
  for (let i = 0; i < 8; i++) { const v = 228 + Math.floor(r() * 27); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(0, i * 32, 256, 32);
    g.fillStyle = 'rgba(40,30,40,.55)'; g.fillRect(0, i * 32 + 30, 256, 2); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, i * 32, 256, 1);
    g.strokeStyle = 'rgba(60,50,60,.12)'; g.lineWidth = 1; for (let k = 0; k < 5; k++) { const y = i * 32 + 4 + r() * 24; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + (r() - 0.5) * 6, 170, y + (r() - 0.5) * 6, 256, y); g.stroke(); }
    if (r() < 0.4) { g.fillStyle = 'rgba(60,40,40,.25)'; g.beginPath(); g.ellipse(r() * 256, i * 32 + 16, 4, 2.5, 0, 0, 7); g.fill(); }
    if (r() < 0.5) { const x = r() * 256; g.fillStyle = 'rgba(40,30,40,.45)'; g.fillRect(x, i * 32, 2, 30); } }
  return texOf(c, true);
});
/** snow micro texture: near-white with soft lilac grain, wind ripples and sparse bright specks (sparkle) */
export const snowTex = memo(() => {
  const c = cv(512, 512), g = c.getContext('2d')!, r = R(11);
  g.fillStyle = '#f4f6fb'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(150,156,210,${0.03 + r() * 0.05})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 4 + r() * 18, 2 + r() * 8, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(160,166,220,.08)'; g.lineWidth = 3; for (let i = 0; i < 40; i++) { const y = r() * 512; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x * 0.03 + i) * 6); g.stroke(); }
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${0.6 + r() * 0.4})`; const x = r() * 512, y = r() * 512, s = 0.8 + r() * 1.4; g.fillRect(x, y, s, s); }
  return texOf(c, true);
});
/** tyre / ski tracks on the street snow (tiles along x): packed lilac ruts with tread marks */
export const trackTex = memo(() => {
  const c = cv(512, 256), g = c.getContext('2d')!;
  g.drawImage(snowTex().image as HTMLCanvasElement, 0, 0, 512, 256);
  for (const y of [52, 92, 164, 204]) { g.fillStyle = 'rgba(130,132,190,.32)'; g.fillRect(0, y - 9, 512, 18); g.fillStyle = 'rgba(110,112,170,.25)'; for (let x = 0; x < 512; x += 10) g.fillRect(x, y - 8, 4, 16); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(0, y - 10, 512, 2); }
  return texOf(c, true);
});
/** frost cracks + rime for ice (light lines on transparent-ish blue) */
export const crackTex = memo(() => {
  const c = cv(512, 512), g = c.getContext('2d')!, r = R(23);
  g.fillStyle = '#cfeefe'; g.fillRect(0, 0, 512, 512);
  const gr = g.createLinearGradient(0, 0, 512, 512); gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,.25)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineCap = 'round';
  for (let k = 0; k < 9; k++) { let x = r() * 512, y = r() * 512; g.lineWidth = 2 + r() * 2.5; g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 7; s++) { x += (r() - 0.5) * 90; y += (r() - 0.5) * 90; g.lineTo(x, y); if (r() < 0.35) { g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 50, y + (r() - 0.5) * 50); g.moveTo(x, y); } } g.stroke(); }
  for (let i = 0; i < 120; i++) { g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 3, 0, 7); g.fill(); }
  return texOf(c, true);
});
/** soft radial light decal (additive pools on the snow) */
export const poolTex = memo(() => {
  const c = cv(128, 128), g = c.getContext('2d')!, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return texOf(c);
});
/** text panel (signs): bg, border, lines of [text, size, colour] */
export function panelTex(lines: [string, number, string][], o: {w?: number; h?: number; bg?: string; border?: string} = {}) {
  const W = o.w ?? 1024, H = o.h ?? 256, c = cv(W, H), g = c.getContext('2d')!;
  g.fillStyle = o.bg ?? '#f2eee4'; g.fillRect(0, 0, W, H);
  if (o.border) { g.lineWidth = H * 0.06; g.strokeStyle = o.border; g.strokeRect(H * 0.05, H * 0.05, W - H * 0.1, H - H * 0.1); }
  const tot = lines.reduce((s, l) => s + l[1], 0); let y = H * 0.5 - (tot * H * 0.28) / 2;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [t, s, col] of lines) { let fs = s * H * 0.28 * 1.6; g.font = `900 ${fs}px "Archivo Black", Impact, sans-serif`; while (g.measureText(t).width > W * 0.88) { fs -= 4; g.font = `900 ${fs}px "Archivo Black", Impact, sans-serif`; }
    const lh = s * H * 0.28; g.fillStyle = col; g.fillText(t, W / 2, y + lh / 2); y += lh; }
  return texOf(c);
}

// ---------- materials ----------
/** translucent lit ICE: Phong (sharp specular), fresnel rim brighter + more opaque at grazing angles, frost cracks map */
export function iceMaterial(opacity = 0.55): THREE.MeshPhongMaterial {
  const m = new THREE.MeshPhongMaterial({color: lookColor(LOOK_POLAR.ice), map: crackTex(), specular: new THREE.Color('#ffffff'), shininess: 90, transparent: true, opacity,
    depthWrite: false, side: THREE.DoubleSide, emissive: new THREE.Color('#0e2a44')});
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', `
      { float fr = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 3.0);
        gl_FragColor.rgb += vec3(0.55, 0.85, 1.0) * fr * 0.7; gl_FragColor.a = clamp(mix(gl_FragColor.a, 0.95, fr * 0.7), 0.0, 1.0); }
      #include <dithering_fragment>`);
  };
  m.customProgramCacheKey = () => 'arcticIce1';
  return m;
}
export type ArcticMats = {
  wood: THREE.Material; trim: THREE.Material; roof: THREE.Material; snow: THREE.Material; metal: THREE.Material; dark: THREE.Material;
  glass: THREE.MeshBasicMaterial; bulb: THREE.MeshBasicMaterial; street: THREE.Material; ground: THREE.Material; rockSnow: THREE.Material; pool: THREE.MeshBasicMaterial; ice: THREE.MeshPhongMaterial;
};
/** shared kit materials (built once). glass / bulb colours are switched per time of day by setArcticTod */
export const arcticMats = memo((): ArcticMats => {
  const snow = snowTex(), st = trackTex(); snow.repeat.set(1, 1); st.repeat.set(1, 1);
  return {
    wood: lookToon({map: plankTex(), vertexColors: true}),
    trim: lookToon({vertexColors: true}),
    roof: lookToon({vertexColors: true}, 0.6),
    snow: lookToon({map: snow, vertexColors: true}),
    metal: lookToon({vertexColors: true}, 1.5),
    dark: lookToon({vertexColors: true}, 0.3),
    glass: new THREE.MeshBasicMaterial({color: new THREE.Color(LOOK_POLAR.window).multiplyScalar(LOOK_POLAR.windowGlow), toneMapped: false}),
    bulb: new THREE.MeshBasicMaterial({color: new THREE.Color(LOOK_POLAR.bulb).multiplyScalar(LOOK_POLAR.bulbGlow), toneMapped: false}),
    street: lookToon({map: st}),
    ground: lookToon({map: snow, vertexColors: true}),
    rockSnow: lookToon({vertexColors: true}),
    pool: new THREE.MeshBasicMaterial({map: poolTex(), color: LOOK_POLAR.pool, transparent: true, opacity: LOOK_POLAR.poolOpacity, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2}),
    ice: iceMaterial(),
  };
});
/** night: warm lit windows + glowing bulbs + light pools; overcast day: dark glass with a sky reflection, bulbs off, no pools */
export function setArcticTod(night: boolean) {
  const M = arcticMats();
  M.glass.color.set(night ? new THREE.Color(LOOK_POLAR.window).multiplyScalar(LOOK_POLAR.windowGlow) : new THREE.Color('#5a6c8c'));
  M.bulb.color.set(night ? new THREE.Color(LOOK_POLAR.bulb).multiplyScalar(LOOK_POLAR.bulbGlow) : new THREE.Color('#d8dce4'));
  M.pool.opacity = night ? LOOK_POLAR.poolOpacity : 0;
}

// ---------- merged geometry builder (one mesh per material, vertex colours, world-projected UVs) ----------
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color();
export type P3 = [number, number, number];
export const G = {
  box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(1, 1, 1, 12), cone: new THREE.ConeGeometry(1, 1, 8),
  sph: new THREE.SphereGeometry(1, 16, 12), hemi: new THREE.SphereGeometry(1, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), plane: new THREE.PlaneGeometry(1, 1),
  pyr: new THREE.ConeGeometry(1, 1, 4), halfCyl: new THREE.CylinderGeometry(1, 1, 1, 18, 1, false, 0, Math.PI),
};
export class Build {
  B: Record<string, THREE.BufferGeometry[]> = {}; base = new THREE.Matrix4();
  at(p: P3, s: P3, r: P3 = [0, 0, 0]) { _m.compose(new THREE.Vector3(...p), _q.setFromEuler(_e.set(...r)), new THREE.Vector3(...s)); return this.base.clone().multiply(_m); }
  /** add a geometry: k = material key, uv: 'world' = planks / snow follow the world (uvScale m per repeat), 'keep' = the geometry's own */
  add(k: string, g: THREE.BufferGeometry, col: string, p: P3, s: P3, r?: P3, uv: 'world' | 'keep' = 'world', uvScale = 1.6) {
    const c = (g.index ? g.toNonIndexed() : g.clone()); c.applyMatrix4(this.at(p, s, r));
    const n = c.attributes.position.count, P = c.attributes.position, N = c.attributes.normal, colA = new Float32Array(n * 3); _c.copy(lookColor(col));
    for (let i = 0; i < n; i++) colA.set([_c.r, _c.g, _c.b], i * 3);
    c.setAttribute('color', new THREE.BufferAttribute(colA, 3));
    if (uv === 'world' && c.attributes.uv) { const U = c.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < n; i++) { const nx = Math.abs(N.getX(i)), ny = Math.abs(N.getY(i)), x = P.getX(i), y = P.getY(i), z = P.getZ(i);
        if (ny > 0.7) U.setXY(i, x / uvScale, z / uvScale); else if (nx > 0.7) U.setXY(i, z / uvScale, y / uvScale); else U.setXY(i, x / uvScale, y / uvScale); } }
    if (c.attributes.uv1) c.deleteAttribute('uv1');
    (this.B[k] ??= []).push(c);
  }
  box(k: string, col: string, p: P3, s: P3, r?: P3, uvScale?: number) { this.add(k, G.box, col, p, s, r, 'world', uvScale); }
  meshes(mats: Record<string, THREE.Material>, noShadow: string[] = []): THREE.Mesh[] {
    const out: THREE.Mesh[] = [];
    for (const [k, list] of Object.entries(this.B)) {
      if (!list.length || !mats[k]) continue;
      const geo = mergeAll(list), m = new THREE.Mesh(geo, mats[k]);
      m.castShadow = !noShadow.includes(k); m.receiveShadow = !['glass', 'bulb', 'pool'].includes(k); m.frustumCulled = false; out.push(m);
    }
    return out;
  }
}
/** merge non-indexed geometries with position / normal / uv / color (mergeGeometries needs identical attribute sets) */
function mergeAll(list: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const keys = ['position', 'normal', 'uv', 'color'] as const, out = new THREE.BufferGeometry();
  for (const k of keys) {
    const sz = k === 'uv' ? 2 : 3; let n = 0; for (const g of list) n += g.attributes.position.count;
    const arr = new Float32Array(n * sz); let o = 0;
    for (const g of list) { const a = g.attributes[k] as THREE.BufferAttribute | undefined, cnt = g.attributes.position.count; if (a) arr.set(a.array as Float32Array, o); o += cnt * sz; }
    out.setAttribute(k, new THREE.BufferAttribute(arr, sz));
  }
  out.computeBoundingSphere(); return out;
}
export const darkHex = (c: string, k = 0.6) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();

