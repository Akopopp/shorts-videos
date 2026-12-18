// ENGINE gags: small, readable background gags as 2D camera-facing sprites (ink-outlined canvas textures) plus one 3D swinging lamp.
// Everything is a pure function of the global frame f (30 fps): no state, no Math.random, no Date.
// Kinds: drop (apple / basket falls, bounces, rests), fly (circles a point), mouse (runs, then sits and looks at the camera),
// lamp (hanging lamp, idle sway + decaying swing after a hit), puff (dust cloud + optional sparks), sparkle (twinkling stars),
// tumbleweed (rolls and bounces across the floor), moneyRain (bills thrown up, fluttering down), fallSign (sandwich board topples).
// Use: build GagSpec[] in stage.ts (global frame numbers), render <GagsLayer gags={st.gags} f={f} cam={cam} /> in set.tsx.
import React from 'react';
import * as THREE from 'three';
import type {V3} from '../core/clock';

export type GagSpec =
  /** apples are held at `from` before f0 (apple centre); baskets appear at f0 (`from` = basket bottom). Falls to floorY, bounces,
   *  rolls / slides by `drift` [dx, dz] metres; hidden from f1 on (e.g. when the real prop takes over) */
  | {kind: 'drop'; what: 'apple' | 'basket'; from: V3; f0: number; floorY: number; drift?: [number, number]; f1?: number}
  /** a fly circling the point c at radius r */
  | {kind: 'fly'; c: V3; r: number; seed?: number}
  /** a mouse runs from -> to between frames f0..f1, then sits at `to` looking at the camera */
  | {kind: 'mouse'; from: V3; to: V3; f0: number; f1: number}
  /** hanging lamp: cord from `top` (ceiling point) of length len; after frame f0 it swings with amplitude amp (rad), decaying */
  | {kind: 'lamp'; top: V3; len: number; f0?: number; amp?: number}
  /** dust puff at p starting at f0 (16 frames), size = radius in m; sparks = 4 little sparks flying out */
  | {kind: 'puff'; p: V3; f0: number; size?: number; sparks?: boolean; seed?: number}
  /** `count` twinkling stars inside +-spread around c (always on) */
  | {kind: 'sparkle'; c: V3; spread?: number; count?: number; seed?: number}
  /** tumbleweed (diameter size) rolling from -> to between f0..f1, hidden outside that range */
  | {kind: 'tumbleweed'; from: V3; to: V3; f0: number; f1: number; size?: number}
  /** bills thrown up from hand height (c.y - 1) at f0, fluttering down around c */
  | {kind: 'moneyRain'; c: V3; f0: number; spread?: number; count?: number; seed?: number}
  /** chalk sandwich board standing at p; wobbles, topples at f0 toward screen side dir (+1 right / -1 left), dust puff on landing */
  | {kind: 'fallSign'; p: V3; text: string; sub?: string; f0: number; dir?: 1 | -1};

const FPS = 30;
const TAU = Math.PI * 2;
const INK = '#2b2920';
const NOINK = 3;   // same layer as the characters: sprites carry their own ink
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const cl01 = (x: number) => Math.min(1, Math.max(0, x));

