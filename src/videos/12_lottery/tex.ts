// 12_lottery canvas textures (drawn once): brick, planks, play slips, number cards, counter sign, billboard, posters, window sky.
import * as THREE from 'three';

type G = CanvasRenderingContext2D;
const cache: Record<string, THREE.CanvasTexture> = {};
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function canvasTex(key: string, w: number, h: number, draw: (g: G, w: number, h: number) => void, rep?: [number, number], srgb = true) {
  if (cache[key]) return cache[key];
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!; draw(g, w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  cache[key] = t; return t;
}
const FONT = (px: number, w = 900) => `${w} ${px}px "Archivo Black", "Anton", Arial, sans-serif`;
function rr(g: G, x: number, y: number, w: number, h: number, r: number) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

export const brickTex = (rep: [number, number]) => canvasTex('brick' + rep.join('x'), 512, 512, (g, w, h) => {
  g.fillStyle = '#e6dccd'; g.fillRect(0, 0, w, h);
  const bh = 32, bw = 96;
  for (let r = 0; r < h / bh; r++) for (let c = -1; c < w / bw + 1; c++) {
    const x = c * bw + (r % 2 ? bw / 2 : 0), y = r * bh, k = hash(r * 31 + c * 7);
    const base = [196 + k * 30, 104 + k * 22, 80 + k * 16];
    g.fillStyle = `rgb(${base[0] | 0},${base[1] | 0},${base[2] | 0})`; rr(g, x + 3, y + 3, bw - 6, bh - 6, 4); g.fill();
    g.fillStyle = 'rgba(255,230,200,0.10)'; g.fillRect(x + 6, y + 5, bw - 12, 5);
  }
}, rep);

export const plankTex = (rep: [number, number]) => canvasTex('plank' + rep.join('x'), 512, 512, (g, w, h) => {
  const ph = 64;
  for (let r = 0; r < h / ph; r++) {
    const k = hash(r * 13);
    g.fillStyle = `rgb(${(150 + k * 16) | 0},${(132 + k * 14) | 0},${(120 + k * 12) | 0})`; g.fillRect(0, r * ph, w, ph);
    for (let i = 0; i < 18; i++) { g.strokeStyle = `rgba(80,48,24,${0.08 + hash(r * 100 + i) * 0.1})`; g.lineWidth = 2; g.beginPath();
      const y = r * ph + 6 + hash(r * 50 + i) * (ph - 12); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 4, w * 0.6, y - 4, w, y + 2); g.stroke(); }
    g.fillStyle = 'rgba(50,28,14,0.55)'; g.fillRect(0, r * ph, w, 3);
    const cut = (hash(r * 3.3) * w) | 0; g.fillRect(cut, r * ph, 3, ph);
  }
}, rep);

export const plasterTex = (rep: [number, number]) => canvasTex('plaster' + rep.join('x'), 256, 256, (g, w, h) => {
  g.fillStyle = '#e9d9bf'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(150,120,90,${hash(i) * 0.06})`; g.fillRect(hash(i * 2) * w, hash(i * 3) * h, 6, 6); }
}, rep);

/** a pink/white Virginia play slip with a red header and a grid of 1..44 boxes, a few marked */
export const slipTex = (seed: number) => canvasTex('slip' + seed, 256, 420, (g, w, h) => {
  g.fillStyle = '#fbf6ec'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#d6342a'; g.fillRect(0, 0, w, 70);
  g.fillStyle = '#fff'; g.font = FONT(30); g.textAlign = 'center'; g.fillText('VIRGINIA', w / 2, 34); g.font = FONT(22); g.fillText('LOTTO', w / 2, 60);
  g.fillStyle = '#e88c8a'; g.font = FONT(12, 700);
  for (let r = 0; r < 9; r++) for (let c = 0; c < 6; c++) {
    const n = r * 6 + c + 1; if (n > 44) continue; const x = 22 + c * 37, y = 90 + r * 34;
    g.strokeStyle = '#e88c8a'; g.lineWidth = 2; g.strokeRect(x, y, 28, 24); g.fillText(String(n), x + 14, y + 17);
    if (hash(seed * 97 + n) > 0.86) { g.fillStyle = '#26232b'; g.fillRect(x + 4, y + 4, 20, 16); g.fillStyle = '#e88c8a'; }
  }
  g.fillStyle = '#26232b'; for (let i = 0; i < 26; i++) g.fillRect(14 + i * 9, h - 26, hash(seed + i) > 0.5 ? 5 : 3, 18);
});

/** bundle face: stacked paper edge with a red band */
export const bundleSideTex = () => canvasTex('bundleSide', 128, 64, (g, w, h) => {
  g.fillStyle = '#f3ede0'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(160,140,110,${0.15 + hash(y) * 0.2})`; g.fillRect(0, y, w, 1); }
  g.fillStyle = '#d6342a'; g.fillRect(w * 0.42, 0, w * 0.16, h);
});

