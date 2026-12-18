// RC WORLD KIT - CORNER STORE at night (reusable set; lottery Short and any "store" story).
// Rick Clips look: textured 3D set (wood grain, worn plaster, pressed tin, beadboard), warm practical pendant over the counter with a
// visible light cone + floating dust, cool spill from a drinks fridge and the night window, a neon sign and a TV that glow (bloom),
// soft contact shadows under every prop. Origin = centre of the floor, the counter runs along x at z = COUNTER.z, camera side = +z.
//   <ShopSet m={useShopMats()} f={f} />      + in the story look.ts: INTERIOR.lamp = SHOP_LAMP (the engine's shadow spot = the pendant)
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {woodPlanks, plaster, beadboard, tin, metal, pbr, radialTex, sign, rng, tex, paint, volumeMat, aoStripTex} from './mats';

export type V3 = [number, number, number];
export const SHOP = {W: 9, D: 8, H: 3.3, back: -3.6, front: 4.4};
export const COUNTER = {x0: -1.9, x1: 1.9, z: -0.95, d: 0.72, h: 0.94};
/** pendant lamp over the counter (bulb position); the story's INTERIOR.lamp should be this, INTERIOR.pool under it */
export const SHOP_LAMP: V3 = [-0.1, 3.0, -0.75];
export const SHOP_TV: V3 = [-2.3, 2.45, -3.52];
export const SHOP_TICKET: V3 = [0.55, COUNTER.h + 0.012, -0.72];
export const SHOP_FRIDGE: V3 = [3.55, 0, -2.6];

const BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 18);
const LABELS = ['#c8402e', '#e8b23a', '#2f6fb0', '#3f8d4a', '#e07a2e', '#8a3d7a', '#d8d0b8', '#2e2e3a', '#d84a6a', '#5aa0b8'];

export function useShopMats() {
  return useMemo(() => {
    const floor = pbr(woodPlanks(28, 42, 36, 7, 3), {rep: [5, 5], rough: 0.62, ns: 0.9});
    const wall = pbr(plaster(34, 34, 60, 5), {rep: [4, 1.3], rough: 0.92, ns: 0.35});
    const wain = pbr(beadboard(158, 26, 30, 8), {rep: [9, 1], rough: 0.55, ns: 0.8});
    const ceil = pbr(tin(9), {rep: [9, 8], rough: 0.5, ns: 1.2, metal: 0.35});
    const counterFront = pbr(woodPlanks(22, 52, 40, 5, 21), {rep: [4, 1], rough: 0.5, ns: 1});
    const counterTop = pbr(woodPlanks(24, 26, 27, 4, 23), {rep: [7, 2], rough: 0.32, ns: 0.5});
    const shelfWood = pbr(woodPlanks(32, 40, 46, 2, 27), {rep: [2, 1], rough: 0.7});
    const crate = pbr(woodPlanks(36, 45, 55, 3, 31), {rep: [1, 1], rough: 0.85, ns: 1.3});
    const beam = pbr(woodPlanks(24, 40, 20, 1, 33), {rep: [1, 6], rough: 0.8});
    const shade = pbr(metal('#2f5a48', 3), {rough: 0.35, metal: 0.4});
    const dark = pbr(metal('#2a2624', 5), {rough: 0.45, metal: 0.3});
    const fridgeBody = pbr(metal('#d8d4c8', 7), {rough: 0.4, metal: 0.2});
    const brass = new THREE.MeshStandardMaterial({color: '#c9a04a', roughness: 0.3, metalness: 0.85});
    const trim = new THREE.MeshStandardMaterial({color: '#4a3020', roughness: 0.6});
    const labels = LABELS.map((c, i) => new THREE.MeshStandardMaterial({map: labelTex(c, i), roughness: 0.55}));
    const glow = (t: THREE.Texture, I = 2.2) => new THREE.MeshStandardMaterial({color: '#000000', emissive: '#ffffff', emissiveMap: t, emissiveIntensity: I, roughness: 0.3});
    const bulb = new THREE.MeshStandardMaterial({color: '#fff3d6', emissive: '#ffd79a', emissiveIntensity: 9});
    const contact = new THREE.MeshBasicMaterial({color: '#140c06', map: radialTex(0.2), transparent: true, opacity: 0.55, depthWrite: false});
    const pool = new THREE.MeshBasicMaterial({color: '#ffcf8a', map: radialTex(0.0), transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending});
    const cone = volumeMat('#ffcf90', 0.2);
    const ao = new THREE.MeshBasicMaterial({color: '#000000', alphaMap: aoStripTex(), transparent: true, opacity: 0.55, depthWrite: false});
    const mote = new THREE.MeshBasicMaterial({color: '#ffe6c0', map: radialTex(0.15), transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending, fog: false});
    const tv = glow(sign(512, 288, tvScreen), 2.0), win = glow(sign(512, 512, nightWindow), 1.15), neon = glow(sign(512, 160, neonSign), 4.5);
    const fridgeGlass = glow(sign(256, 512, fridgeInside), 1.6);
    const paper = new THREE.MeshStandardMaterial({map: sign(256, 128, slip), roughness: 0.7});
    const ticket = new THREE.MeshStandardMaterial({map: sign(512, 256, bigTicket), roughness: 0.6});
    const poster = new THREE.MeshStandardMaterial({map: sign(256, 360, lottoPoster), roughness: 0.8});
    const news = new THREE.MeshStandardMaterial({map: sign(256, 256, newsprint), roughness: 0.9});
    const glass = new THREE.MeshStandardMaterial({color: '#dfeeff', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.28, depthWrite: false});
    const card = pbr(woodPlanks(32, 38, 58, 1, 61), {rep: [1, 1], rough: 0.95, ns: 0.4});
    const red = new THREE.MeshStandardMaterial({color: '#b8322a', roughness: 0.35, metalness: 0.2});
    const clock = new THREE.MeshStandardMaterial({map: sign(256, 256, clockFace), roughness: 0.5});
    const hang = new THREE.MeshStandardMaterial({map: sign(512, 192, hangSign), roughness: 0.6});
    const mat = new THREE.MeshStandardMaterial({map: sign(256, 128, doorMat), roughness: 0.95});
    const cover = [0, 1, 2, 3, 4, 5].map((i) => new THREE.MeshStandardMaterial({map: sign(128, 170, (g, w, h) => magCover(g, w, h, i)), roughness: 0.6}));
    const sticker = new THREE.MeshStandardMaterial({map: sign(256, 256, counterSticker), roughness: 0.6});
    const ball = LABELS.slice(0, 6).map((c) => new THREE.MeshStandardMaterial({color: c, roughness: 0.25}));
    return {glass, card, red, clock, hang, mat, cover, sticker, ball, floor, wall, wain, ceil, counterFront, counterTop, shelfWood, crate, beam, shade, dark, fridgeBody, brass, trim, labels, bulb, contact, pool, cone, mote,
      tv, win, neon, fridgeGlass, paper, ticket, poster, news, ao};
  }, []);
}
export type ShopMats = ReturnType<typeof useShopMats>;