// ---------- textures (drawn once, cached by key) ----------
const TEX = new Map<string, THREE.CanvasTexture>();
function tex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const hit = TEX.get(key); if (hit) return hit;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!; g.lineJoin = 'round'; g.lineCap = 'round';
  draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.name = key;
  TEX.set(key, t); return t;
}
function starPath(g: CanvasRenderingContext2D, cx: number, cy: number, R: number, r: number) {
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 - Math.PI / 2, rr = i % 2 ? r : R, x = cx + rr * Math.cos(a), y = cy + rr * Math.sin(a);
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.closePath();
}
function fitText(g: CanvasRenderingContext2D, s: string, x: number, y: number, maxW: number, px: number) {
  let size = px; g.font = `bold ${size}px sans-serif`;
  while (size > 12 && g.measureText(s).width > maxW) { size -= 2; g.font = `bold ${size}px sans-serif`; }
  g.fillText(s, x, y);
}
const appleTex = () => tex('gag:apple', 128, 128, (g) => {
  g.beginPath(); g.ellipse(64, 72, 44, 40, 0, 0, TAU); g.fillStyle = '#c8432a'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.ellipse(48, 60, 10, 14, -0.5, 0, TAU); g.fillStyle = 'rgba(255,255,255,.45)'; g.fill();
  g.beginPath(); g.moveTo(64, 36); g.quadraticCurveTo(66, 20, 72, 12); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.ellipse(84, 22, 14, 7, -0.4, 0, TAU); g.fillStyle = '#3f9a8c'; g.fill(); g.lineWidth = 4; g.stroke();
});
const basketTex = () => tex('gag:basket', 192, 160, (g) => {
  g.beginPath(); g.ellipse(96, 78, 62, 66, 0, Math.PI, TAU); g.lineWidth = 16; g.strokeStyle = INK; g.stroke(); g.lineWidth = 9; g.strokeStyle = '#b07a3e'; g.stroke();
  const P = () => { g.beginPath(); g.moveTo(22, 76); g.lineTo(170, 76); g.lineTo(150, 150); g.lineTo(42, 150); g.closePath(); };
  P(); g.fillStyle = '#c8924c'; g.fill();
  g.save(); P(); g.clip(); g.strokeStyle = 'rgba(90,50,20,.55)'; g.lineWidth = 4;
  for (let y = 88; y < 150; y += 14) { g.beginPath(); g.moveTo(10, y); g.lineTo(182, y); g.stroke(); }
  for (let x = 20; x < 180; x += 18) { g.beginPath(); g.moveTo(x, 76); g.lineTo(x + (96 - x) * 0.14, 150); g.stroke(); }
  g.restore(); P(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.moveTo(16, 76); g.lineTo(176, 76); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.lineWidth = 6; g.strokeStyle = '#9a6a34'; g.stroke();
});
const flyTex = (k: number) => tex('gag:fly' + k, 64, 48, (g) => {
  const up = k === 0;
  g.lineWidth = 3; g.strokeStyle = INK; g.fillStyle = 'rgba(210,225,235,.85)';
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(32 + s * 12, up ? 12 : 26, 12, 7, s * (up ? -0.6 : 0.3), 0, TAU); g.fill(); g.stroke(); }
  g.fillStyle = INK;
  g.beginPath(); g.ellipse(32, 28, 11, 9, 0, 0, TAU); g.fill();
  g.beginPath(); g.arc(43, 26, 5, 0, TAU); g.fill();
});
const mouseTex = (k: number) => tex('gag:mouse' + k, 160, 96, (g) => {
  g.strokeStyle = INK;
  if (k < 2) {
    g.beginPath(); g.moveTo(40, 62); g.bezierCurveTo(18, 60, 14, 40, 4, 44); g.lineWidth = 5; g.stroke();
    g.beginPath(); g.ellipse(78, 60, 40, 22, 0, 0, TAU); g.fillStyle = '#8d8a92'; g.fill(); g.lineWidth = 6; g.stroke();
    const a = k === 0 ? 1 : -1;
    g.beginPath(); g.moveTo(60, 78); g.lineTo(60 - 8 * a, 90); g.moveTo(96, 78); g.lineTo(96 + 8 * a, 90); g.lineWidth = 5; g.stroke();
    g.beginPath(); g.ellipse(120, 52, 20, 16, 0.2, 0, TAU); g.fillStyle = '#9b98a0'; g.fill(); g.lineWidth = 6; g.stroke();
    g.beginPath(); g.arc(112, 34, 11, 0, TAU); g.fillStyle = '#e8a6a6'; g.fill(); g.lineWidth = 5; g.stroke();
    g.beginPath(); g.arc(128, 48, 3.5, 0, TAU); g.fillStyle = INK; g.fill();
    g.beginPath(); g.arc(140, 56, 4, 0, TAU); g.fillStyle = '#c86a7a'; g.fill();
  } else {
    g.beginPath(); g.moveTo(104, 86); g.bezierCurveTo(130, 92, 142, 74, 150, 80); g.lineWidth = 5; g.stroke();
    g.beginPath(); g.ellipse(80, 62, 28, 28, 0, 0, TAU); g.fillStyle = '#8d8a92'; g.fill(); g.lineWidth = 6; g.stroke();
    for (const s of [-1, 1]) { g.beginPath(); g.arc(80 + s * 20, 16, 11, 0, TAU); g.fillStyle = '#e8a6a6'; g.fill(); g.lineWidth = 5; g.stroke(); }
    g.beginPath(); g.ellipse(80, 32, 22, 18, 0, 0, TAU); g.fillStyle = '#9b98a0'; g.fill(); g.lineWidth = 6; g.stroke();
    for (const s of [-1, 1]) { g.beginPath(); g.arc(80 + s * 8, 30, 3.5, 0, TAU); g.fillStyle = INK; g.fill(); }
    g.beginPath(); g.arc(80, 40, 4, 0, TAU); g.fillStyle = '#c86a7a'; g.fill();
  }
});
const puffTex = () => tex('gag:puff', 128, 128, (g) => {
  const blobs: [number, number, number][] = [[64, 70, 30], [40, 74, 22], [88, 74, 22], [54, 50, 22], [78, 52, 20]];
  g.strokeStyle = INK; g.lineWidth = 5;
  for (const [x, y, r] of blobs) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); }
  g.fillStyle = '#efe0c0';
  for (const [x, y, r] of blobs) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
});
const sparkTex = () => tex('gag:spark', 64, 64, (g) => {
  starPath(g, 32, 32, 28, 9); g.fillStyle = '#f2b234'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
});
const sparkleTex = () => tex('gag:sparkle', 64, 64, (g) => {
  starPath(g, 32, 32, 29, 7); g.fillStyle = '#fffbe8'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#f2b234'; g.stroke();
});
const weedTex = () => tex('gag:weed', 192, 192, (g) => {
  const R = 76;
  for (let i = 0; i < 46; i++) {
    const h1 = hash(i * 3.1 + 1), h2 = hash(i * 5.7 + 2), h3 = hash(i * 7.3 + 3), h4 = hash(i * 9.9 + 4);
    const a0 = h4 * TAU;
    g.beginPath(); g.arc(96 + (h1 - 0.5) * R * 0.5, 96 + (h2 - 0.5) * R * 0.5, R * (0.25 + 0.7 * h3), a0, a0 + 1.6 + h1 * 2);
    g.lineWidth = i % 3 === 0 ? 6 : 4; g.strokeStyle = i % 3 === 0 ? INK : i % 2 ? '#8a5a32' : '#b8894f'; g.stroke();
  }
});
const billTex = () => tex('gag:bill', 128, 64, (g) => {
  g.beginPath(); g.rect(6, 6, 116, 52); g.fillStyle = '#9fc58a'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.ellipse(64, 32, 16, 18, 0, 0, TAU); g.fillStyle = '#c9e2b8'; g.fill(); g.lineWidth = 3; g.stroke();
  g.fillStyle = '#3a6a3a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 26px sans-serif';
  g.fillText('$', 64, 33); g.fillText('1', 20, 21); g.fillText('1', 108, 45);
});
const signTex = (text: string, sub: string) => tex('gag:sign:' + text + '|' + sub, 256, 352, (g) => {
  g.beginPath(); g.moveTo(52, 270); g.lineTo(36, 346); g.moveTo(204, 270); g.lineTo(220, 346);
  g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.lineWidth = 6; g.strokeStyle = '#8a5a32'; g.stroke();
  g.beginPath(); g.rect(14, 14, 228, 262); g.fillStyle = '#2f3b33'; g.fill(); g.lineWidth = 9; g.strokeStyle = '#8a5a32'; g.stroke();
  g.lineWidth = 4; g.strokeStyle = INK; g.strokeRect(9, 9, 238, 272);
  g.fillStyle = '#f4ead6'; g.textAlign = 'center'; g.textBaseline = 'middle';
  fitText(g, text, 128, 104, 200, 64);
  if (sub) fitText(g, sub, 128, 186, 200, 52);
  g.beginPath(); g.moveTo(52, 228); g.lineTo(204, 222); g.lineWidth = 5; g.strokeStyle = '#f2b234'; g.stroke();
});