export const cardboardTex = (label: string) => canvasTex('box' + label, 256, 256, (g, w, h) => {
  g.fillStyle = '#b88a55'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(90,60,30,${hash(i) * 0.08})`; g.fillRect(0, hash(i * 7) * h, w, 2); }
  g.fillStyle = '#d9c08f'; g.fillRect(0, h * 0.44, w, h * 0.12);
  if (label) { g.fillStyle = '#5a3a1c'; g.font = FONT(34); g.textAlign = 'center'; g.fillText(label, w / 2, h * 0.32); }
});

/** COMBO card for the wall: three number pairs and a tick */
export const comboTex = (seed: number) => canvasTex('combo' + seed, 256, 180, (g, w, h) => {
  g.fillStyle = '#fbf6ec'; rr(g, 4, 4, w - 8, h - 8, 14); g.fill();
  g.fillStyle = '#d6342a'; rr(g, 4, 4, w - 8, 44, 14); g.fill(); g.fillRect(4, 30, w - 8, 18);
  g.fillStyle = '#fff'; g.font = FONT(22); g.textAlign = 'center'; g.fillText('COMBO #' + (1000 + ((hash(seed) * 8999) | 0)), w / 2, 36);
  g.fillStyle = '#26232b'; g.font = FONT(34);
  const n = [0, 1, 2, 3, 4, 5].map((i) => 1 + ((hash(seed * 13 + i) * 44) | 0));
  g.fillText(`${n[0]}  ${n[1]}  ${n[2]}`, w / 2, 98); g.fillText(`${n[3]}  ${n[4]}  ${n[5]}`, w / 2, 142);
  if (hash(seed * 5) > 0.35) { g.strokeStyle = '#2f9a5a'; g.lineWidth = 9; g.beginPath(); g.moveTo(w - 54, h - 42); g.lineTo(w - 40, h - 26); g.lineTo(w - 14, h - 60); g.stroke(); }
});

/** big hanging counter: 7,059,052 COMBOS TO BUY (light box) */
export const counterTex = () => canvasTex('counter', 1024, 320, (g, w, h) => {
  g.fillStyle = '#1d2433'; rr(g, 0, 0, w, h, 34); g.fill();
  g.strokeStyle = '#f2b234'; g.lineWidth = 12; rr(g, 12, 12, w - 24, h - 24, 26); g.stroke();
  g.fillStyle = '#ffe9a8'; g.font = FONT(150); g.textAlign = 'center'; g.fillText('7,059,052', w / 2, 178);
  g.fillStyle = '#ffffff'; g.font = FONT(56); g.fillText('COMBOS TO BUY', w / 2, 262);
});

export const billboardTex = () => canvasTex('billboard', 2048, 1024, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#173a7a'); gr.addColorStop(1, '#0d2452'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { g.fillStyle = '#ffe39a'; g.beginPath(); g.arc(40 + i * 76, 34, 13, 0, 7); g.fill(); g.beginPath(); g.arc(40 + i * 76, h - 34, 13, 0, 7); g.fill(); }
  g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.font = FONT(150); g.fillText('VIRGINIA LOTTERY', w / 2, 250);
  g.fillStyle = '#f2b234'; g.font = FONT(120); g.fillText('JACKPOT', w / 2, 420);
  g.fillStyle = '#0a1430'; rr(g, 180, 500, w - 360, 360, 40); g.fill(); g.strokeStyle = '#f2b234'; g.lineWidth = 14; rr(g, 180, 500, w - 360, 360, 40); g.stroke();
  g.fillStyle = '#ff5a3c'; g.font = FONT(270); g.fillText('$27,000,000', w / 2, 785);
});

export const posterTex = (kind: 'odds' | 'chart' | 'clock') => canvasTex('poster' + kind, 512, 640, (g, w, h) => {
  g.fillStyle = '#f4ead6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a2a1e'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
  g.fillStyle = '#26232b'; g.textAlign = 'center';
  if (kind === 'odds') { g.font = FONT(58); g.fillText('ODDS', w / 2, 110); g.font = FONT(84); g.fillStyle = '#d6342a'; g.fillText('1 in', w / 2, 260); g.fillText('7,059,052', w / 2, 370);
    g.fillStyle = '#26232b'; g.font = FONT(40); g.fillText('6 OF 44', w / 2, 520); }
  else { g.font = FONT(50); g.fillText('TICKETS BOUGHT', w / 2, 90); g.fillStyle = '#2f6f73';
    for (let i = 0; i < 6; i++) { const bh = 60 + i * 70; g.fillRect(50 + i * 72, h - 60 - bh, 52, bh); }
    g.strokeStyle = '#d6342a'; g.lineWidth = 8; g.beginPath(); g.moveTo(60, h - 110); g.lineTo(w - 60, 150); g.stroke(); }
});

export const skyTex = () => canvasTex('winSky', 256, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6f8fd6'); gr.addColorStop(0.45, '#f4b886'); gr.addColorStop(0.75, '#ffcf8a'); gr.addColorStop(1, '#ffe7b8');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(70,60,90,0.55)'; for (let i = 0; i < 9; i++) { const bw = 20 + hash(i) * 40, bh = 60 + hash(i * 3) * 160; g.fillRect(i * 30 - 10, h - bh, bw, bh); }
});

export const windowsTex = () => canvasTex('bldWin', 256, 512, (g, w, h) => {
  g.fillStyle = '#7a5a5a'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 12; r++) for (let c = 0; c < 4; c++) { const lit = hash(r * 9 + c) > 0.45;
    g.fillStyle = lit ? '#ffd58a' : '#3a3550'; g.fillRect(20 + c * 60, 18 + r * 41, 36, 26); }
}, [1, 1]);

export const asphaltTex = (rep: [number, number]) => canvasTex('asph' + rep.join('x'), 256, 256, (g, w, h) => {
  g.fillStyle = '#4c4a55'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${hash(i) > 0.5 ? 255 : 0},${hash(i) > 0.5 ? 255 : 0},${hash(i) > 0.5 ? 255 : 0},0.05)`; g.fillRect(hash(i * 2) * w, hash(i * 3) * h, 2, 2); }
}, rep);

