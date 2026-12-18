// PATH: code/src/videos/06_sun/cityTex.ts   (REPLACES v2 - WORLD v3)
// Painted textures + shared materials of the Sun-video city (built once, deterministic).
// v3: shop interiors are real rooms in perspective (side walls, floor, ceiling lights, depth gradient) and the flat paper people are
//     gone (A4); night shop / window glass is a warm interior, never a blown-out white plane (A5); leaf-cluster texture for the new
//     trees (alpha cards -> dappled shadows); setCityTod takes a lamp level 0..1 (lamps flicker on at the blackout).
import * as THREE from 'three';
import {lookToon} from '../../engine/look/look';
import {hash} from './layout';

export type Slot = [number, number, number, number];
export const TAU = Math.PI * 2, PI = Math.PI;
export const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
export const memo = <T>(fn: () => T) => { let v: T | undefined; return () => (v ??= fn()); };
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement, rep = false) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const FONT = '"Archivo Black", Impact, sans-serif', INK = '#241726';
type G = CanvasRenderingContext2D;
const fitText = (g: G, s: string, x: number, y: number, maxW: number, px: number) => { let fs = px; g.font = `900 ${fs}px ${FONT}`; while (fs > 10 && g.measureText(s).width > maxW) { fs -= 3; g.font = `900 ${fs}px ${FONT}`; } g.fillText(s, x, y); };

// ---------- atlas slots (uv rects, v up) ----------
export const winSlot = (i: number): Slot => { const c = i % 8, r = Math.floor(i / 8) % 2; return [c / 8, 1 - (r + 1) / 2, (c + 1) / 8, 1 - r / 2]; };
export const shopSlot = (i: number): Slot => { const c = i % 4, r = Math.floor(i / 4) % 2; return [c / 4, 1 - (r + 1) * 0.375, (c + 1) / 4, 1 - r * 0.375]; };
export const posterSlot = (i: number): Slot => { const c = i % 8; return [c / 8, 0, (c + 1) / 8, 0.25]; };
export const signSlot = (i: number): Slot => { const c = i % 4, r = Math.floor(i / 4) % 4; return [c / 4, 1 - (r + 1) / 4, (c + 1) / 4, 1 - r / 4]; };
export const awnSlot = (i: number, valance: boolean): Slot => valance ? [0, 1 - (i * 128 + 128) / 1024, 1, 1 - (i * 128 + 100) / 1024] : [0, 1 - (i * 128 + 100) / 1024, 1, 1 - (i * 128) / 1024];
export const SIGN_TXT = ['CAFE', 'MARKET', 'BOOKS', 'FASHION', 'TECH', 'BAKERY', 'PHARMACY', 'FLOWERS', 'PIZZA', 'BARBER', 'SHOES', 'DINER', 'HOTEL', 'GYM', 'BANK', 'LAUNDRY'];
const SIGN_COL: [string, string][] = [['#2a2a30', '#f2d27a'], ['#2e5a4a', '#fbf3e0'], ['#5a3a28', '#f2e3c0'], ['#f2ece0', '#26282e'], ['#1f2a44', '#9fd8f0'], ['#f2e3c0', '#6a3a24'],
  ['#f2f5f2', '#2e7a4a'], ['#3f6a4a', '#fbf3e0'], ['#2f6f73', '#fbf3e0'], ['#26282e', '#e8eef2'], ['#e8c050', '#26282e'], ['#2a5f9a', '#fbf3e0'], ['#26282e', '#e9b64a'],
  ['#3a3e46', '#f2b234'], ['#3a4a5a', '#f2e3c0'], ['#9fd8f0', '#1f2a44']];
const AWN: [string, string][] = [['#2f6f73', '#f2ece0'], ['#3f6a5a', '#f2ece0'], ['#2a5f9a', '#f2ece0'], ['#e8a83a', '#fbf3e0'], ['#5a4a7a', '#f2ece0'], ['#2e5a4a', '#e8dcc0'], ['#6a7a8a', '#f2ece0'], ['#c8763a', '#fbf3e0']];
const POSTERS: [string, string, string, string][] = [['SUMMER', 'SALE', '#f2b234', '#2a2a30'], ['CITY BUS', 'LINE 24', '#2f6f73', '#f2ece0'], ['SOLAR', 'POWER', '#2a5f9a', '#f2d27a'],
  ['NEW', 'PHONE', '#26282e', '#9fd8f0'], ['LIVE', 'MUSIC', '#5a4a7a', '#f2ece0'], ['ICE', 'CREAM', '#9fd8f0', '#2a5f9a'], ['MOVIE', 'NIGHT', '#1f2a44', '#f2b234'], ['FRESH', 'JUICE', '#7aa04a', '#fbf3e0']];

