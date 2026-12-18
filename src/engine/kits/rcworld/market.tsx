// v27 MARKET kit - a bright, glossy, full supermarket aisle in the RC look (brand-new; the old grocery kit is not used):
// polished tile floor that catches the light, white gondola shelves packed with colourful products (instanced, every item
// with the marker ink outline so props read like part of the drawn world), price strips, pegboard backs, glowing ceiling
// light strips, hanging aisle signs, a pudding end-cap with the promo banner, fridges along the back wall.
// Also: the shopping CART (wire basket, ink outline) and the PUDDING cup (instanced, for towers in the cart / on shelves).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

import {rnd, cupPyramid, cupTower, promoItems, cartHeap, heapTop, caseStack, flyAt, pyramid10, tableGrid, TABLE, type V3, type Item, type Fly} from './marketData';
export {cupPyramid, cupTower, promoItems, cartHeap, heapTop, caseStack, flyAt, pyramid10, tableGrid, TABLE};
export type {Item, Fly};
const canvas = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rep: [number, number] = [1, 1]) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep);
  t.anisotropy = 8; return t;
};
const INK = '#241726';
/** the marker ink outline: back faces of a slightly bigger shell */
const inkMat = () => new THREE.MeshBasicMaterial({color: INK, side: THREE.BackSide});
const PALETTE = ['#e63946', '#f4a261', '#2a9d8f', '#e9c46a', '#457b9d', '#ff7b00', '#8ac926', '#ff006e', '#3a86ff', '#ffbe0b', '#06d6a0', '#ef476f', '#7b2cbf', '#fb5607'];
/** v29 story options, set by the story BEFORE the first frame (like LOOK_PREM.interior):
 *  muted 0..1 = how much the shelf products lose saturation (the hero's blazer must stay the most colourful thing in frame) */
