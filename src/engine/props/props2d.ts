// ENGINE props/props2d: 2D cut-out card painters (Canvas2D, dark ink #241726, flat toon fills)
// + deterministic pendulum swing helper for carried/held props.
import * as THREE from 'three';
import {cl} from '../core/clock';
import type {CarryPropSpec, Prop2DKind} from './types';

const INK = '#241726';

export type Prop2DCard = {
  tex: THREE.CanvasTexture;
  /** world width and height of the card in metres at scale=1 */
  w: number;
  h: number;
  /** normalized pivot offset from card centre in metres [x, y] so grip sits at origin */
  pivot: [number, number];
};

const CACHE: Record<string, Prop2DCard> = {};

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) return null;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  return [c, g];
}

function finalize(c: HTMLCanvasElement, w: number, h: number, pivot: [number, number]): Prop2DCard {
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return {tex, w, h, pivot};
}

function drawRoundedRect(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.lineTo(x + w - r, y);
  g.quadraticCurveTo(x + w, y, x + w, y + r);
  g.lineTo(x + w, y + h - r);
  g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  g.lineTo(x + r, y + h);
  g.quadraticCurveTo(x, y + h, x, y + h - r);
  g.lineTo(x, y + r);
  g.quadraticCurveTo(x, y, x + r, y);
  g.closePath();
}

function paintFoldingChair(color: string, accent: string): Prop2DCard | null {
  const res = makeCanvas(256, 384);
  if (!res) return null;
  const [c, g] = res;
  g.strokeStyle = INK;
  g.lineWidth = 10;

  // Back frame + legs (folded wooden chair profile)
  const drawBar = (x1: number, y1: number, x2: number, y2: number, w: number, fill: string) => {
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const len = Math.hypot(x2 - x1, y2 - y1);
    g.save();
    g.translate(x1, y1);
    g.rotate(ang);
    drawRoundedRect(g, 0, -w / 2, len, w, 6);
    g.fillStyle = fill;
    g.fill();
    g.stroke();
    g.restore();
  };

  drawBar(58, 36, 170, 356, 22, accent);
  drawBar(194, 48, 82, 356, 22, color);

  // Wooden backrest slats
  for (const y of [66, 110, 154]) {
    drawRoundedRect(g, 62, y, 132, 26, 7);
    g.fillStyle = color;
    g.fill();
    g.stroke();
  }

  // Folded seat slab
  drawRoundedRect(g, 74, 198, 114, 34, 8);
  g.fillStyle = accent;
  g.fill();
  g.stroke();

  // Metal pivot rivets
  for (const [rx, ry] of [
    [126, 200],
    [102, 275],
    [152, 275],
  ]) {
    g.beginPath();
    g.arc(rx, ry, 8, 0, Math.PI * 2);
    g.fillStyle = '#c8cfd6';
    g.fill();
    g.stroke();
  }

  return finalize(c, 0.42, 0.64, [0, -0.06]);
}

function paintHammer(color: string, accent: string): Prop2DCard | null {
  const res = makeCanvas(256, 256);
  if (!res) return null;
  const [c, g] = res;
  g.strokeStyle = INK;
  g.lineWidth = 9;

  // Wooden handle
  drawRoundedRect(g, 112, 82, 32, 152, 12);
  g.fillStyle = color;
  g.fill();
  g.stroke();

  // Steel head + claw
  g.beginPath();
  g.moveTo(48, 56);
  g.lineTo(176, 56);
  g.quadraticCurveTo(212, 60, 224, 96);
  g.lineTo(202, 102);
  g.quadraticCurveTo(184, 84, 162, 88);
  g.lineTo(48, 88);
  g.closePath();
  g.fillStyle = accent;
  g.fill();
  g.stroke();

  // Striking face highlight
  drawRoundedRect(g, 42, 50, 24, 44, 6);
  g.fillStyle = '#d4dce2';
  g.fill();
  g.stroke();

  return finalize(c, 0.34, 0.34, [0, 0.09]);
}

function paintCane(color: string): Prop2DCard | null {
  const res = makeCanvas(192, 512);
  if (!res) return null;
  const [c, g] = res;

  // Thick dark ink silhouette
  g.beginPath();
  g.moveTo(96, 480);
  g.lineTo(96, 98);
  g.arc(132, 98, 36, Math.PI, 0, false);
  g.strokeStyle = INK;
  g.lineWidth = 30;
  g.stroke();

  // Warm wood core
  g.strokeStyle = color;
  g.lineWidth = 14;
  g.stroke();

  // Rubber ferrule tip
  drawRoundedRect(g, 82, 462, 28, 34, 6);
  g.fillStyle = '#2a2430';
  g.fill();
  g.lineWidth = 6;
  g.strokeStyle = INK;
  g.stroke();

  return finalize(c, 0.28, 0.78, [-0.03, -0.28]);
}