const Bx: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; sh?: boolean}> = ({p, s, m, r, sh = true}) =>
  <mesh geometry={BOX} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow />;
const Pl: React.FC<{p: V3; s: [number, number]; m: THREE.Material; r?: V3; o?: number}> = ({p, s, m, r, o}) =>
  <mesh geometry={PLANE} material={m} position={p} scale={[s[0], s[1], 1]} rotation={r} receiveShadow renderOrder={o} />;
const Contact: React.FC<{x: number; z: number; w: number; d: number; m: ShopMats; y?: number}> = ({x, z, w, d, m, y = 0.004}) =>
  <Pl p={[x, y, z]} s={[w, d]} m={m.contact} r={[-Math.PI / 2, 0, 0]} o={1} />;

/** the room: wood floor, beadboard wainscot + plaster walls, chair rail, crown trim, pressed-tin ceiling with dark beams */
const Room: React.FC<{m: ShopMats}> = ({m}) => {
  const {W, H, back, front} = SHOP, D = front - back, zc = (front + back) / 2, WH = 1.15;
  const wallZ = (z: number, ry: number) => <>
    <Pl p={[0, WH + (H - WH) / 2, z]} s={[W, H - WH]} m={m.wall} r={[0, ry, 0]} />
    <Pl p={[0, WH / 2, z + (ry ? -0.001 : 0.001)]} s={[W, WH]} m={m.wain} r={[0, ry, 0]} />
  </>;
  const wallX = (x: number, ry: number) => <>
    <Pl p={[x, WH + (H - WH) / 2, zc]} s={[D, H - WH]} m={m.wall} r={[0, ry, 0]} />
    <Pl p={[x + (ry > 0 ? 0.001 : -0.001), WH / 2, zc]} s={[D, WH]} m={m.wain} r={[0, ry, 0]} />
  </>;
  return <>
    <Pl p={[0, 0, zc]} s={[W, D]} m={m.floor} r={[-Math.PI / 2, 0, 0]} />
    {wallZ(back, 0)}
    {wallX(-W / 2, Math.PI / 2)}{wallX(W / 2, -Math.PI / 2)}
    <Bx p={[0, H + 0.05, zc]} s={[W, 0.1, D]} m={m.ceil} />
    <Pl p={[0, H - 0.001, zc]} s={[W, D]} m={m.ceil} r={[Math.PI / 2, 0, 0]} />
    {[-2.6, -0.2, 2.2].map((z, i) => <Bx key={i} p={[0, H - 0.09, z]} s={[W, 0.18, 0.22]} m={m.beam} />)}
    {/* soft ambient occlusion: dark gradient up from the floor line and down from the ceiling on every wall */}
    <Pl p={[0, 0.35, back + 0.004]} s={[W, 0.7]} m={m.ao} r={[0, 0, Math.PI]} o={1} /><Pl p={[0, H - 0.45, back + 0.004]} s={[W, 0.9]} m={m.ao} o={1} />
    {[-1, 1].map((s) => <group key={'ao' + s}><Pl p={[s * (W / 2 - 0.004), 0.35, zc]} s={[D, 0.7]} m={m.ao} r={[0, -s * Math.PI / 2, Math.PI]} o={1} />
      <Pl p={[s * (W / 2 - 0.004), H - 0.45, zc]} s={[D, 0.9]} m={m.ao} r={[0, -s * Math.PI / 2, 0]} o={1} /></group>)}
    {/* chair rail + crown + skirting */}
    <Bx p={[0, WH, back + 0.02]} s={[W, 0.06, 0.04]} m={m.trim} /><Bx p={[0, H - 0.04, back + 0.03]} s={[W, 0.08, 0.06]} m={m.trim} /><Bx p={[0, 0.06, back + 0.02]} s={[W, 0.12, 0.04]} m={m.trim} />
    {[-1, 1].map((s) => <group key={s}><Bx p={[s * (W / 2 - 0.02), WH, zc]} s={[0.04, 0.06, D]} m={m.trim} /><Bx p={[s * (W / 2 - 0.02), 0.06, zc]} s={[0.04, 0.12, D]} m={m.trim} /></group>)}
  </>;
};

