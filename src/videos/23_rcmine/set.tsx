// 23_rcmine set: the RC-measured mine room (engine/kits/rcworld/mine.tsx) WITH the right wing (plank back wall, calendar, red
// lantern) + the money props (kits/rcworld/money.tsx) driven per frame from stage.ts CASE timings + kit v3 characters + RC captions.
import React from 'react';
import * as THREE from 'three';
import {LOOK_PREM, type Tod} from '../../engine/look/look';
/** RC interior balance: a strong warm key pool, warm bounce everywhere (sand + rock), no cold corners */
LOOK_PREM.interior = {sun: 0.0, sky: 0.3, amb: 0.26, rim: 0.3, lamp: 190, cool: 2};
import {applyKitLook} from '../../engine/kit/kit';
import {setCharShadow} from '../../engine/chars/rig';
import {INTERIOR} from './look';
import {setRcCaptions, CAP} from '../../engine/render/captions';
import {MineRoom, useMineMats, type MineMats} from '../../engine/kits/rcworld/mine';
import {Briefcase, CashStack, Bills, useMoneyMats, type MoneyMats} from '../../engine/kits/rcworld/money';
import {SETH_B, USTAD_B, KISAN_B, CASE, type Stage} from './stage';
import {SHOT_START} from './timeline';
setRcCaptions(); CAP.maxWords = 3;
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const LAMP_GLOWS: [number, number, number][] = [];
export const SHAFTS: [number, number][] = [];
export const STORE_LIGHTS = false;
export const SHADOW_BOX: [number, number, number, number] = [-6, 7, -5, 6];
export const DOF_SCALE = 1;
export const IN_SPOT_OVR = {map: 2048, radius: 3, angle: 0.8, penumbra: 0.6, dist: 10, col: '#ffd59a'};
/** v26: RC's mine rock reads a deep warm orange-brown with dark crevices (ours was pale tan) -> tint the rock / sand for this scene only */
const tint = (mm: MineMats) => { (mm.rockVault as THREE.MeshStandardMaterial).color.set('#c88a58'); (mm.rockWall as THREE.MeshStandardMaterial).color.set('#c08050');
  (mm.sand as THREE.MeshStandardMaterial).color.set('#d9c2a0'); return mm; };