function paintCratesStack(count: number, color: string, accent: string): Prop2DCard | null {
  const n = cl(Math.round(count), 1, 5);
  const res = makeCanvas(256, 384);
  if (!res) return null;
  const [c, g] = res;
  g.strokeStyle = INK;
  g.lineWidth = 8;

  const ch = 76;
  const cw = 188;
  const x0 = (256 - cw) / 2;
  for (let i = 0; i < n; i++) {
    const y0 = 362 - (i + 1) * (ch - 4);
    const shift = ((i % 2) * 2 - 1) * 5;
    drawRoundedRect(g, x0 + shift, y0, cw, ch, 6);
    g.fillStyle = i % 2 === 0 ? color : accent;
    g.fill();
    g.stroke();

    // Horizontal wood slats
    g.beginPath();
    g.moveTo(x0 + shift + 8, y0 + ch * 0.36);
    g.lineTo(x0 + shift + cw - 8, y0 + ch * 0.36);
    g.moveTo(x0 + shift + 8, y0 + ch * 0.68);
    g.lineTo(x0 + shift + cw - 8, y0 + ch * 0.68);
    g.stroke();

    // Corner uprights
    g.fillStyle = accent;
    g.fillRect(x0 + shift + 8, y0 + 6, 14, ch - 12);
    g.strokeRect(x0 + shift + 8, y0 + 6, 14, ch - 12);
    g.fillRect(x0 + shift + cw - 22, y0 + 6, 14, ch - 12);
    g.strokeRect(x0 + shift + cw - 22, y0 + 6, 14, ch - 12);
  }

  return finalize(c, 0.46, 0.68, [0, 0.22]);
}

function paintCashStack(count: number, color: string, accent: string): Prop2DCard | null {
  const n = cl(Math.round(count), 1, 6);
  const res = makeCanvas(256, 192);
  if (!res) return null;
  const [c, g] = res;
  g.strokeStyle = INK;
  g.lineWidth = 8;

  for (let i = 0; i < n; i++) {
    const y = 128 - i * 14;
    drawRoundedRect(g, 28, y, 200, 44, 6);
    g.fillStyle = i === n - 1 ? color : '#558b52';
    g.fill();
    g.stroke();
  }

  // Paper money band
  const topY = 128 - (n - 1) * 14;
  drawRoundedRect(g, 108, topY - 2, 40, 48 + (n - 1) * 14, 4);
  g.fillStyle = accent;
  g.fill();
  g.stroke();

  // Dollar emblem
  g.fillStyle = INK;
  g.font = 'bold 30px sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('$', 128, topY + 22);

  return finalize(c, 0.24, 0.18, [0, 0.02]);
}

export function getProp2DCard(spec: CarryPropSpec): Prop2DCard | null {
  const color =
    spec.color ??
    (spec.kind === 'cashStack'
      ? '#6da962'
      : spec.kind === 'cane'
        ? '#7a4424'
        : '#a86f3e');
  const accent =
    spec.accent ??
    (spec.kind === 'hammer'
      ? '#7c8a96'
      : spec.kind === 'cashStack'
        ? '#f2d06b'
        : '#7a4424');
  const count = spec.count ?? 3;
  const key = `${spec.kind}|${color}|${accent}|${count}`;
  if (CACHE[key]) return CACHE[key];

  let card: Prop2DCard | null = null;
  const kind: Prop2DKind = spec.kind;
  if (kind === 'foldingChair') card = paintFoldingChair(color, accent);
  else if (kind === 'hammer') card = paintHammer(color, accent);
  else if (kind === 'cane') card = paintCane(color);
  else if (kind === 'cratesStack') card = paintCratesStack(count, color, accent);
  else if (kind === 'cashStack') card = paintCashStack(count, color, accent);

  if (card) CACHE[key] = card;
  return card;
}

/** Deterministic rubber-hose pendulum swing (radians) for a carried 2D prop */
export function carrySwing(f: number, speedPerFrame: number, spec: CarryPropSpec): number {
  const amp = spec.swingAmp ?? (spec.attach.startsWith('underArm') ? 0.14 : 0.2);
  const phase = spec.swingPhase ?? 0;
  // Idle micro-life + walk-driven pendulum + inertial lag behind motion
  const walkGain = cl(speedPerFrame * 26, 0, 1.4);
  const idleSway = Math.sin(f * 0.11 + phase) * 0.03;
  const walkSwing = Math.sin(f * 0.34 + phase) * amp * walkGain;
  const drag = cl(-speedPerFrame * 4.5, -0.25, 0.25);
  return (spec.rot ?? 0) + idleSway + walkSwing + drag;
}