export const glowTex = () => canvasTex('glow', 128, 128, (g, w) => {
  const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,0.4)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, w);
});

/** v8 light: soft ambient-occlusion strip, opaque at the top edge (the wall/floor seam) fading to clear */
export const aoTex = () => canvasTex('ao', 16, 128, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});

export const duskTex = () => canvasTex('duskSky', 256, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1c2350'); gr.addColorStop(0.3, '#3a3d78'); gr.addColorStop(0.42, '#8a5a8a'); gr.addColorStop(0.5, '#f08a5a'); gr.addColorStop(0.56, '#ffc27a'); gr.addColorStop(1, '#4a3a5a');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});

// ---------- v2 (full 30 s): store, TV draw, night sky, cheques, newspaper, store front ----------
export const WIN = [4, 11, 17, 23, 31, 38];
/** store shelf face: rows of colourful packs (snacks, drinks, cigarettes-free) */
export const shelfTex = (seed: number) => canvasTex('shelf' + seed, 512, 512, (g, w, h) => {
  g.fillStyle = '#d8d2c4'; g.fillRect(0, 0, w, h);
  const cols = ['#e2452f', '#f2b234', '#2f8fd0', '#3aa35a', '#9a4ac8', '#f26a8a', '#ffffff', '#1f3a6a', '#e87a2a'];
  for (let r = 0; r < 4; r++) {
    const y0 = r * 128; g.fillStyle = '#8a8f98'; g.fillRect(0, y0 + 118, w, 10);
    let x = 4; let k = 0;
    while (x < w) { const bw = 28 + hash(seed * 31 + r * 7 + k) * 30, bh = 60 + hash(seed + r * 3 + k * 5) * 50, c = cols[(hash(seed * 13 + r * 11 + k) * cols.length) | 0];
      g.fillStyle = c; rr(g, x, y0 + 118 - bh, bw - 3, bh, 5); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(x + 4, y0 + 118 - bh + 10, bw - 11, 8);
      g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x + bw - 8, y0 + 118 - bh, 5, bh);
      x += bw; k++; }
  }
});
export const storeSignTex = () => canvasTex('storeSign', 1024, 256, (g, w, h) => {
  g.fillStyle = '#1d5a44'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2b234'; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20);
  g.fillStyle = '#fff6e0'; g.font = FONT(130); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('QUIK STOP', w / 2, h / 2 + 6);
});
export const lottoSignTex = () => canvasTex('lottoSign', 512, 256, (g, w, h) => {
  g.fillStyle = '#c8202a'; rr(g, 0, 0, w, h, 40); g.fill(); g.fillStyle = '#ffd24a'; g.font = FONT(120); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('LOTTO', w / 2, h / 2 - 18); g.fillStyle = '#fff'; g.font = FONT(38, 800); g.fillText('PLAY HERE TODAY', w / 2, h / 2 + 72);
});
export const tileTex = (rep: [number, number]) => canvasTex('tile' + rep.join('x'), 256, 256, (g, w, h) => {
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#f4f1e8' : '#3a7cc4'; g.fillRect(i * 64, j * 64, 64, 64); }
  g.strokeStyle = 'rgba(60,60,60,0.25)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); }
}, rep);
export const terminalTex = () => canvasTex('terminal', 256, 192, (g, w, h) => {
  g.fillStyle = '#0d2a3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#4af0c8'; g.font = FONT(26, 800); g.textAlign = 'left';
  g.fillText('VA LOTTO', 14, 36); g.font = FONT(20, 700); g.fillText('TICKETS: 10,000', 14, 80); g.fillText('PRINTING...', 14, 116);
  g.fillStyle = '#4af0c8'; g.fillRect(14, 140, 160, 18); g.fillStyle = '#0d2a3a'; g.fillRect(120, 143, 50, 12);
});
/** TV screen: LIVE DRAW with six numbered balls */
export const tvTex = () => canvasTex('tv', 1024, 576, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a2a6a'); gr.addColorStop(1, '#0a1030'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#c8202a'; g.fillRect(0, 0, w, 96); g.fillStyle = '#fff'; g.font = FONT(56); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('● LIVE DRAW', 30, 50);
  g.textAlign = 'right'; g.fillStyle = '#ffd24a'; g.fillText('VIRGINIA LOTTO', w - 30, 50);
  WIN.forEach((n, i) => { const x = 105 + i * 163, y = 320; const rg = g.createRadialGradient(x - 22, y - 26, 8, x, y, 72); rg.addColorStop(0, '#ffffff'); rg.addColorStop(1, i % 2 ? '#ffd24a' : '#f2f2f2');
    g.fillStyle = rg; g.beginPath(); g.arc(x, y, 68, 0, 6.3); g.fill(); g.fillStyle = '#1a1a2a'; g.font = FONT(64); g.textAlign = 'center'; g.fillText(String(n), x, y + 4); });
  g.fillStyle = '#ffffff'; g.font = FONT(44, 800); g.textAlign = 'center'; g.fillText('JACKPOT  $27,000,000', w / 2, 500);
});
/** the winning slip close-up: the six numbers circled */
export const winSlipTex = () => canvasTex('winSlip', 256, 420, (g, w, h) => {
  g.fillStyle = '#fbf4e4'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8202a'; g.fillRect(0, 0, w, 70); g.fillStyle = '#fff'; g.font = FONT(30); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('VIRGINIA LOTTO', w / 2, 36);
  g.fillStyle = '#1a1a2a'; g.font = FONT(36); WIN.forEach((n, i) => { const x = 50 + (i % 3) * 78, y = 140 + Math.floor(i / 3) * 90; g.fillText(String(n), x, y);
    g.strokeStyle = '#c8202a'; g.lineWidth = 6; g.beginPath(); g.arc(x, y, 30, 0, 6.3); g.stroke(); });
  g.fillStyle = '#2a2a3a'; g.font = FONT(22, 700); g.fillText('FEB 15 1992   $1.00', w / 2, 340);
  for (let i = 0; i < 24; i++) g.fillRect(30 + i * 8, 370, hash(i) > 0.5 ? 5 : 2, 34);
});
export const nightSkyTex = () => canvasTex('nightSky', 256, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#060b22'); gr.addColorStop(0.7, '#14224e'); gr.addColorStop(1, '#2a3a6e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${0.4 + hash(i) * 0.6})`; g.fillRect(hash(i * 3) * w, hash(i * 7) * h * 0.7, 2, 2); }
  g.fillStyle = '#f4f0dc'; g.beginPath(); g.arc(w * 0.68, h * 0.22, 22, 0, 6.3); g.fill();
});
/** a framed jackpot cheque #n */
export const chequeTex = (n: number) => canvasTex('cheque' + n, 512, 256, (g, w, h) => {
  g.fillStyle = '#5a3820'; g.fillRect(0, 0, w, h); g.fillStyle = n === 14 ? '#fff2c8' : '#f4efe0'; g.fillRect(18, 18, w - 36, h - 36);
  g.strokeStyle = '#3a6a4a'; g.lineWidth = 4; g.strokeRect(32, 32, w - 64, h - 64);
  g.fillStyle = '#2a3a2a'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = FONT(24, 800); g.fillText('PAY TO: THE SYNDICATE', 50, 70);
  g.font = FONT(30); g.fillStyle = '#1d5a44'; g.fillText(n === 14 ? '$27,000,000' : '$' + ((1 + (hash(n) * 8) | 0)) + ',000,000', 50, 128);
  g.textAlign = 'right'; g.fillStyle = '#c8202a'; g.font = FONT(64); g.fillText('#' + n, w - 48, 170);
});
export const newsTex = () => canvasTex('news', 512, 640, (g, w, h) => {
  g.fillStyle = '#efe9da'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1a1a'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = FONT(40, 900); g.fillText('THE DAILY BUGLE', w / 2, 44); g.fillRect(20, 74, w - 40, 4);
  g.font = FONT(64, 900); g.fillText('ONE MAN', w / 2, 140); g.fillText('BOUGHT', w / 2, 210); g.fillText('IT ALL', w / 2, 280);
  g.fillStyle = '#c8202a'; g.font = FONT(40, 900); g.fillText('$27 MILLION JACKPOT', w / 2, 350);
  g.fillStyle = '#9a9488'; g.fillRect(30, 390, 210, 160); g.fillStyle = '#444'; for (let i = 0; i < 9; i++) g.fillRect(260, 395 + i * 18, 220, 8);
  for (let i = 0; i < 4; i++) g.fillRect(30, 570 + i * 16, w - 60, 7);
});
export const shutterTex = () => canvasTex('shutter', 256, 256, (g, w, h) => {
  for (let y = 0; y < h; y += 16) { g.fillStyle = '#9aa2ac'; g.fillRect(0, y, w, 13); g.fillStyle = '#6a727c'; g.fillRect(0, y + 13, w, 3); }
}, [2, 3]);
export const closedSignTex = () => canvasTex('closedSign', 512, 256, (g, w, h) => {
  g.fillStyle = '#fff6e0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8202a'; g.lineWidth = 16; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = '#c8202a'; g.font = FONT(64); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NO LOTTO', w / 2, 95); g.font = FONT(40, 800); g.fillText('SORRY, WE QUIT', w / 2, 175);
});
/** RC v3: painted back wall (sky-blue upper, yellow chair rail, navy panelled wainscot) for bolder mixed colours */
export const paintWallTex = (rep: [number, number]) => canvasTex('paint' + rep.join('x'), 512, 512, (g, w, h) => {
  const rail = h * 0.7;
  g.fillStyle = '#5fb0e0'; g.fillRect(0, 0, w, rail);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.03 + 0.03 * hash(i)})`; g.fillRect(hash(i * 3) * w, hash(i * 5) * rail, 40 + 60 * hash(i * 7), 6); }
  g.fillStyle = '#2b4f8a'; g.fillRect(0, rail, w, h - rail);
  g.strokeStyle = 'rgba(15,25,60,0.55)'; g.lineWidth = 5; for (let x = 0; x < w; x += 128) rr(g, x + 14, rail + 34, 100, h - rail - 60, 6), g.stroke();
  g.fillStyle = '#f2c230'; g.fillRect(0, rail - 6, w, 24); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, rail + 16, w, 4);
}, rep);

/** RC v5: flat blue office carpet with a faint tile grid (RC floors are flat colour, not warm planks) */
export const carpetTex = (rep: [number, number]) => canvasTex('carpet' + rep.join('x'), 256, 256, (g, w, h) => {
  g.fillStyle = '#2f5fc4'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,255,${0.02 + 0.03 * hash(i)})`; g.fillRect(hash(i * 3) * w, hash(i * 5) * h, 2, 2); }
  g.strokeStyle = 'rgba(15,30,80,0.35)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2);
}, rep);
/** RC v5: wide office window band with a city skyline outside (RC sets show depth through big windows); white mullions baked in */
export const cityTex = (night: boolean) => canvasTex('city' + (night ? 'N' : 'D'), 2048, 320, (g, w, h) => {
  const sky = g.createLinearGradient(0, 0, 0, h);
  if (night) { sky.addColorStop(0, '#0d1640'); sky.addColorStop(1, '#2a3a86'); } else { sky.addColorStop(0, '#8fd0ff'); sky.addColorStop(1, '#d9f0ff'); }
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  for (let layer = 0; layer < 2; layer++) {
    let x = -20;
    while (x < w) {
      const bw = 60 + hash(x * 0.37 + layer * 11) * 110, bh = (layer ? 120 : 70) + hash(x * 0.71 + layer) * (layer ? 160 : 120), y = h - bh;
      const c = night ? (layer ? '#1c2a66' : '#253678') : (layer ? '#3f7fd6' : '#86b6ec');
      g.fillStyle = c; g.fillRect(x, y, bw, bh);
      g.strokeStyle = night ? '#0a1030' : '#244f9a'; g.lineWidth = 3; g.strokeRect(x, y, bw, bh);
      for (let wy = y + 12; wy < h - 10; wy += 22) for (let wx = x + 10; wx < x + bw - 14; wx += 20) {
        const lit = hash(wx * 1.3 + wy * 0.7) > (night ? 0.55 : 2);
        g.fillStyle = lit ? '#ffd86a' : night ? 'rgba(10,20,60,0.8)' : 'rgba(220,240,255,0.75)'; g.fillRect(wx, wy, 10, 13);
      }
      x += bw + 6 + hash(x) * 20;
    }
  }
  g.fillStyle = '#f4f6f8'; for (let mx = 0; mx <= w; mx += w / 8) g.fillRect(mx - 9, 0, 18, h);
  g.fillRect(0, 0, w, 14); g.fillRect(0, h - 14, w, 14);
  g.strokeStyle = '#2a1d1a'; g.lineWidth = 3; g.strokeRect(1, 1, w - 2, h - 2);
});