// ---------- materials ----------
const UNIT = new THREE.PlaneGeometry(1, 1);
const MATS = new Map<string, THREE.MeshBasicMaterial>();
const GAG_TINT = new THREE.Color('#ffffff');
function spriteMat(t: THREE.CanvasTexture, opacity = 1): THREE.MeshBasicMaterial {
  const q = Math.round(cl01(opacity) * 10), k = t.name + '|' + q;
  let m = MATS.get(k);
  if (!m) {
    m = new THREE.MeshBasicMaterial({map: t, transparent: true, opacity: q / 10, alphaTest: 0.02, depthWrite: q === 10, side: THREE.DoubleSide});
    m.color.copy(GAG_TINT); MATS.set(k, m);
  }
  return m;
}
/** optional global light tint for the gag sprites (call next to setCharTint, e.g. darker / bluer at night) */
export function setGagTint(c: THREE.Color) { GAG_TINT.copy(c); MATS.forEach((m) => m.color.copy(c)); }
const CORD = new THREE.CylinderGeometry(0.008, 0.008, 1, 6);
const SHADE = new THREE.ConeGeometry(0.2, 0.16, 20, 1, true);
const BULB = new THREE.SphereGeometry(0.055, 12, 10);
const CORD_MAT = new THREE.MeshBasicMaterial({color: INK});
const SHADE_MAT = new THREE.MeshBasicMaterial({color: '#2f6f73', side: THREE.DoubleSide});
const BULB_MAT = new THREE.MeshBasicMaterial({color: '#fff1c2', toneMapped: false});

