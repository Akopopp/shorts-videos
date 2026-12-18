// 28_lawn REALISM KIT (NEW_STYLE.md): real-world surfaces + props built to US suburban references
// (asphalt with aggregate, sealed cracks, patches and oil; broom-finished sidewalk slabs with control joints; curb + gutter pan;
// lap siding with real relief; cobra-head street lights; fire hydrant; curbside mailbox; curb inlet; wheelie bins; condenser unit;
// hose reel; gutters and downspouts; six-panel doors; wall lantern; concrete stoop; mulch beds with 3D bushes (Quaternius CC0)).
// Every surface is PBR: colour + height (normal map) + roughness, drawn procedurally because the texture hosts are blocked here.
import React, {useEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {FBXLoader} from 'three/examples/jsm/loaders/FBXLoader.js';
import {continueRender, delayRender, staticFile} from 'remotion';
import {paint, tex, normalTex, rng, type Rnd} from '../../engine/kits/rcworld/mats';

type V3 = [number, number, number];
type G = CanvasRenderingContext2D;
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const blot = (g: G, x: number, y: number, r: number, col: string) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
/** grey speckle over the whole canvas (aggregate / cement grain) */
const grain = (g: G, w: number, h: number, r: Rnd, amt: number, bias = 0) => { const im = g.getImageData(0, 0, w, h), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5 + bias) * amt; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(im, 0, 0); };
/** a wandering crack: random walk polyline on colour, height and rough canvases */
const crack = (gs: G[], x: number, y: number, len: number, ang: number, r: Rnd, styles: [string, number][]) => {
  const pts: [number, number][] = [[x, y]]; let a = ang;
  for (let i = 0; i < len; i++) { a += (r() - 0.5) * 0.9; x += Math.cos(a) * 6; y += Math.sin(a) * 6; pts.push([x, y]); }
  gs.forEach((g, k) => { g.strokeStyle = styles[k][0]; g.lineWidth = styles[k][1]; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))); g.stroke(); }); };
const NCACHE = new Map<HTMLCanvasElement, THREE.Texture>(), MCACHE = new Map<string, THREE.MeshStandardMaterial>();
const base = (c: HTMLCanvasElement, srgb: boolean, normal = false) => { let t = NCACHE.get(c); if (!t) { t = normal ? normalTex(c, 3) : tex(c, [1, 1], srgb); NCACHE.set(c, t); } return t; };
const rep = (t: THREE.Texture, r: [number, number]) => { const c = t.clone(); c.repeat.set(r[0], r[1]); c.needsUpdate = true; return c; };
/** PBR material from colour + height (+ roughness) canvases; textures are built once and shared, materials cached per repeat */
const matOf = (p: {c: HTMLCanvasElement; hc: HTMLCanvasElement}, rc: HTMLCanvasElement | null, r: [number, number], o: THREE.MeshStandardMaterialParameters & {ns?: number} = {}) => {
  const key = [p.c.width, (p.c as unknown as {__id?: number}).__id ??= Math.random(), r[0].toFixed(3), r[1].toFixed(3), JSON.stringify(o.color ?? ''), o.roughness ?? '', o.ns ?? ''].join('|');
  let m = MCACHE.get(key); if (m) return m;
  const {ns = 1, ...rest} = o;
  m = new THREE.MeshStandardMaterial({map: rep(base(p.c, true), r), normalMap: rep(base(p.hc, false, true), r), normalScale: new THREE.Vector2(ns, ns), roughnessMap: rc ? rep(base(rc, false), r) : null, roughness: 1, ...rest});
  MCACHE.set(key, m); return m; };

// ------------------------------------------------------------------ ASPHALT (tile 6 m): aged suburban street
function asphalt() { let rc!: HTMLCanvasElement;
  const p = paint(1024, 1024, 41, (g, h, r) => { const [rcv, rg] = cv(1024, 1024); rc = rcv;
    g.fillStyle = '#3b3d42'; g.fillRect(0, 0, 1024, 1024); rg.fillStyle = '#d8d8d8'; rg.fillRect(0, 0, 1024, 1024); h.fillStyle = '#707070'; h.fillRect(0, 0, 1024, 1024);
    // large-scale wear: lighter worn wheel paths and darker fresher areas
    for (let i = 0; i < 26; i++) blot(g, r() * 1024, r() * 1024, 120 + r() * 220, r() > 0.5 ? 'rgba(120,122,126,.16)' : 'rgba(10,10,14,.18)');
    // aggregate: light stones and dark binder pits
    for (let k = 0; k < 60000; k++) { const x = r() * 1024, y = r() * 1024, s = 0.8 + r() * 2.4, L = r();
      g.fillStyle = L > 0.72 ? `rgba(${150 + r() * 60},${150 + r() * 55},${145 + r() * 50},${0.35 + 0.4 * r()})` : `rgba(12,12,14,${0.25 + 0.4 * r()})`; g.fillRect(x, y, s, s);
      h.fillStyle = L > 0.72 ? 'rgba(255,255,255,.55)' : 'rgba(0,0,0,.5)'; h.fillRect(x, y, s, s); }
    grain(g, 1024, 1024, r, 14);
    // a utility patch: darker, smoother, a sealed seam round it
    for (let i = 0; i < 2; i++) { const x = r() * 700, y = r() * 700, w = 140 + r() * 180, hh = 90 + r() * 140;
      g.fillStyle = 'rgba(14,15,18,.45)'; g.fillRect(x, y, w, hh); rg.fillStyle = '#b0b0b0'; rg.fillRect(x, y, w, hh);
      g.strokeStyle = 'rgba(8,8,10,.9)'; g.lineWidth = 7; g.strokeRect(x, y, w, hh); rg.strokeStyle = '#4a4a4a'; rg.lineWidth = 7; rg.strokeRect(x, y, w, hh);
      h.strokeStyle = 'rgba(255,255,255,.4)'; h.lineWidth = 5; h.strokeRect(x, y, w, hh); }
    // cracks: hairline open cracks (low) and black sealed "tar snakes" (glossy, slightly raised)
    for (let i = 0; i < 18; i++) crack([g, h, rg], r() * 1024, r() * 1024, 20 + r() * 50, r() * 6.28, r, [['rgba(6,6,8,.85)', 1.6 + r()], ['rgba(0,0,0,.9)', 2], ['#606060', 2]]);
    for (let i = 0; i < 6; i++) crack([g, h, rg], r() * 1024, r() * 1024, 25 + r() * 60, r() * 6.28, r, [['rgba(14,14,16,.55)', 3 + r() * 2.5], ['rgba(128,128,128,.0)', 3], ['#505050', 4]]);
    // oil drips and tyre scuffs
    for (let i = 0; i < 10; i++) { const x = r() * 1024, y = r() * 1024; blot(g, x, y, 30 + r() * 50, 'rgba(6,5,8,.35)'); blot(rg, x, y, 30, 'rgba(70,70,70,.7)'); }
  });
  return {p, rc}; }