/** back-wall shelving: 2 units x 4 shelves of boxes and cans in label colours (seeded) */
const Shelves: React.FC<{m: ShopMats; x: number; w: number; seed: number}> = ({m, x, w, seed}) => {
  const r = rng(seed), z = SHOP.back + 0.25, items: React.ReactNode[] = [];
  const ys = [0.35, 0.85, 1.35, 1.85];
  ys.forEach((y, j) => {
    let px = x - w / 2 + 0.06;
    while (px < x + w / 2 - 0.15) {
      const can = r() > 0.55, bw = can ? 0.09 : 0.12 + r() * 0.1, bh = can ? 0.16 : 0.18 + r() * 0.16, lm = m.labels[Math.floor(r() * m.labels.length)];
      const n = can ? 2 : 1;
      for (let k = 0; k < n; k++) {
        const pz = z + 0.06 + k * 0.13 + (r() - 0.5) * 0.02, pp: V3 = [px + bw / 2, y + 0.02 + bh / 2, pz];
        items.push(can ? <mesh key={j + ':' + px + ':' + k} geometry={CYL} material={lm} position={pp} scale={[bw / 2, bh, bw / 2]} castShadow receiveShadow />
          : <Bx key={j + ':' + px + ':' + k} p={pp} s={[bw, bh, 0.1 + r() * 0.06]} m={lm} r={[0, (r() - 0.5) * 0.12, 0]} />);
      }
      px += bw + 0.015 + r() * 0.03;
    }
  });
  return <>
    {ys.map((y, j) => <Bx key={'s' + j} p={[x, y, z + 0.14]} s={[w, 0.04, 0.42]} m={m.shelfWood} />)}
    {[-1, 1].map((s) => <Bx key={'u' + s} p={[x + s * w / 2, 1.1, z + 0.14]} s={[0.05, 2.2, 0.44]} m={m.shelfWood} />)}
    <Bx p={[x, 0.08, z + 0.14]} s={[w, 0.16, 0.44]} m={m.trim} />
    {items}
    <Contact x={x} z={z + 0.25} w={w + 0.5} d={0.9} m={m} />
  </>;
};