// ---------- one camera-facing sprite ----------
type SpriteP = {t: THREE.CanvasTexture; p: V3; cam: THREE.Vector3; w: number; h: number; spin?: number;
  /** 'full' = faces the camera in yaw + pitch (particles), 'yaw' = stays upright (objects standing on the floor) */
  face?: 'yaw' | 'full';
  /** where the anchor p sits on the sprite: 0.5 = centre, 0 = bottom edge */
  base?: number; flip?: boolean; opacity?: number};
const Sprite: React.FC<SpriteP> = ({t, p, cam, w, h, spin = 0, face = 'full', base = 0.5, flip = false, opacity = 1}) => {
  const yaw = Math.atan2(cam.x - p[0], cam.z - p[2]);
  const pitch = face === 'full' ? Math.atan2(cam.y - p[1], Math.hypot(cam.x - p[0], cam.z - p[2])) : 0;
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <group rotation={[-pitch, 0, 0]}>
        <group rotation={[0, 0, spin]}>
          <mesh geometry={UNIT} material={spriteMat(t, opacity)} position={[0, (0.5 - base) * h, 0]} scale={[w * (flip ? -1 : 1), h, 1]} layers={NOINK} />
        </group>
      </group>
    </group>
  );
};
/** camera-right axis (world xz) of a yaw billboard at p: local +x of rotation [0, yaw, 0] */
const rightOf = (p: V3, cam: THREE.Vector3): [number, number] => { const yaw = Math.atan2(cam.x - p[0], cam.z - p[2]); return [Math.cos(yaw), -Math.sin(yaw)]; };

// ---------- gags ----------
type GP<K extends GagSpec['kind']> = {g: Extract<GagSpec, {kind: K}>; f: number; cam: THREE.Vector3};

