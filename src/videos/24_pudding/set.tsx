// 24_pudding set v29 (hook a-h): the MARKET kit in RC hook light, every event anchored to a WORD (beats.ts). ACTION -> RESULT:
//  a  "He bought twelve thousand" -> the hero cart mound (lower, wider: no thin tower into the DESSERTS sign) + a 2nd heaped cart and a
//     case pyramid behind him (scale), one warm key spot with drifting soft dust
//  c  "pudding..." -> 12 cups RAIN in (streaks, labels to the lens) and land with a squash on the mound
//  d  "a single one." -> the TOP cup tips off on "single", arcs clear of the basket and plops by his feet on "one."
//  e  "in 1999," -> "1999" pops in the air of the aisle
//  f  "put a deal" -> the stand is a TEASER (price only) until the word "deal", then the DEAL art (FLY FREE) everywhere
//  g  "ten barcodes," -> the ten front cups punch up their barcodes one by one, counted 1..10
//  h  "five hundred free airline miles." -> "+500 MILES" pops beside his head
import React from 'react';
import * as THREE from 'three';
import {LOOK_PREM, LOOK_BLACK, LOOK_CHAR_TINT, type Tod} from '../../engine/look/look';
/** RC hook light: low fill, the key spot carries the hero; v29 a touch darker overall (v28 mean luma 137 vs RC 94-128) */
LOOK_PREM.interior = {sun: 0.0, sky: 0.05, amb: 0.06, rim: 0.6, lamp: 230, cool: 0.8};
/** v29: real blacks (v28 lifted black = 0 % near-black pixels; RC 0.9-2.6 %) and a less orange face tint */
LOOK_BLACK[0] = 3 / 255; LOOK_BLACK[1] = 3 / 255; LOOK_BLACK[2] = 6 / 255;
LOOK_CHAR_TINT.golden = '#fff5ec';
import {applyKitLook} from '../../engine/kit/kit';
import {setCharShadow} from '../../engine/chars/rig';
import {INTERIOR} from './look';
import {setRcCaptions, CAP} from '../../engine/render/captions';
import {MARKET_OPT, MarketAisle, Cart, Cups, HeroCup, SpotCone, PromoStand, BarcodeCup, FlyCup, HangBanner, CaseStack, PopText, cartHeap, heapTop, caseStack,
  useMarketMats, type MarketMats, type Fly, type Item} from '../../engine/kits/rcworld/market';
