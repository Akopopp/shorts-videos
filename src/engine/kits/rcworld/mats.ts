// RC WORLD KIT - materials. Procedural canvas textures with a matching NORMAL map (from the painted height) and roughness, so every
// surface reacts to the practical lights like the Rick Clips sets: wood grain, worn plaster, pressed tin, grime toward the floor.
// All textures are deterministic (seeded) and built once per render (useMemo in the story set).
import * as THREE from 'three';

type G = CanvasRenderingContext2D;
export type Rnd = () => number;
export const rng = (seed: number): Rnd => { let s = (seed * 9301 + 49297) % 233280 || 1; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };
const canvas = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };

/** colour + height drawn together: draw(g, h, r) paints colour on g and height (grey, white = high) on h */
export function paint(w: number, hgt: number, seed: number, draw: (g: G, h: G, r: Rnd) => void) {
  const [c, g] = canvas(w, hgt), [hc, h] = canvas(w, hgt); h.fillStyle = '#808080'; h.fillRect(0, 0, w, hgt);
  draw(g, h, rng(seed)); return {c, hc};
}
export function tex(c: HTMLCanvasElement, rep: [number, number] = [1, 1], srgb = true) {
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]);
  t.anisotropy = 8; return t;
}
/** tangent-space normal map from a height canvas (Sobel) */
export function normalTex(hc: HTMLCanvasElement, strength = 2.5, rep: [number, number] = [1, 1]) {
  const w = hc.width, hh = hc.height, src = hc.getContext('2d')!.getImageData(0, 0, w, hh).data, [c, g] = canvas(w, hh), out = g.createImageData(w, hh);
  const H = (x: number, y: number) => src[(((y + hh) % hh) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
    const dx = (H(x + 1, y - 1) + 2 * H(x + 1, y) + H(x + 1, y + 1) - H(x - 1, y - 1) - 2 * H(x - 1, y) - H(x - 1, y + 1)) * strength;
    const dy = (H(x - 1, y + 1) + 2 * H(x, y + 1) + H(x + 1, y + 1) - H(x - 1, y - 1) - 2 * H(x, y - 1) - H(x + 1, y - 1)) * strength;
    const l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    out.data[i] = (-dx / l * 0.5 + 0.5) * 255; out.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; out.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; out.data[i + 3] = 255;
  }
  g.putImageData(out, 0, 0); return tex(c, rep, false);
}
export function pbr(p: {c: HTMLCanvasElement; hc?: HTMLCanvasElement}, o: {rep?: [number, number]; rough?: number; ns?: number; metal?: number; tint?: string} = {}) {
  const rep = o.rep ?? [1, 1];
  return new THREE.MeshStandardMaterial({map: tex(p.c, rep), normalMap: p.hc ? normalTex(p.hc, 2.5, rep) : null, normalScale: new THREE.Vector2(o.ns ?? 1, o.ns ?? 1),
    roughness: o.rough ?? 0.8, metalness: o.metal ?? 0, color: o.tint ?? '#ffffff'});
}
const hsl = (h: number, s: number, l: number, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
const blot = (g: G, x: number, y: number, r: number, col: string) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); };