export const MARKET_OPT = {muted: 0};
/** sign / label font: Archivo Black is loaded by Video.tsx before the first frame, so every machine paints the same letters */
const SIGN_FONT = '"Archivo Black", Impact, sans-serif';
const mute = (hex: string, k = MARKET_OPT.muted) => { if (k <= 0) return hex; const c = new THREE.Color(hex), l = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  return '#' + c.lerp(new THREE.Color(l, l, l), Math.min(1, k)).getHexString(); };
/** text textures for in-world pop VFX ("+500 MILES", "1999"), one per text, made once */
const POP_CACHE = new Map<string, THREE.CanvasTexture>();
export function popTexture(text: string, fill = '#ffd400', ink = '#1d1a2b'): THREE.CanvasTexture {
  const key = `${text}|${fill}|${ink}`, hit = POP_CACHE.get(key); if (hit) return hit;
  const c = document.createElement('canvas'), H = 256, g0 = c.getContext('2d')!; g0.font = `200px ${SIGN_FONT}`;
  const W = Math.ceil(g0.measureText(text).width + 120); c.width = W; c.height = H;
  const g = c.getContext('2d')!; g.font = `200px ${SIGN_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = 34; g.strokeStyle = ink; g.strokeText(text, W / 2, H / 2 + 8); g.fillStyle = fill; g.fillText(text, W / 2, H / 2 + 8);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; POP_CACHE.set(key, t); return t;
}

export function useMarketMats() {
  return useMemo(() => {
    const floorTex = canvas(512, 512, (g) => {
      g.fillStyle = '#efe6d6'; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#f6efe3' : '#e9dfcd'; g.fillRect(i * 256 + 3, j * 256 + 3, 250, 250); }
      g.strokeStyle = 'rgba(120,100,80,0.35)'; g.lineWidth = 4; for (const v of [0, 256, 512]) { g.beginPath(); g.moveTo(v, 0); g.lineTo(v, 512); g.stroke(); g.beginPath(); g.moveTo(0, v); g.lineTo(512, v); g.stroke(); }
    }, [6, 22]);
    const peg = (col: string) => canvas(256, 256, (g) => { g.fillStyle = col; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(0,0,0,0.22)';
      for (let x = 16; x < 256; x += 32) for (let y = 16; y < 256; y += 32) { g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill(); } }, [14, 2]);
    // one product label used by every box / can: a white panel, a colour band, a fake logo blob (instance colour tints it)
    const label = canvas(256, 256, (g) => {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, 256, 60); g.fillRect(0, 196, 256, 60);
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(128, 128, 82, 48, 0, 0, 7); g.fill(); g.fillStyle = '#9a9a9a'; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.fillText('~ ~', 128, 142);
    });
    // v29 cup label: 1024 px round the cup, the word PUDDING twice (centred at u = 0.25 and 0.75, each ~105 deg wide) so that with the
    // cup turned ry = +-PI/2 one whole word faces the lens (v28: one 30 px word wrapped ~200 deg and always read PUDD / DING); barcodes on
    // the sides (u = 0.5 and u ~ 0), never over the word; Archivo Black so every machine paints the same letters
    const cupTex = canvas(1024, 256, (g) => {
      g.fillStyle = '#5a3220'; g.fillRect(0, 0, 1024, 256);
      g.fillStyle = '#e9c46a'; g.fillRect(0, 84, 1024, 8); g.fillRect(0, 190, 1024, 8);
      g.fillStyle = '#fff4e0'; g.fillRect(0, 92, 1024, 98);
      g.textAlign = 'center'; g.textBaseline = 'middle';
      for (const cx of [256, 768]) {
        g.fillStyle = '#c0392b'; g.font = `58px ${SIGN_FONT}`; g.fillText('PUDDING', cx, 143);
        g.fillStyle = '#f3e3c3'; g.font = `30px ${SIGN_FONT}`; g.fillText('CHOCOLATE', cx, 48);
      }
      for (const bx of [472, 14]) { g.fillStyle = '#ffffff'; g.fillRect(bx, 100, 80, 82); g.fillStyle = '#111111';
        for (let i = 0; i < 22; i++) g.fillRect(bx + 6 + i * 3.1, 106, i % 3 ? 1.4 : 2.4, 56); }
    });
    const lidTex = canvas(128, 128, (g) => { g.fillStyle = '#f3f0ea'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#c0392b'; g.beginPath(); g.arc(64, 64, 40, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.fillText('CHOC', 64, 72); });
    const sign = (txt: string, col: string) => canvas(1024, 256, (g) => { g.fillStyle = col; g.fillRect(0, 0, 1024, 256); g.strokeStyle = '#ffffff'; g.lineWidth = 14; g.strokeRect(14, 14, 996, 228);
      g.fillStyle = '#ffffff'; g.font = 'bold 120px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 512, 136); });
    const promo = canvas(1024, 512, (g) => { g.fillStyle = '#ffd400'; g.fillRect(0, 0, 1024, 512); g.fillStyle = '#e63946'; g.fillRect(0, 0, 1024, 120); g.fillRect(0, 392, 1024, 120);
      g.fillStyle = '#ffffff'; g.font = 'bold 86px sans-serif'; g.textAlign = 'center'; g.fillText('CHOCOLATE PUDDING', 512, 92);
      g.fillStyle = '#1d3557'; g.font = 'bold 110px sans-serif'; g.fillText('FREE AIRLINE', 512, 250); g.fillText('MILES!', 512, 360);
      g.fillStyle = '#ffffff'; g.font = 'bold 64px sans-serif'; g.fillText('10 BARCODES = 500 MILES', 512, 476); });
    const promoLid = canvas(256, 256, (g) => { g.fillStyle = '#1d3557'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#ffd400'; g.beginPath(); g.arc(128, 128, 108, 0, 7); g.fill();
      g.fillStyle = '#e63946'; g.font = 'bold 50px sans-serif'; g.textAlign = 'center'; g.fillText('FLY FREE', 128, 92);
      g.save(); g.translate(128, 132); g.fillStyle = '#1d3557'; g.beginPath(); g.ellipse(0, 0, 46, 8, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-8, -2); g.lineTo(14, -34); g.lineTo(22, -34); g.lineTo(10, -2); g.fill();
      g.beginPath(); g.moveTo(-8, 2); g.lineTo(14, 34); g.lineTo(22, 34); g.lineTo(10, 2); g.fill(); g.beginPath(); g.moveTo(-40, -2); g.lineTo(-48, -18); g.lineTo(-40, -18); g.lineTo(-30, -2); g.fill(); g.restore();
      g.fillStyle = '#1d3557'; g.font = 'bold 34px sans-serif'; g.fillText('500 MILES', 128, 200); });
    const wire = canvas(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.strokeStyle = '#e8edf2'; g.lineWidth = 7;
      for (let v = 4; v < 256; v += 32) { g.beginPath(); g.moveTo(v, 0); g.lineTo(v, 256); g.stroke(); g.beginPath(); g.moveTo(0, v); g.lineTo(256, v); g.stroke(); } }, [3, 2]);
    // v27 REAL-LOOKING PACKS: every design has its own baked colours, a big brand word, a picture panel and small print
    const WORDS = ['CRUNCH', 'OATY', 'CHOCO', 'FROSTY', 'BRAN+', 'HONEY', 'MAIZE', 'PUFFS', 'GRANOLA', 'RICE-O', 'FIBRE', 'LOOPS'];
    const pack = (i: number) => canvas(256, 384, (g) => {
      const a = mute(PALETTE[i % PALETTE.length]), b = mute(PALETTE[(i * 5 + 3) % PALETTE.length]);
      g.fillStyle = a; g.fillRect(0, 0, 256, 384); g.fillStyle = b; g.fillRect(0, 250, 256, 134);
      g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.ellipse(128, 300, 92, 52, 0, 0, 7); g.fill();
      g.fillStyle = b; g.beginPath(); g.arc(128, 300, 34, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.arc(116, 288, 10, 0, 7); g.fill();
      g.fillStyle = '#ffffff'; g.font = 'bold 54px sans-serif'; g.textAlign = 'center'; g.fillText(WORDS[i], 128, 120);
      g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 3; g.strokeText(WORDS[i], 128, 120);
      g.fillStyle = 'rgba(255,255,255,0.8)'; g.font = 'bold 22px sans-serif'; g.fillText(i % 2 ? 'WHOLE GRAIN' : 'NEW!', 128, 160);
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(16, 200, 224, 6); g.fillRect(16, 214, 160, 6);
    });
    const tin = (i: number) => canvas(256, 128, (g) => {
      const a = mute(PALETTE[(i * 3 + 1) % PALETTE.length]); g.fillStyle = '#e9ecef'; g.fillRect(0, 0, 256, 128); g.fillStyle = a; g.fillRect(0, 18, 256, 92);
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(80, 64, 46, 30, 0, 0, 7); g.fill(); g.fillStyle = a; g.font = 'bold 26px sans-serif'; g.textAlign = 'center';
      g.fillText(['BEANS', 'SOUP', 'CORN', 'PEAS', 'COLA', 'TUNA'][i], 80, 73); g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillRect(150, 40, 80, 8); g.fillRect(150, 58, 60, 8);
    });
    const floor2 = canvas(1024, 1024, (g) => {   // vinyl tiles: per-tile tone, fine speckle, darker grout, soft wear
      const r = rnd(4);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 228 + Math.floor(r() * 16); g.fillStyle = `rgb(${v},${v - 8},${v - 20})`; g.fillRect(i * 256, j * 256, 256, 256); }
      for (let n = 0; n < 9000; n++) { const v = 150 + Math.floor(r() * 90); g.fillStyle = `rgba(${v},${v - 10},${v - 25},0.35)`; g.fillRect(r() * 1024, r() * 1024, 2, 2); }
      g.strokeStyle = 'rgba(110,95,80,0.55)'; g.lineWidth = 5; for (let v = 0; v <= 1024; v += 256) { g.beginPath(); g.moveTo(v, 0); g.lineTo(v, 1024); g.stroke(); g.beginPath(); g.moveTo(0, v); g.lineTo(1024, v); g.stroke(); }
    }, [3, 11]);
    const ceil2 = canvas(512, 512, (g) => { g.fillStyle = '#eef0f1'; g.fillRect(0, 0, 512, 512); const r = rnd(8);
      for (let n = 0; n < 4000; n++) { g.fillStyle = 'rgba(160,165,170,0.25)'; g.fillRect(r() * 512, r() * 512, 1.5, 1.5); }
      g.strokeStyle = '#b9bec4'; g.lineWidth = 8; for (const v of [0, 256, 512]) { g.beginPath(); g.moveTo(v, 0); g.lineTo(v, 512); g.stroke(); g.beginPath(); g.moveTo(0, v); g.lineTo(512, v); g.stroke(); } }, [6, 12]);
    const tags = canvas(1024, 64, (g) => { g.fillStyle = '#ffd400'; g.fillRect(0, 0, 1024, 64); const r = rnd(12);
      for (let x = 12; x < 1024; x += 128) { g.fillStyle = '#ffffff'; g.fillRect(x, 8, 76, 48); g.fillStyle = '#c1121f'; g.font = 'bold 30px sans-serif'; g.fillText(`$${(1 + r() * 8).toFixed(2)}`, x + 4, 44); } }, [12, 1]);
    const store = canvas(2048, 512, (g) => { g.fillStyle = '#1d7a5f'; g.fillRect(0, 0, 2048, 512); g.fillStyle = '#ffd166'; g.font = 'bold 230px sans-serif'; g.textAlign = 'center';
      g.fillText('FRESH MARKET', 1024, 330); g.fillStyle = '#ffffff'; g.font = 'bold 70px sans-serif'; g.fillText('open 7 days', 1024, 450); });
    // v29: the promo BEFORE the reveal (shots a-e): price only, so the hook never shows the answer (FREE AIRLINE MILES) too early
    const teaser = canvas(1024, 512, (g) => { g.fillStyle = '#ffd400'; g.fillRect(0, 0, 1024, 512); g.fillStyle = '#e63946'; g.fillRect(0, 0, 1024, 120); g.fillRect(0, 392, 1024, 120);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.font = `70px ${SIGN_FONT}`; g.fillText('CHOCOLATE PUDDING', 512, 62);
      g.fillStyle = '#1d3557'; g.font = `230px ${SIGN_FONT}`; g.fillText('25\u00a2', 512, 262);
      g.fillStyle = '#ffffff'; g.font = `62px ${SIGN_FONT}`; g.fillText('DESSERT WEEK', 512, 455); });
    const dustTex = canvas(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,248,230,1)'); gr.addColorStop(0.35, 'rgba(255,240,210,0.55)');
      gr.addColorStop(1, 'rgba(255,235,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
    dustTex.wrapS = dustTex.wrapT = THREE.ClampToEdgeWrapping;
    const countTex = (n: number) => { const t = canvas(128, 128, (g) => { g.clearRect(0, 0, 128, 128); g.fillStyle = '#1d1a2b'; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill();
      g.fillStyle = '#ffd400'; g.beginPath(); g.arc(64, 64, 51, 0, 7); g.fill(); g.fillStyle = '#1d1a2b'; g.font = `${n >= 10 ? 54 : 66}px ${SIGN_FONT}`; g.textAlign = 'center';
      g.textBaseline = 'middle'; g.fillText(String(n), 64, 70); }); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
    const caseTex = canvas(512, 256, (g) => { g.fillStyle = '#b8895a'; g.fillRect(0, 0, 512, 256); g.fillStyle = 'rgba(70,40,15,0.25)'; g.fillRect(0, 118, 512, 18);
      g.fillStyle = '#5a3220'; g.fillRect(40, 40, 432, 176); g.fillStyle = '#fff4e0'; g.fillRect(48, 48, 416, 160);
      g.fillStyle = '#c0392b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `46px ${SIGN_FONT}`; g.fillText('CHOCOLATE', 256, 96);
      g.fillText('PUDDING', 256, 148); g.fillStyle = '#5a3220'; g.font = `28px ${SIGN_FONT}`; g.fillText('48 CUPS', 256, 190); });
    return {
      packs: Array.from({length: 12}, (_, i) => new THREE.MeshStandardMaterial({map: pack(i), roughness: 0.38})),
      tins: Array.from({length: 6}, (_, i) => new THREE.MeshStandardMaterial({map: tin(i), roughness: 0.25, metalness: 0.45})),
      floor2: new THREE.MeshStandardMaterial({map: floor2, roughness: 0.12, metalness: 0.0}),
      ceil2: new THREE.MeshStandardMaterial({map: ceil2, roughness: 0.9}),
      tags: new THREE.MeshStandardMaterial({map: tags, roughness: 0.5, emissive: '#2a2000', emissiveIntensity: 0.3}),
      store: new THREE.MeshStandardMaterial({map: store, roughness: 0.6, emissive: '#ffffff', emissiveMap: store, emissiveIntensity: 0.25}),
      basket: new THREE.MeshStandardMaterial({color: '#d62828', roughness: 0.4}),
      carton: new THREE.MeshStandardMaterial({map: canvas(256, 256, (g) => { g.fillStyle = '#c69c6d'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(80,50,20,0.35)'; g.fillRect(0, 118, 256, 20); g.font = 'bold 28px sans-serif'; g.fillStyle = 'rgba(60,40,20,0.6)'; g.fillText('THIS SIDE UP', 30, 80); }), roughness: 0.85}),
      promoLid: new THREE.MeshStandardMaterial({map: promoLid, roughness: 0.3, metalness: 0.2}),
      floor: new THREE.MeshStandardMaterial({map: floorTex, roughness: 0.16, metalness: 0.0}),
      shelf: new THREE.MeshStandardMaterial({color: '#f4f4f2', roughness: 0.45, metalness: 0.15}),
      kick: new THREE.MeshStandardMaterial({color: '#3b4048', roughness: 0.6}),
      strip: new THREE.MeshStandardMaterial({color: '#ffd400', roughness: 0.5, emissive: '#4a3a00', emissiveIntensity: 0.4}),
      pegL: new THREE.MeshStandardMaterial({map: peg('#1f8a83'), roughness: 0.7}), pegR: new THREE.MeshStandardMaterial({map: peg('#e76f51'), roughness: 0.7}),
      box: new THREE.MeshStandardMaterial({map: label, roughness: 0.42, metalness: 0.0}),
      can: new THREE.MeshStandardMaterial({map: label, roughness: 0.28, metalness: 0.35}),
      cup: new THREE.MeshStandardMaterial({map: cupTex, roughness: 0.4}), lid: new THREE.MeshStandardMaterial({map: lidTex, roughness: 0.3, metalness: 0.25}),
      ceil: new THREE.MeshStandardMaterial({color: '#dfe3e6', roughness: 0.9}),
      lamp: new THREE.MeshStandardMaterial({color: '#ffffff', emissive: '#fff6e8', emissiveIntensity: 3.2}),
      lampDim: new THREE.MeshStandardMaterial({color: '#f4f4f4', emissive: '#fff6e8', emissiveIntensity: 0.6}),
      wall: new THREE.MeshStandardMaterial({color: '#f1e3c8', roughness: 0.85}),
      fridge: new THREE.MeshStandardMaterial({color: '#cfe8ff', emissive: '#bfe0ff', emissiveIntensity: 1.1, roughness: 0.2}),
      signA: new THREE.MeshStandardMaterial({map: sign('DESSERTS', '#e63946'), emissive: '#ffffff', emissiveMap: sign('DESSERTS', '#e63946'), emissiveIntensity: 0.35}),
      signB: new THREE.MeshStandardMaterial({map: sign('SNACKS', '#3a86ff'), emissive: '#ffffff', emissiveMap: sign('SNACKS', '#3a86ff'), emissiveIntensity: 0.35}),
      promo: new THREE.MeshStandardMaterial({map: promo, emissive: '#ffffff', emissiveMap: promo, emissiveIntensity: 0.3, roughness: 0.6}),
      wire: new THREE.MeshStandardMaterial({map: wire, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, metalness: 0.6, roughness: 0.3, color: '#ffffff'}),
      chrome: new THREE.MeshStandardMaterial({color: '#dfe6ec', metalness: 0.7, roughness: 0.28}),
      grip: new THREE.MeshStandardMaterial({color: '#e63946', roughness: 0.4}), tyre: new THREE.MeshStandardMaterial({color: '#25222a', roughness: 0.7}),
      barcode: new THREE.MeshBasicMaterial({map: canvas(160, 100, (g) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 160, 100); g.fillStyle = '#111111';
        for (let i = 0, x = 12; x < 148; i++) { const w = [2, 1, 3, 1, 2, 4][i % 6]; g.fillRect(x, 8, w, 66); x += w + [2, 3, 1, 2][i % 4]; }
        g.font = 'bold 18px monospace'; g.textAlign = 'center'; g.fillText('0 41234 56789 0', 80, 94); })}),
      ink: inkMat(),
      inkTube: new THREE.MeshBasicMaterial({color: INK}),
      promoBase: new THREE.MeshStandardMaterial({map: canvas(512, 256, (g) => { g.fillStyle = '#e63946'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#ffd400'; g.fillRect(0, 90, 512, 76); g.fillStyle = '#1d3557'; g.font = 'bold 54px sans-serif'; g.textAlign = 'center'; g.fillText('500 FREE MILES', 256, 146); }), roughness: 0.6}),
      promoTeaser: new THREE.MeshStandardMaterial({map: teaser, emissive: '#ffffff', emissiveMap: teaser, emissiveIntensity: 0.3, roughness: 0.6}),
      dustTex,
      cupGhostA: new THREE.MeshBasicMaterial({map: cupTex, transparent: true, opacity: 0.3, depthWrite: false, fog: false}),
      cupGhostB: new THREE.MeshBasicMaterial({map: cupTex, transparent: true, opacity: 0.14, depthWrite: false, fog: false}),
      scanFrame: new THREE.MeshBasicMaterial({color: '#ffd400'}),
      counts: Array.from({length: 11}, (_, i) => new THREE.MeshBasicMaterial({map: countTex(i), transparent: true, depthWrite: false, fog: false})),
      caseBox: new THREE.MeshStandardMaterial({map: caseTex, roughness: 0.85}),
    };
  }, []);
}
export type MarketMats = ReturnType<typeof useMarketMats>;

const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 18);
const CUP = new THREE.CylinderGeometry(0.046, 0.037, 0.072, 20), LID = new THREE.CylinderGeometry(0.047, 0.047, 0.004, 20);
/** instanced items with the ink outline (outline = constant thickness t, in metres). v29: the hull scale is divided by the geometry's
 *  own size, so t really is metres for every geometry (v28 added 2t to the scale: right for the unit BOX / CYL, but a 14 % hull on cups) */
const Inst: React.FC<{geo: THREE.BufferGeometry; mat: THREE.Material; ink: THREE.Material; items: Item[]; t?: number; tint?: boolean}> = ({geo, mat, ink, items, t = 0.007, tint = true}) => {
  const [body, line] = useMemo(() => {
    const b = new THREE.InstancedMesh(geo, mat, items.length), l = new THREE.InstancedMesh(geo, ink, items.length), o = new THREE.Object3D(), col = new THREE.Color();
    if (!geo.boundingBox) geo.computeBoundingBox(); const sz = new THREE.Vector3(); geo.boundingBox!.getSize(sz);
    const hx = 2 * t / Math.max(1e-4, sz.x), hy = 2 * t / Math.max(1e-4, sz.y), hz = 2 * t / Math.max(1e-4, sz.z);
    items.forEach((it, i) => {
      o.position.set(...it.p); o.rotation.set(0, it.ry ?? 0, 0); o.scale.set(...it.s); o.updateMatrix(); b.setMatrixAt(i, o.matrix);
      if (tint) b.setColorAt(i, col.set(it.c ?? '#ffffff'));
      o.scale.set(it.s[0] + hx, it.s[1] + hy, it.s[2] + hz); o.updateMatrix(); l.setMatrixAt(i, o.matrix);
    });
    b.castShadow = true; b.receiveShadow = true; b.instanceMatrix.needsUpdate = true; if (b.instanceColor) b.instanceColor.needsUpdate = true; l.instanceMatrix.needsUpdate = true;
    return [b, l];
  }, [geo, mat, ink, items, t, tint]);
  return <><primitive object={body} /><primitive object={line} /></>;
};
const Bx: React.FC<{p: V3; s: V3; m: THREE.Material; ink?: THREE.Material; t?: number; ry?: number}> = ({p, s, m, ink, t = 0.01, ry = 0}) => <group position={p} rotation={[0, ry, 0]}>
  <mesh geometry={BOX} material={m} scale={s} castShadow receiveShadow />
  {ink && <mesh geometry={BOX} material={ink} scale={[s[0] + 2 * t, s[1] + 2 * t, s[2] + 2 * t]} />}
</group>;

const LEVELS = [0.14, 0.52, 0.9, 1.28, 1.66];
/** products for one shelf run (side = -1 left / +1 right of the aisle), facings of 3-6 identical items like a real store */
function stock(side: number, z0: number, z1: number, xFront: number, seed: number) {
  const r = rnd(seed), boxes: Item[] = [], cans: Item[] = [];
  LEVELS.forEach((y, li) => {
    let z = z0 + 0.03;
    while (z < z1 - 0.1) {
      const kind = r() < 0.55 ? 'box' : 'can', c = PALETTE[Math.floor(r() * PALETTE.length)], n = kind === 'box' ? 2 + Math.floor(r() * 3) : 3 + Math.floor(r() * 4), dk = Math.floor(r() * 12);
      // boxes face the aisle with their WIDE side (cereal-box fronts), cans in rows
      const w = kind === 'box' ? 0.16 + r() * 0.08 : 0.075, h = kind === 'box' ? 0.22 + r() * 0.1 : 0.12 + r() * 0.04, d = kind === 'box' ? 0.07 + r() * 0.03 : 0.075;
      for (let k = 0; k < n && z + w < z1; k++) {
        const x = side * (xFront + d / 2 + 0.01 + r() * 0.01);
        if (kind === 'box') boxes.push({p: [x, y + h / 2 + 0.015, z + w / 2], s: [d, h, w], c, ry: (r() - 0.5) * 0.06 + (side > 0 ? Math.PI : 0), k: dk});
        else for (let st = 0; st < (li < 4 ? 2 : 1); st++) cans.push({p: [x, y + h / 2 + 0.015 + st * h, z + w / 2], s: [w, h, w], c, ry: side > 0 ? Math.PI : 0, k: dk % 6});
        z += w + 0.006;
      }
      z += 0.02;
    }
  });
  return {boxes, cans};
}
/** one hero cup (macro inserts): the promo lid on top */
export const HeroCup: React.FC<{m: MarketMats; p: V3; s?: number; ry?: number}> = ({m, p, s = 1, ry = 0}) => <group position={p} scale={s} rotation={[0, ry, 0]}>
  <mesh geometry={CUP} material={m.cup} castShadow /><mesh geometry={CUP} material={m.ink} scale={1.06} />
  <mesh geometry={LID} material={m.promoLid} position={[0, 0.038, 0]} rotation={[0, Math.PI / 2, 0]} /><mesh geometry={LID} material={m.ink} position={[0, 0.038, 0]} scale={[1.05, 1.6, 1.05]} />
</group>;
export const Cups: React.FC<{m: MarketMats; items: Item[]; lidMat?: THREE.Material}> = ({m, items, lidMat}) => {
  const lids = useMemo(() => items.map((it) => ({...it, p: [it.p[0], it.p[1] + 0.038, it.p[2]] as V3})), [items]);
  return <><Inst geo={CUP} mat={m.cup} ink={m.ink} items={items} t={0.0028} tint={false} /><Inst geo={LID} mat={lidMat ?? m.lid} ink={m.ink} items={lids} t={0.0016} tint={false} /></>;
};

/** soft studio reflections (glossy floor, cans, cart chrome) */
export const MarketEnv: React.FC<{k?: number}> = ({k = 0.55}) => {
  const {gl, scene} = useThree();
  useMemo(() => { const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose(); }, [gl, scene]);
  (scene as THREE.Scene & {environmentIntensity?: number}).environmentIntensity = k;
  return null;
};
/** the aisle: shelves on both sides from z0 (far) to z1 (near), centred on x = 0, aisle half-width hw */
/** dim = 0..1: RC hook light - the store lights drop so ONE spot on the hero carries the frame (contrast instead of flat) */
export const MarketAisle: React.FC<{m: MarketMats; z0?: number; z1?: number; hw?: number; dim?: number; promo?: THREE.Material}> = ({m, z0 = -12, z1 = 3, hw = 1.25, dim = 0, promo}) => {
  const L = stock(-1, z0, z1, hw, 7), R = stock(1, z0, z1, hw, 19), len = z1 - z0, zc = (z0 + z1) / 2, D = 0.62;
  const endCap = useMemo(() => cupPyramid([0, 0.75, z0 - 0.4], 9, 4, 4), [z0]);
  const shelfCups = useMemo(() => [...cupPyramid([-(hw + 0.33), LEVELS[2] + 0.015, -3.0], 3, 9, 1), ...cupPyramid([-(hw + 0.33), LEVELS[3] + 0.015, -3.0], 3, 9, 1)]
    .map((it) => ({...it, p: [it.p[0], it.p[1], it.p[2]] as V3})), [hw]);
  return <group>
    {/* floor, walls, ceiling */}
    <MarketEnv k={0.55 - 0.4 * dim} />
    <mesh material={m.floor2} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, zc]} receiveShadow><planeGeometry args={[9, len + 8]} /></mesh>
    <mesh material={m.ceil2} rotation={[Math.PI / 2, 0, 0]} position={[0, 3.9, zc]}><planeGeometry args={[9, len + 8]} /></mesh>
    <Bx p={[0, 3.15, z0 - 2.12]} s={[6.5, 1.0, 0.06]} m={m.store} ink={m.ink} />
    {[[-0.9, 0], [-0.9, 0.24], [-0.62, 0]].map(([x, y], i) => <Bx key={i} p={[x, 0.11 + y, z0 - 0.15 + 0.05 * i]} s={[0.44, 0.22, 0.32]} m={m.basket} ink={m.ink} />)}
    <mesh material={m.wall} position={[0, 2, z0 - 2.2]}><planeGeometry args={[9, 4]} /></mesh>
    <mesh material={m.wall} position={[-4.2, 2, zc]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[len + 8, 4]} /></mesh>
    <mesh material={m.wall} position={[4.2, 2, zc]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[len + 8, 4]} /></mesh>
    {[-2.6, -1.3, 0, 1.3, 2.6].map((x) => <Bx key={x} p={[x, 1.1, z0 - 2.1]} s={[1.15, 2.1, 0.12]} m={m.fridge} ink={m.ink} />)}
    {/* the two gondola runs */}
    {[-1, 1].map((sd) => <group key={sd}>
      <Bx p={[sd * (hw + D / 2), 0.06, zc]} s={[D, 0.12, len]} m={m.kick} ink={m.ink} />
      <Bx p={[sd * (hw + D + 0.02), 1.05, zc]} s={[0.04, 2.1, len]} m={sd < 0 ? m.pegL : m.pegR} />
      {LEVELS.map((y) => <group key={y}>
        <Bx p={[sd * (hw + D / 2), y, zc]} s={[D, 0.025, len]} m={m.shelf} ink={m.ink} t={0.006} />
        <Bx p={[sd * (hw + 0.005), y - 0.01, zc]} s={[0.012, 0.045, len]} m={m.tags} ry={sd > 0 ? Math.PI : 0} />
      </group>)}
      {Array.from({length: Math.floor(len / 1.25) + 1}, (_, i) => <Bx key={i} p={[sd * (hw + D - 0.03), 1.05, z0 + i * 1.25]} s={[0.05, 2.1, 0.05]} m={m.shelf} ink={m.ink} t={0.006} />)}
      <Bx p={[sd * (hw + D / 2), 2.1, zc]} s={[D, 0.03, len]} m={m.shelf} ink={m.ink} t={0.006} />
      {[z0, z1].map((ze) => <Bx key={ze} p={[sd * (hw + D / 2), 1.1, ze]} s={[D + 0.04, 2.2, 0.04]} m={m.shelf} ink={m.ink} t={0.008} />)}
      <Inst geo={BOX} mat={m.carton} ink={m.ink} tint={false} items={Array.from({length: Math.floor(len / 0.62)}, (_, i) => ({p: [sd * (hw + D / 2), 2.12 + 0.17, z0 + 0.35 + i * 0.62] as V3, s: [0.5, 0.34, 0.52] as V3, ry: (i % 3) * 0.04}))} />
    </group>)}
    {m.packs.map((pm, i) => <Inst key={`b${i}`} geo={BOX} mat={pm} ink={m.ink} tint={false} items={[...L.boxes, ...R.boxes].filter((it) => it.k === i)} />)}
    {m.tins.map((tm, i) => <Inst key={`c${i}`} geo={CYL} mat={tm} ink={m.ink} tint={false} t={0.005} items={[...L.cans, ...R.cans].filter((it) => it.k === i)} />)}
    <Cups m={m} items={shelfCups} />
    {/* end cap: the pudding pyramid + the promo banner */}
    <Bx p={[0, 0.37, z0 - 0.4]} s={[1.1, 0.74, 0.55]} m={m.shelf} ink={m.ink} />
    <Cups m={m} items={endCap} />
    <Bx p={[0, 1.75, z0 - 0.75]} s={[1.6, 0.8, 0.04]} m={promo ?? m.promo} ink={m.ink} />
    {/* hanging aisle signs + glowing ceiling strips */}
    <group position={[0, 3.0, -3.5]}><Bx p={[0, 0, 0]} s={[1.7, 0.42, 0.05]} m={m.signA} ink={m.ink} /><mesh position={[0, 0.5, 0]}><boxGeometry args={[0.02, 0.6, 0.02]} /><meshBasicMaterial color={INK} /></mesh></group>
    <group position={[0, 3.0, -9.0]}><Bx p={[0, 0, 0]} s={[1.7, 0.42, 0.05]} m={m.signB} ink={m.ink} /></group>
    {Array.from({length: Math.floor(len / 2.4) + 1}, (_, i) => [-2.4, 0, 2.4].map((x) =>
      <mesh key={`${i}${x}`} material={dim > 0.5 ? m.lampDim : m.lamp} position={[x, 3.84, z0 + 0.6 + i * 2.4]}><boxGeometry args={[0.22, 0.05, 1.8]} /></mesh>))}
    {dim < 0.5 ? [-9, -4.5, 0, 3].map((z) => <pointLight key={z} position={[0, 3.3, z]} intensity={6} distance={9} decay={1.6} color={'#fff4e4'} />)
      : [-10.2, -7.8, -5.4, -3.0, 1.8].map((z) => <pointLight key={z} position={[0, 3.2, z]} intensity={2.2} distance={4.4} decay={2} color={'#ffe2b8'} />)}
  </group>;
};

/** RC's hero spotlight: a visible warm light cone from a ceiling lamp, a bright pool on the floor and dust floating in the beam.
 *  v29: dust = soft round sprites that drift with the frame `f` (v28: hard square points, frozen); particles within 0.8 m of `cam` are
 *  hidden (no big squares in macro shots); the spot's shadow map is 2048 with bias (v28: three.js default 512 = blocky shadows in inserts) */
export const SpotCone: React.FC<{p: V3; h?: number; r?: number; k?: number; li?: number; f?: number; cam?: THREE.Vector3}> = ({p, h = 3.7, r = 1.05, k = 1, li = 1, f = 0, cam}) => {
  const tgt = useMemo(() => new THREE.Object3D(), []);
  const [cone, pool, dust, seeds] = useMemo(() => {
    const g = canvas(64, 256, (c) => { const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,240,205,0.95)'); gr.addColorStop(0.55, 'rgba(255,232,190,0.35)'); gr.addColorStop(1, 'rgba(255,225,180,0.0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 256); });
    g.wrapS = g.wrapT = THREE.ClampToEdgeWrapping; g.repeat.set(1, 1);
    const cm = new THREE.MeshBasicMaterial({map: g, transparent: true, opacity: 0.32 * k, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide});
    const pg = canvas(256, 256, (c) => { const gr = c.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,236,200,0.9)'); gr.addColorStop(0.6, 'rgba(255,230,190,0.35)'); gr.addColorStop(1, 'rgba(255,230,190,0)'); c.fillStyle = gr; c.fillRect(0, 0, 256, 256); });
    const pm = new THREE.MeshBasicMaterial({map: pg, transparent: true, opacity: 0.55 * k, blending: THREE.AdditiveBlending, depthWrite: false});
    const dt = canvas(64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,250,235,1)'); gr.addColorStop(0.35, 'rgba(255,240,215,0.5)'); gr.addColorStop(1, 'rgba(255,235,205,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); });
    dt.wrapS = dt.wrapT = THREE.ClampToEdgeWrapping;
    const r0 = rnd(21), N = 140, sd: number[][] = [];
    for (let i = 0; i < N; i++) sd.push([r0() * h, Math.sqrt(r0()), r0() * 6.283, (0.0006 + 0.0014 * r0()) * (r0() < 0.35 ? 1 : -1), 0.02 + 0.03 * r0(), r0() * 6.283]);
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3));
    const dm = new THREE.PointsMaterial({map: dt, color: '#fff3d6', size: 0.014, sizeAttenuation: true, transparent: true, opacity: 0.75 * k, blending: THREE.AdditiveBlending, depthWrite: false, alphaTest: 0.01});
    const pts = new THREE.Points(dg, dm); pts.frustumCulled = false;
    return [cm, pm, pts, sd] as const;
  }, [h, r, k]);
  { // drift: a pure function of the frame (deterministic per frame, no state)
    const a = dust.geometry.getAttribute('position') as THREE.BufferAttribute, arr = a.array as Float32Array;
    seeds.forEach(([y0, rho, ang, vy, wob, ph], i) => {
      const y = (((y0 + vy * f) % h) + h) % h, rr = (0.15 + (r - 0.15) * (1 - y / h)) * rho, an = ang + 0.004 * f;
      let x = Math.cos(an) * rr + wob * Math.sin(f * 0.035 + ph), z = Math.sin(an) * rr + wob * Math.cos(f * 0.028 + ph), yy = y;
      if (cam && Math.hypot(p[0] + x - cam.x, yy - cam.y, p[2] + z - cam.z) < 0.8) { x = 0; z = 0; yy = -50; }
      arr[i * 3] = x; arr[i * 3 + 1] = yy; arr[i * 3 + 2] = z;
    });
    a.needsUpdate = true;
  }
  return <group position={[p[0], 0, p[2]]}>
    <mesh material={cone} position={[0, h / 2, 0]}><cylinderGeometry args={[0.15, r, h, 40, 1, true]} /></mesh>
    <mesh material={pool} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}><planeGeometry args={[r * 2.6, r * 2.6]} /></mesh>
    <primitive object={dust} />
    <mesh position={[0, h + 0.02, 0]}><cylinderGeometry args={[0.22, 0.28, 0.12, 24]} /><meshStandardMaterial color={'#2a2a30'} /></mesh>
    <mesh position={[0, h - 0.045, 0]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.2, 24]} /><meshBasicMaterial color={'#fffaf0'} /></mesh>
    <primitive object={tgt} position={[0, 0, 0]} />
    {li > 0 && <spotLight position={[0, h - 0.1, 0]} target={tgt} angle={Math.atan(r / h) * 1.15} penumbra={0.55} intensity={38 * k * li} distance={9} decay={1.4} color={'#ffe9c4'} castShadow
      shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-radius={3} />}
  </group>;
};
/** v27d REAL SHOPPING CART: a tapered wire basket (wider and taller at the handle end), dark edge tubes so it reads drawn, a chassis
 *  that slopes down to the front casters, a wire lower tray, four swivel casters and a red grip. Handle end at local z = -0.5. */
const Tube: React.FC<{a: V3; b: V3; r?: number; m: THREE.Material}> = ({a, b, r = 0.009, m}) => {
  const [pos, q, len] = useMemo(() => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
    return [A.clone().add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()), d.length()]; }, [a, b]);
  return <mesh position={pos} quaternion={q} castShadow><cylinderGeometry args={[r, r, len, 8]} /><primitive object={m} attach="material" /></mesh>;
};
const Panel: React.FC<{q: V3[]; m: THREE.Material}> = ({q, m}) => {
  const g = useMemo(() => { const G = new THREE.BufferGeometry(), v = q.flat();
    G.setAttribute('position', new THREE.Float32BufferAttribute([...v.slice(0, 9), ...v.slice(0, 3), ...v.slice(6, 12)], 3));
    G.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); G.computeVertexNormals(); return G; }, [q]);
  return <mesh geometry={g} material={m} />;
};
export const Cart: React.FC<{m: MarketMats; p: V3; ry?: number; children?: React.ReactNode}> = ({m, p, ry = 0, children}) => {
  // basket corners: top rim (y 0.98 at the back, 0.94 at the front), bottom (y 0.5), narrower at the front
  const T = useMemo(() => ({bl: [-0.29, 0.98, -0.46], br: [0.29, 0.98, -0.46], fr: [0.27, 0.94, 0.46], fl: [-0.27, 0.94, 0.46]} as Record<string, V3>), []);
  const B = useMemo(() => ({bl: [-0.25, 0.5, -0.4], br: [0.25, 0.5, -0.4], fr: [0.22, 0.56, 0.34], fl: [-0.22, 0.56, 0.34]} as Record<string, V3>), []);
  const ink = m.inkTube;
  return <group position={p} rotation={[0, ry, 0]}>
    <Panel q={[B.bl, B.br, B.fr, B.fl]} m={m.wire} /><Panel q={[B.bl, B.fl, T.fl, T.bl]} m={m.wire} /><Panel q={[B.fr, B.br, T.br, T.fr]} m={m.wire} />
    <Panel q={[B.fl, B.fr, T.fr, T.fl]} m={m.wire} /><Panel q={[B.br, B.bl, T.bl, T.br]} m={m.wire} />
    {(['bl', 'br', 'fr', 'fl'] as const).map((k, i, ks) => <React.Fragment key={k}>
      <Tube a={T[k]} b={T[ks[(i + 1) % 4]]} r={0.012} m={ink} /><Tube a={B[k]} b={B[ks[(i + 1) % 4]]} m={ink} /><Tube a={B[k]} b={T[k]} m={ink} /></React.Fragment>)}
    {/* chassis: two rails from under the handle sloping to the front casters, the lower tray, the casters */}
    {[-1, 1].map((sd) => <React.Fragment key={sd}>
      <Tube a={[sd * 0.25, 0.5, -0.42]} b={[sd * 0.23, 0.13, -0.38]} r={0.013} m={m.chrome} /><Tube a={[sd * 0.23, 0.13, -0.38]} b={[sd * 0.2, 0.13, 0.42]} r={0.013} m={m.chrome} />
      <Tube a={[sd * 0.22, 0.56, 0.34]} b={[sd * 0.2, 0.13, 0.42]} r={0.011} m={m.chrome} />
      <Tube a={[sd * 0.29, 0.98, -0.46]} b={[sd * 0.3, 1.04, -0.56]} r={0.012} m={m.chrome} /></React.Fragment>)}
    <Panel q={[[-0.22, 0.17, -0.34], [0.22, 0.17, -0.34], [0.2, 0.17, 0.36], [-0.2, 0.17, 0.36]]} m={m.wire} />
    <mesh position={[0, 1.04, -0.56]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.022, 0.022, 0.62, 14]} /><primitive object={m.grip} attach="material" /></mesh>
    <mesh position={[0, 1.04, -0.56]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.03, 0.03, 0.635, 14]} /><primitive object={m.ink} attach="material" /></mesh>
    {[[-0.23, -0.38], [0.23, -0.38], [-0.2, 0.42], [0.2, 0.42]].map(([x, z]) => <group key={`${x}${z}`} position={[x, 0.05, z]}>
      <Tube a={[0, 0.08, 0]} b={[0, 0.05, 0.03]} r={0.008} m={m.chrome} />
      <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0, 0.03]} castShadow><cylinderGeometry args={[0.05, 0.05, 0.03, 16]} /><primitive object={m.tyre} attach="material" /></mesh>
      <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0, 0.03]}><cylinderGeometry args={[0.058, 0.058, 0.036, 16]} /><primitive object={m.ink} attach="material" /></mesh></group>)}
    {children}
  </group>;
};

/** a free-standing cardboard PROMO STAND: three tiers of pudding cups (every lid = the FLY FREE promo) on a printed base + a tall
 *  header card with the offer. `skip` = item indices left out (hero cups go there). Front row of the bottom tier = index 0..n-1. */
export const PromoStand: React.FC<{m: MarketMats; p: V3; ry?: number; n?: number; skip?: number[]; promo?: THREE.Material}> = ({m, p, ry = 0, n = 10, skip = [], promo}) => {
  const W = n * 0.098 + 0.06;
  const cups = useMemo(() => promoItems(n).filter((_, i) => !skip.includes(i)), [n, skip]);
  return <group position={p} rotation={[0, ry, 0]}>
    <Bx p={[0, 0.21, 0]} s={[W, 0.42, 0.36]} m={m.promoBase} ink={m.ink} />
    <Bx p={[0, 0.52, -0.06]} s={[W, 0.04, 0.24]} m={m.shelf} ink={m.ink} t={0.005} />
    <Bx p={[0, 0.72, -0.12]} s={[W, 0.04, 0.12]} m={m.shelf} ink={m.ink} t={0.005} />
    <Cups m={m} items={cups} lidMat={m.promoLid} />
    <Bx p={[0, 1.42, -0.17]} s={[W + 0.1, 0.9, 0.03]} m={promo ?? m.promo} ink={m.ink} />
    {[-1, 1].map((sd) => <Bx key={sd} p={[sd * (W / 2 + 0.03), 0.95, -0.17]} s={[0.03, 1.9, 0.03]} m={m.shelf} ink={m.ink} t={0.004} />)}
  </group>;
};

/** a single cup in flight: still at `from` before t0, a tumbling arc (apex above the straight line) to `to` over `dur` frames,
 *  a landing squash, then at rest (slightly tilted, like a real dropped cup).
 *  v29: the spin is a WHOLE number of turns that eases out and ends exactly at the rest angle (v28 jumped up to 200 deg on the landing
 *  frame); a 4-frame squash on landing (the plop); `streak` draws two fading copies along the path while it flies fast */
export const FlyCup: React.FC<{m: MarketMats; fl: Fly; f: number}> = ({m, fl, f}) => {
  if (fl.hideBefore && f < fl.t0) return null;
  const {u, p, rot} = flyAt(fl, f), land = f - fl.t0 - fl.dur;
  const sq = land > 0 && land < 4 ? Math.sin((land / 4) * Math.PI) : 0, sy = 1 - 0.2 * sq, sxz = 1 + 0.1 * sq;
  const ghosts = fl.streak && u > 0 && u < 1 ? [[0.5, m.cupGhostA], [1.1, m.cupGhostB]] as [number, THREE.Material][] : [];
  return <>
    <group position={p} rotation={rot} scale={[sxz, sy, sxz]}>
      <mesh geometry={CUP} material={m.cup} castShadow /><mesh geometry={CUP} material={m.ink} scale={1.06} />
      <mesh geometry={LID} material={m.lid} position={[0, 0.038, 0]} /><mesh geometry={LID} material={m.ink} position={[0, 0.038, 0]} scale={[1.06, 1.8, 1.06]} />
    </group>
    {ghosts.map(([back, gm], i) => { const g = flyAt(fl, f - back); return <mesh key={i} geometry={CUP} material={gm} position={g.p} rotation={g.rot} />; })}
  </>;
};
/** a cup turned so its BARCODE faces +z (the lens): pop 0..1 = the label punches up 25 % and turns "scanned" (yellow frame), and its
 *  count number `n` pops above the cup and stays (the viewer reads 1..10). v29: no additive flash plane (v28 + bloom = white blobs) */
export const BarcodeCup: React.FC<{m: MarketMats; p: V3; pop?: number; ry?: number; n?: number}> = ({m, p, pop = 0, ry = 0, n = 0}) => {
  const on = pop > 0, s = 1 + 0.25 * Math.sin(Math.min(1, pop) * Math.PI), ns = on ? Math.min(1, pop * 2.2) * (1 + 0.18 * Math.sin(Math.min(1, pop) * Math.PI)) : 0;
  return <group position={p} rotation={[0, ry, 0]}>
    <mesh geometry={CUP} material={m.cup} castShadow /><mesh geometry={CUP} material={m.ink} scale={1.06} />
    <mesh geometry={LID} material={m.promoLid} position={[0, 0.038, 0]} rotation={[0, Math.PI / 2, 0]} /><mesh geometry={LID} material={m.ink} position={[0, 0.038, 0]} scale={[1.06, 1.8, 1.06]} />
    <group position={[0, -0.004, 0.0425]} rotation={[-0.11, 0, 0]} scale={s}>
      <mesh material={on ? m.scanFrame : m.ink} position={[0, 0, -0.0005]}><planeGeometry args={on ? [0.058, 0.041] : [0.052, 0.035]} /></mesh>
      <mesh material={m.barcode} position={[0, 0, 0.0005]}><planeGeometry args={[0.046, 0.029]} /></mesh>
    </group>
    {on && n > 0 && n <= 10 && <mesh material={m.counts[n]} position={[0, 0.085 + 0.012 * Math.min(1, pop), 0.01]} scale={ns}><planeGeometry args={[0.05, 0.05]} /></mesh>}
  </group>;
};
/** a promo board hanging from the ceiling on two wires */
export const HangBanner: React.FC<{m: MarketMats; p: V3; w?: number; promo?: THREE.Material}> = ({m, p, w = 1.5, promo}) => <group position={p}>
  <Bx p={[0, 0, 0]} s={[w, w * 0.5, 0.04]} m={promo ?? m.promo} ink={m.ink} />
  {[-1, 1].map((sd) => <mesh key={sd} position={[sd * w * 0.4, w * 0.25 + 0.6, 0]}><boxGeometry args={[0.012, 1.2, 0.012]} /><meshBasicMaterial color={INK} /></mesh>)}
</group>;

/** v29: a pyramid of pudding CASES (48 cups each) - sells "twelve thousand" at a glance (one cart of ~340 cups undersold it).
 *  nx x nz cases on the floor, `layers` high, each layer one case narrower; cases face the lens (+z) with a hand-stacked jitter */
export const CaseStack: React.FC<{m: MarketMats; items: Item[]}> = ({m, items}) => <Inst geo={BOX} mat={m.caseBox} ink={m.ink} items={items} t={0.004} tint={false} />;

/** v29 VFX: an in-world text that POPS (scale 0 -> 1.15 -> 1 over 6 frames from frame f0, then holds and floats up slowly), always
 *  facing the camera; drawn on top (no depth test) and kept off the ink pass so it gets no box outline. h = height in metres */
export const PopText: React.FC<{text: string; p: V3; f: number; f0: number; h?: number; cam: THREE.Vector3; fill?: string; ink?: string; f1?: number; layer?: number}> =
  ({text, p, f, f0, h = 0.16, cam, fill = '#ffd400', ink = '#1d1a2b', f1 = 1e9, layer = 3}) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({map: popTexture(text, fill, ink), transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false}), [text, fill, ink]);
  const d = f - f0; if (d < 0 || f > f1) return null;
  const u = Math.min(1, d / 6), sc = u < 1 ? 1.15 * Math.sin(u * Math.PI / 2) + (u > 0.7 ? -0.15 * (u - 0.7) / 0.3 : 0) : 1;
  const img = mat.map!.image as HTMLCanvasElement, w = h * img.width / img.height, y = p[1] + 0.0015 * Math.max(0, d - 6);
  const ry = Math.atan2(cam.x - p[0], cam.z - p[2]);
  return <mesh material={mat} position={[p[0], y, p[2]]} rotation={[0, ry, 0]} scale={[w * sc, h * sc, 1]} renderOrder={900} layers={layer}><planeGeometry args={[1, 1]} /></mesh>;
};