/** the counter: planked front, varnished top with a lip, cash register, ticket dispenser, slips, a big lottery ticket */
const Counter: React.FC<{m: ShopMats}> = ({m}) => {
  const {x0, x1, z, d, h} = COUNTER, w = x1 - x0, cx = (x0 + x1) / 2;
  return <>
    <Bx p={[cx, h / 2 - 0.02, z]} s={[w, h - 0.04, d]} m={m.counterFront} />
    <Bx p={[cx, h - 0.02, z + 0.02]} s={[w + 0.08, 0.05, d + 0.1]} m={m.counterTop} />
    <Bx p={[cx, 0.05, z + d / 2 + 0.01]} s={[w, 0.1, 0.03]} m={m.trim} />
    {/* register */}
    <group position={[-0.95, h, z - 0.05]} rotation={[0, 0.25, 0]}>
      <Bx p={[0, 0.12, 0]} s={[0.42, 0.24, 0.4]} m={m.dark} />
      <Bx p={[0, 0.28, -0.06]} s={[0.36, 0.1, 0.22]} m={m.brass} r={[-0.5, 0, 0]} />
      <Bx p={[0, 0.42, -0.16]} s={[0.22, 0.12, 0.05]} m={m.dark} />
    </group>
    {/* ticket dispenser: 6 strips of coloured scratch tickets */}
    <group position={[1.55, h, z - 0.12]}>
      <Bx p={[0, 0.2, 0]} s={[0.62, 0.4, 0.3]} m={m.trim} />
      {[0, 1, 2, 3, 4, 5].map((i) => <Bx key={i} p={[-0.25 + i * 0.1, 0.24, 0.16]} s={[0.085, 0.3, 0.01]} m={m.labels[(i * 3) % m.labels.length]} sh={false} />)}
    </group>
    {/* slips + the big ticket (macro insert) */}
    {[0, 1, 2, 3].map((i) => <Pl key={i} p={[-0.2 + i * 0.03, h + 0.009 + i * 0.002, z + 0.12 + i * 0.01]} s={[0.22, 0.11]} m={m.paper} r={[-Math.PI / 2, 0, 0.2 - i * 0.12]} />)}
    {/* counter clutter by the ticket: a pencil and a few coins */}
    <mesh geometry={CYL} material={m.labels[1]} position={[SHOP_TICKET[0] + 0.24, h + 0.012, SHOP_TICKET[2] + 0.1]} rotation={[0, 0.6, Math.PI / 2]} scale={[0.006, 0.17, 0.006]} castShadow />
    {[0, 1, 2].map((i) => <mesh key={'c' + i} geometry={CYL} material={m.brass} position={[SHOP_TICKET[0] - 0.22 + i * 0.03, h + 0.008 + i * 0.003, SHOP_TICKET[2] + 0.12 - i * 0.012]} scale={[0.012, 0.003, 0.012]} castShadow />)}
    <Pl p={SHOP_TICKET} s={[0.3, 0.15]} m={m.ticket} r={[-Math.PI / 2, 0, 0.7]} o={2} />
    <Contact x={cx} z={z + 0.1} w={w + 0.7} d={d + 0.9} m={m} />
  </>;
};

/** pendant lamp: cord, enamel shade, glowing bulb, a soft light cone and floating dust (deterministic per frame) */
export const PendantLamp: React.FC<{m: ShopMats; p: V3; f: number; cone?: number; dust?: number}> = ({m, p, f, cone = 2.9, dust = 70}) => {
  const motes = useMemo(() => { const r = rng(41); return Array.from({length: dust}, () => [r(), r(), r(), r()]); }, [dust]);
  const top = SHOP.H - p[1];
  return <group position={p}>
    <mesh geometry={CYL} material={m.dark} position={[0, top / 2, 0]} scale={[0.008, top, 0.008]} />
    <mesh material={m.shade} position={[0, 0.12, 0]} castShadow={false}><coneGeometry args={[0.34, 0.26, 28, 1, true]} /></mesh>
    <mesh material={m.dark} position={[0, 0.27, 0]}><cylinderGeometry args={[0.06, 0.08, 0.06, 16]} /></mesh>
    <mesh material={m.bulb} position={[0, 0.0, 0]} scale={0.075}><sphereGeometry args={[1, 16, 12]} /></mesh>
    <mesh material={m.cone} position={[0, -cone / 2 - 0.02, 0]} renderOrder={5}><coneGeometry args={[cone * 0.5, cone, 40, 1, true]} /></mesh>
    {motes.map(([a, b, c, d], i) => { const t = f / 30, y = -0.15 - ((b * cone * 0.9 + t * (0.03 + 0.04 * d)) % (cone * 0.9)), rad = (-y / cone) * cone * 0.55 * Math.sqrt(a),
      ang = c * 6.283 + t * 0.15 * (d - 0.5), s = 0.008 + 0.012 * d;
      return <mesh key={i} geometry={PLANE} material={m.mote} position={[Math.cos(ang) * rad, y, Math.sin(ang) * rad]} scale={[s, s, 1]} renderOrder={6} />; })}
  </group>;
};