/** WOOD PLANKS (floor / counter front / crates): one tile = `planks` boards across; grain, knots, dark gaps, worn lighter edges, grime */
export function woodPlanks(hue = 30, sat = 45, lit = 42, planks = 6, seed = 3, vertical = false) {
  return paint(512, 512, seed, (g, h, r) => {
    const pw = 512 / planks;
    for (let i = 0; i < planks; i++) {
      const x0 = i * pw, L = lit + (r() - 0.5) * 9, S = sat + (r() - 0.5) * 10, Hh = hue + (r() - 0.5) * 5;
      g.fillStyle = hsl(Hh, S, L); g.fillRect(x0, 0, pw, 512);
      for (let k = 0; k < 26; k++) {   // grain
        const gx = x0 + r() * pw, amp = 2 + r() * 5, ph = r() * 9, dark = r() > 0.4;
        g.strokeStyle = dark ? hsl(Hh, S, L - 10 - r() * 8, 0.35 + r() * 0.3) : hsl(Hh, S - 8, L + 8, 0.25); g.lineWidth = 0.6 + r() * 1.6;
        g.beginPath(); const per = 30 + 40 * r(); for (let y = 0; y <= 512; y += 4) { const xx = gx + amp * Math.sin(y / per + ph); y ? g.lineTo(xx, y) : g.moveTo(xx, y); } g.stroke();
      }
      if (r() > 0.45) { const kx = x0 + pw * (0.25 + 0.5 * r()), ky = r() * 512; g.fillStyle = hsl(Hh, S, L - 18, 0.8); g.beginPath(); g.ellipse(kx, ky, 4 + r() * 4, 7 + r() * 6, 0, 0, 7); g.fill();
        h.fillStyle = '#5a5a5a'; h.beginPath(); h.ellipse(kx, ky, 4, 7, 0, 0, 7); h.fill(); }
      const ends = 1 + Math.floor(r() * 2); for (let e = 0; e < ends; e++) { const ey = r() * 512; g.fillStyle = hsl(Hh, S, L - 22, 0.9); g.fillRect(x0, ey, pw, 2.5); h.fillStyle = '#202020'; h.fillRect(x0, ey, pw, 3); }
      g.fillStyle = hsl(Hh, S - 10, L + 10, 0.35); g.fillRect(x0 + 2, 0, 3, 512);   // worn lit edge
      h.fillStyle = '#9a9a9a'; h.fillRect(x0 + 3, 0, pw - 6, 512);
      g.fillStyle = 'rgba(20,10,4,.85)'; g.fillRect(x0, 0, 2.5, 512); h.fillStyle = '#101010'; h.fillRect(x0, 0, 3, 512);   // gap
    }
    for (let k = 0; k < 18; k++) blot(g, r() * 512, r() * 512, 40 + r() * 90, `rgba(30,16,8,${0.06 + r() * 0.1})`);   // grime / wear
    for (let k = 0; k < 10; k++) blot(g, r() * 512, r() * 512, 30 + r() * 60, `rgba(255,235,200,${0.04 + r() * 0.05})`);
    if (vertical) { /* drawn vertical already (boards run along v) */ }
  });
}
/** PLASTER wall: warm painted plaster, mottled, hairline cracks, grime darker toward the bottom (tile = 2 m x 2 m) */
export function plaster(hue = 38, sat = 38, lit = 74, seed = 5) {
  return paint(512, 512, seed, (g, h, r) => {
    g.fillStyle = hsl(hue, sat, lit); g.fillRect(0, 0, 512, 512);
    for (let k = 0; k < 70; k++) { const x = r() * 512, y = r() * 512, rr = 20 + r() * 70, d = r() > 0.5;
      blot(g, x, y, rr, d ? `rgba(120,90,60,${0.05 + r() * 0.06})` : `rgba(255,250,235,${0.05 + r() * 0.07})`);
      blot(h, x, y, rr, d ? 'rgba(60,60,60,.12)' : 'rgba(200,200,200,.12)'); }
    for (let k = 0; k < 2600; k++) { const x = r() * 512, y = r() * 512, v = r(); g.fillStyle = `rgba(${v > 0.5 ? '255,255,240' : '90,70,50'},${0.05 + 0.06 * r()})`; g.fillRect(x, y, 1.5, 1.5);
      h.fillStyle = v > 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.07)'; h.fillRect(x, y, 1.5, 1.5); }
    for (let k = 0; k < 4; k++) { let x = r() * 512, y = r() * 512; g.strokeStyle = 'rgba(90,70,50,.45)'; h.strokeStyle = 'rgba(30,30,30,.8)'; g.lineWidth = h.lineWidth = 1;
      g.beginPath(); h.beginPath(); g.moveTo(x, y); h.moveTo(x, y); for (let s = 0; s < 8; s++) { x += (r() - 0.5) * 30; y += 6 + r() * 14; g.lineTo(x, y); h.lineTo(x, y); } g.stroke(); h.stroke(); }
  });
}
/** BEADBOARD wainscot (painted tongue-and-groove), tile = 1 m wide */
export function beadboard(hue = 160, sat = 22, lit = 32, seed = 8) {
  return paint(512, 256, seed, (g, h, r) => {
    const n = 10, pw = 512 / n;
    for (let i = 0; i < n; i++) { const L = lit + (r() - 0.5) * 3; g.fillStyle = hsl(hue, sat, L); g.fillRect(i * pw, 0, pw, 256);
      g.fillStyle = hsl(hue, sat, L + 7, 0.6); g.fillRect(i * pw + 3, 0, 4, 256); g.fillStyle = 'rgba(10,20,16,.7)'; g.fillRect(i * pw, 0, 2.5, 256);
      h.fillStyle = '#a0a0a0'; h.fillRect(i * pw + 3, 0, pw - 5, 256); h.fillStyle = '#202020'; h.fillRect(i * pw, 0, 3, 256); }
    for (let k = 0; k < 40; k++) blot(g, r() * 512, 150 + r() * 106, 20 + r() * 40, `rgba(20,14,8,${0.05 + r() * 0.08})`);   // scuffs low
    for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(235,230,210,${0.15 + 0.2 * r()})`; g.fillRect(r() * 512, r() * 256, 2 + r() * 6, 1 + r() * 2); }   // paint chips
  });
}
/** PRESSED TIN ceiling tile (1 m) */
export function tin(seed = 9) {
  return paint(256, 256, seed, (g, h, r) => {
    g.fillStyle = '#c9bfa8'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const x = i * 128 + 64, y = j * 128 + 64;
      for (const [rr, v] of [[54, 210], [40, 90], [26, 220], [12, 80]] as [number, number][]) { h.fillStyle = `rgb(${v},${v},${v})`; h.beginPath(); h.arc(x, y, rr, 0, 7); h.fill(); }
      h.strokeStyle = '#e0e0e0'; h.lineWidth = 4; h.strokeRect(i * 128 + 4, j * 128 + 4, 120, 120);
      g.strokeStyle = 'rgba(80,70,55,.35)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 40, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, 12, 0, 7); g.stroke(); }
    for (let k = 0; k < 20; k++) blot(g, r() * 256, r() * 256, 20 + r() * 40, `rgba(90,70,40,${0.06 + r() * 0.08})`);
  });
}
/** CHECKER LINOLEUM, worn + grimy (tile = 1 m, 4 x 4 checks) */
export function lino(a = '#d9cfb8', b = '#3d5a52', seed = 11) {
  return paint(512, 512, seed, (g, h, r) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? b : a; g.fillRect(i * 128, j * 128, 128, 128);
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(i * 128, j * 128, 128, 2); g.fillRect(i * 128, j * 128, 2, 128); h.fillStyle = '#505050'; h.fillRect(i * 128, j * 128, 128, 2); h.fillRect(i * 128, j * 128, 2, 128); }
    for (let k = 0; k < 40; k++) blot(g, r() * 512, r() * 512, 30 + r() * 80, `rgba(40,30,20,${0.05 + r() * 0.1})`);
    for (let k = 0; k < 300; k++) { g.strokeStyle = `rgba(255,255,255,${0.04 + 0.06 * r()})`; g.lineWidth = 1; const x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 40, y + (r() - 0.5) * 10); g.stroke(); }
  });
}
/** BRICK, older and darker than draw.ts (tile = 1 m, 4 x 10 bricks) */
export function brick(base = 18, seed = 13) {
  return paint(512, 512, seed, (g, h, r) => {
    g.fillStyle = '#b9ab92'; g.fillRect(0, 0, 512, 512); h.fillStyle = '#303030'; h.fillRect(0, 0, 512, 512);
    const rows = 10, bw = 128, bh = 512 / rows;
    for (let j = 0; j < rows; j++) for (let i = -1; i < 5; i++) { const x = i * bw + (j % 2) * bw / 2, y = j * bh, L = 34 + (r() - 0.5) * 10;
      g.fillStyle = hsl(base + (r() - 0.5) * 8, 45, L); g.fillRect(x + 4, y + 4, bw - 8, bh - 8); h.fillStyle = '#b0b0b0'; h.fillRect(x + 5, y + 5, bw - 10, bh - 10);
      blot(g, x + bw * r(), y + bh * r(), 20, `rgba(0,0,0,${0.1 * r()})`); }
  });
}
/** dark painted METAL (lamp shade, fridge, register): subtle brushed streaks */
export function metal(col = '#2e4a3e', seed = 17) {
  return paint(128, 128, seed, (g, h, r) => { g.fillStyle = col; g.fillRect(0, 0, 128, 128);
    for (let k = 0; k < 120; k++) { g.fillStyle = `rgba(255,255,255,${0.02 + 0.04 * r()})`; g.fillRect(r() * 128, r() * 128, 30 + r() * 40, 1); }
    for (let k = 0; k < 6; k++) blot(g, r() * 128, r() * 128, 20, 'rgba(0,0,0,.12)'); });
}
/** soft radial blob (contact shadows under props, light pools) */
export function radialTex(inner = 0.0, col = '255,255,255') {
  const [c, g] = canvas(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, `rgba(${col},1)`); gr.addColorStop(Math.max(0.01, inner), `rgba(${col},0.6)`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
/** vertical fade for light cones (bright at the top) */
export function coneTex() {
  const [c, g] = canvas(64, 256), v = g.createLinearGradient(0, 0, 0, 256);
  v.addColorStop(0, 'rgba(255,255,255,0.9)'); v.addColorStop(0.5, 'rgba(255,255,255,0.35)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 64, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
/** a sign / screen / label canvas: draw(g, w, h) */
export function sign(w: number, h: number, draw: (g: G, w: number, h: number) => void) { const [c, g] = canvas(w, h); draw(g, w, h); return tex(c); }

/** soft VOLUMETRIC light cone: additive, fades down the cone and toward its silhouette edges (no hard triangle) */
export function volumeMat(col = '#ffd9a0', k = 0.22) {
  return new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false,
    uniforms: {uCol: {value: new THREE.Color(col)}, uK: {value: k}},
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: `uniform vec3 uCol; uniform float uK; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){ float down = pow(clamp(vUv.y, 0.0, 1.0), 1.6); float edge = pow(abs(dot(normalize(vN), normalize(vV))), 2.2);
        gl_FragColor = vec4(uCol * uK * down * edge, 1.0); }`});
}
/** vertical dark gradient strip (corner / floor-line ambient occlusion) */
export function aoStripTex() {
  const [c, g] = canvas(16, 128), v = g.createLinearGradient(0, 0, 0, 128); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = v; g.fillRect(0, 0, 16, 128);
  const t = new THREE.CanvasTexture(c); return t;
}

/** GRAVEL / ballast (tile = 1 m) */
export function gravel(seed = 71) {
  return paint(256, 256, seed, (g, h, r) => {
    g.fillStyle = '#8a8070'; g.fillRect(0, 0, 256, 256); h.fillStyle = '#404040'; h.fillRect(0, 0, 256, 256);
    for (let k = 0; k < 900; k++) { const x = r() * 256, y = r() * 256, rr = 2 + r() * 5, L = 35 + r() * 35;
      g.fillStyle = `hsl(${25 + r() * 20},${8 + r() * 12}%,${L}%)`; g.beginPath(); g.ellipse(x, y, rr, rr * (0.6 + 0.4 * r()), r() * 3, 0, 7); g.fill();
      h.fillStyle = `rgb(${120 + L * 2},${120 + L * 2},${120 + L * 2})`; h.beginPath(); h.ellipse(x, y, rr * 0.8, rr * 0.5, 0, 0, 7); h.fill(); }
  });
}
/** GRASS field (tile = 4 m): mottled greens + blade strokes */
export function grass(seed = 7) {
  return paint(512, 512, seed, (g, h, r) => {
    g.fillStyle = '#6a9a3c'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 30; i++) { const x = r() * 512, y = r() * 512, rad = 40 + r() * 100, lt = r() > 0.5;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, lt ? 'rgba(190,210,110,.35)' : 'rgba(40,90,30,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
    for (let i = 0; i < 4200; i++) { const x = r() * 512, y = r() * 512, lt = r() > 0.45;
      g.strokeStyle = lt ? `rgba(180,215,100,${0.25 + 0.4 * r()})` : `rgba(40,90,30,${0.25 + 0.4 * r()})`; g.lineWidth = 1 + r() * 1.5;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 5 - r() * 9); g.stroke();
      h.strokeStyle = lt ? 'rgba(255,255,255,.3)' : 'rgba(0,0,0,.3)'; h.beginPath(); h.moveTo(x, y); h.lineTo(x, y - 6); h.stroke(); }
  });
}
/** painted wood SIDING (railway coach / station), horizontal boards, tile = 1 m */
export function siding(hue = 0, sat = 50, lit = 32, seed = 81) {
  return paint(256, 256, seed, (g, h, r) => {
    const n = 8, bh = 256 / n;
    for (let j = 0; j < n; j++) { const L = lit + (r() - 0.5) * 3; g.fillStyle = `hsl(${hue},${sat}%,${L}%)`; g.fillRect(0, j * bh, 256, bh);
      g.fillStyle = `hsla(${hue},${sat}%,${L + 10}%,.5)`; g.fillRect(0, j * bh + 2, 256, 3); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, j * bh + bh - 3, 256, 3);
      h.fillStyle = '#a8a8a8'; h.fillRect(0, j * bh, 256, bh - 3); h.fillStyle = '#303030'; h.fillRect(0, j * bh + bh - 3, 256, 3); }
    for (let k = 0; k < 30; k++) { const x = r() * 256, y = r() * 256; g.fillStyle = `rgba(0,0,0,${0.05 + 0.08 * r()})`; g.fillRect(x, y, 20 + r() * 40, 2); }
  });
}
