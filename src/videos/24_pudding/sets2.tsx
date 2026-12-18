// 24_pudding v33: the story AFTER the hook (i-z). Every beat = ACTION -> RESULT on screen within a second, anchored to a WORD:
//  i  street: he drops the envelope in the mailbox ("Mail") -> "x2" stamp + "1,000 MILES" ("doubled")
//  j  market: the price strip "25¢" pops on the hero cup ("twenty-five")       k  "+100 MILES" pops beside him ("hundred")
//  l-m market: a row of heaped carts down his aisle; "STORE 2 / 5 / 9" pop on "store", "after", "store,"
//  n  market: the manager on the phone; a pallet of cases slides in behind ("more.")
//  o-q shop: the counter is a mountain of cups; "12,150 CUPS" and "$3,140" pop, the receipt unrolls to the floor
//  r-t attic at night: one cup on the nightstand, "SNIP" ("cut"); pull back: cup towers fill the room; "SALVATION ARMY" on "Salvation"
//  u  street: food-bank tables full of cups, volunteers at work, a red banner on the wall, "SNIP SNIP" pops
//  v-x street: the airline office window ("counted" -> the counter), "1,253,000 MILES" lands, "TAX WRITE-OFF" stamp
//  y-z plane cabin: window seat, the attendant offers a cup (the hero lid of shot f) - "No thanks."
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {Cart, Cups, HeroCup, CaseStack, PopText, cartHeap, caseStack, useMarketMats, type MarketMats, type Item} from '../../engine/kits/rcworld/market';
import {cupTower, cupPyramid, tableGrid, TABLE} from '../../engine/kits/rcworld/marketData';
import {STREET} from '../../engine/kits/rcworld/street';
import {COUNTER} from '../../engine/kits/rcworld/shop';
import {ATTIC} from '../../engine/kits/rcworld/attic';
import {at, endOf, shot} from './beats';
import {setNow} from './now';
import {MAILBOX, ZAIN_MAIL, TABLES, VOLS, ZAIN_FB, CLERK_P, ZAIN_WIN, ZAIN_SHOP, CASH_P, ZAIN_SEAT, ATT_P, ZAIN, MGR, type Stage} from './stage';
import {shotAt} from '../../engine/core/clock';
type V3 = [number, number, number];
type P = {d: {market: MarketMats}; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 24);
const std = (c: string, r = 0.6, mt = 0, e?: string, ei = 0) => new THREE.MeshStandardMaterial({color: c, roughness: r, metalness: mt, emissive: e ?? '#000000', emissiveIntensity: ei});
const Bx: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3}> = ({p, s, m, r}) => <mesh geometry={BOX} material={m} position={p} scale={s} rotation={r ?? [0, 0, 0]} castShadow receiveShadow />;
const Cy: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3}> = ({p, s, m, r}) => <mesh geometry={CYL} material={m} position={p} scale={s} rotation={r ?? [0, 0, 0]} castShadow receiveShadow />;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const cl = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
/** text painted on a plane (banners, receipt, signs) */
function textTex(lines: string[], w: number, h: number, bg: string, ink: string, font = 'bold 64px Arial') {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!; g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = ink; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => g.fillText(l, w / 2, h * (i + 1) / (lines.length + 1)));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function useMats() {
  return useMemo(() => ({
    mailBlue: std('#2a55b8', 0.45, 0.3), mailDark: std('#16306e', 0.5, 0.3), env: std('#f5f1e6', 0.8), white: std('#f4f2ec', 0.7),
    tableTop: std('#e9e4d8', 0.6), leg: std('#6f7480', 0.4, 0.6), sack: std('#b99a6a', 0.95), red: std('#cf2e2b', 0.6),
    banner: new THREE.MeshStandardMaterial({map: typeof document === 'undefined' ? null : textTex(['FOOD BANK'], 1024, 256, '#cf2e2b', '#ffffff', 'bold 150px Arial'), roughness: 0.7}),
    receipt: new THREE.MeshStandardMaterial({map: typeof document === 'undefined' ? null : textTex(['PUDDING  0.25', 'PUDDING  0.25', 'PUDDING  0.25', 'PUDDING  0.25', 'PUDDING  0.25', 'PUDDING  0.25', 'PUDDING  0.25', 'PUDDING  0.25'], 256, 1024, '#fbfaf5', '#33302c', '26px Courier New'), roughness: 0.9, side: THREE.DoubleSide}),
    seat: std('#2c4f8f', 0.75), seatDk: std('#1f3666', 0.8), cabinWall: std('#ecebe6', 0.55), cabinFloor: std('#5d6470', 0.9), bin: std('#f3f2ee', 0.5),
    sky: new THREE.MeshBasicMaterial({color: '#bfe1ff', toneMapped: false}), trim: std('#c9c9c4', 0.4, 0.2), carpet: std('#3a4868', 0.95),
    counterBoard: std('#1d2433', 0.5), glow: new THREE.MeshBasicMaterial({color: '#ffd27a', toneMapped: false}),
  }), []);
}
type M = ReturnType<typeof useMats>;
// ---------------- STREET props ----------------
/** a blue US-style mailbox on four legs, the slot flap toward +z */
const Mailbox: React.FC<{m: M; p: V3}> = ({m, p}) => <group position={p} rotation={[0, -0.35, 0]}>
  <Bx p={[0, 0.62, 0]} s={[0.5, 0.75, 0.48]} m={m.mailBlue} /><Cy p={[0, 1.0, 0]} s={[0.25, 0.5, 0.24]} r={[0, 0, Math.PI / 2]} m={m.mailBlue} />
  <Bx p={[0, 0.95, 0.245]} s={[0.3, 0.07, 0.02]} m={m.mailDark} />
  {[[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]].map(([x, z], i) => <Bx key={i} p={[x, 0.12, z]} s={[0.05, 0.25, 0.05]} m={m.mailDark} />)}
  <Bx p={[0, 0.7, 0.246]} s={[0.22, 0.12, 0.01]} m={m.white} />