// ---------- surfaces ----------
export const plasterTex = memo(() => { const c = cv(256, 256), g = c.getContext('2d')!, r = R(5);
  g.fillStyle = '#f4f2ee'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) { const l = r() > 0.5 ? 255 : 60; g.fillStyle = `rgba(${l},${l},${l},${0.03 + r() * 0.05})`; g.fillRect(r() * 256, r() * 256, 1 + r() * 4, 1 + r() * 4); }
  for (let i = 0; i < 6; i++) { const x = r() * 256, gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(70,60,60,0)'); gr.addColorStop(1, 'rgba(70,60,60,.08)'); g.fillStyle = gr; g.fillRect(x, 0, 6 + r() * 18, 256); }
  g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(0, 126, 256, 3); return tex(c, true); });
export const brickTex = memo(() => { const c = cv(256, 256), g = c.getContext('2d')!, r = R(9);
  g.fillStyle = '#eee9e1'; g.fillRect(0, 0, 256, 256); const rh = 256 / 12;
  for (let row = 0; row < 12; row++) for (let i = -1; i < 5; i++) { const x = i * 56 + (row % 2 ? 28 : 0), y = row * rh, v = 178 + Math.floor(r() * 44);
    g.fillStyle = `rgb(${v},${v - 6},${v - 10})`; g.fillRect(x + 2, y + 2, 52, rh - 3.5); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 2, y + 2, 52, 2); }
  return tex(c, true); });
export const paveTex = memo(() => { const c = cv(256, 256), g = c.getContext('2d')!, r = R(33);
  g.fillStyle = '#d9d4cb'; g.fillRect(0, 0, 256, 256);
  for (let sx = 0; sx < 2; sx++) for (let sy = 0; sy < 2; sy++) { const x = sx * 128, y = sy * 128, t = (r() - 0.5) * 0.14;
    g.fillStyle = t > 0 ? `rgba(255,252,244,${t})` : `rgba(70,60,56,${-t})`; g.fillRect(x, y, 128, 128);
    for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(x + 15 + r() * 98, y + 15 + r() * 98, 6 + r() * 16, 4 + r() * 9, r() * 3, 0, TAU); g.fillStyle = 'rgba(80,66,60,.06)'; g.fill(); } }
  for (let i = 0; i < 2200; i++) { const l = r() > 0.5 ? 255 : 40; g.fillStyle = `rgba(${l},${l},${l},${0.04 + r() * 0.08})`; g.fillRect(r() * 256, r() * 256, 1.5, 1.5); }
  g.strokeStyle = 'rgba(60,52,48,.5)'; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.moveTo(0, 128); g.lineTo(256, 128); g.lineWidth = 2; g.stroke();
  return tex(c, true); });