export const useSetData = () => ({mine: tint(useMineMats()), money: useMoneyMats()});
type D = {mine: MineMats; money: MoneyMats};
type P = {d: D; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
type V3 = [number, number, number];
/** RC: every figure throws a long dark silhouette shadow across the sand, away from the overhead key */
const keyShadow = () => setCharShadow((c) => { const dx = c.p[0] - INTERIOR.lamp[0], dz = c.p[2] - INTERIOR.lamp[2], d = Math.hypot(dx, dz);
  return d < 0.05 ? null : {dx: dx / d, dz: dz / d, k: Math.min(1.5, d / INTERIOR.lamp[1]), op: 0.5}; });
const sm = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const runX = (f: number) => Math.max(0, f - CASE.run) * 0.2;
/** the money choreography of shot b (RC 43.17-45.33 s) */
function money(f: number, m: MoneyMats) {
  // v26: re-read from RC 226-289 frame by frame. The case is a TRAY seen from above-front (lid flopped back behind it, low), held at
  // waist height right of the rich guy; miner 2 already clutches a pile at his chest; stacks go to miner 2 (232, 240, 252) and one to
  // miner 1 (246); a stack is tossed up over miner 1 at ~256; miner 2 lifts his pile to his face (262-268); the empty case comes up
  // (256-270), falls forward OPEN with the lid swinging up (270-278) and lands SHUT; both bolt right with bills flying.
  const out: React.ReactNode[] = [], held: V3 = [SETH_B[0] + 0.68, 0.78, SETH_B[2] + 0.35];   // v26b: out at his right side, in FRONT of his body (never inside it)
  const chest = (who: number, ff: number): V3 => { const b = who ? KISAN_B : USTAD_B, dx = runX(ff - (who ? 0 : 1)), up = who ? 0.32 * sm(260, 264, ff) * (1 - sm(268, 272, ff)) : 0;
    return [b[0] + dx, 1.08 + up, b[2] + 0.24]; };
  const GIVE: [number, number][] = [[232, 1], [240, 1], [246, 0], [252, 1]];
  const PIL0 = [0, 3], left = Math.max(0, 10 - GIVE.filter(([g]) => f >= g).length * 2 - (f >= 256 ? 2 : 0));
  let cp = held, rx = 0.4, open = 1.85, stacks = left;   // lid flopped right back (~196 deg) = a thin strip behind the tray, as RC
  if (f >= CASE.lift[0]) { const k = sm(CASE.lift[0], CASE.lift[1], f); cp = L3(held, [held[0] - 0.05, 0.88, held[2] + 0.05], k); rx = 0.4 + 0.35 * k; stacks = 0; }
  if (f >= CASE.drop[0]) { const u = Math.min(1, (f - CASE.drop[0]) / (CASE.drop[1] - CASE.drop[0])), land = f >= CASE.drop[1];
    cp = [held[0] + 0.05 + 0.08 * u, land ? Math.max(0, 0.035 * Math.sin((f - CASE.drop[1]) * 0.9)) * Math.exp(-(f - CASE.drop[1]) * 0.4) : 0.88 * (1 - u * u), held[2] + 0.1 + 0.6 * u];
    rx = land ? 0 : 0.8 * (1 - u); open = land ? 0 : 1.85 - 1.05 * sm(CASE.drop[0], CASE.drop[0] + 4, f) - 0.8 * sm(CASE.drop[1] - 2, CASE.drop[1], f); }
  out.push(<Briefcase key="case" m={m} p={cp} ry={-0.08} rx={rx} open={Math.max(0, open)} stacks={stacks} />);
  // stacks handed over on an arc (7 frames)
  GIVE.forEach(([g, who], i) => { if (f < g || f >= g + 7) return; const k = (f - g) / 7, a = L3([held[0], held[1] + 0.1, held[2]], chest(who, g + 7), k);
    out.push(<CashStack key={`fly${i}`} m={m} p={[a[0], a[1] + 0.25 * Math.sin(Math.PI * k), a[2]]} ry={k * 2} rx={k * 1.2} />); });
  // the toss (RC 256-262): one stack flips up over miner 1 and drops onto miner 2's pile
  if (f >= 255 && f < 263) { const k = (f - 255) / 8, a = L3([held[0], held[1] + 0.1, held[2]], chest(1, 263), k);
    out.push(<CashStack key="toss" m={m} p={[a[0], a[1] + 0.9 * Math.sin(Math.PI * k), a[2]]} ry={k * 5} rx={k * 4} />); }
  // the piles they clutch
  [0, 1].forEach((who) => { const got = PIL0[who] + GIVE.filter(([g, w]) => w === who && f >= g + 7).length + (who && f >= 263 ? 1 : 0), c = chest(who, f);
    for (let i = 0; i < got; i++) out.push(<CashStack key={`p${who}${i}`} m={m} p={[c[0] + 0.02 * ((i * 7) % 3 - 1), c[1] + i * 0.038, c[2]]} ry={0.25 * ((i * 5) % 3) - 0.25} />);
    if (who === 1 && f >= 262 && f < 272) out.push(<Bills key="face" m={m} p={[c[0], c[1] + 0.15, c[2]]} age={f - 262} n={4} seed={9} />);
    if (f >= CASE.run) out.push(<Bills key={`b${who}`} m={m} p={[c[0], c[1] + 0.1, c[2]]} age={f - CASE.run} n={5} seed={who + 3} />); });
  return out;
}
export const SetBefore: React.FC<P> = ({d, f, tod}) => {
  applyKitLook(tod, {shadow: false}); keyShadow();
  return <>
    <MineRoom m={d.mine} f={f} scale={1} wing wingTop={f >= SHOT_START.b ? 2.55 : 3.2} />
    {f >= SHOT_START.b && money(f, d.money)}
  </>;
};
export const SetAfter: React.FC<P> = () => null;