/** RC sets are FULL: small props everywhere. Everything here is seeded / fixed (no per-frame cost besides drawing). */
const Clutter: React.FC<{m: ShopMats}> = ({m}) => {
  const {W, back, H} = SHOP, h = COUNTER.h, z = COUNTER.z, r = rng(91);
  const jar = (x: number, zz: number, k: number) => <group key={'jar' + k} position={[x, h, zz]}>
    {Array.from({length: 14}, (_, i) => <mesh key={i} material={m.ball[(i + k) % m.ball.length]} position={[(r() - 0.5) * 0.08, 0.03 + r() * 0.12, (r() - 0.5) * 0.08]} scale={0.022}><sphereGeometry args={[1, 10, 8]} /></mesh>)}
    <mesh geometry={CYL} material={m.glass} position={[0, 0.09, 0]} scale={[0.065, 0.18, 0.065]} renderOrder={3} />
    <mesh geometry={CYL} material={m.red} position={[0, 0.19, 0]} scale={[0.068, 0.025, 0.068]} castShadow /></group>;
  return <>
    {/* counter: candy jars, a stacked receipt spike, a bell */}
    {jar(-1.6, z - 0.15, 0)}{jar(-1.45, z + 0.1, 2)}{jar(-1.3, z - 0.18, 4)}
    <mesh geometry={CYL} material={m.brass} position={[-0.45, h + 0.02, z + 0.15]} scale={[0.05, 0.04, 0.05]} castShadow />
    <mesh material={m.brass} position={[-0.45, h + 0.06, z + 0.15]} scale={0.045}><sphereGeometry args={[1, 14, 8, 0, 6.3, 0, 1.6]} /></mesh>
    {/* counter front: lottery stickers + a kick plate */}
    <Pl p={[-1.05, h * 0.55, z + COUNTER.d / 2 + 0.006]} s={[0.55, 0.55]} m={m.sticker} />
    <Pl p={[0.95, h * 0.6, z + COUNTER.d / 2 + 0.006]} s={[0.42, 0.58]} m={m.poster} />
    {/* gumball machine by the counter */}
    <group position={[-2.25, 0, -0.35]}>
      <mesh geometry={CYL} material={m.red} position={[0, 0.45, 0]} scale={[0.05, 0.9, 0.05]} castShadow />
      <mesh geometry={CYL} material={m.red} position={[0, 0.95, 0]} scale={[0.14, 0.14, 0.14]} castShadow />
      {Array.from({length: 22}, (_, i) => <mesh key={i} material={m.ball[i % m.ball.length]} position={[(r() - 0.5) * 0.2, 1.08 + r() * 0.16, (r() - 0.5) * 0.2]} scale={0.03}><sphereGeometry args={[1, 10, 8]} /></mesh>)}
      <mesh material={m.glass} position={[0, 1.17, 0]} scale={0.15} renderOrder={3}><sphereGeometry args={[1, 20, 14]} /></mesh>
      <mesh geometry={CYL} material={m.red} position={[0, 1.33, 0]} scale={[0.06, 0.04, 0.06]} />
      <Contact x={0} z={0} w={0.6} d={0.6} m={m} />
    </group>
    {/* magazine rack under the window */}
    <group position={[-W / 2 + 0.3, 0, 1.9]} rotation={[0, Math.PI / 2, 0]}>
      <Bx p={[0, 0.5, 0]} s={[1.1, 1.0, 0.3]} m={m.shelfWood} />
      {[0, 1, 2].map((j) => <group key={j}>{[0, 1].map((i) => <Pl key={i} p={[-0.27 + i * 0.54, 0.32 + j * 0.3, 0.17 + j * 0.0]} s={[0.4, 0.28]} m={m.cover[(i + j * 2) % m.cover.length]} r={[-0.25, 0, 0]} />)}</group>)}
      <Contact x={0} z={0} w={1.4} d={0.8} m={m} />
    </group>
    {/* cardboard boxes by the fridge, a broom, the door mat */}
    <Bx p={[3.85, 0.2, -1.4]} s={[0.5, 0.4, 0.45]} m={m.card} r={[0, 0.3, 0]} /><Bx p={[3.8, 0.55, -1.45]} s={[0.42, 0.3, 0.4]} m={m.card} r={[0, -0.2, 0]} />
    <Bx p={[3.3, 0.15, -1.1]} s={[0.36, 0.3, 0.34]} m={m.card} r={[0, 0.7, 0]} /><Contact x={3.6} z={-1.3} w={1.3} d={1.1} m={m} />
    <group position={[-4.3, 0, -1.6]} rotation={[0, 0, 0.18]}>
      <mesh geometry={CYL} material={m.beam} position={[0, 0.75, 0]} scale={[0.015, 1.5, 0.015]} castShadow />
      <Bx p={[0, 0.08, 0]} s={[0.28, 0.16, 0.07]} m={m.crate} />
    </group>
    <Pl p={[0.6, 0.005, 3.2]} s={[1.6, 0.9]} m={m.mat} r={[-Math.PI / 2, 0, 0]} o={1} />
    {/* wall clock + hanging sign + price strips */}
    <group position={[3.0, 2.95, back + 0.04]}><mesh geometry={CYL} material={m.dark} rotation={[Math.PI / 2, 0, 0]} scale={[0.24, 0.05, 0.24]} castShadow />
      <Pl p={[0, 0, 0.03]} s={[0.42, 0.42]} m={m.clock} /></group>
    <group position={[1.4, 2.55, -0.5]}>
      {[-0.45, 0.45].map((x) => <mesh key={x} geometry={CYL} material={m.dark} position={[x, (H - 2.55) / 2 + 0.2, 0]} scale={[0.006, H - 2.55 + 0.4, 0.006]} />)}
      <Bx p={[0, 0, 0]} s={[1.2, 0.44, 0.04]} m={m.trim} /><Pl p={[0, 0, 0.022]} s={[1.12, 0.38]} m={m.hang} /><Pl p={[0, 0, -0.022]} s={[1.12, 0.38]} m={m.hang} r={[0, Math.PI, 0]} />
    </group>
    {[-0.6, 1.85].flatMap((x, u) => [0.35, 0.85, 1.35, 1.85].map((y, j) => <Bx key={'ps' + u + j} p={[x, y - 0.01, back + 0.25 + 0.36]} s={[u ? 1.9 : 2.6, 0.035, 0.008]} m={m.labels[(j + u * 2) % m.labels.length]} sh={false} />))}
  </>;
};