</group>;
/** a mail sack, slumped */
const Sack: React.FC<{m: M; p: V3; s?: number}> = ({m, p, s = 1}) => <group position={p} scale={s}>
  <mesh material={m.sack} position={[0, 0.25, 0]} scale={[0.28, 0.3, 0.24]} castShadow receiveShadow><sphereGeometry args={[1, 20, 14]} /></mesh>
  <Cy p={[0, 0.56, 0]} s={[0.07, 0.12, 0.07]} m={m.sack} /></group>;
/** a folding table (TABLE size) */
const FoldTable: React.FC<{m: M; p: V3}> = ({m, p}) => <group position={p}>
  <Bx p={[0, TABLE.H - 0.02, 0]} s={[TABLE.W, 0.04, TABLE.D]} m={m.tableTop} />
  {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => <Bx key={i} p={[x * (TABLE.W / 2 - 0.05), (TABLE.H - 0.04) / 2, z * (TABLE.D / 2 - 0.05)]} s={[0.03, TABLE.H - 0.04, 0.03]} m={m.leg} />)}
</group>;
const StreetStory: React.FC<P & {m: M}> = ({d, f, cam, m}) => {
  const mk = d.market, n = shotAt(f).name;
  const env = useMemo(() => { const t0 = at('Mail') + 2, t1 = at('early,') + 2; return {t0, t1}; }, []);
  const ue = ease((f - env.t0) / (env.t1 - env.t0)), slot = add(MAILBOX, [0, 0.96, 0.27]), hand = add(ZAIN_MAIL, [0.32, 1.12, 0.18]);
  const ep: V3 = [hand[0] + (slot[0] - hand[0]) * ue, hand[1] + (slot[1] - hand[1]) * ue + 0.12 * Math.sin(Math.PI * ue), hand[2] + (slot[2] - hand[2]) * ue];
  const grids = useMemo(() => TABLES.map((_, i) => tableGrid(30 + i)), []);
  const towers = useMemo(() => [cupTower([0.85, 0, 1.6], 3, 2, 6), cupTower([4.4, 0, 0.6], 2, 2, 8), cupTower([0.6, 0, 0.55], 2, 2, 7)], []);
  return <>
    {f < shot('j') && <Mailbox m={m} p={MAILBOX} />}
    {n === 'i' && f < env.t1 && <mesh material={m.env} position={ep} rotation={[0.2, -0.35, 0.15]} scale={[0.2, 0.012, 0.11]} geometry={BOX} castShadow />}
    <PopText text="x2" p={add(MAILBOX, [0.05, 1.55, 0])} f={f} f0={at('doubled')} f1={shot('j') - 1} h={0.32} cam={cam} fill="#ff4a3a" ink="#1d1a2b" />
    <PopText text="1,000 MILES" p={add(MAILBOX, [-0.3, 1.95, 0])} f={f} f0={at('doubled') + 6} f1={shot('j') - 1} h={0.16} cam={cam} />
    {/* food bank (u): banner on the wall, three tables of cups, sacks of cut barcodes, towers of cups behind */}
    {(n === 'u') && <>
      <mesh material={m.banner} position={[2.65, 2.25, 0.03]} scale={[2.6, 0.65, 1]}><planeGeometry args={[1, 1]} /></mesh>
      {TABLES.map((p, i) => <group key={i}><FoldTable m={m} p={p} /><group position={[p[0], 0, p[2]]}><Cups m={mk} items={grids[i]} /></group></group>)}
      {towers.map((t, i) => <Cups key={i} m={mk} items={t} />)}
      <Sack m={m} p={[0.55, 0, 2.2]} /><Sack m={m} p={[4.35, 0, 2.05]} s={0.9} />
      <PopText text="SNIP!" p={[1.6, 1.55, 0.9]} f={f} f0={at('cut', 2)} f1={at('cut', 2) + 14} h={0.13} cam={cam} />
      <PopText text="SNIP!" p={[3.7, 1.6, 0.9]} f={f} f0={at('every', 3)} f1={at('every', 3) + 14} h={0.13} cam={cam} />
      <PopText text="SNIP!" p={[2.7, 1.7, 0.9]} f={f} f0={at('barcode', 2)} f1={at('barcode', 2) + 16} h={0.13} cam={cam} />
    </>}
    {/* v-x: the airline office: a stack of envelopes on the desk; the counter, the total, the write-off */}
    {(n === 'v' || n === 'w' || n === 'x') && <>
      <Sack m={m} p={[STREET.win.x - 1.0, STREET.win.deck, -1.0]} s={0.85} /><Sack m={m} p={[STREET.win.x + 0.95, STREET.win.deck, -0.7]} s={0.8} />
      <PopText text="COUNTING..." p={[STREET.win.x, 3.25, 0.2]} f={f} f0={at('counted')} f1={shot('w') - 1} h={0.2} cam={cam} fill="#ffffff" />
      <PopText text="1,253,000 MILES" p={[ZAIN_WIN[0] + 0.3, 2.25, ZAIN_WIN[2] - 0.2]} f={f} f0={at('million,')} f1={shot('x') + 20} h={0.15} cam={cam} />
      <PopText text="TAX WRITE-OFF" p={[ZAIN_WIN[0] + 0.3, 1.95, ZAIN_WIN[2] - 0.15]} f={f} f0={at('tax')} h={0.14} cam={cam} fill="#ff4a3a" ink="#ffffff" />
    </>}
  </>;
};
// ---------------- MARKET after the hook (j-n) ----------------
const ROW: {p: V3; ry: number; seed: number}[] = [{p: [0.62, 0, -4.7], ry: 0.12, seed: 3}, {p: [-0.5, 0, -6.1], ry: -0.1, seed: 4}, {p: [0.55, 0, -7.5], ry: 0.08, seed: 6}];
const MarketStory: React.FC<P> = ({d, f, cam}) => {
  const m = d.market, n = shotAt(f).name;
  const heaps = useMemo(() => ROW.map((r) => cartHeap(r.seed, 8)), []);
  const caseItems = useMemo(() => caseStack([0, 0, 0], 3, 2, 3, 11), []);
  const slide = ease((f - (at('more.') - 16)) / 18);
  if (!(n === 'j' || n === 'k' || n === 'l' || n === 'm' || n === 'n')) return null;
  return <>
    {(n === 'l' || n === 'm' || n === 'n') && ROW.map((r, i) => <Cart key={i} m={m} p={r.p} ry={r.ry}><Cups m={m} items={heaps[i]} /></Cart>)}
    <PopText text="25¢" p={[-0.5, 1.12, -3.35]} f={f} f0={at('twenty-five')} f1={shot('k') - 1} h={0.09} cam={cam} />
    <PopText text="+100 MILES" p={[ZAIN[0] - 0.25, 1.95, ZAIN[2] + 0.2]} f={f} f0={at('hundred', 2)} f1={shot('l') - 1} h={0.075} cam={cam} />
    <PopText text="STORE 2" p={[0.62, 1.75, -4.7]} f={f} f0={at('store')} f1={shot('n') - 1} h={0.14} cam={cam} />
    <PopText text="STORE 5" p={[-0.5, 1.8, -6.1]} f={f} f0={at('after')} f1={shot('n') - 1} h={0.14} cam={cam} />
    <PopText text="STORE 9" p={[0.55, 1.85, -7.5]} f={f} f0={at('store,')} f1={shot('n') - 1} h={0.14} cam={cam} />
    {n === 'n' && <group position={[-0.25 - 2.2 * (1 - slide), 0, -2.7]}><CaseStack m={m} items={caseItems} /></group>}
    {n === 'n' && <PopText text="ORDER MORE!" p={[MGR[0], 2.05, MGR[2]]} f={f} f0={at('order')} h={0.09} cam={cam} />}
  </>;
};
// ---------------- SHOP (o-q) ----------------
const ShopStory: React.FC<P & {m: M}> = ({d, f, cam, m}) => {
  const mk = d.market;
  const piles = useMemo(() => [cupPyramid([-0.95, COUNTER.h, -0.95], 6, 4, 5), cupPyramid([0.05, COUNTER.h, -1.0], 5, 4, 5), cupTower([1.1, COUNTER.h, -0.95], 3, 3, 7),
    cupTower([-1.5, 0, -0.1], 2, 2, 9), cupPyramid([1.55, 0, 0.25], 5, 4, 5)], []);
  const rl = 0.05 + 1.0 * ease((f - at('Three')) / 30);
  return <>
    {piles.map((it, i) => <Cups key={i} m={mk} items={it} />)}
    <mesh material={m.receipt} position={[0.35, COUNTER.h - rl / 2, -0.585]} scale={[0.09, rl, 1]}><planeGeometry args={[1, 1]} /></mesh>
    <PopText text="12,150 CUPS" p={[0.05, 1.95, -0.7]} f={f} f0={at('cups.')} f1={at('Three') + 20} h={0.13} cam={cam} />
    <PopText text="$3,140" p={[0.4, 1.75, -0.5]} f={f} f0={at('dollars.') - 2} h={0.17} cam={cam} fill="#7ee06a" />
  </>;
};
// ---------------- ATTIC at night (r-t) ----------------
const AtticStory: React.FC<P> = ({d, f, cam}) => {
  const mk = d.market;
  const towers = useMemo(() => { const out: Item[][] = []; const xs = [-1.45, -1.0, -0.55, 0.65, 1.1, 1.5], zs = [-1.3, -0.95, 0.35, 0.8];
    xs.forEach((x, i) => zs.forEach((z, j) => { if ((i + j) % 2 === 0 || z > 0) out.push(cupTower([x, 0, z], 2, 2, 6 + ((i * 3 + j) % 5))); })); return out; }, []);
  return <>
    {towers.map((t, i) => <Cups key={i} m={mk} items={t} />)}
    <HeroCup m={mk} p={[ATTIC.candle[0] + 0.12, 0.62 + 0.036, ATTIC.candle[2] + 0.12]} s={1} ry={-Math.PI / 2} />
    <PopText text="SNIP!" p={[ATTIC.candle[0] + 0.25, 0.95, ATTIC.candle[2] + 0.2]} f={f} f0={at('cut')} f1={at('cut') + 14} h={0.06} cam={cam} />
    <PopText text="12,150" p={[0.25, 1.95, -0.5]} f={f} f0={at('Twelve', 3)} f1={shot('t') - 1} h={0.16} cam={cam} fill="#ff4a3a" ink="#ffffff" />
    <PopText text="CALLING..." p={[-0.1, 1.85, -0.2]} f={f} f0={at('called')} h={0.08} cam={cam} fill="#ffffff" />
  </>;
};
// ---------------- PLANE CABIN (y-z) ----------------
/** a simple airliner cabin: window wall at x = -0.95 (oval windows onto bright sky), rows of blue seats along z, the aisle at x ~ 0.5,
 *  overhead bins, a pale ceiling with a light strip. Zain sits in the window seat of the row at z = -0.35. */
