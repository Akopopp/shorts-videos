// PATH: code/src/engine/props/heldArctic.tsx   (REPLACES the file - v4 part F)
// ARCTIC 2D held props: rifle, magnifier, shovel - painted ink cards at the character's hand (rig charPts3d), tinted with the
// character light. v4: hand 'both' = TWO-HANDED hold: the grip (stock / trigger) sits in the right hand and the card is rotated so the
// barrel passes through the left hand (mirrored when the left hand is on the other side) - the rifle is held across the body like the
// RC sheriff's shotgun, never floating.
import React from 'react';
import * as THREE from 'three';
import * as RIG from '../chars/rig';
import type {PersonP} from '../chars/rig';
import type {ArcticHeldSpec, ArcticHeldKind} from './types';

const INK = '#241726';
const TEX = new Map<string, THREE.CanvasTexture>();
function tex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const hit = TEX.get(key); if (hit) return hit;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!; g.lineJoin = 'round'; g.lineCap = 'round'; draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; TEX.set(key, t); return t;
}
const outline = (g: CanvasRenderingContext2D, fill: string, w = 7) => { g.fillStyle = fill; g.fill(); g.lineWidth = w; g.strokeStyle = INK; g.stroke(); };
const CARD: Record<ArcticHeldKind, {w: number; h: number; grip: [number, number]}> = {
  rifle: {w: 1.15, h: 0.29, grip: [0.38, 0.62]}, magnifier: {w: 0.32, h: 0.56, grip: [0.5, 0.86]}, shovel: {w: 0.36, h: 1.25, grip: [0.5, 0.42]},
};
const texFor = (k: ArcticHeldKind) => {
  if (k === 'rifle') return tex('held:rifle', 1024, 256, (g) => {
    g.beginPath(); g.moveTo(20, 150); g.lineTo(330, 120); g.lineTo(420, 120); g.lineTo(470, 180); g.lineTo(380, 200); g.lineTo(330, 165); g.lineTo(40, 205); g.closePath(); outline(g, '#8a5530');
    g.beginPath(); g.rect(400, 104, 600, 26); outline(g, '#3a3e48');
    g.beginPath(); g.rect(470, 130, 330, 22); outline(g, '#8a5530');
    g.beginPath(); g.roundRect(500, 62, 230, 34, 14); outline(g, '#2a2e36'); g.beginPath(); g.rect(560, 92, 16, 14); g.rect(660, 92, 16, 14); outline(g, '#2a2e36', 5);
    g.beginPath(); g.moveTo(80, 200); g.quadraticCurveTo(400, 260, 760, 154); g.lineWidth = 9; g.strokeStyle = '#5a3a24'; g.stroke();
    g.beginPath(); g.arc(410, 175, 22, 0.2, Math.PI); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(410, 108, 580, 6);
  });
  if (k === 'magnifier') return tex('held:mag', 256, 448, (g) => {
    g.beginPath(); g.roundRect(108, 250, 40, 180, 16); outline(g, '#7a4a2a'); g.beginPath(); g.rect(102, 232, 52, 30); outline(g, '#c8a040');
    g.beginPath(); g.arc(128, 128, 104, 0, 7); outline(g, '#c8a040', 8); g.beginPath(); g.arc(128, 128, 82, 0, 7); g.fillStyle = 'rgba(190,226,248,.85)'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.arc(104, 100, 34, 3.4, 4.6); g.lineWidth = 10; g.strokeStyle = 'rgba(255,255,255,.9)'; g.stroke();
  });
  return tex('held:shovel', 256, 896, (g) => {
    g.beginPath(); g.roundRect(108, 10, 40, 60, 12); outline(g, '#2a2e36'); g.beginPath(); g.rect(116, 60, 24, 560); outline(g, '#a8743a');
    g.beginPath(); g.moveTo(40, 600); g.lineTo(216, 600); g.lineTo(226, 860); g.quadraticCurveTo(128, 890, 30, 860); g.closePath(); outline(g, '#2f6fa8');
    g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(60, 620, 16, 220);
    g.beginPath(); g.ellipse(128, 880, 96, 14, 0, 0, 7); g.fillStyle = '#f4f6fb'; g.fill();
  });
};
const UNIT = new THREE.PlaneGeometry(1, 1), MATS = new Map<string, THREE.MeshBasicMaterial>(), TINT = new THREE.Color('#ffffff');
const matFor = (k: ArcticHeldKind) => { let m = MATS.get(k); if (!m) { m = new THREE.MeshBasicMaterial({map: texFor(k), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide}); m.color.copy(TINT); MATS.set(k, m); } return m; };
export function setHeldTint(c: THREE.Color) { TINT.copy(c); MATS.forEach((m) => m.color.copy(c)); }