/** the whole store */
export const ShopSet: React.FC<{m: ShopMats; f: number}> = ({m, f}) => {
  const {W, back, H} = SHOP;
  const flick = 0.9 + 0.1 * Math.sin(f * 0.9) * Math.sin(f * 0.37);   // neon buzz
  m.neon.emissiveIntensity = 4.5 * flick;
  return <>
    <Room m={m} />
    <Shelves m={m} x={-0.6} w={2.6} seed={5} />
    <Shelves m={m} x={1.85} w={1.9} seed={9} />
    <Counter m={m} />
    <Clutter m={m} />
    <PendantLamp m={m} p={SHOP_LAMP} f={f} />
    {/* TV with the jackpot, on a bracket */}
    <group position={SHOP_TV}>
      <Bx p={[0, 0, 0.12]} s={[0.92, 0.58, 0.22]} m={m.dark} />
      <Pl p={[0, 0, 0.235]} s={[0.82, 0.48]} m={m.tv} />
      <Bx p={[0, 0.36, -0.02]} s={[0.06, 0.2, 0.06]} m={m.dark} />
    </group>
    {/* lottery poster + clock on the back wall */}
    <Pl p={[3.1, 1.95, back + 0.01]} s={[0.62, 0.86]} m={m.poster} />
    {/* drinks fridge (cool spill), right wall */}
    <group position={SHOP_FRIDGE} rotation={[0, -Math.PI / 2, 0]}>
      <Bx p={[0, 1.0, 0]} s={[1.3, 2.0, 0.7]} m={m.fridgeBody} />
      <Pl p={[0, 1.05, 0.352]} s={[1.14, 1.75]} m={m.fridgeGlass} />
      <Bx p={[0.52, 1.05, 0.39]} s={[0.04, 0.5, 0.04]} m={m.brass} />
    </group>
    <Contact x={SHOP_FRIDGE[0] - 0.1} z={SHOP_FRIDGE[2]} w={1.3} d={1.8} m={m} />
    {/* night window + neon on the left wall */}
    <group position={[-W / 2 + 0.01, 1.75, 0.6]} rotation={[0, Math.PI / 2, 0]}>
      <Pl p={[0, 0, 0]} s={[2.2, 1.6]} m={m.win} />
      {[-1.12, 1.12].map((x) => <Bx key={x} p={[x, 0, 0.03]} s={[0.08, 1.72, 0.08]} m={m.trim} />)}
      {[-0.82, 0.82].map((y) => <Bx key={y} p={[0, y, 0.03]} s={[2.3, 0.08, 0.08]} m={m.trim} />)}
      <Bx p={[0, 0, 0.03]} s={[0.04, 1.6, 0.04]} m={m.trim} />
      <Pl p={[0, 0.35, 0.06]} s={[1.3, 0.4]} m={m.neon} />
    </group>
    <pointLight position={[-W / 2 + 0.7, 2.0, 0.6]} intensity={5 * flick} distance={4.5} decay={1.6} color={'#ff5a8a'} />
    <pointLight position={[SHOP_FRIDGE[0] - 0.8, 1.1, SHOP_FRIDGE[2]]} intensity={6} distance={4.5} decay={1.5} color={'#a8c8ff'} />
    <pointLight position={[SHOP_TV[0], SHOP_TV[1] - 0.2, SHOP_TV[2] + 0.6]} intensity={0.9} distance={2.2} decay={1.8} color={'#9fe8c0'} />
    {/* clutter: crates, a newspaper bundle, a stool */}
    <Bx p={[-3.6, 0.22, -2.9]} s={[0.55, 0.44, 0.5]} m={m.crate} r={[0, 0.2, 0]} /><Bx p={[-3.5, 0.62, -2.95]} s={[0.5, 0.36, 0.45]} m={m.crate} r={[0, -0.15, 0]} />
    <Contact x={-3.55} z={-2.9} w={1.2} d={1.1} m={m} />
    <Bx p={[2.6, 0.13, 0.15]} s={[0.5, 0.26, 0.36]} m={m.news} r={[0, 0.4, 0]} /><Contact x={2.6} z={0.15} w={0.9} d={0.8} m={m} />
    <group position={[-2.5, 0, -0.2]}>
      <mesh geometry={CYL} material={m.counterTop} position={[0, 0.72, 0]} scale={[0.2, 0.05, 0.2]} castShadow receiveShadow />
      {[0, 1, 2, 3].map((i) => <Bx key={i} p={[Math.cos(i * 1.57 + 0.78) * 0.13, 0.35, Math.sin(i * 1.57 + 0.78) * 0.13]} s={[0.03, 0.7, 0.03]} m={m.dark} r={[Math.sin(i * 1.57 + 0.78) * 0.12, 0, -Math.cos(i * 1.57 + 0.78) * 0.12]} />)}
      <Contact x={0} z={0} w={0.7} d={0.7} m={m} />
    </group>
    {/* thick outer shell so the sun never leaks through the single-sided wall planes */}
    <Bx p={[0, H / 2, back - 0.3]} s={[W, H, 0.4]} m={m.wall} />
    {[-1, 1].map((s) => <Bx key={'sh' + s} p={[s * (W / 2 + 0.25), H / 2, (SHOP.front + back) / 2]} s={[0.4, H + 0.2, SHOP.front - back]} m={m.wall} />)}
  </>;
};