const Seat: React.FC<{m: M; p: V3}> = ({m, p}) => <group position={p}>
  <Bx p={[0, 0.42, 0]} s={[0.46, 0.12, 0.48]} m={m.seat} /><Bx p={[0, 0.85, -0.24]} s={[0.46, 0.85, 0.12]} m={m.seat} />
  <Bx p={[0, 1.24, -0.23]} s={[0.36, 0.14, 0.14]} m={m.white} /><Bx p={[0, 0.18, 0]} s={[0.36, 0.36, 0.3]} m={m.seatDk} />
  <Bx p={[0.25, 0.6, 0.02]} s={[0.04, 0.05, 0.42]} m={m.seatDk} /></group>;
const Cabin: React.FC<P & {m: M}> = ({d, f, cam, m}) => {
  const mk = d.market, rows = [-2.85, -2.0, -1.15, -0.35, 0.5, 1.35];
  const off = ease((f - (at('"Pudding,') - 10)) / 8);
  return <>
    <mesh material={m.carpet} position={[0, 0, -0.8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[3.2, 9]} /></mesh>
    <mesh material={m.cabinWall} position={[-1.0, 1.15, -0.8]} rotation={[0, Math.PI / 2, 0]} receiveShadow><planeGeometry args={[9, 2.3]} /></mesh>
    <mesh material={m.cabinWall} position={[1.55, 1.15, -0.8]} rotation={[0, -Math.PI / 2, 0]} receiveShadow><planeGeometry args={[9, 2.3]} /></mesh>
    <mesh material={m.cabinWall} position={[0.25, 2.3, -0.8]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[3.2, 9]} /></mesh>
    <mesh material={m.glow} position={[0.25, 2.29, -0.8]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[0.12, 9]} /></mesh>
    <mesh material={m.cabinWall} position={[0.25, 1.15, -4.6]}><planeGeometry args={[3.2, 2.3]} /></mesh>
    {rows.map((z, i) => <group key={i}>
      <Seat m={m} p={[-0.62, 0, z]} /><Seat m={m} p={[-0.14, 0, z]} /><Seat m={m} p={[1.15, 0, z]} />
      <group position={[-0.985, 1.3, z - 0.05]} rotation={[0, Math.PI / 2, 0]}>
        <mesh material={m.trim} scale={[0.26, 0.36, 1]}><circleGeometry args={[0.5, 32]} /></mesh>
        <mesh material={m.sky} position={[0, 0, 0.003]} scale={[0.2, 0.3, 1]}><circleGeometry args={[0.5, 32]} /></mesh></group>
    </group>)}
    <Bx p={[-0.62, 2.0, -0.8]} s={[0.75, 0.34, 9]} m={m.bin} /><Bx p={[1.3, 2.0, -0.8]} s={[0.55, 0.34, 9]} m={m.bin} />
    <Bx p={[ATT_P[0] - 0.05, 0.5, ATT_P[2] - 0.75]} s={[0.4, 1.0, 0.55]} m={m.trim} />
    {/* the cup she offers: from her hands toward him on "Pudding," */}
    <HeroCup m={mk} p={[ATT_P[0] - 0.12 - 0.3 * off, 1.22, ATT_P[2] + 0.2 - 0.05 * off]} s={1.2} ry={-Math.PI / 2 + 0.4} />
    <PopText text="FREE FLIGHT" p={[-0.4, 1.95, -0.6]} f={f} f0={at('flight,')} f1={at('attendant') + 6} h={0.09} cam={cam} />
  </>;
};
export const StorySets: React.FC<P> = (pr) => {
  const m = useMats(), s = setNow();
  if (s === 'street') return <StreetStory {...pr} m={m} />;
  if (s === 'market') return <MarketStory {...pr} />;
  if (s === 'shop') return <ShopStory {...pr} m={m} />;
  if (s === 'attic') return <AtticStory {...pr} />;
  return <Cabin {...pr} m={m} />;
};

/** the shop kit was built for the lottery story (JACKPOT TV, LOTTO neon, lotto posters): repaint those signs for the pudding story */
export function pudShopSigns<T extends Record<string, unknown>>(m: T): T {
  if (typeof document === 'undefined' || (m as {__pud?: boolean}).__pud) return m;
  const set = (k: string, t: THREE.Texture) => { const x = m[k] as THREE.MeshStandardMaterial | undefined; if (x && 'map' in x) { x.map = t; if ('emissiveMap' in x && x.emissiveMap) x.emissiveMap = t; x.needsUpdate = true; } };
  set('tv', textTex(['CHOCOLATE PUDDING', '25¢ A CUP'], 512, 288, '#0c2a3a', '#ffd23a', 'bold 54px Arial'));
  set('neon', textTex(['PUDDING'], 512, 160, '#3a0d1e', '#ff8ab0', 'bold 100px Arial'));
  set('poster', textTex(['FREE', 'AIRLINE', 'MILES!'], 256, 360, '#f4d23a', '#c0262b', 'bold 58px Arial'));
  set('ticket', textTex(['10 BARCODES', '= 500 MILES'], 512, 256, '#fbfaf5', '#33302c', 'bold 54px Arial'));
  set('hang', textTex(['DESSERTS'], 512, 192, '#c8402e', '#ffffff', 'bold 90px Arial'));
  set('sticker', textTex(['SALE'], 256, 256, '#ffd23a', '#c8402e', 'bold 90px Arial'));
  (m as {__pud?: boolean}).__pud = true; return m;
}