type Pts = {handL: THREE.Vector3; handR: THREE.Vector3};
const handsOf = (c: PersonP, f: number, cam: THREE.Vector3, vel?: THREE.Vector3 | null): Pts => {
  const fn = (RIG as any).charPts3d as undefined | ((c: PersonP, f: number, cam: THREE.Vector3, vel?: THREE.Vector3 | null) => Pts);
  if (fn) return fn(c, f, cam, vel);
  const yaw = Math.atan2(cam.x - c.p[0], cam.z - c.p[2]), r = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), b = new THREE.Vector3(c.p[0], c.p[1] + 0.85, c.p[2]);
  return {handL: b.clone().addScaledVector(r, -0.25), handR: b.clone().addScaledVector(r, 0.25)};
};
export const ArcticHeldLayer: React.FC<{people: PersonP[]; held?: ArcticHeldSpec[]; f: number; cam: THREE.Vector3; vel?: (THREE.Vector3 | null)[]}> = ({people, held, f, cam, vel}) => {
  if (!held || !held.length) return null;
  return <>{held.map((h, i) => {
    if (h.frames && (f < h.frames[0] || f > h.frames[1])) return null;
    const pi = h.personIndex ?? people.findIndex((p) => p.who === h.who); if (pi < 0 || !people[pi]) return null;
    const c = people[pi], pts = handsOf(c, f, cam, vel?.[pi]), C = CARD[h.kind], s = h.scale ?? 1, w = C.w * s, hh = C.h * s, off = h.offset ?? [0, 0];
    let hand = h.hand === 'L' ? pts.handL : pts.handR, rot: number, mir = false;
    if (h.hand === 'both') {
      const y0 = Math.atan2(cam.x - pts.handR.x, cam.z - pts.handR.z), rx = Math.cos(y0), rz = -Math.sin(y0);
      const dx = (pts.handL.x - pts.handR.x) * rx + (pts.handL.z - pts.handR.z) * rz, dy = pts.handL.y - pts.handR.y, a = Math.atan2(dy, dx);
      mir = Math.abs(a) > Math.PI / 2; rot = (mir ? a - Math.PI : a) + 0.015 * Math.sin(f * 0.12 + i); hand = pts.handR;
    } else rot = (h.rot ?? (h.kind === 'rifle' ? 0.35 : 0)) + 0.03 * Math.sin(f * 0.12 + i);
    const yaw = Math.atan2(cam.x - hand.x, cam.z - hand.z), sx = mir ? -1 : 1, gx = (0.5 - C.grip[0]) * w * sx, gy = (C.grip[1] - 0.5) * hh;
    return <group key={i} position={[hand.x, hand.y, hand.z]} rotation={[0, yaw, 0]}>
      <group position={[off[0], off[1], 0.02]} rotation={[0, 0, rot]}>
        <mesh geometry={UNIT} material={matFor(h.kind)} position={[gx, gy, 0]} scale={[w * sx, hh, 1]} layers={3} />
      </group>
    </group>;
  })}</>;
};