// ---------------- canvas art ----------------
type G = CanvasRenderingContext2D;
function labelTex(col: string, i: number) {
  const {c} = paint(128, 128, 50 + i, (g, _h, r) => {
    g.fillStyle = col; g.fillRect(0, 0, 128, 128);
    g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(0, 44, 128, 34);
    g.fillStyle = col; for (let k = 0; k < 4; k++) g.fillRect(12 + k * 26, 52, 18, 6 + r() * 12);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, 128, 8); g.fillRect(0, 120, 128, 8);
    g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, 10, 128, 4);
  });
  return tex(c);
}
function tvScreen(g: G, w: number, h: number) {
  const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#0c2a3a'); bg.addColorStop(1, '#041018'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#ffd23a'; g.font = 'bold 64px Anton, Impact, sans-serif'; g.fillText('JACKPOT', w / 2, 92);
  g.fillStyle = '#7dff9a'; g.font = 'bold 86px Anton, Impact, sans-serif'; g.fillText('$27,000,000', w / 2, 200);
  g.fillStyle = 'rgba(255,255,255,.06)'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1.5);
}
function nightWindow(g: G, w: number, h: number) {
  const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#0d1838'); sky.addColorStop(0.6, '#1f3a6a'); sky.addColorStop(1, '#2a3550'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  const r = rng(77); g.fillStyle = '#0a0f1e';
  for (let x = 0; x < w;) { const bw = 60 + r() * 90, bh = 150 + r() * 220; g.fillRect(x, h - bh, bw, bh);
    for (let wy = h - bh + 16; wy < h - 30; wy += 26) for (let wx = x + 10; wx < x + bw - 14; wx += 22) if (r() > 0.55) { g.fillStyle = r() > 0.3 ? '#ffc870' : '#9fc0ff'; g.fillRect(wx, wy, 10, 14); g.fillStyle = '#0a0f1e'; }
    x += bw + 6; }
  const lg = g.createRadialGradient(w * 0.7, h * 0.55, 0, w * 0.7, h * 0.55, 120); lg.addColorStop(0, 'rgba(255,210,140,.8)'); lg.addColorStop(1, 'rgba(255,210,140,0)'); g.fillStyle = lg; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(160,190,255,.06)'; g.fillRect(0, 0, w, h);
}
function neonSign(g: G, w: number, h: number) {
  g.clearRect(0, 0, w, h); g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.font = 'bold 110px Anton, Impact, sans-serif'; g.shadowColor = '#ff3a7a'; g.shadowBlur = 26; g.fillStyle = '#ff8ab0'; g.fillText('LOTTO', w / 2, 125);
  g.shadowBlur = 0; g.fillStyle = '#fff0f6'; g.font = 'bold 104px Anton, Impact, sans-serif'; g.fillText('LOTTO', w / 2, 123);
}
function fridgeInside(g: G, w: number, h: number) {
  g.fillStyle = '#cfe2ff'; g.fillRect(0, 0, w, h); const r = rng(13);
  for (let s = 0; s < 4; s++) { const y = 40 + s * 120; g.fillStyle = '#8aa0c0'; g.fillRect(0, y + 96, w, 6);
    for (let x = 10; x < w - 20; x += 26) { g.fillStyle = LABELS[Math.floor(r() * LABELS.length)]; g.fillRect(x, y + 20, 20, 76); g.fillRect(x + 6, y + 6, 8, 16); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 3, y + 26, 4, 60); } }
  g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w * 0.4, 0); g.lineTo(0, h * 0.5); g.fill();
}
function slip(g: G, w: number, h: number) {
  g.fillStyle = '#f4ecd8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8402e'; g.lineWidth = 3; g.strokeRect(4, 4, w - 8, h - 8);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(30 + i * 38, 32 + j * 32, 11, 0, 7); g.strokeStyle = '#c8402e'; g.lineWidth = 2; g.stroke(); }
}
function bigTicket(g: G, w: number, h: number) {
  g.fillStyle = '#fbf3e0'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8402e'; g.fillRect(0, 0, w, 52);
  g.fillStyle = '#fff'; g.font = 'bold 40px Anton, Impact, sans-serif'; g.textAlign = 'left'; g.fillText('VIRGINIA LOTTO', 18, 40);
  [4, 11, 17, 23, 31, 38].forEach((n, i) => { const x = 46 + i * 78, y = 130; g.beginPath(); g.arc(x, y, 32, 0, 7); g.strokeStyle = '#c8402e'; g.lineWidth = 5; g.stroke();
    g.fillStyle = '#2a1d1a'; g.font = 'bold 34px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.fillText(String(n), x, y + 12); });
  g.fillStyle = '#2a1d1a'; g.font = '22px sans-serif'; g.textAlign = 'left'; g.fillText('FEB 15 1992      $1.00', 18, 210);
  for (let x = 330; x < 500; x += 4 + (x % 3)) g.fillRect(x, 190, 2, 40);
}
function lottoPoster(g: G, w: number, h: number) {
  g.fillStyle = '#1f5a8a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd23a'; g.font = 'bold 54px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.fillText('PLAY', w / 2, 70);
  g.fillText('TODAY', w / 2, 130); g.fillStyle = '#fff'; g.font = 'bold 30px Anton, Impact, sans-serif'; g.fillText('WIN BIG', w / 2, 190);
  for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(40 + i * 35, 260, 15, 0, 7); g.fillStyle = ['#c8402e', '#e8b23a', '#3f8d4a'][i % 3]; g.fill(); }
  g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12);
}
function newsprint(g: G, w: number, h: number) {
  g.fillStyle = '#e8e2d2'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2a2a'; g.font = 'bold 30px serif'; g.fillText('THE DAILY', 20, 40);
  for (let y = 60; y < h; y += 10) g.fillRect(14 + (y % 3) * 2, y, w - 40 - (y % 7) * 6, 3);
}

