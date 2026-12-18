// 25_rcroad RC 4.85-7.0 SUV driver POV: the SUV's own model has a period analogue cabin; RC shows a modern cabin seen from a high
// seat (white hood, black dash top, grey dash with a twin-dial cluster and red centre display, a radio screen on the right,
// a black wheel low in frame). The rig is built in screen space for the fitted POV camera (fov 42, 540x960) and locked to it.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {povCam} from './takes';
const W = 540, H = 960, FOC = (H / 2) / Math.tan((42 * Math.PI) / 360);
/** camera-local point for a screen pixel at a depth (camera looks down -z) */
const S = (x: number, y: number, d: number): [number, number, number] => [((x - W / 2) / FOC) * d, (-(y - H / 2) / FOC) * d, -d];
const cv = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
/** dash face, 2x the screen pixels from y 500 down: grey dash, black cluster hood, two blue-ringed dials, red centre panel, vents, climate knobs */
function dashTex() {
  return cv(1080, 920, (g) => {
    const Y = (y: number) => (y - 500) * 2, X = (x: number) => x * 2;
    let gr = g.createLinearGradient(0, 0, 0, 920); gr.addColorStop(0, '#2c2e33'); gr.addColorStop(0.06, '#3b3e45'); gr.addColorStop(0.1, '#5b5f68'); gr.addColorStop(0.5, '#4d5159'); gr.addColorStop(1, '#3b3e45');
    g.fillStyle = gr; g.fillRect(0, 0, 1080, 920);
    g.fillStyle = '#1e2024'; g.fillRect(0, 0, 1080, Y(530));                                  // black dash top
    g.fillStyle = '#4a87e8'; g.fillRect(0, Y(622), X(70), 5); g.fillRect(X(430), Y(622), X(110), 5); // blue ambient strip
    // cluster hood + bezel
    g.fillStyle = '#26282d'; rr(g, X(80), Y(540), X(300), Y(705) - Y(540), 44); g.fill();
    g.fillStyle = '#0b0c0f'; rr(g, X(96), Y(553), X(268), Y(690) - Y(553), 34); g.fill();
    const dial = (cx: number, cy: number, r: number, max: number, step: number, val: number) => {
      cx = X(cx); cy = Y(cy); r *= 2;
      const rg = g.createRadialGradient(cx, cy, r * 0.2, cx, cy, r); rg.addColorStop(0, '#1a2233'); rg.addColorStop(1, '#0c1018'); g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
      g.strokeStyle = '#3fa2ff'; g.lineWidth = 6; g.shadowColor = '#56b4ff'; g.shadowBlur = 14; g.beginPath(); g.arc(cx, cy, r - 3, 0, 7); g.stroke(); g.shadowBlur = 0;
      const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25, n = max / step;
      g.fillStyle = '#f4f4f4'; g.font = `bold ${Math.round(r * 0.2)}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; g.strokeStyle = i >= n - 1 && max < 20 ? '#ff3b30' : '#e8e8e8'; g.lineWidth = 4;
        g.beginPath(); g.moveTo(cx + Math.cos(a) * r * 0.86, cy + Math.sin(a) * r * 0.86); g.lineTo(cx + Math.cos(a) * r * 0.74, cy + Math.sin(a) * r * 0.74); g.stroke();
        g.fillStyle = i >= n - 1 && max < 20 ? '#ff3b30' : '#f4f4f4'; g.fillText(String(i * step), cx + Math.cos(a) * r * 0.58, cy + Math.sin(a) * r * 0.58); }
      const a = a0 + (a1 - a0) * val; g.strokeStyle = '#ff5a1e'; g.lineWidth = 7; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78); g.stroke();
      g.fillStyle = '#222'; g.beginPath(); g.arc(cx, cy, r * 0.1, 0, 7); g.fill(); };
    dial(147, 622, 50, 8, 1, 0.1); dial(316, 622, 50, 140, 20, 0.0);
    // centre display: gear row, red warning panel, small readouts
    g.fillStyle = '#100f12'; rr(g, X(198), Y(575), X(70), Y(672) - Y(575), 10); g.fill();
    g.fillStyle = '#e8e8e8'; g.font = 'bold 22px Arial'; g.textAlign = 'center'; g.fillText('P R N D', X(233), Y(590));
    g.fillStyle = '#b3121a'; rr(g, X(203), Y(600), X(60), Y(640) - Y(600), 6); g.fill();
    g.fillStyle = '#ffd9d9'; g.font = 'bold 15px Arial'; g.fillText('CHECK AIRBAG', X(233), Y(614)); g.fillText('SYSTEM', X(233), Y(628));
    g.fillStyle = '#dcdcdc'; g.font = '15px Arial'; g.fillText('74°F      48,313 mi', X(233), Y(658));
    g.fillStyle = '#ff3b30'; for (const x of [222, 240]) { g.beginPath(); g.arc(X(x), Y(560), 6, 0, 7); g.fill(); }
    // vents (left, right) and climate knobs
    const vent = (x: number, y: number, w: number, h: number) => { g.fillStyle = '#17181c'; rr(g, X(x), Y(y), X(w), Y(y + h) - Y(y), 16); g.fill(); g.strokeStyle = '#4a4d55'; g.lineWidth = 4; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(X(x) + 10, Y(y) + (i * (Y(y + h) - Y(y))) / 5); g.lineTo(X(x + w) - 10, Y(y) + (i * (Y(y + h) - Y(y))) / 5); g.stroke(); } };
    vent(36, 652, 62, 34); vent(418, 652, 78, 34);
    g.fillStyle = '#26282d'; rr(g, X(420), Y(700), X(120), Y(800) - Y(700), 14); g.fill();
    g.fillStyle = '#cfd2d8'; g.font = 'bold 13px Arial'; ['A/C', 'MAX', 'FRONT', 'REAR'].forEach((s, i) => g.fillText(s, X(440 + i * 28), Y(716)));
    for (const [x, s] of [[448, '72'], [482, 'AUTO'], [516, '72']] as [number, string][]) { g.fillStyle = '#dfe2e8'; g.fillText(s, X(x), Y(740));
      const kg = g.createRadialGradient(X(x), Y(768), 2, X(x), Y(768), 26); kg.addColorStop(0, '#c9ccd2'); kg.addColorStop(1, '#5d6068'); g.fillStyle = kg; g.beginPath(); g.arc(X(x), Y(768), 24, 0, 7); g.fill(); }
  });
}
function screenTex() {
  return cv(512, 400, (g) => {
    g.fillStyle = '#0b0d12'; rr(g, 0, 0, 512, 400, 28); g.fill(); g.fillStyle = '#152a4a'; rr(g, 14, 14, 484, 372, 18); g.fill();
    g.fillStyle = '#e9eef6'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.fillText('FM 101.3', 256, 58);
    g.fillStyle = '#2f8cff'; g.fillRect(34, 96, 130, 130);
    g.textAlign = 'left'; g.fillStyle = '#ffffff'; g.font = 'bold 38px Arial'; g.fillText('Morning Drive', 186, 146); g.font = '28px Arial'; g.fillStyle = '#c4cfdd'; g.fillText('101.3 The Road', 186, 190);
    g.fillStyle = '#3d4a5e'; g.fillRect(186, 214, 290, 8); g.fillStyle = '#5fb1ff'; g.fillRect(186, 214, 120, 8);
    g.fillStyle = '#0c1424'; g.fillRect(14, 300, 484, 86); g.fillStyle = '#e9eef6'; g.font = 'bold 24px Arial'; g.textAlign = 'center';
    ['HOME', 'AUDIO', 'MAP', 'PHONE'].forEach((s, i) => g.fillText(s, 74 + i * 122, 352));
  });
}
/** quad through four screen pixels at two depths, subdivided so the hood can carry a crown */
function screenQuad(x0: number, x1: number, yTop: number, dTop: number, yBot: number, dBot: number, crown = 0, nx = 16, ny = 6) {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / ny, d = dTop + (dBot - dTop) * v, x = x0 + (x1 - x0) * u, y = yTop + (yBot - yTop) * v;
    const p = S(x, y - crown * Math.sin(Math.PI * u) * (1 - v * 0.6), d); pos.push(...p); uv.push(u, 1 - v); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, e = c + 1; idx.push(a, c, b, b, c, e); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export const PovDash: React.FC<{t: number}> = ({t}) => {
  const parts = useMemo(() => {
    const hoodM = new THREE.MeshStandardMaterial({color: '#f2f2ef', roughness: 0.22, metalness: 0.1, envMapIntensity: 1.2, side: THREE.DoubleSide});
    const hood = new THREE.Mesh(screenQuad(-80, 620, 418, 4.2, 520, 1.6, 14), hoodM);
    const cowl = new THREE.Mesh(screenQuad(-80, 620, 496, 1.45, 520, 1.35, 0, 4, 1), new THREE.MeshBasicMaterial({color: '#141519'}));
    const dash = new THREE.Mesh(screenQuad(-40, 580, 500, 1.2, 1000, 0.95, 0, 4, 4), new THREE.MeshBasicMaterial({map: dashTex(), toneMapped: true}));
    const scr = new THREE.Mesh(screenQuad(415, 568, 458, 0.9, 560, 0.9, 0, 2, 2), new THREE.MeshBasicMaterial({map: screenTex()}));
    // wheel: rim ellipse low in frame (RC top at y 680, hub at 830), black leather, hub pad and three spokes
    const wm = new THREE.MeshStandardMaterial({color: '#1c1d21', roughness: 0.5, metalness: 0.05}), wheel = new THREE.Group();
    const d = 0.78, c = S(236, 880, d), R = (205 / FOC) * d;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(R, R * 0.085, 12, 64), wm); wheel.add(rim);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(R * 0.55, R * 0.42, R * 0.18), new THREE.MeshStandardMaterial({color: '#2a2b30', roughness: 0.45})); wheel.add(pad);
    for (const [a, l] of [[0, 1], [Math.PI, 1], [-Math.PI / 2, 0.7]] as [number, number][]) { const sp = new THREE.Mesh(new THREE.BoxGeometry(R * 0.75 * l, R * 0.12, R * 0.06), wm); sp.position.set(Math.cos(a) * R * 0.55 * l, Math.sin(a) * R * 0.55 * l, 0); sp.rotation.z = a; wheel.add(sp); }
    wheel.position.set(...c); wheel.rotation.x = -0.82; wheel.scale.set(1, 1, 1);
    const g = new THREE.Group(); g.add(hood, cowl, dash, scr, wheel); g.traverse((o) => { o.frustumCulled = false; }); return g;
  }, []);
  if (t < 4.85 || t >= 7.0) return null;
  const c = povCam(t), o = parts; o.position.set(...c.p); o.up.set(0, 1, 0); o.lookAt(2 * c.p[0] - c.l[0], 2 * c.p[1] - c.l[1], 2 * c.p[2] - c.l[2]);
  return <primitive object={o} />;
};