function Drop({g, f, cam}: GP<'drop'>): React.ReactElement | null {
  if (g.f1 !== undefined && f >= g.f1) return null;
  const apple = g.what === 'apple', r = 0.04, t = (f - g.f0) / FPS;
  if (t < 0) return apple ? <Sprite t={appleTex()} p={g.from} cam={cam} w={2 * r} h={2 * r} /> : null;
  const G = 9.8, bottom0 = apple ? g.from[1] - r : g.from[1], H = Math.max(0, bottom0 - g.floorY), tI = Math.sqrt((2 * H) / G);
  const [dx, dz] = g.drift ?? [0, 0];
  let y: number, k: number, sq = 1;
  if (t < tI) { y = bottom0 - 0.5 * G * t * t; k = 0.1 * (t / Math.max(tI, 1e-3)); }
  else {
    const u = t - tI;
    y = g.floorY + (apple ? 0.09 : 0.03) * Math.exp(-u * 4) * Math.abs(Math.sin(u * 14));
    k = 0.1 + 0.9 * (1 - Math.exp(-u * 2.5));
    if (!apple) sq = 1 - 0.18 * Math.exp(-u * 12) * Math.cos(u * 25);
  }
  const x = g.from[0] + dx * k, z = g.from[2] + dz * k;
  if (apple) {
    const [rx, rz] = rightOf(g.from, cam), side = Math.sign(dx * rx + dz * rz) || 1, rolled = k * Math.hypot(dx, dz);
    return <Sprite t={appleTex()} p={[x, y + r, z]} cam={cam} w={2 * r} h={2 * r} spin={(-side * rolled) / r} />;
  }
  const w = 0.34, h = (w * 160) / 192;
  return <Sprite t={basketTex()} p={[x, y - (10 / 160) * h * sq, z]} cam={cam} w={w / Math.sqrt(sq)} h={h * sq} face="yaw" base={0} />;
}

function Fly({g, f, cam}: GP<'fly'>): React.ReactElement {
  const s = g.seed ?? 0, a = f * 0.32 + s * 1.7;
  const p: V3 = [g.c[0] + g.r * Math.cos(a) + 0.04 * Math.sin(2.7 * a), g.c[1] + 0.06 * Math.sin(1.7 * a + s), g.c[2] + 0.6 * g.r * Math.sin(a) + 0.05 * Math.sin(3.1 * a)];
  const [rx, rz] = rightOf(p, cam), vx = -Math.sin(a), vz = 0.6 * Math.cos(a);
  return <Sprite t={flyTex(f % 2)} p={p} cam={cam} w={0.06} h={0.045} flip={vx * rx + vz * rz < 0} />;
}

function Mouse({g, f, cam}: GP<'mouse'>): React.ReactElement | null {
  if (f < g.f0) return null;
  const u = cl01((f - g.f0) / Math.max(1, g.f1 - g.f0)), running = u < 1;
  const p: V3 = [lerp(g.from[0], g.to[0], u), 0.004 + (running ? 0.012 * Math.abs(Math.sin(f * 1.3)) : 0), lerp(g.from[2], g.to[2], u)];
  const [rx, rz] = rightOf(p, cam), screenDir = (g.to[0] - g.from[0]) * rx + (g.to[2] - g.from[2]) * rz;
  return <Sprite t={mouseTex(running ? Math.floor(f / 2) % 2 : 2)} p={p} cam={cam} w={0.16} h={0.096} face="yaw" base={6 / 96} flip={running && screenDir < 0} />;
}

function Lamp({g, f}: GP<'lamp'>): React.ReactElement {
  const idle = 0.02 * Math.sin(f * 0.07) + 0.01 * Math.sin(f * 0.13 + 1);
  const hit = g.f0 !== undefined && f >= g.f0 ? (g.amp ?? 0.2) * Math.exp(-(f - g.f0) / 40) * Math.sin(((f - g.f0) * TAU) / 34) : 0;
  return (
    <group position={g.top} rotation={[0.6 * idle * Math.cos(f * 0.05), 0, idle + hit]}>
      <mesh geometry={CORD} material={CORD_MAT} position={[0, -g.len / 2, 0]} scale={[1, g.len, 1]} />
      <group position={[0, -g.len, 0]}>
        <mesh geometry={SHADE} material={SHADE_MAT} position={[0, -0.08, 0]} />
        <mesh geometry={BULB} material={BULB_MAT} position={[0, -0.15, 0]} />
      </group>
    </group>
  );
}