// ------------------------------------------------------------------ SIDEWALK (tile 2.8 x 1.4 m = two broom-finished slabs)
function sidewalk() { let rc!: HTMLCanvasElement;
  const p = paint(1024, 512, 53, (g, h, r) => { const [rcv, rg] = cv(1024, 512); rc = rcv;
    g.fillStyle = '#bdbab3'; g.fillRect(0, 0, 1024, 512); rg.fillStyle = '#e8e8e8'; rg.fillRect(0, 0, 1024, 512);
    for (let s = 0; s < 2; s++) { const x0 = s * 512, L = (r() - 0.5) * 14; g.fillStyle = `rgba(${L > 0 ? 255 : 0},${L > 0 ? 255 : 0},${L > 0 ? 250 : 0},${Math.abs(L) / 100})`; g.fillRect(x0, 0, 512, 512); }
    for (let i = 0; i < 18; i++) blot(g, r() * 1024, r() * 512, 40 + r() * 110, r() > 0.6 ? 'rgba(90,86,78,.16)' : 'rgba(255,255,250,.12)');
    // broom finish: fine lines across the walk (along v)
    for (let k = 0; k < 900; k++) { const x = r() * 1024, y = r() * 512, l = 20 + r() * 60; g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '60,58,54'},${0.05 + 0.07 * r()})`; g.fillRect(x, y, 1, l);
      h.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.18)' : 'rgba(0,0,0,.18)'; h.fillRect(x, y, 1, l); }
    grain(g, 1024, 512, r, 18); for (let k = 0; k < 6000; k++) { const x = r() * 1024, y = r() * 512; h.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.25)' : 'rgba(0,0,0,.25)'; h.fillRect(x, y, 2, 2); }
    // tooled edges (smooth margin) + control joints (deep grooves) every 1.4 m
    for (const x of [0, 512]) { g.fillStyle = 'rgba(70,68,64,.85)'; g.fillRect(x, 0, 5, 512); h.fillStyle = '#000'; h.fillRect(x, 0, 5, 512);
      g.fillStyle = 'rgba(255,255,250,.18)'; g.fillRect(x + 5, 0, 16, 512); g.fillRect(x - 16, 0, 16, 512); }
    g.fillStyle = 'rgba(255,255,250,.14)'; g.fillRect(0, 0, 1024, 14); g.fillRect(0, 498, 1024, 14);
    // a hairline crack, a dark leaf stain, a rust drip
    crack([g, h], 600, 40, 30, 1.4, r, [['rgba(50,48,44,.7)', 1.4], ['#000', 2]]); blot(g, 220, 330, 26, 'rgba(70,55,35,.35)'); blot(g, 820, 120, 18, 'rgba(90,60,30,.3)');
  });
  return {p, rc}; }
// ------------------------------------------------------------------ CONCRETE (driveway / curb / steps, tile 3 m)
function concrete(seed = 61, base = '#c6c3bb') {
  return paint(512, 512, seed, (g, h, r) => { g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 16; i++) blot(g, r() * 512, r() * 512, 40 + r() * 100, r() > 0.55 ? 'rgba(80,76,68,.14)' : 'rgba(255,255,250,.12)');
    grain(g, 512, 512, r, 12); for (let k = 0; k < 3000; k++) { const x = r() * 512, y = r() * 512; h.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.12)'; h.fillRect(x, y, 2, 2); }
    for (let k = 0; k < 20; k++) { g.fillStyle = 'rgba(40,38,34,.35)'; g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 1.5, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(70,68,64,.8)'; g.fillRect(0, 0, 512, 4); h.fillStyle = '#000'; h.fillRect(0, 0, 512, 4); }); }
// ------------------------------------------------------------------ LAP SIDING (tile 1 m = 6 laps of 6.5 in), any colour
export function lapSiding(col: string, seed = 7) {
  return paint(512, 512, seed, (g, h, r) => { const n = 6, bh = 512 / n, c = new THREE.Color(col);
    for (let j = 0; j < n; j++) { const y = j * bh, gr = g.createLinearGradient(0, y, 0, y + bh), k = 0.97 + r() * 0.05;
      const s = (f: number) => `rgb(${Math.min(255, c.r * 255 * f * k)},${Math.min(255, c.g * 255 * f * k)},${Math.min(255, c.b * 255 * f * k)})`;
      gr.addColorStop(0, s(0.62)); gr.addColorStop(0.06, s(1.02)); gr.addColorStop(0.9, s(0.96)); gr.addColorStop(1, s(0.86)); g.fillStyle = gr; g.fillRect(0, y, 512, bh);
      const hg = h.createLinearGradient(0, y, 0, y + bh); hg.addColorStop(0, '#202020'); hg.addColorStop(0.04, '#606060'); hg.addColorStop(1, '#e8e8e8'); h.fillStyle = hg; h.fillRect(0, y, 512, bh);
      // butt joints between board lengths
      const jx = r() * 512; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(jx, y + 3, 2, bh - 3); h.fillStyle = '#303030'; h.fillRect(jx, y + 3, 2, bh - 3); }
    // wood grain showing through the paint + weathering
    for (let k = 0; k < 900; k++) { const x = r() * 512, y = r() * 512; g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${0.02 + 0.04 * r()})`; g.fillRect(x, y, 30 + r() * 80, 1);
      h.fillStyle = 'rgba(0,0,0,.08)'; h.fillRect(x, y, 40, 1); }
    for (let i = 0; i < 8; i++) blot(g, r() * 512, r() * 512, 40 + r() * 80, 'rgba(60,60,50,.06)'); }); }