import {CART, PROMO, type Stage} from './stage';
import {StreetSet, useStreetMats, type StreetMats} from '../../engine/kits/rcworld/street';
import {ShopSet, useShopMats, type ShopMats} from '../../engine/kits/rcworld/shop';
import {pudShopSigns} from './sets2';
import {AtticRoom, useAtticMats, type AtticMats} from '../../engine/kits/rcworld/attic';
import {SkyDome} from '../../engine/kits/rcworld/station';
import {LOOK_LIGHT} from '../../engine/look/look';
import {setNow} from './now';
import {StorySets} from './sets2';
import {at, endOf} from './beats';
MARKET_OPT.muted = 0.25;           // shelf products lose 25 % saturation: the hero's blue blazer stays the most colourful thing in frame
setRcCaptions(); CAP.tail = 1.0;   // RC: a caption is always on screen - the last card holds to the end
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const LAMP_GLOWS: [number, number, number][] = [];
export const SHAFTS: [number, number][] = [];
export const STORE_LIGHTS = false;
export const SHADOW_BOX: [number, number, number, number] = [-5, 12, -14, 8];
export const DOF_SCALE = 1;
export const IN_SPOT_OVR = {map: 2048, radius: 3, angle: 0.46, penumbra: 0.75, dist: 10, col: '#fff1dc'};
export const useSetData = () => ({market: useMarketMats(), street: useStreetMats(), shop: pudShopSigns(useShopMats()), attic: useAtticMats()});
type D = {market: MarketMats; street: StreetMats; shop: ShopMats; attic: AtticMats};
type P = {d: D; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const keyShadow = () => setCharShadow((c) => { const dx = c.p[0] - INTERIOR.lamp[0], dz = c.p[2] - INTERIOR.lamp[2], d = Math.hypot(dx, dz);
  return d < 0.05 ? null : {dx: dx / d, dz: dz / d, k: Math.min(1.2, d / INTERIOR.lamp[1]), op: 0.4}; });
const add = (a: number[], b: number[]): [number, number, number] => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const rnd = (seed: number) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };
/** the hero load: 10 layers above the rim (v28: 12 = a thin tower whose tip touched the DESSERTS sign) */
export const HEAP: Item[] = cartHeap(3, 10);
/** the very top cup of the mound = the one that falls in shot d */
const TOP = HEAP.reduce((a, b) => (b.p[1] > a.p[1] ? b : a));
const HEAP_STATIC = HEAP.filter((it) => it !== TOP);
/** scale: a second heaped cart and a pyramid of cases (48 cups each) behind him, outside the key spot (darker = depth) */
export const CART2: [number, number, number] = [0.92, 0, -2.45];
const HEAP2: Item[] = cartHeap(5, 8, -Math.PI / 2);
const CASES: Item[] = caseStack([0.82, 0, -3.75], 2, 2, 2, 7);
/** shot c: 12 cups rain onto the mound's middle steps (each lands on top of its own column), ~1.1 frames apart, with streaks */
const RAIN: Fly[] = (() => {
  const r = rnd(11), cols: [number, number][] = [], t0 = at('pudding...');
  for (const x of [-0.141, -0.047, 0.047, 0.141]) for (let k = 0; k < 8; k++) cols.push([x, -0.35 + k * 0.094]);
  const ok = cols.map(([x, z]) => ({x, z, y: heapTop(HEAP_STATIC, x, z)})).filter((c) => c.y > 1.08 && c.y < 1.62);
  ok.sort(() => r() - 0.5);
  return ok.slice(0, 12).map((c, i) => ({from: add(CART, [c.x + 0.18 + 0.1 * r(), c.y + 0.55 + 0.25 * r(), c.z + 0.05 * (r() - 0.5)]), to: add(CART, [c.x, c.y + 0.036, c.z]),
    t0: t0 - 2 + i * 1.1, dur: 6 + Math.floor(r() * 3), spin: [1 + r() * 1.5, (r() - 0.5) * 2] as [number, number], apex: 0.04,
    rest: [(r() - 0.5) * 0.3, (r() - 0.5) * 0.3] as [number, number], hideBefore: true, streak: true}));
})();
/** shot d: the top cup tips off on "single", arcs OUT past the basket edge (apex) and lands by his feet on "one." */
const DROP: Fly = {from: add(CART, TOP.p), to: [0.35, 0.036, -0.72], t0: at('single') - 7, dur: at('one.') + 2 - (at('single') - 7), spin: [2.2, 1.1], apex: 0.15, rest: [1.57, 0.35], streak: true};
/** the promo stand: front bottom row = 10 barcode cups, top-centre = the hero cup */
const SKIP = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 54, 55];
export const HERO_CUP = add(PROMO, [0, 0.859, -0.12]);
export const CODE_CUPS = Array.from({length: 10}, (_, i) => add(PROMO, [(i - 4.5) * 0.098, 0.456, 0.158]));
/** "ten barcodes": cup i punches up 1.6 frames after cup i-1, starting on "ten" - the count lands with the word */
export const codePop = (f: number, i: number) => Math.max(0, Math.min(1, (f - (at('ten') - 1 + 1.6 * i)) / 5));
const MarketHook: React.FC<P> = ({d, f, cam}) => {
  const m = d.market, deal = f >= at('deal'), promo = deal ? m.promo : m.promoTeaser;
  return <>
    <MarketAisle m={m} dim={1} promo={promo} />
    <SpotCone p={[0.3, 0, -1.15]} r={1.15} k={0.9} li={0.35} f={f} cam={cam} />
    <Cart m={m} p={CART} ry={0}><Cups m={m} items={HEAP_STATIC} /></Cart>
    <Cart m={m} p={CART2} ry={0.15}><Cups m={m} items={HEAP2} /></Cart>
    <CaseStack m={m} items={CASES} />
    {RAIN.map((fl, i) => <FlyCup key={i} m={m} fl={fl} f={f} />)}
    <FlyCup m={m} fl={DROP} f={f} />
    <PromoStand m={m} p={PROMO} skip={SKIP} promo={promo} />
    <HeroCup m={m} p={HERO_CUP} ry={-Math.PI / 2} />
    {CODE_CUPS.map((p, i) => <BarcodeCup key={i} m={m} p={p} pop={codePop(f, i)} n={i + 1} />)}
    <SpotCone p={[PROMO[0], 0, PROMO[2] + 0.05]} r={0.85} k={0.75} li={1} f={f} cam={cam} />
    <HangBanner m={m} p={[0.3, 2.45, -5.2]} w={1.5} promo={promo} />
    <PopText text="1999" p={[0.2, 2.45, -3.0]} f={f} f0={at('1999,')} f1={endOf('1999,') + 30} h={0.45} cam={cam} />
    <PopText text="+500 MILES" p={[0.18, 1.82, -0.95]} f={f} f0={at('hundred')} f1={at('Mail') - 1} h={0.075} cam={cam} />
  </>;
};

/** v33: one set per scene (now.ts), the hook market (a-h) as v29 built it, the rest in sets2.tsx */
export const SetBefore: React.FC<P> = (pr) => {
  const {d, f, tod, cam} = pr, s = setNow();
  applyKitLook(tod, {shadow: false});
  if (s === 'street') { setCharShadow(() => ({dx: -0.25, dz: 0.97, k: 1.15, op: 0.5}));
    return <><SkyDome sun={LOOK_LIGHT[tod].sunOff as [number, number, number]} cam={[cam.x, cam.y, cam.z]} /><StreetSet m={d.street} f={f} /><StorySets {...pr} /></>; }
  keyShadow();
  if (s === 'market') return <><MarketHook {...pr} /><StorySets {...pr} /></>;
  if (s === 'shop') return <><ShopSet m={d.shop} f={f} /><StorySets {...pr} /></>;
  if (s === 'attic') return <><AtticRoom m={d.attic} f={f} /><StorySets {...pr} /></>;
  return <StorySets {...pr} />;
};
export const SetAfter: React.FC<P> = () => null;