function Puff({g, f, cam}: GP<'puff'>): React.ReactElement | null {
  const t = f - g.f0;
  if (t < 0 || t > 16) return null;
  const e = 1 - Math.pow(1 - t / 16, 3), size = (g.size ?? 0.1) * (0.7 + 1.6 * e), s = g.seed ?? 0;
  const out: React.ReactElement[] = [<Sprite key="puff" t={puffTex()} p={[g.p[0], g.p[1] + 0.05 * e, g.p[2]]} cam={cam} w={2 * size} h={2 * size} opacity={1 - Math.pow(t / 16, 1.5)} />];
  if (g.sparks && t <= 9) {
    const ts = t / FPS;
    for (let i = 0; i < 4; i++) {
      const a = (s + i) * 2.39996 + hash(s * 3.7 + i) * 0.8, v = 1.2 + 0.6 * hash(s * 5.1 + i), vy = 1.1 + 0.8 * hash(s * 7.9 + i);
      const p: V3 = [g.p[0] + Math.cos(a) * v * ts, g.p[1] + vy * ts - 4.9 * ts * ts, g.p[2] + Math.sin(a) * v * ts];
      const sz = 0.035 * (1 - t / 10);
      out.push(<Sprite key={'spark' + i} t={sparkTex()} p={p} cam={cam} w={sz} h={sz} spin={t * 0.4 + i} />);
    }
  }
  return <>{out}</>;
}

function Sparkle({g, f, cam}: GP<'sparkle'>): React.ReactElement {
  const n = g.count ?? 4, sp = g.spread ?? 0.3, sd = g.seed ?? 0, out: React.ReactElement[] = [];
  for (let i = 0; i < n; i++) {
    const ph = hash(sd * 13.1 + i * 7.7) * TAU, q = f * 0.22 + ph, cyc = Math.floor(q / Math.PI), tw = Math.max(0, Math.sin(q));
    const sz = 0.075 * tw * tw;
    if (sz < 0.006) continue;
    const p: V3 = [
      g.c[0] + (hash(cyc * 3.3 + i + sd) - 0.5) * 2 * sp,
      g.c[1] + (hash(cyc * 5.9 + i + sd) - 0.5) * 1.4 * sp,
      g.c[2] + (hash(cyc * 8.1 + i + sd) - 0.5) * 2 * sp,
    ];
    out.push(<Sprite key={i} t={sparkleTex()} p={p} cam={cam} w={sz} h={sz} spin={f * 0.05 + ph} />);
  }
  return <>{out}</>;
}

function Tumbleweed({g, f, cam}: GP<'tumbleweed'>): React.ReactElement | null {
  if (f < g.f0 || f > g.f1) return null;
  const u = (f - g.f0) / Math.max(1, g.f1 - g.f0), D = g.size ?? 0.32, R = D / 2;
  const len = Math.hypot(g.to[0] - g.from[0], g.to[2] - g.from[2]), dist = u * len;
  const p: V3 = [lerp(g.from[0], g.to[0], u), R + 0.1 * Math.abs(Math.sin(dist * 2.4)), lerp(g.from[2], g.to[2], u)];
  const [rx, rz] = rightOf(p, cam), side = Math.sign((g.to[0] - g.from[0]) * rx + (g.to[2] - g.from[2]) * rz) || 1;
  return <Sprite t={weedTex()} p={p} cam={cam} w={D} h={D} face="yaw" spin={(-side * dist) / R} />;
}