/** height-only lap profile (for siding textures that already carry their own colour) */
export function lapHeight(n = 10) { const [c, h] = cv(256, 512), bh = 512 / n;
  for (let j = 0; j < n; j++) { const y = j * bh, hg = h.createLinearGradient(0, y, 0, y + bh); hg.addColorStop(0, '#202020'); hg.addColorStop(0.05, '#606060'); hg.addColorStop(1, '#e8e8e8'); h.fillStyle = hg; h.fillRect(0, y, 256, bh); }
  return c; }
/** shingle relief: tabs + cutouts + granules */
export function shingleHeight() { const [c, h] = cv(512, 512), r = rng(9), rows = 12, rh = 512 / rows; h.fillStyle = '#909090'; h.fillRect(0, 0, 512, 512);
  for (let i = 0; i < rows; i++) { const hg = h.createLinearGradient(0, i * rh, 0, i * rh + rh); hg.addColorStop(0, '#606060'); hg.addColorStop(1, '#d0d0d0'); h.fillStyle = hg; h.fillRect(0, i * rh, 512, rh);
    h.fillStyle = '#101010'; h.fillRect(0, i * rh + rh - 3, 512, 3); const off = (i % 2) * 32; for (let j = 0; j < 9; j++) h.fillRect(off + j * 64, i * rh, 3, rh); }
  for (let k = 0; k < 20000; k++) { h.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.25)' : 'rgba(0,0,0,.25)'; h.fillRect(r() * 512, r() * 512, 1.5, 1.5); }
  return c; }
/** MULCH (tile 1 m): shredded bark */
function mulch() {
  return paint(512, 512, 91, (g, h, r) => { g.fillStyle = '#3a2416'; g.fillRect(0, 0, 512, 512); h.fillStyle = '#303030'; h.fillRect(0, 0, 512, 512);
    for (let k = 0; k < 9000; k++) { const x = r() * 512, y = r() * 512, l = 4 + r() * 14, a = r() * 6.28, L = 10 + r() * 22;
      g.strokeStyle = `hsl(${18 + r() * 14},${35 + r() * 25}%,${L}%)`; g.lineWidth = 1.5 + r() * 2.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
      h.strokeStyle = `rgba(255,255,255,${0.3 + 0.5 * r()})`; h.lineWidth = 2; h.beginPath(); h.moveTo(x, y); h.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); h.stroke(); } }); }