export const roadTex = memo(() => { const c = cv(512, 512), g = c.getContext('2d')!, r = R(21);
  g.fillStyle = '#5d5f66'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) { const l = r() > 0.5 ? 255 : 0; g.fillStyle = `rgba(${l},${l},${l},${0.04 + r() * 0.09})`; g.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1 + r() * 2); }
  for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(30,30,38,${0.08 + r() * 0.08})`; g.fillRect(r() * 512, r() * 512, 40 + r() * 120, 30 + r() * 90); }
  for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(r() * 512, r() * 512, 10 + r() * 30, 6 + r() * 14, r() * 3, 0, TAU); g.fillStyle = 'rgba(20,18,26,.12)'; g.fill(); }
  g.strokeStyle = 'rgba(25,22,30,.45)'; g.lineWidth = 2;
  for (let k = 0; k < 4; k++) { g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y); for (let s = 0; s < 6; s++) { x += r() * 50 - 20; y += r() * 50 - 20; g.lineTo(x, y); } g.stroke(); }
  return tex(c, true); });
/** leaf cluster card (alpha): many small leaves in 4 greens, lit side lighter */
export const leafTex = memo(() => { const c = cv(256, 256), g = c.getContext('2d')!, r = R(61);
  for (let i = 0; i < 170; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 104, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d * 0.9;
    g.fillStyle = ['#3f6a38', '#4f7f46', '#5f8f4f', '#79a85e'][Math.min(3, Math.floor(r() * 3 + (y < 110 ? 1 : 0)))];
    g.beginPath(); g.ellipse(x, y, 7 + r() * 6, 3.5 + r() * 2.5, r() * PI, 0, TAU); g.fill(); }
  return tex(c); });

// ---------- windows (16 variants, day + night with the same slot) ----------
function paintWin(night: boolean) {
  const c = cv(1024, 512), g = c.getContext('2d')!;
  for (let i = 0; i < 16; i++) {
    const r = R(41 + i * 13), kind = i % 6, lit = hash(i * 3.71 + 0.5) > 0.3;
    g.save(); g.translate((i % 8) * 128, Math.floor(i / 8) * 256); g.beginPath(); g.rect(0, 0, 128, 256); g.clip();
    if (!night) {
      const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#c4dbef'); gr.addColorStop(0.45, '#86a8c9'); gr.addColorStop(1, '#4a5f7c'); g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
      g.fillStyle = 'rgba(255,255,255,.7)'; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(10 + r() * 108, 20 + r() * 60, 26, 10, 0, 0, TAU); g.fill(); }
      g.fillStyle = 'rgba(60,64,80,.55)'; for (let k = 0; k < 4; k++) { const w = 20 + r() * 30, h = 40 + r() * 70; g.fillRect(r() * 128 - 10, 216 - h, w, h + 40); }
      g.fillStyle = 'rgba(26,24,34,.3)'; g.fillRect(0, 120, 128, 136);
    } else if (lit) {
      const cool = kind === 2, gr = g.createLinearGradient(0, 0, 0, 256);
      gr.addColorStop(0, cool ? '#9fb8e6' : '#f2cf96'); gr.addColorStop(1, cool ? '#34487a' : '#9a5a2c'); g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
      const lg = g.createRadialGradient(64, 26, 2, 64, 26, 70); lg.addColorStop(0, 'rgba(255,246,214,.7)'); lg.addColorStop(1, 'rgba(255,246,214,0)'); g.fillStyle = lg; g.fillRect(0, 0, 128, 110);
      g.fillStyle = 'rgba(70,38,26,.5)'; g.fillRect(0, 214, 128, 42);
      if (kind === 1) { g.fillStyle = 'rgba(90,52,30,.55)'; g.fillRect(14, 60, 100, 8); g.fillRect(14, 110, 100, 8); for (let k = 0; k < 14; k++) { g.fillStyle = `hsla(${Math.floor(r() * 360)},45%,40%,.6)`; g.fillRect(16 + k * 7, 70 + (k % 2) * 50, 5, 38); } }
      if (kind === 2) { g.fillStyle = 'rgba(200,226,255,.8)'; g.fillRect(20, 150, 50, 32); }
      if (kind === 0) { g.fillStyle = 'rgba(120,70,40,.6)'; g.fillRect(70, 150, 40, 64); g.fillStyle = 'rgba(255,236,190,.7)'; g.beginPath(); g.moveTo(80, 150); g.lineTo(100, 150); g.lineTo(106, 132); g.lineTo(74, 132); g.fill(); }
      const vg = g.createRadialGradient(64, 128, 40, 64, 128, 150); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(20,10,6,.45)'); g.fillStyle = vg; g.fillRect(0, 0, 128, 256);
    } else {
      const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#16203a'); gr.addColorStop(1, '#070a16'); g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
      g.fillStyle = 'rgba(160,180,230,.12)'; g.beginPath(); g.moveTo(70, 0); g.lineTo(100, 0); g.lineTo(40, 256); g.lineTo(10, 256); g.fill();
    }
    if (kind === 4) { g.fillStyle = ['#2f6f73', '#e8c878', '#8f6aa8', '#efe2c0'][i % 4]; g.globalAlpha = night && !lit ? 0.35 : 0.92;
      g.fillRect(0, 0, 30, 256); g.fillRect(98, 0, 30, 256); g.fillRect(0, 0, 128, 20); g.globalAlpha = 1;
      g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 2; for (const x of [8, 18, 106, 116]) { g.beginPath(); g.moveTo(x, 20); g.lineTo(x, 256); g.stroke(); } }
    if (kind === 5) { g.fillStyle = night && lit ? 'rgba(230,206,170,.6)' : 'rgba(236,230,214,.8)'; const hh = 60 + r() * 90; g.fillRect(0, 0, 128, hh); g.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 6; y < hh; y += 9) g.fillRect(0, y, 128, 2); }
    if (kind === 3) { g.fillStyle = '#6a4a36'; g.fillRect(40, 226, 48, 30); g.fillStyle = night && !lit ? '#1e3020' : '#4f7f46';
      for (let k = 0; k < 7; k++) { g.beginPath(); g.ellipse(64 + (k - 3) * 9, 214 - Math.abs(k - 3) * 6 - r() * 10, 9, 18, (k - 3) * 0.3, 0, TAU); g.fill(); } }
    if (!night) { g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.moveTo(74, 0); g.lineTo(104, 0); g.lineTo(44, 256); g.lineTo(14, 256); g.fill(); }
    g.restore();
  }
  return tex(c);
}
export const winDay = memo(() => paintWin(false)), winNight = memo(() => paintWin(true));

// ---------- shop interiors: real rooms in perspective (no paper people) ----------
function room(g: G, wall: string, floor: string) {
  const W = 512, H = 384, bx0 = 104, bx1 = 408, by0 = 66, by1 = 292;
  g.fillStyle = wall; g.fillRect(0, 0, W, H);
  const quad = (pts: number[], col: string) => { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fillStyle = col; g.fill(); };
  quad([0, 0, bx0, by0, bx0, by1, 0, H], 'rgba(0,0,0,.2)'); quad([W, 0, bx1, by0, bx1, by1, W, H], 'rgba(0,0,0,.26)');
  quad([0, 0, W, 0, bx1, by0, bx0, by0], 'rgba(255,248,230,.25)');
  quad([0, H, bx0, by1, bx1, by1, W, H], floor);
  g.strokeStyle = 'rgba(0,0,0,.14)'; g.lineWidth = 2;
  for (let i = 0; i <= 8; i++) { const t = i / 8; g.beginPath(); g.moveTo(bx0 + (bx1 - bx0) * t, by1); g.lineTo(W * t, H); g.stroke(); }
  for (let i = 1; i < 4; i++) { const t = i / 4, y = by1 + (H - by1) * t * t; g.beginPath(); g.moveTo(bx0 * (1 - t * t), y); g.lineTo(bx1 + (W - bx1) * t * t, y); g.stroke(); }
  for (let i = 0; i < 3; i++) { const x = 150 + i * 106, gr = g.createRadialGradient(x, 40, 2, x, 40, 90); gr.addColorStop(0, 'rgba(255,244,214,.7)'); gr.addColorStop(1, 'rgba(255,244,214,0)');
    g.fillStyle = gr; g.fillRect(x - 90, 0, 180, 130); g.fillStyle = '#fbf6ea'; g.fillRect(x - 26, 34, 52, 7); }
}
function shopInside(g: G, k: number) {
  const r = R(91 + k * 17), hue = () => `hsl(${Math.floor(r() * 360)},${45 + Math.floor(r() * 30)}%,${42 + Math.floor(r() * 20)}%)`;
  room(g, ['#8a5a3e', '#e6dfcf', '#7a563e', '#efe8de', '#3a4258', '#f0e0c4', '#eef2ee', '#e2ecd8'][k], ['#6a4a34', '#b8b0a2', '#5e4230', '#c8c0b4', '#2a2e3a', '#c8a880', '#d0d6d2', '#a8b29c'][k]);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (k === 0) {
    g.fillStyle = '#2a2a30'; g.fillRect(130, 84, 130, 82); g.fillStyle = '#f2ece0'; g.font = `900 20px ${FONT}`; g.fillText('MENU', 195, 100); for (let l = 0; l < 4; l++) g.fillRect(146, 116 + l * 11, 98 - (l % 2) * 26, 4);
    g.fillStyle = '#5a3a28'; g.fillRect(104, 232, 220, 62); g.fillStyle = '#8a5a3a'; g.fillRect(100, 226, 228, 10);
    g.fillStyle = '#b8bcc4'; g.fillRect(270, 190, 50, 36); g.fillStyle = '#3a3e46'; g.fillRect(278, 212, 34, 5);
    for (const x of [370, 450]) { g.fillStyle = '#5a3a28'; g.fillRect(x - 34, 300, 68, 8); g.fillRect(x - 3, 308, 6, 54); g.fillStyle = '#f2ece0'; g.fillRect(x - 10, 292, 12, 8); }
  } else if (k === 1) {
    for (const y of [120, 180, 240]) { g.fillStyle = '#8a6a4a'; g.fillRect(104, y, 304, 7); for (let x = 108; x < 400; x += 12 + r() * 6) { const h = 24 + r() * 12; g.fillStyle = hue(); g.fillRect(x, y - h, 9, h); } }
    for (let i = 0; i < 4; i++) { const x = 30 + i * 120; g.fillStyle = '#a8743a'; g.fillRect(x, 318, 90, 50); for (let q = 0; q < 6; q++) { g.fillStyle = ['#e8483a', '#f2992a', '#7aa04a', '#e6d23a'][i]; g.beginPath(); g.arc(x + 10 + q * 14, 316, 9, 0, TAU); g.fill(); } }
  } else if (k === 2) {
    for (let y = 80; y < 290; y += 44) { g.fillStyle = '#4a3020'; g.fillRect(104, y, 304, 40); g.fillStyle = '#6a4a30'; g.fillRect(104, y + 36, 304, 6);
      for (let x = 108; x < 400;) { const w = 6 + r() * 7, h = 22 + r() * 10; g.fillStyle = hue(); g.fillRect(x, y + 36 - h, w, h); x += w + 1.5; } }
    g.fillStyle = '#5a3a28'; g.fillRect(150, 300, 200, 30);
  } else if (k === 3) {
    g.fillStyle = '#9a9ea6'; g.fillRect(120, 120, 220, 5);
    for (let i = 0; i < 8; i++) { const x = 134 + i * 27; g.fillStyle = hue(); g.beginPath(); g.moveTo(x - 11, 126); g.lineTo(x + 11, 126); g.lineTo(x + 14, 216); g.lineTo(x - 14, 216); g.closePath(); g.fill(); }
    for (const x of [400, 460]) { g.fillStyle = '#e8e2da'; g.beginPath(); g.arc(x, 150, 16, 0, TAU); g.fill(); g.fillStyle = hue(); g.beginPath(); g.roundRect(x - 24, 168, 48, 92, 18); g.fill(); g.fillStyle = '#7a7e86'; g.fillRect(x - 3, 260, 6, 66); }
  } else if (k === 4) {
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const x = 118 + i * 98, y = 86 + j * 72, gr = g.createLinearGradient(x, y, x + 84, y + 56); gr.addColorStop(0, '#5f9fd8'); gr.addColorStop(1, '#2a3c90');
      g.fillStyle = '#16181e'; g.fillRect(x - 4, y - 4, 92, 64); g.fillStyle = gr; g.fillRect(x, y, 84, 56); }
    g.fillStyle = '#d8dce2'; g.fillRect(90, 290, 330, 14); for (let i = 0; i < 4; i++) { g.fillStyle = '#26282e'; g.fillRect(110 + i * 76, 274, 40, 18); }
  } else if (k === 5) {
    for (const y of [100, 160]) { g.fillStyle = '#8a6a4a'; g.fillRect(104, y + 30, 304, 7); for (let x = 112; x < 396; x += 30) { g.fillStyle = ['#d9a04a', '#c4863a', '#e8b868'][Math.floor(r() * 3)]; g.beginPath(); g.ellipse(x + 12, y + 18, 13, 11, 0, 0, TAU); g.fill(); } }
    g.fillStyle = 'rgba(210,232,240,.5)'; g.fillRect(20, 240, 472, 80); g.fillStyle = '#6a4a36'; g.fillRect(20, 320, 472, 40);
    for (let x = 40; x < 480; x += 46) { g.fillStyle = ['#f0c8d0', '#e8b868', '#c4863a', '#f8f0e0'][Math.floor(r() * 4)]; g.beginPath(); g.ellipse(x + 16, 306, 18, 12, 0, PI, 0); g.fill(); g.fillRect(x - 2, 306, 36, 10); }
  } else if (k === 6) {
    for (const y of [110, 160, 210, 260]) { g.fillStyle = '#c8ced2'; g.fillRect(104, y, 304, 5); for (let x = 108; x < 400; x += 15) { g.fillStyle = ['#f2f5f2', '#9fd8f0', '#e8eef2', '#7fc49a', '#f2d27a'][Math.floor(r() * 5)]; g.fillRect(x, y - 22, 12, 22); } }
    g.fillStyle = '#2e9a5a'; g.fillRect(232, 72, 48, 14); g.fillRect(249, 56, 14, 46);
    g.fillStyle = '#dfe6ea'; g.fillRect(60, 300, 180, 60); g.fillStyle = '#b8c2c8'; g.fillRect(60, 296, 180, 6);
  } else {
    for (let q = 0; q < 3; q++) { g.fillStyle = '#4f7f46'; g.beginPath(); g.ellipse(160 + q * 96, 120, 40, 30, 0, 0, TAU); g.fill(); }
    for (let i = 0; i < 8; i++) { const x = 40 + i * 58, y = 330; g.fillStyle = '#7a8a96'; g.fillRect(x - 18, y - 30, 36, 44);
      for (let q = 0; q < 6; q++) { g.fillStyle = '#4f7f46'; g.fillRect(x - 10 + q * 4, y - 70, 2, 40); g.fillStyle = ['#f2b234', '#f2ece0', '#8f6aa8', '#e88a3a', '#f0c8d0'][(i + q) % 5]; g.beginPath(); g.arc(x - 9 + q * 4, y - 72 - r() * 14, 7, 0, TAU); g.fill(); } }
  }
}
function poster(g: G, x: number, y: number, p: [string, string, string, string]) {
  const [t1, t2, bg, fg] = p; g.save(); g.translate(x, y); g.fillStyle = bg; g.fillRect(0, 0, 256, 256);
  g.fillStyle = fg; g.globalAlpha = 0.25; g.beginPath(); g.arc(196, 70, 52, 0, TAU); g.fill(); g.globalAlpha = 1;
  g.textAlign = 'center'; g.textBaseline = 'middle'; fitText(g, t1, 128, 120, 220, 58); fitText(g, t2, 128, 182, 220, 46);
  g.lineWidth = 10; g.strokeStyle = fg; g.strokeRect(8, 8, 240, 240); g.restore();
}
function paintShops(night: boolean) {
  const c = cv(2048, 1024), g = c.getContext('2d')!;
  for (let k = 0; k < 8; k++) {
    g.save(); g.translate((k % 4) * 512, Math.floor(k / 4) * 384); g.beginPath(); g.rect(0, 0, 512, 384); g.clip(); shopInside(g, k);
    if (!night) {
      g.fillStyle = 'rgba(14,20,32,.34)'; g.fillRect(0, 0, 512, 384);
      const sk = g.createLinearGradient(0, 0, 0, 170); sk.addColorStop(0, 'rgba(210,226,242,.5)'); sk.addColorStop(1, 'rgba(210,226,242,0)'); g.fillStyle = sk; g.fillRect(0, 0, 512, 170);
      g.fillStyle = 'rgba(255,255,255,.16)'; for (const x of [120, 330]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 50, 0); g.lineTo(x - 70, 384); g.lineTo(x - 120, 384); g.fill(); }
    } else {
      g.fillStyle = 'rgba(255,170,90,.12)'; g.fillRect(0, 0, 512, 384);
      const vg = g.createRadialGradient(256, 150, 60, 256, 190, 330); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(26,12,6,.55)'); g.fillStyle = vg; g.fillRect(0, 0, 512, 384);
    }
    g.restore();
  }
  for (let i = 0; i < 8; i++) poster(g, i * 256, 768, POSTERS[i]);
  return tex(c);
}
export const shopDay = memo(() => paintShops(false)), shopNight = memo(() => paintShops(true));
export const signTex = memo(() => { const c = cv(2048, 512), g = c.getContext('2d')!;
  SIGN_TXT.forEach((t, i) => { const x = (i % 4) * 512, y = Math.floor(i / 4) * 128, [bg, fg] = SIGN_COL[i];
    g.fillStyle = bg; g.fillRect(x, y, 512, 128); g.lineWidth = 8; g.strokeStyle = fg; g.strokeRect(x + 10, y + 10, 492, 108); g.lineWidth = 4; g.strokeStyle = INK; g.strokeRect(x + 2, y + 2, 508, 124);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; fitText(g, t, x + 256, y + 68, 440, 76); });
  return tex(c); });
export const awnTex = memo(() => { const c = cv(1024, 1024), g = c.getContext('2d')!;
  AWN.forEach(([a, b], i) => { const y = i * 128;
    for (let k = 0; k < 16; k++) { g.fillStyle = k % 2 ? b : a; g.fillRect(k * 64, y, 64, 100); }
    g.fillStyle = 'rgba(0,0,0,.12)'; for (let k = 0; k < 16; k++) g.fillRect(k * 64 + 54, y, 10, 100);
    const sh = g.createLinearGradient(0, y, 0, y + 100); sh.addColorStop(0, 'rgba(0,0,0,.22)'); sh.addColorStop(0.4, 'rgba(0,0,0,0)'); g.fillStyle = sh; g.fillRect(0, y, 1024, 100);
    for (let k = 0; k < 16; k++) { g.fillStyle = k % 2 ? b : a; g.beginPath(); g.moveTo(k * 64, y + 100); g.lineTo(k * 64 + 64, y + 100); g.lineTo(k * 64 + 64, y + 106); g.arc(k * 64 + 32, y + 106, 32, 0, PI); g.closePath(); g.fill();
      g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(k * 64 + 32, y + 106, 32, 0, PI); g.stroke(); } });
  return tex(c); });

// ---------- background towers (8 x 8 window bays per tile = 26.4 m) ----------
export const TOWER_TILE = 26.4;
export const towerDay = memo(() => { const c = cv(1024, 1024), g = c.getContext('2d')!; g.fillStyle = '#ece8e0'; g.fillRect(0, 0, 1024, 1024);
  for (let bx = 0; bx < 8; bx++) for (let by = 0; by < 8; by++) { const x = bx * 128, y = by * 128;
    g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(x, y + 120, 128, 8);
    const gr = g.createLinearGradient(0, y + 22, 0, y + 102); gr.addColorStop(0, '#a8c4e2'); gr.addColorStop(1, '#4a5e7e'); g.fillStyle = gr; g.fillRect(x + 18, y + 22, 92, 80);
    g.fillStyle = '#f6f2ea'; g.fillRect(x + 62, y + 22, 4, 80); g.fillRect(x + 14, y + 100, 100, 6); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(x + 76, y + 22, 12, 80); }
  return tex(c, true); });
export const towerEmit = memo(() => { const c = cv(1024, 1024), g = c.getContext('2d')!, r = R(17); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024);
  for (let bx = 0; bx < 8; bx++) for (let by = 0; by < 8; by++) { if (r() < 0.42) continue; const x = bx * 128, y = by * 128, warm = r() > 0.25, gr = g.createLinearGradient(0, y + 22, 0, y + 102);
    gr.addColorStop(0, warm ? '#ffe2a8' : '#cfe4ff'); gr.addColorStop(1, warm ? '#ffae58' : '#8fb0e8'); g.fillStyle = gr; g.fillRect(x + 18, y + 22, 92, 80);
    g.fillStyle = '#000'; g.fillRect(x + 62, y + 22, 4, 80); if (r() < 0.3) g.fillRect(x + 18, y + 22, 92, 30 + r() * 30); }
  return tex(c, true); });
export const poolTex = memo(() => { const c = cv(128, 128), g = c.getContext('2d')!, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return tex(c); });
export const glowTex = memo(() => { const c = cv(256, 256), g = c.getContext('2d')!, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,255,240,1)'); gr.addColorStop(0.12, 'rgba(255,246,200,1)'); gr.addColorStop(0.3, 'rgba(255,214,120,.4)'); gr.addColorStop(1, 'rgba(255,180,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return tex(c); });

// ---------- sky (sphere, v up; pale horizon so the fog blends into it) ----------
export const skyDayTex = memo(() => { const c = cv(2048, 1024), g = c.getContext('2d')!, r = R(77), gr = g.createLinearGradient(0, 0, 0, 1024);
  ([[0, '#2c63bf'], [0.22, '#4a82d4'], [0.38, '#86aee2'], [0.47, '#c6d8ee'], [0.5, '#dbe5ef'], [0.56, '#cfd9e3'], [1, '#aab3bd']] as [number, string][]).forEach(([k, col]) => gr.addColorStop(k, col));
  g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 26; i++) { const x = 120 + r() * 1800, y = 250 + r() * 210, s = 0.5 + r() * 1.1;
    for (let k = 0; k < 7; k++) { const px = x + (k - 3) * 30 * s, py = y - Math.sin((k / 6) * PI) * 26 * s - r() * 10 * s, gr2 = g.createRadialGradient(px, py, 0, px, py, 46 * s);
      gr2.addColorStop(0, 'rgba(255,255,255,.95)'); gr2.addColorStop(0.7, 'rgba(250,252,255,.85)'); gr2.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr2; g.beginPath(); g.arc(px, py, 46 * s, 0, TAU); g.fill(); }
    g.fillStyle = 'rgba(170,184,214,.35)'; g.beginPath(); g.ellipse(x, y + 18 * s, 120 * s, 12 * s, 0, 0, TAU); g.fill(); }
  return tex(c, true); });
/** blackout sky: no Sun, no Moon, no blue glow - deep night gradient + Milky Way band (the stars themselves are real points in street.tsx) */
export const skyNightTex = memo(() => { const c = cv(2048, 1024), g = c.getContext('2d')!, r = R(55), gr = g.createLinearGradient(0, 0, 0, 1024);
  ([[0, '#01020a'], [0.35, '#03061a'], [0.47, '#080d26'], [0.5, '#0e1430'], [0.53, '#080b1e'], [1, '#04050c']] as [number, string][]).forEach(([k, col]) => gr.addColorStop(k, col));
  g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024);
  const glow = g.createLinearGradient(0, 450, 0, 515); glow.addColorStop(0, 'rgba(255,160,80,0)'); glow.addColorStop(1, 'rgba(255,160,80,.08)'); g.fillStyle = glow; g.fillRect(0, 450, 2048, 65);
  for (let i = 0; i < 900; i++) { const t = r(), x = t * 2048, y = 60 + t * 330 + (r() - 0.5) * 110; g.fillStyle = `rgba(200,206,255,${0.025 + r() * 0.045})`; g.beginPath(); g.arc(x, y, 5 + r() * 20, 0, TAU); g.fill(); }
  for (let i = 0; i < 2500; i++) { const t = r(), x = t * 2048, y = 60 + t * 330 + (r() - 0.5) * 70; g.fillStyle = `rgba(235,238,255,${0.3 + r() * 0.5})`; g.fillRect(x, y, 1, 1); }
  return tex(c, true); });

// ---------- shared materials ----------
export const MATS = memo(() => {
  const m: Record<string, THREE.Material> = {
    plaster: lookToon({map: plasterTex(), vertexColors: true}), brick: lookToon({map: brickTex(), vertexColors: true}),
    trim: lookToon({vertexColors: true}), wood: lookToon({vertexColors: true}, 0.3), dark: lookToon({vertexColors: true}, 0.5),
    metal: lookToon({vertexColors: true}, 1.4), gloss: lookToon({vertexColors: true}, 1.1), leaf: lookToon({vertexColors: true}),
    leafCard: lookToon({map: leafTex(), vertexColors: true, alphaTest: 0.45, side: THREE.DoubleSide}),
    pave: lookToon({map: paveTex(), vertexColors: true}), road: lookToon({map: roadTex(), vertexColors: true}), line: lookToon({vertexColors: true}),
    ground: lookToon({vertexColors: true}), door: lookToon({vertexColors: true}, 1.6), carGlass: lookToon({vertexColors: true}, 1.8),
    tower: lookToon({map: towerDay(), emissiveMap: towerEmit(), emissive: new THREE.Color(0, 0, 0), vertexColors: true}),
    sign: lookToon({map: signTex(), emissiveMap: signTex(), emissive: new THREE.Color(0, 0, 0)}),
    awn: lookToon({map: awnTex(), side: THREE.DoubleSide, alphaTest: 0.5}),
    win: new THREE.MeshBasicMaterial({map: winDay()}), shop: new THREE.MeshBasicMaterial({map: shopDay()}),
    glassClear: new THREE.MeshBasicMaterial({color: '#cfe2ee', transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide}),
    bulb: new THREE.MeshBasicMaterial({color: new THREE.Color(0.9, 0.88, 0.84), toneMapped: false}),
    pool: new THREE.MeshBasicMaterial({map: poolTex(), color: '#ffb76a', transparent: true, opacity: 0, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2}),
    headOff: new THREE.MeshBasicMaterial({color: '#d8dce0'}), tailOff: new THREE.MeshBasicMaterial({color: '#7a1c1c'}),
    headDyn: new THREE.MeshBasicMaterial({color: '#d8dce0', toneMapped: false}), tailDyn: new THREE.MeshBasicMaterial({color: '#7a1c1c', toneMapped: false}),
  };
  return m;
});
export const HEADPOOL = memo(() => new THREE.MeshBasicMaterial({map: poolTex(), color: '#fff1cf', transparent: true, opacity: 0, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3}));
/** switch the whole city between noon and the blackout. lampK 0..1 = street lamp level (flicker on) */
export function setCityTod(night: boolean, lampK: number, grid = 1) {
  const M = MATS() as Record<string, any>, k = Math.max(0, Math.min(1, lampK)), g = night ? Math.max(0, Math.min(1, grid)) : 1;
  M.win.map = night ? winNight() : winDay(); M.win.color.setScalar(night ? 0.04 + 0.96 * g : 0.95);
  M.shop.map = night ? shopNight() : shopDay(); if (night) M.shop.color.setRGB(0.05 + 0.95 * g, 0.05 + 0.85 * g, 0.05 + 0.69 * g); else M.shop.color.setScalar(0.95);
  M.tower.emissive.setRGB(night ? 0.95 * g : 0, night ? 0.8 * g : 0, night ? 0.6 * g : 0);
  M.sign.emissive.setScalar(night ? 0.45 * g : 0);
  M.bulb.color.setRGB(0.9 + 1.7 * k, 0.88 + 1.12 * k, 0.84 + 0.31 * k);
  M.pool.opacity = 0.4 * k;
  M.headDyn.color.setRGB(night ? 2.8 : 0.85, night ? 2.7 : 0.86, night ? 2.3 : 0.88);
  M.tailDyn.color.setRGB(night ? 1.8 : 0.45, night ? 0.1 : 0.05, night ? 0.1 : 0.05);
  HEADPOOL().opacity = night ? 0.45 : 0;
}
