// 04_money set: grocery + downtown kits, plus the story props (bill, wallet, loaf, watches, trade board, sparkles).
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useMats, Set, type Mats} from '../../engine/kits/grocery/store';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {Car} from '../../engine/kits/downtown/street';
import {charPts} from '../../engine/camera/camera';
import type {Stage} from './stage';
import {BEAT as B, at} from './timeline';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'money/voice.wav', bed: 'money/bed.wav'};
export const useSetData = () => useMats();
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({d, f, st, tod}) => (<>
  <Set m={d} f={f} /><Town tod={tod} /><StreetClock hours={st.clock} />
  {st.cars.map((c, i) => <Car key={i} c={c} />)}
</>);

// ---------- prop textures (painted 2D, same ink style as the kit) ----------
const INK = '#241726';
function tex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!; draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const TX = (() => {
  if (typeof document === 'undefined') return null;
  return {
    bill: tex(512, 240, (g) => { rr(g, 10, 10, 492, 220, 18); g.fillStyle = '#9fcf8e'; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
      rr(g, 40, 38, 432, 164, 10); g.lineWidth = 5; g.strokeStyle = '#3f7a4a'; g.stroke(); g.beginPath(); g.ellipse(256, 120, 60, 70, 0, 0, 7); g.fillStyle = '#c9e7bd'; g.fill(); g.stroke();
      g.fillStyle = '#2f5e3a'; g.font = '900 64px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 256, 122); g.font = '900 52px sans-serif'; g.fillText('1', 80, 80); g.fillText('1', 432, 168); }),
    wallet: tex(384, 256, (g) => { rr(g, 12, 12, 360, 232, 26); g.fillStyle = '#8a4f2a'; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.moveTo(192, 20); g.lineTo(192, 236); g.lineWidth = 8; g.stroke(); rr(g, 40, 70, 120, 120, 12); g.fillStyle = '#5a2f18'; g.fill();
      rr(g, 224, 70, 120, 120, 12); g.fill(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 4; g.setLineDash([10, 10]); rr(g, 30, 30, 324, 196, 18); g.stroke(); }),
    board: tex(512, 384, (g) => { rr(g, 8, 8, 496, 368, 20); g.fillStyle = '#7a4a2a'; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke(); rr(g, 34, 34, 444, 316, 10); g.fillStyle = '#2d3a34'; g.fill();
      g.fillStyle = '#f4ead6'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 76px sans-serif'; g.fillText('1 WATCH', 256, 120); g.font = '900 54px sans-serif'; g.fillText('=', 256, 190);
      g.fillStyle = '#f2b234'; g.font = '900 76px sans-serif'; g.fillText('6 EGGS', 256, 262); g.fillStyle = '#e0352b'; g.font = '700 30px sans-serif'; g.fillText('NO CASH', 256, 322); }),
    watch: tex(256, 256, (g) => { g.beginPath(); g.arc(128, 128, 110, 0, 7); g.fillStyle = '#e8b83a'; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(128, 128, 80, 0, 7); g.fillStyle = '#fbf3e0'; g.fill(); g.lineWidth = 6; g.stroke();
      g.lineWidth = 7; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 72); g.moveTo(128, 128); g.lineTo(166, 140); g.stroke(); rr(g, 110, 0, 36, 26, 6); g.fillStyle = '#e8b83a'; g.fill(); g.lineWidth = 6; g.stroke(); }),
    loaf: tex(384, 224, (g) => { g.beginPath(); g.ellipse(192, 120, 175, 92, 0, 0, 7); g.fillStyle = '#c98a43'; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
      g.save(); g.clip(); g.beginPath(); g.ellipse(170, 95, 150, 60, 0, 0, 7); g.fillStyle = '#e2a95c'; g.fill(); g.restore();
      g.lineWidth = 8; for (const x of [110, 170, 230, 290]) { g.beginPath(); g.moveTo(x - 20, 70); g.quadraticCurveTo(x, 110, x + 14, 150); g.strokeStyle = '#8a5424'; g.stroke(); } }),
    spark: tex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,230,1)'); gr.addColorStop(0.25, 'rgba(255,240,170,.8)'); gr.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 5; g.beginPath(); g.moveTo(64, 8); g.lineTo(64, 120); g.moveTo(8, 64); g.lineTo(120, 64); g.stroke(); }),
  };
})();
const mats = new Map<string, THREE.MeshBasicMaterial>();
const mat = (k: string, add = false) => { let m = mats.get(k); if (!m && TX) { m = new THREE.MeshBasicMaterial({map: (TX as any)[k], transparent: true, side: THREE.DoubleSide, depthWrite: !add, toneMapped: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending}); mats.set(k, m); } return m!; };
const plane = new THREE.PlaneGeometry(1, 1);

/** a flat painted prop that always faces the camera (billboard), like the 2D characters */
const Card: React.FC<{k: string; p: THREE.Vector3 | [number, number, number]; w: number; h: number; cam: THREE.Vector3; rot?: number; op?: number; add?: boolean}> = ({k, p, w, h, cam, rot = 0, op = 1, add}) => {
  const v = Array.isArray(p) ? new THREE.Vector3(...p) : p, m = mat(k, add);
  if (!m) return null; m.opacity = op;
  const yaw = Math.atan2(cam.x - v.x, cam.z - v.z);
  return <mesh geometry={plane} material={m} position={v} rotation={[0, yaw, rot]} scale={[w, h, 1]} renderOrder={add ? 10 : 2} />;
};
const sm = (x: number) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const pop = (t: number, t0: number) => { const u = Math.max(0, Math.min(1, (t - t0) / 0.25)); return u <= 0 ? 0 : 1 + 0.25 * Math.sin(u * Math.PI) * (1 - u) + (u < 1 ? (u - 1) * 0.2 : 0); };
/** sparkle burst: 6 stars flying out from p */
const Burst: React.FC<{p: THREE.Vector3; t: number; cam: THREE.Vector3; size?: number}> = ({p, t, cam, size = 0.5}) => {
  if (t < 0 || t > 0.8) return null;
  const a = 1 - t / 0.8;
  return <>{[0, 1, 2, 3, 4, 5].map((i) => { const ang = i * 1.047 + 0.3, r = 0.08 + t * 0.55; return <Card key={i} k="spark" add cam={cam} p={new THREE.Vector3(p.x + Math.cos(ang) * r, p.y + Math.sin(ang) * r * 0.9, p.z)} w={size * (0.4 + a * 0.6)} h={size * (0.4 + a * 0.6)} op={a} />; })}
    <Card k="spark" add cam={cam} p={p} w={size * 1.6 * a} h={size * 1.6 * a} op={a} /></>;
};

export const SetAfter: React.FC<P> = ({f, st, cam, vel}) => {
  const t = f / 30;
  const hand = (who: string, side: 'R' | 'L' = 'R') => { const i = st.people.findIndex((q) => q.who === who); if (i < 0) return null; const c = charPts(st.people[i], f, cam, vel[i]); return (side === 'R' ? c.handR : c.handL).clone(); };
  const out: React.ReactNode[] = [];
  // 1) the dollar bill in the grocer's hand -> vanishes on "vanished"
  const tv = at('vanished...') + 0.15;
  if (t < tv + 0.05) { const h = hand('heroA'); if (h) out.push(<Card key="bill" k="bill" cam={cam} p={h.add(new THREE.Vector3(0, 0.08, 0.05))} w={0.34} h={0.16} rot={0.15} op={t < tv - 0.15 ? 1 : 1 - sm((t - tv + 0.15) / 0.2)} />); }
  { const h = hand('heroA'); if (h && t > tv - 0.2 && t < tv + 0.9) out.push(<Burst key="b1" p={h.add(new THREE.Vector3(0, 0.08, 0.06))} t={t - tv + 0.1} cam={cam} />); }
  // 2) empty wallet
  if (t > at('Wallets:') - 0.1 && t < B.banker) { const h = hand('woman'); if (h) out.push(<Card key="wal" k="wallet" cam={cam} p={h.add(new THREE.Vector3(0.02, 0.07, 0.05))} w={0.27 * pop(t, at('Wallets:') - 0.1)} h={0.18 * pop(t, at('Wallets:') - 0.1)} />); }
  if (t > B.banker) {
    // 3) loaf on the counter -> into the banker's hand at "promise"
    const tp = at('promise...') + 0.2;
    if (t < tp) out.push(<Card key="loaf" k="loaf" cam={cam} p={[-2.65, 1.13, 1.55]} w={0.36} h={0.21} />);
    else { const h = hand('heroB'); if (h) out.push(<Card key="loaf2" k="loaf" cam={cam} p={h.add(new THREE.Vector3(0, 0.06, 0.06))} w={0.36} h={0.21} />); }
    // 4) trade board pops onto the counter
    if (t > B.trade + 0.25) out.push(<Card key="board" k="board" cam={cam} p={[-1.8, 1.33, 1.3]} w={0.46 * pop(t, B.trade + 0.25)} h={0.345 * pop(t, B.trade + 0.25)} />);
    // 5) a customer's watch -> to the grocer ("a watch, for six eggs")
    if (t > at('watch,') - 0.1 && t < B.owner + 1.6) { const giver = t < at('eggs.') ? 'shopper2' : 'heroA'; const h = hand(giver); if (h) out.push(<Card key="w1" k="watch" cam={cam} p={h.add(new THREE.Vector3(0, 0.06, 0.06))} w={0.13} h={0.13} />); }
    // 6) the banker's gold watch at sunset -> handed over at "promise"
    if (t > B.sunset) { const h = hand(t < tp ? 'heroB' : 'heroA'); if (h) out.push(<Card key="w2" k="watch" cam={cam} p={h.add(new THREE.Vector3(0, 0.07, 0.06))} w={0.15} h={0.15} />); }
    // 7) the vanished bill comes back as a sparkle above the counter at the end
    const te = at('promised.') - 0.2;
    if (t > te) { const p = new THREE.Vector3(-1.95, 1.95 + 0.04 * Math.sin(t * 3), 1.3); out.push(<Card key="bill2" k="bill" cam={cam} p={p} w={0.4 * sm((t - te) / 0.3)} h={0.19 * sm((t - te) / 0.3)} rot={0.1 * Math.sin(t * 2)} />); out.push(<Burst key="b2" p={p} t={t - te} cam={cam} size={0.6} />); }
  }
  return <>{out}</>;
};