/** six-panel door slab (canvas 512 x 1100 = 0.9 x 2.03 m) */
function doorTex(col: string) {
  return paint(512, 1100, 31, (g, h, r) => { const c = new THREE.Color(col), s = (f: number, a = 1) => `rgba(${c.r * 255 * f},${c.g * 255 * f},${c.b * 255 * f},${a})`;
    g.fillStyle = s(1); g.fillRect(0, 0, 512, 1100); h.fillStyle = '#c0c0c0'; h.fillRect(0, 0, 512, 1100);
    const panels: [number, number, number, number][] = [[60, 60, 170, 260], [282, 60, 170, 260], [60, 380, 170, 330], [282, 380, 170, 330], [60, 770, 170, 270], [282, 770, 170, 270]];
    for (const [x, y, w, hh] of panels) { // raised panel: bevel ring + flat field
      h.fillStyle = '#404040'; h.fillRect(x, y, w, hh); const b = 26;
      const hg = h.createLinearGradient(x, y, x + b, y + b); hg.addColorStop(0, '#404040'); hg.addColorStop(1, '#f0f0f0'); h.fillStyle = hg; h.fillRect(x + 4, y + 4, w - 8, hh - 8);
      h.fillStyle = '#ffffff'; h.fillRect(x + b, y + b, w - 2 * b, hh - 2 * b);
      g.fillStyle = s(0.7); g.fillRect(x, y, w, 4); g.fillRect(x, y, 4, hh); g.fillStyle = s(1.18); g.fillRect(x, y + hh - 4, w, 4); g.fillRect(x + w - 4, y, 4, hh);
      g.fillStyle = s(0.86); g.fillRect(x + b, y + b, w - 2 * b, 3); g.fillRect(x + b, y + b, 3, hh - 2 * b); }
    for (let k = 0; k < 400; k++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},.035)`; g.fillRect(r() * 512, r() * 1100, 1, 30 + r() * 90); }
    for (let i = 0; i < 4; i++) blot(g, 256 + (r() - 0.5) * 200, 560 + (r() - 0.5) * 200, 60, 'rgba(0,0,0,.05)'); }); }

const SIDE = new Map<string, ReturnType<typeof lapSiding>>();
let SRC: {a: ReturnType<typeof asphalt>; sw: ReturnType<typeof sidewalk>; conc: ReturnType<typeof concrete>; conc2: ReturnType<typeof concrete>; mu: ReturnType<typeof mulch>; dR: ReturnType<typeof doorTex>; dG: ReturnType<typeof doorTex>; dW: ReturnType<typeof doorTex>} | null = null;
export function useRealMats() {
  return useMemo(() => {
    SRC ??= {a: asphalt(), sw: sidewalk(), conc: concrete(), conc2: concrete(73, '#b7b3aa'), mu: mulch(), dR: doorTex('#a8362c'), dG: doorTex('#3f6b4e'), dW: doorTex('#f2f0ea')};
    const {a, sw, conc, conc2, mu, dR, dG, dW} = SRC;
    const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.6, ...o});
    return {
      asphalt: (rx: number, ry: number) => matOf(a.p, a.rc, [rx, ry], {color: '#ffffff', ns: 1.2}),
      sidewalk: (rx: number) => matOf(sw.p, sw.rc, [rx, 1], {ns: 0.9}),
      concrete: (rx: number, ry: number) => matOf(conc, null, [rx, ry], {roughness: 0.92, ns: 0.35}),
      curb: matOf(conc2, null, [20, 1], {roughness: 0.9, ns: 0.8}),
      mulch: (rx: number, ry: number) => matOf(mu, null, [rx, ry], {roughness: 1, ns: 1.6}),
      doorRed: matOf(dR, null, [1, 1], {roughness: 0.38, ns: 1.4}), doorGreen: matOf(dG, null, [1, 1], {roughness: 0.4, ns: 1.4}), doorWhite: matOf(dW, null, [1, 1], {roughness: 0.4, ns: 1.4}),
      // painted / cast / plastic finishes
      hydrant: std({color: '#c81e1a', roughness: 0.42, metalness: 0.15}), hydCap: std({color: '#e8e4dc', roughness: 0.45, metalness: 0.2}), iron: std({color: '#2b2c2f', roughness: 0.55, metalness: 0.6}),
      galv: std({color: '#a9adb2', roughness: 0.35, metalness: 0.85}), alu: std({color: '#c7cbd0', roughness: 0.3, metalness: 0.9}), black: std({color: '#18191c', roughness: 0.45, metalness: 0.3}),
      binGreen: std({color: '#2d4a34', roughness: 0.55}), binGrey: std({color: '#3a3d43', roughness: 0.55}), binBlue: std({color: '#1f3e78', roughness: 0.55}), rubber: std({color: '#151516', roughness: 0.92}),
      acBody: std({color: '#c9c6bd', roughness: 0.5, metalness: 0.4}), grille: std({color: '#2a2b2d', roughness: 0.6, metalness: 0.5, wireframe: false}),
      hoseG: std({color: '#2f7a3a', roughness: 0.35}), gutter: std({color: '#f1efe8', roughness: 0.4, metalness: 0.2}), brass: std({color: '#b88a3a', roughness: 0.3, metalness: 0.9}),
      glass: new THREE.MeshPhysicalMaterial({color: '#fff6e0', roughness: 0.08, transmission: 0, transparent: true, opacity: 0.35, metalness: 0}),
      lens: new THREE.MeshBasicMaterial({color: new THREE.Color(2.6, 2.2, 1.6), toneMapped: false}), lensOff: std({color: '#e8e4d0', roughness: 0.2}),
      bulb: new THREE.MeshBasicMaterial({color: new THREE.Color(3.2, 2.5, 1.6), toneMapped: false}),
      mat: std({color: '#4a3a2c', roughness: 1}),
      pot: std({color: '#9c4f2e', roughness: 0.85}),
      siding: (col: string, emissive = 0) => { let pc = SIDE.get(col); if (!pc) { pc = lapSiding(col); SIDE.set(col, pc); }
        const m = matOf(pc, null, [1, 1], {roughness: 0.62, ns: 1.4, side: THREE.DoubleSide}); m.emissive.set(col); m.emissiveIntensity = emissive; return m; },
    };
  }, []);
}
export type RealMats = ReturnType<typeof useRealMats>;

// ------------------------------------------------------------------ geometry helpers
const CYL = new THREE.CylinderGeometry(1, 1, 1, 28), SPH = new THREE.SphereGeometry(1, 24, 16), BOX = new THREE.BoxGeometry(1, 1, 1);
export const RB: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean}> = ({p, s, m, r, cast = true}) =>
  <mesh geometry={BOX} material={m} position={p} scale={s} rotation={r} castShadow={cast} receiveShadow />;
const Cy: React.FC<{p: V3; r: number; h: number; m: THREE.Material; rot?: V3; r2?: number}> = ({p, r, h, m, rot, r2}) =>
  <mesh geometry={r2 === undefined ? CYL : new THREE.CylinderGeometry(r2, r, 1, 28)} material={m} position={p} rotation={rot} scale={r2 === undefined ? [r, h, r] : [1, h, 1]} castShadow receiveShadow />;
const lathe = (pts: [number, number][], seg = 32) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
/** box geometry whose UVs are in metres / tile (so a texture keeps its real size on any box) */
export function worldBox(s: V3, tile = 1) { const g = new THREE.BoxGeometry(s[0], s[1], s[2]), uv = g.attributes.uv as THREE.BufferAttribute;
  const dims: [number, number][] = [[s[2], s[1]], [s[2], s[1]], [s[0], s[2]], [s[0], s[2]], [s[0], s[1]], [s[0], s[1]]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / tile, uv.getY(i) * dims[f][1] / tile); }
  return g; }
export const WB: React.FC<{p: V3; s: V3; m: THREE.Material; tile?: number; r?: V3}> = ({p, s, m, tile = 1, r}) => {
  const g = useMemo(() => worldBox(s, tile), [s[0], s[1], s[2], tile]); // eslint-disable-line react-hooks/exhaustive-deps
  return <mesh geometry={g} material={m} position={p} rotation={r} castShadow receiveShadow />; };
export const FlatR: React.FC<{x0: number; x1: number; z0: number; z1: number; y?: number; m: THREE.Material}> = ({x0, x1, z0, z1, y = 0, m}) =>
  <mesh material={m} position={[(x0 + x1) / 2, y, (z0 + z1) / 2]} rotation={[-Math.PI / 2, 0, 0]} scale={[x1 - x0, z1 - z0, 1]} receiveShadow><planeGeometry /></mesh>;

// ------------------------------------------------------------------ STREET: asphalt, gutter pans, curbs, sidewalks (street along x, z0..z1)
export const Street: React.FC<{R: RealMats; x0: number; x1: number; z0: number; z1: number; walkW?: number}> = ({R, x0, x1, z0, z1, walkW = 1.4}) => {
  const L = x1 - x0, W = z1 - z0;
  const m = useMemo(() => ({ash: R.asphalt(L / 6, W / 6), walk: R.sidewalk(L / 2.8), pan: R.concrete(L / 3, 0.2)}), [R, L, W]);
  const curbGeo = useMemo(() => { // barrier curb: 15 cm face with a rounded nose, 15 cm wide back
    const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0, 0.075); s.quadraticCurveTo(0, 0.095, 0.022, 0.095); s.lineTo(0.15, 0.095); s.lineTo(0.15, 0); s.lineTo(0, 0);
    const g = new THREE.ExtrudeGeometry(s, {depth: L, bevelEnabled: false}); g.rotateY(Math.PI / 2); return g; }, [L]);
  return <group>
    <FlatR x0={x0} x1={x1} z0={z0 + 0.45} z1={z1 - 0.45} y={0.0} m={m.ash} />
    <FlatR x0={x0} x1={x1} z0={z0} z1={z0 + 0.45} y={0.004} m={m.pan} /><FlatR x0={x0} x1={x1} z0={z1 - 0.45} z1={z1} y={0.004} m={m.pan} />
    {/* curbs: the street side face toward the asphalt */}
    <mesh geometry={curbGeo} material={R.curb} position={[x0, 0, z0]} rotation={[0, Math.PI, 0]} scale={[1, 1, 1]} castShadow receiveShadow />
    <mesh geometry={curbGeo} material={R.curb} position={[x0, 0, z1]} castShadow receiveShadow />
    {/* sidewalks behind each curb, a grass strip between them and the street on the far side */}
    <FlatR x0={x0} x1={x1} z0={z0 - 0.15 - walkW} z1={z0 - 0.15} y={0.072} m={m.walk} />
    <RB p={[(x0 + x1) / 2, 0.035, z0 - 0.15 - walkW / 2]} s={[L, 0.07, walkW]} m={R.curb} cast={false} />
    <FlatR x0={x0} x1={x1} z0={z1 + 0.15} z1={z1 + 0.15 + walkW} y={0.072} m={m.walk} />
    <RB p={[(x0 + x1) / 2, 0.035, z1 + 0.15 + walkW / 2]} s={[L, 0.07, walkW]} m={R.curb} cast={false} />
  </group>; };

/** curb inlet (storm drain): a cast-iron grate in the gutter + the throat opening in the curb face */
export const StormDrain: React.FC<{R: RealMats; p: V3; ry?: number}> = ({R, p, ry = 0}) => <group position={p} rotation={[0, ry, 0]}>
  <RB p={[0, 0.006, 0.25]} s={[0.95, 0.012, 0.5]} m={R.iron} cast={false} />
  {Array.from({length: 9}, (_, i) => <RB key={i} p={[-0.4 + i * 0.1, 0.008, 0.25]} s={[0.05, 0.014, 0.44]} m={R.black} cast={false} />)}
  <RB p={[0, 0.07, -0.005]} s={[1.0, 0.09, 0.02]} m={R.black} cast={false} />
</group>;

/** fire hydrant (US dry-barrel, 0.8 m): barrel, bonnet, operating nut, two hose nozzles + steamer, chains */
export const Hydrant: React.FC<{R: RealMats; p: V3; ry?: number}> = ({R, p, ry = 0}) => {
  const body = useMemo(() => lathe([[0, 0], [0.15, 0], [0.15, 0.06], [0.12, 0.08], [0.115, 0.5], [0.13, 0.52], [0.13, 0.56], [0.11, 0.58], [0.0, 0.58]]), []);
  const bonnet = useMemo(() => lathe([[0, 0], [0.13, 0], [0.13, 0.03], [0.1, 0.1], [0.05, 0.15], [0, 0.155]]), []);
  return <group position={p} rotation={[0, ry, 0]}>
    <mesh geometry={body} material={R.hydrant} castShadow receiveShadow />
    <mesh geometry={bonnet} material={R.hydCap} position={[0, 0.58, 0]} castShadow />
    <Cy p={[0, 0.76, 0]} r={0.025} h={0.05} m={R.hydCap} />
    <mesh geometry={new THREE.CylinderGeometry(0.03, 0.03, 0.04, 5)} material={R.hydCap} position={[0, 0.79, 0]} />
    {/* steamer nozzle forward, hose nozzles left/right */}
    <group position={[0, 0.4, 0.1]} rotation={[Math.PI / 2, 0, 0]}><Cy p={[0, 0.04, 0]} r={0.07} h={0.1} m={R.hydrant} /><Cy p={[0, 0.1, 0]} r={0.065} h={0.04} m={R.hydCap} />
      <mesh geometry={new THREE.CylinderGeometry(0.025, 0.025, 0.035, 5)} material={R.hydCap} position={[0, 0.13, 0]} /></group>
    {[-1, 1].map((s) => <group key={s} position={[s * 0.1, 0.43, 0]} rotation={[0, 0, -s * Math.PI / 2]}><Cy p={[0, 0.03, 0]} r={0.042} h={0.07} m={R.hydrant} /><Cy p={[0, 0.075, 0]} r={0.04} h={0.03} m={R.hydCap} /></group>)}
    <mesh geometry={new THREE.TorusGeometry(0.12, 0.012, 8, 28)} material={R.hydrant} position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]} />
    {Array.from({length: 6}, (_, i) => <Cy key={i} p={[Math.cos(i * 1.05) * 0.135, 0.075, Math.sin(i * 1.05) * 0.135]} r={0.012} h={0.02} m={R.iron} />)}
  </group>; };

/** curbside mailbox: post + arm + rounded-top steel box with a red flag and a house number */
export const Mailbox: React.FC<{R: RealMats; p: V3; ry?: number; num?: string; col?: string}> = ({R, p, ry = 0, num = '27', col = '#1d1f24'}) => {
  const boxGeo = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-0.11, 0); s.lineTo(0.11, 0); s.lineTo(0.11, 0.13); s.absarc(0, 0.13, 0.11, 0, Math.PI, false); s.lineTo(-0.11, 0);
    const g = new THREE.ExtrudeGeometry(s, {depth: 0.48, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2}); g.translate(0, 0, -0.24); return g; }, []);
  const m = useMemo(() => new THREE.MeshStandardMaterial({color: col, roughness: 0.35, metalness: 0.6}), [col]);
  const numM = useMemo(() => { const [c, g] = cv(256, 96); g.fillStyle = '#f3efe2'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#121212'; g.font = 'bold 74px Arial'; g.textAlign = 'center'; g.fillText(num, 128, 76);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({map: t, roughness: 0.6}); }, [num]);
  const post = useMemo(() => new THREE.MeshStandardMaterial({color: '#f1efe8', roughness: 0.7}), []);
  return <group position={p} rotation={[0, ry, 0]}>
    <RB p={[0, 0.5, 0]} s={[0.1, 1.0, 0.1]} m={post} /><RB p={[0, 0.97, 0.12]} s={[0.09, 0.07, 0.46]} m={post} />
    <mesh geometry={boxGeo} material={m} position={[0, 1.01, 0.18]} castShadow receiveShadow />
    <RB p={[0.125, 1.2, 0.15]} s={[0.012, 0.18, 0.05]} m={R.hydrant} /><RB p={[0.125, 1.28, 0.2]} s={[0.012, 0.07, 0.12]} m={R.hydrant} />
    {[-1, 1].map((s) => <mesh key={s} geometry={new THREE.PlaneGeometry(0.2, 0.075)} material={numM} position={[s * 0.118, 1.09, 0.18]} rotation={[0, s * Math.PI / 2, 0]} />)}
  </group>; };

/** cobra-head street light: tapered galvanised pole, curved davit arm, the luminaire with its glowing drop lens */
export const CobraLight: React.FC<{R: RealMats; p: V3; ry?: number; on: boolean; glow?: THREE.SpriteMaterial}> = ({R, p, ry = 0, on, glow}) => {
  const arm = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 6.6, 0], [0, 7.15, 0.25], [0, 7.35, 0.9], [0, 7.4, 1.8]].map((v) => new THREE.Vector3(...(v as V3)))), 40, 0.045, 10), []);
  const head = useMemo(() => { const g = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2); return g; }, []);
  const T = useMemo(() => new THREE.Object3D(), []); T.position.set(0, 0, 2.6);
  return <group position={p} rotation={[0, ry, 0]}>
    <Cy p={[0, 3.3, 0]} r={0.11} r2={0.06} h={6.6} m={R.galv} />
    <Cy p={[0, 0.25, 0]} r={0.16} h={0.5} m={R.galv} /><Cy p={[0, 0.02, 0]} r={0.22} h={0.04} m={R.concrete(0.3, 0.3)} />
    <mesh geometry={arm} material={R.galv} castShadow />
    <group position={[0, 7.38, 2.05]}>
      <mesh geometry={head} material={R.alu} scale={[0.24, 0.16, 0.42]} castShadow />
      <mesh geometry={SPH} material={on ? R.lens : R.lensOff} scale={[0.17, 0.05, 0.3]} position={[0, -0.005, 0.02]} />
      {on && glow && <sprite material={glow} position={[0, -0.15, 0.02]} scale={2.0} />}
    </group>
    {on && <><primitive object={T} /><spotLight position={[0, 7.3, 2.05]} target={T} angle={0.95} penumbra={0.7} color="#ffcf8c" intensity={60} distance={22} decay={1.35} castShadow={false} /></>}
  </group>; };

/** 96-gallon wheelie bin: tapered body, hinged lid, axle + two wheels */
export const Bin: React.FC<{R: RealMats; p: V3; ry?: number; m: THREE.Material}> = ({R, p, ry = 0, m}) => {
  const body = useMemo(() => { const g = new THREE.CylinderGeometry(0.42, 0.36, 1.0, 4, 1, false, Math.PI / 4); g.scale(1, 1, 1.2); return g; }, []);
  return <group position={p} rotation={[0, ry, 0]}>
    <mesh geometry={body} material={m} position={[0, 0.55, 0]} scale={[1, 1, 1]} castShadow receiveShadow />
    <RB p={[0, 1.08, 0.02]} s={[0.62, 0.05, 0.74]} m={m} /><RB p={[0, 1.04, -0.37]} s={[0.6, 0.08, 0.06]} m={m} />
    <Cy p={[0, 0.12, -0.36]} r={0.02} h={0.66} rot={[0, 0, Math.PI / 2]} m={R.galv} />
    {[-0.31, 0.31].map((x) => <group key={x} position={[x, 0.12, -0.36]} rotation={[0, 0, Math.PI / 2]}><Cy p={[0, 0, 0]} r={0.12} h={0.06} m={R.rubber} /><Cy p={[0, 0, 0]} r={0.06} h={0.065} m={R.binGrey} /></group>)}
  </group>; };

/** AC condenser: louvred metal box, top fan grille, line set into the wall, on a pad */
export const ACUnit: React.FC<{R: RealMats; p: V3; ry?: number}> = ({R, p, ry = 0}) => {
  const louvre = useMemo(() => { const [c, g] = cv(256, 256); g.fillStyle = '#c9c6bd'; g.fillRect(0, 0, 256, 256); for (let y = 8; y < 256; y += 8) { g.fillStyle = '#4c4d50'; g.fillRect(10, y, 236, 4); g.fillStyle = '#e8e6e0'; g.fillRect(10, y + 4, 236, 1); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({map: t, roughness: 0.5, metalness: 0.4}); }, []);
  const fan = useMemo(() => { const [c, g] = cv(256, 256); g.fillStyle = '#1a1b1d'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.strokeStyle = '#7a7c80'; g.lineWidth = 3;
    for (let r = 20; r < 124; r += 12) { g.beginPath(); g.arc(128, 128, r, 0, 7); g.stroke(); } for (let a = 0; a < 6.28; a += 0.4) { g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 124, 128 + Math.sin(a) * 124); g.stroke(); }
    const t = new THREE.CanvasTexture(c); return new THREE.MeshStandardMaterial({map: t, roughness: 0.5, metalness: 0.5, transparent: true, alphaTest: 0.1}); }, []);
  return <group position={p} rotation={[0, ry, 0]}>
    <RB p={[0, 0.05, 0]} s={[0.95, 0.1, 0.95]} m={R.concrete(0.3, 0.3)} />
    <mesh material={louvre} position={[0, 0.48, 0]} castShadow receiveShadow><boxGeometry args={[0.76, 0.76, 0.76]} /></mesh>
    <RB p={[0, 0.88, 0]} s={[0.8, 0.04, 0.8]} m={R.acBody} />
    <mesh material={fan} position={[0, 0.905, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.32, 32]} /></mesh>
    {[[-0.38, -0.38], [0.38, -0.38], [-0.38, 0.38], [0.38, 0.38]].map(([x, z], i) => <RB key={i} p={[x, 0.48, z]} s={[0.04, 0.8, 0.04]} m={R.acBody} />)}
    <Cy p={[0.2, 0.55, -0.55]} r={0.022} h={0.4} rot={[Math.PI / 2, 0, 0]} m={R.black} /><Cy p={[0.28, 0.5, -0.55]} r={0.012} h={0.4} rot={[Math.PI / 2, 0, 0]} m={R.galv} />
  </group>; };

/** wall-mount hose reel with a wound green hose */
export const HoseReel: React.FC<{R: RealMats; p: V3; ry?: number}> = ({R, p, ry = 0}) => <group position={p} rotation={[0, ry, 0]}>
  <RB p={[0, 0.7, 0]} s={[0.36, 0.5, 0.04]} m={R.black} />
  {[-0.06, 0.12].map((z) => <mesh key={z} geometry={new THREE.TorusGeometry(0.2, 0.012, 8, 28)} material={R.black} position={[0, 0.65, z + 0.1]} />)}
  {Array.from({length: 5}, (_, i) => <mesh key={i} geometry={new THREE.TorusGeometry(0.15 - i * 0.004, 0.022, 10, 36)} material={R.hoseG} position={[0, 0.65, 0.05 + i * 0.04]} castShadow />)}
  <Cy p={[0.24, 0.65, 0.13]} r={0.012} h={0.12} rot={[0, 0, Math.PI / 2]} m={R.black} />
</group>;

/** K-style gutter along x (length L) + downspouts at the given x, down to a splash block */
const Spout: React.FC<{R: RealMats; x: number; h: number; back: number}> = ({R, x, h, back}) => {
  const g = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, -0.08, 0.07], [0, -0.22, 0.07], [0, -0.42, -back + 0.06], [0, -h + 0.3, -back + 0.06], [0, -h + 0.12, -back + 0.12], [0, -h + 0.08, -back + 0.3]].map((v) => new THREE.Vector3(...(v as V3))), false, 'catmullrom', 0.05), 80, 0.038, 4), [h, back]);
  return <group position={[x, 0, 0]}><mesh geometry={g} material={R.gutter} castShadow />
    <RB p={[0, -h + 0.02, -back + 0.5]} s={[0.26, 0.04, 0.5]} m={R.concrete(0.2, 0.2)} />
    {[-0.9, -h / 2, -h + 0.7].map((y) => <RB key={y} p={[0, y, -back + 0.02]} s={[0.11, 0.025, 0.05]} m={R.gutter} />)}</group>; };
export const Gutter: React.FC<{R: RealMats; p: V3; L: number; ry?: number; spouts: number[]; h: number; back?: number}> = ({R, p, L, ry = 0, spouts, h, back = 0.1}) => {
  const prof = useMemo(() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.12, 0); s.quadraticCurveTo(0.14, 0.02, 0.135, 0.05); s.lineTo(0.15, 0.11); s.lineTo(0.14, 0.11); s.lineTo(0.125, 0.055); s.quadraticCurveTo(0.125, 0.015, 0.11, 0.012); s.lineTo(0.012, 0.012); s.lineTo(0.012, 0.11); s.lineTo(0, 0.11); s.lineTo(0, 0);
    const g = new THREE.ExtrudeGeometry(s, {depth: L, bevelEnabled: false}); g.rotateY(Math.PI / 2); g.translate(-L / 2, 0, 0); return g; }, [L]);
  return <group position={p} rotation={[0, ry, 0]}>
    <mesh geometry={prof} material={R.gutter} rotation={[0, 0, 0]} position={[0, -0.11, 0]} scale={[1, 1, -1]} castShadow />
    {spouts.map((x) => <Spout key={x} R={R} x={x} h={h} back={back} />)}
  </group>; };

/** coach-style wall lantern: black cage, seeded glass, warm candle bulb (lit) */
export const WallLantern: React.FC<{R: RealMats; p: V3; ry?: number; on: boolean; glow?: THREE.SpriteMaterial}> = ({R, p, ry = 0, on, glow}) => <group position={p} rotation={[0, ry, 0]}>
  <RB p={[0, 0, 0]} s={[0.12, 0.3, 0.025]} m={R.black} /><RB p={[0, -0.02, 0.07]} s={[0.04, 0.04, 0.14]} m={R.black} />
  <group position={[0, 0.02, 0.16]}>
    <mesh geometry={new THREE.CylinderGeometry(0.12, 0.09, 0.08, 4, 1, false, Math.PI / 4)} material={R.black} position={[0, 0.2, 0]} castShadow />
    <mesh geometry={new THREE.ConeGeometry(0.05, 0.06, 4, 1, false, Math.PI / 4)} material={R.black} position={[0, 0.27, 0]} />
    <RB p={[0, -0.16, 0]} s={[0.15, 0.03, 0.15]} m={R.black} />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <RB key={i} p={[a * 0.072, 0.0, b * 0.072]} s={[0.012, 0.32, 0.012]} m={R.black} />)}
    <mesh material={R.glass} position={[0, 0, 0]}><boxGeometry args={[0.14, 0.3, 0.14]} /></mesh>
    <mesh geometry={SPH} material={on ? R.bulb : R.lensOff} position={[0, 0.0, 0]} scale={[0.028, 0.05, 0.028]} />
    {on && glow && <sprite material={glow} position={[0, 0, 0.05]} scale={0.75} />}
  </group>
</group>;

/** brick-faced? no: poured concrete stoop with two risers */
export const Stoop: React.FC<{R: RealMats; p: V3; ry?: number; w?: number}> = ({R, p, ry = 0, w = 1.4}) => <group position={p} rotation={[0, ry, 0]}>
  <WB p={[0, 0.17, 0.5]} s={[w, 0.34, 1.0]} m={R.concrete(1, 1)} tile={3} />
  <WB p={[0, 0.085, 1.15]} s={[w, 0.17, 0.3]} m={R.concrete(1, 1)} tile={3} />
</group>;

/** coir door mat */
export const DoorMat: React.FC<{R: RealMats; p: V3; ry?: number}> = ({R, p, ry = 0}) => <RB p={p} s={[0.75, 0.02, 0.45]} r={[0, ry, 0]} m={R.mat} cast={false} />;

/** terracotta pot with a shrub */
export const Pot: React.FC<{R: RealMats; p: V3; s?: number}> = ({R, p, s = 1}) => {
  const g = useMemo(() => lathe([[0, 0], [0.13, 0], [0.18, 0.3], [0.2, 0.31], [0.2, 0.35], [0.17, 0.35], [0.17, 0.31], [0, 0.31]]), []);
  return <group position={p} scale={s}><mesh geometry={g} material={R.pot} castShadow receiveShadow /><BushModel p={[0, 0.28, 0]} s={0.2} kind={0} /></group>; };

// ------------------------------------------------------------------ real 3D bushes (Quaternius CC0 FBX, full geometry, not cards)
type BushSrc = {geo: THREE.BufferGeometry[]; mats: THREE.Material[]};
let BUSH: Promise<BushSrc[]> | null = null;
const PXL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
function loadBushes(): Promise<BushSrc[]> {
  if (BUSH) return BUSH;
  const mgr = new THREE.LoadingManager(); mgr.setURLModifier((u) => (u.endsWith('.fbx') ? u : PXL)); const ld = new FBXLoader(mgr);
  const leaf = new Promise<THREE.Texture>((res) => new THREE.TextureLoader().load(staticFile('trees/Bush_Leaves.png'), (t) => { t.colorSpace = THREE.SRGBColorSpace; res(t); }));
  BUSH = Promise.all([ld.loadAsync(staticFile('trees/Bush.fbx')), ld.loadAsync(staticFile('trees/Bush_Large.fbx')), leaf]).then(([a, b, lt]) => [a, b].map((o) => {
    const leafM = new THREE.MeshStandardMaterial({map: lt, color: '#7da05a', alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.85});
    const stem = new THREE.MeshStandardMaterial({color: '#4a3424', roughness: 0.9});
    const geo: THREE.BufferGeometry[] = [], mats: THREE.Material[] = [];
    o.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(o), sz = box.getSize(new THREE.Vector3()), up = sz.z > sz.y * 1.15;
    o.traverse((c) => { const m = c as THREE.Mesh; if (!m.isMesh) return; const g = m.geometry.clone(); g.applyMatrix4(m.matrixWorld); if (up) g.rotateX(-Math.PI / 2);
      const mm = Array.isArray(m.material) ? m.material : [m.material];
      if (mm.length > 1 && g.groups.length) { mm.forEach((x, gi) => { const sub = g.clone(); sub.clearGroups(); const grp = g.groups.find((q) => q.materialIndex === gi); if (!grp) return; sub.setDrawRange(grp.start, grp.count); geo.push(sub); mats.push(/leaf|leaves|bush/i.test(x.name) ? leafM : stem); }); }
      else { geo.push(g); mats.push(/stem|wood|bark|trunk/i.test(mm[0].name) ? stem : leafM); } });
    // normalise: base at 0, 1 m tall
    const all = new THREE.Box3(); geo.forEach((g) => { g.computeBoundingBox(); all.union(g.boundingBox!); }); const c = all.getCenter(new THREE.Vector3()), h = all.max.y - all.min.y;
    geo.forEach((g) => { g.translate(-c.x, -all.min.y, -c.z); g.scale(1 / h, 1 / h, 1 / h); });
    return {geo, mats}; }));
  return BUSH; }
export const BushModel: React.FC<{p: V3; s: number; kind?: number; ry?: number; tint?: string}> = ({p, s, kind = 0, ry = 0, tint}) => {
  const [src, setSrc] = useState<BushSrc[] | null>(null); const [hd] = useState(() => delayRender('bush'));
  useEffect(() => { loadBushes().then((b) => { setSrc(b); requestAnimationFrame(() => continueRender(hd)); }).catch((e) => { console.error('bush', e); continueRender(hd); }); }, [hd]);
  const mats = useMemo(() => (src && tint ? src[kind % 2].mats.map((m) => { const c = (m as THREE.MeshStandardMaterial).clone(); c.color.multiply(new THREE.Color(tint)); return c; }) : null), [src, kind, tint]);
  if (!src) return null; const b = src[kind % 2];
  return <group position={p} rotation={[0, ry, 0]} scale={s}>{b.geo.map((g, i) => <mesh key={i} geometry={g} material={mats ? mats[i] : b.mats[i]} castShadow receiveShadow />)}</group>; };

/** a mulched bed along x (x0..x1, z0..z1) with a steel edging strip and bushes planted in it */
export const Bed: React.FC<{R: RealMats; x0: number; x1: number; z0: number; z1: number; seed?: number; n?: number; tint?: string}> = ({R, x0, x1, z0, z1, seed = 3, n, tint}) => {
  const m = useMemo(() => R.mulch((x1 - x0), (z1 - z0)), [R, x0, x1, z0, z1]);
  const spots = useMemo(() => { const r = rng(seed), k = n ?? Math.max(2, Math.round((x1 - x0) / 1.1)); return Array.from({length: k}, (_, i) => ({x: x0 + (i + 0.5) * ((x1 - x0) / k) + (r() - 0.5) * 0.3, z: (z0 + z1) / 2 + (r() - 0.5) * (z1 - z0) * 0.3, s: 0.55 + r() * 0.35, kind: r() > 0.6 ? 1 : 0, ry: r() * 6.28})); }, [seed, n, x0, x1, z0, z1]);
  return <group>
    <mesh material={m} position={[(x0 + x1) / 2, 0.025, (z0 + z1) / 2]} rotation={[-Math.PI / 2, 0, 0]} scale={[x1 - x0, z1 - z0, 1]} receiveShadow><planeGeometry /></mesh>
    <RB p={[(x0 + x1) / 2, 0.03, z1]} s={[x1 - x0, 0.06, 0.012]} m={R.black} cast={false} />
    {spots.map((s, i) => <BushModel key={i} p={[s.x, 0.02, s.z]} s={s.s} kind={s.kind} ry={s.ry} tint={tint} />)}
  </group>; };

/** pleated curtain panel hanging from y=0 down to -h (width w), gathered folds; with a rod above when rod=true */
export const Curtain: React.FC<{p: V3; w: number; h: number; col: string; folds?: number; ry?: number}> = ({p, w, h, col, folds = 7, ry = 0}) => {
  const g = useMemo(() => { const geo = new THREE.PlaneGeometry(w, h, folds * 8, 12), a = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), t = (x / w + 0.5) * folds * Math.PI * 2, k = 1 + 0.25 * (0.5 - y / h);
      a.setZ(i, Math.sin(t) * 0.035 * k); a.setY(i, y - h / 2); } geo.computeVertexNormals(); return geo; }, [w, h, folds]);
  const m = useMemo(() => new THREE.MeshStandardMaterial({color: col, roughness: 0.92, side: THREE.DoubleSide}), [col]);
  return <mesh geometry={g} material={m} position={p} rotation={[0, ry, 0]} castShadow receiveShadow />; };
let WP: THREE.MeshStandardMaterial | null = null;
/** warm striped wallpaper with a small floral repeat (tile 0.6 m) */
export const wallpaper = () => { if (WP) return WP; const [c, g] = cv(256, 256); g.fillStyle = '#efd7ae'; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 64) { g.fillStyle = 'rgba(190,140,90,.18)'; g.fillRect(x, 0, 22, 256); }
  for (let y = 16; y < 256; y += 64) for (let x = 43; x < 256; x += 64) { g.fillStyle = 'rgba(170,80,70,.35)'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.26) * 5, y + Math.sin(k * 1.26) * 5, 3.5, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(80,120,70,.35)'; g.fillRect(x - 1, y + 7, 2, 12); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 5); t.anisotropy = 8;
  WP = new THREE.MeshStandardMaterial({map: t, roughness: 0.85}); return WP; };