function MoneyRain({g, f, cam}: GP<'moneyRain'>): React.ReactElement | null {
  const t0 = (f - g.f0) / FPS;
  if (t0 < 0) return null;
  const n = g.count ?? 16, sp = g.spread ?? 0.8, sd = g.seed ?? 0, out: React.ReactElement[] = [], y0 = g.c[1] - 1.0;
  for (let i = 0; i < n; i++) {
    const t = t0 - (i * 0.6) / FPS;
    if (t < 0) continue;
    const h1 = hash(sd * 3.3 + i * 1.7), h2 = hash(sd * 4.1 + i * 2.9), h3 = hash(sd * 6.7 + i * 3.1), h4 = hash(sd * 8.3 + i * 4.3);
    const vy0 = 2.2 + 1.4 * h1, vx = (h2 - 0.5) * sp * 1.2, vz = (h3 - 0.5) * sp * 1.2, tA = vy0 / 9.8, yA = y0 + (vy0 * vy0) / (2 * 9.8);
    let p: V3, spin: number;
    if (t < tA) { p = [g.c[0] + vx * t, y0 + vy0 * t - 4.9 * t * t, g.c[2] + vz * t]; spin = (h4 - 0.5) * 6 * t; }
    else {
      const u = t - tA, sway = 0.12 * Math.sin(u * 5 + h4 * TAU);
      p = [g.c[0] + vx * tA + sway, Math.max(0.03, yA - 0.75 * u), g.c[2] + vz * tA + 0.5 * sway];
      spin = (h4 - 0.5) * 6 * tA + 0.6 * Math.sin(u * 5 + h4 * TAU);
    }
    out.push(<Sprite key={i} t={billTex()} p={p} cam={cam} w={0.13} h={0.065} spin={spin} />);
  }
  return <>{out}</>;
}

function FallSign({g, f, cam}: GP<'fallSign'>): React.ReactElement {
  const w = 0.62, h = (w * 352) / 256, dir = g.dir ?? 1, t = f - g.f0;
  let th = 0;
  if (t < 0) th = t > -8 ? 0.04 * Math.sin(t * 1.6) * (1 + t / 8) : 0;
  else if (t < 12) th = (Math.PI / 2) * (t / 12) * (t / 12);
  else th = Math.PI / 2 - 0.12 * Math.exp(-(t - 12) / 5) * Math.abs(Math.sin((t - 12) * 0.9));
  const yaw = Math.atan2(cam.x - g.p[0], cam.z - g.p[2]), [rx, rz] = rightOf(g.p, cam), land = dir * (w / 2 + h * 0.5);
  return (
    <>
      <group position={g.p} rotation={[0, yaw, 0]}>
        <group position={[(dir * w) / 2, 0, 0]} rotation={[0, 0, -dir * th]}>
          <mesh geometry={UNIT} material={spriteMat(signTex(g.text, g.sub ?? ''))} position={[(-dir * w) / 2, h / 2, 0]} scale={[w, h, 1]} layers={NOINK} />
        </group>
      </group>
      <Puff g={{kind: 'puff', p: [g.p[0] + rx * land, 0.08, g.p[2] + rz * land], f0: g.f0 + 12, size: 0.14, seed: 31}} f={f} cam={cam} />
    </>
  );
}

const Gag: React.FC<{g: GagSpec; f: number; cam: THREE.Vector3}> = ({g, f, cam}) => {
  switch (g.kind) {
    case 'drop': return <Drop g={g} f={f} cam={cam} />;
    case 'fly': return <Fly g={g} f={f} cam={cam} />;
    case 'mouse': return <Mouse g={g} f={f} cam={cam} />;
    case 'lamp': return <Lamp g={g} f={f} cam={cam} />;
    case 'puff': return <Puff g={g} f={f} cam={cam} />;
    case 'sparkle': return <Sparkle g={g} f={f} cam={cam} />;
    case 'tumbleweed': return <Tumbleweed g={g} f={f} cam={cam} />;
    case 'moneyRain': return <MoneyRain g={g} f={f} cam={cam} />;
    case 'fallSign': return <FallSign g={g} f={f} cam={cam} />;
  }
};

/** render every gag of the current frame (put it inside SetBefore; sprites billboard toward `cam`) */
export const GagsLayer: React.FC<{gags: GagSpec[]; f: number; cam: THREE.Vector3}> = ({gags, f, cam}) => (
  <>
    {gags.map((g, i) => (
      <Gag key={g.kind + i} g={g} f={f} cam={cam} />
    ))}
  </>
);