function clockFace(g: G, w: number, h: number) {
  g.fillStyle = '#f4ead6'; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 4, 0, 7); g.fill(); g.strokeStyle = '#2a1d1a'; g.lineWidth = 10; g.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; g.fillStyle = '#2a1d1a'; g.fillRect(w / 2 + Math.sin(a) * 96 - 4, h / 2 - Math.cos(a) * 96 - 4, 8, 8); }
  g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + 50, h / 2 - 30); g.stroke();
  g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 - 10, h / 2 - 84); g.stroke();
}
function hangSign(g: G, w: number, h: number) {
  g.fillStyle = '#1f5a8a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffd23a'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = '#ffd23a'; g.textAlign = 'center'; g.font = 'bold 72px Anton, Impact, sans-serif'; g.fillText('LOTTO', w / 2, 92);
  g.fillStyle = '#fff'; g.font = 'bold 40px Anton, Impact, sans-serif'; g.fillText('PLAY HERE TODAY', w / 2, 152);
}
function doorMat(g: G, w: number, h: number) {
  g.fillStyle = '#5a3a2a'; g.fillRect(0, 0, w, h); g.fillStyle = '#7a5038'; for (let x = 6; x < w; x += 10) g.fillRect(x, 6, 5, h - 12);
  g.strokeStyle = '#2a1a12'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
}
function magCover(g: G, w: number, h: number, i: number) {
  const c = LABELS[(i * 3 + 1) % LABELS.length]; g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = 'bold 26px Anton, Impact, sans-serif';
  g.fillText(['NEWS', 'LIFE', 'CARS', 'SPORT', 'CASH', 'TIME'][i], 8, 32); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(14, 50, w - 28, h - 90);
  g.fillStyle = 'rgba(0,0,0,.35)'; for (let y = h - 34; y < h - 8; y += 8) g.fillRect(10, y, w - 30, 3);
}
function counterSticker(g: G, w: number, h: number) {
  g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 6, 0, 7); g.fill(); g.strokeStyle = '#c8402e'; g.lineWidth = 12; g.stroke();
  g.fillStyle = '#c8402e'; g.textAlign = 'center'; g.font = 'bold 58px Anton, Impact, sans-serif'; g.fillText('WIN', w / 2, h / 2 - 6); g.font = 'bold 40px Anton, Impact, sans-serif'; g.fillText('$27M', w / 2, h / 2 + 44);
}
