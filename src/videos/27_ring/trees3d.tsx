// 25_rcroad trees: ready-made leafy tree models (Quaternius "Ultimate Stylized Nature", CC0, via
// github.com/walterpalladino/godot-quaternius-ultimate-stylized-nature), the same textured leaf-card look as RC's trees.
// Each model is lit once and baked into a sprite at load, then drawn as camera-facing instanced cards, so thousands of
// trees cost no more than a few quads each. See MODEL_CREDITS.md.
import React, {useEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {useFrame, useThree} from '@react-three/fiber';
import {FBXLoader} from 'three/examples/jsm/loaders/FBXLoader.js';
import {continueRender, delayRender, staticFile} from 'remotion';

export type TreeSpot = {p: [number, number, number]; h: number; kind: 'round' | 'pine'; c: number};
type V = {f: string; leaf: string; bark: string; tint: string};
const ROUND: V[] = [
  {f: 'NormalTree_1', leaf: 'NormalTree_Leaves_Dark', bark: 'NormalTree_Bark', tint: '#ffffff'},
  {f: 'NormalTree_2', leaf: 'NormalTree_Leaves', bark: 'NormalTree_Bark', tint: '#a9cc66'},
  {f: 'NormalTree_3', leaf: 'NormalTree_Leaves_Dark', bark: 'NormalTree_Bark', tint: '#e8f0d0'},
  {f: 'NormalTree_4', leaf: 'NormalTree_Leaves', bark: 'NormalTree_Bark', tint: '#9bc35c'},
  {f: 'NormalTree_5', leaf: 'NormalTree_Leaves_Dark', bark: 'NormalTree_Bark', tint: '#ffffff'},
];
const PINE: V[] = [
  {f: 'PineTree_1', leaf: 'PineTree_Leaves', bark: 'PineTree_Bark', tint: '#4f7a3a'},
  {f: 'PineTree_2', leaf: 'PineTree_Leaves', bark: 'PineTree_Bark', tint: '#5a8440'},
];
const ALL = [...ROUND, ...PINE];
const PX = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

type Sprite = {tex: THREE.Texture; aspect: number};
const tex = (n: string) => new Promise<THREE.Texture>((res, rej) => new THREE.TextureLoader().load(staticFile(`trees/${n}.png`), (t) => { t.colorSpace = THREE.SRGBColorSpace; res(t); }, undefined, rej));

async function bake(gl: THREE.WebGLRenderer, v: V): Promise<Sprite> {
  const mgr = new THREE.LoadingManager(); mgr.setURLModifier((u) => (u.endsWith('.fbx') ? u : PX)); const ld = new FBXLoader(mgr);
  const [obj, leaf, bark] = await Promise.all([ld.loadAsync(staticFile(`trees/${v.f}.fbx`)), tex(v.leaf), tex(v.bark)]);
  const leafM = new THREE.MeshStandardMaterial({map: leaf, color: v.tint, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.9});
  const barkM = new THREE.MeshStandardMaterial({map: bark, color: '#b59a84', roughness: 0.95});
  obj.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return;
    const pick = (mm: THREE.Material) => (/leaf|leaves/i.test(mm.name) ? leafM : barkM);
    m.material = Array.isArray(m.material) ? m.material.map(pick) : pick(m.material); });
  let b = new THREE.Box3().setFromObject(obj), s = b.getSize(new THREE.Vector3());
  if (s.z > s.y * 1.15) { obj.rotation.x = -Math.PI / 2; obj.updateMatrixWorld(true); b = new THREE.Box3().setFromObject(obj); s = b.getSize(new THREE.Vector3()); }
  const c = b.getCenter(new THREE.Vector3()); obj.position.sub(new THREE.Vector3(c.x, b.min.y, c.z));
  const wrap = new THREE.Group(); wrap.add(obj);
  const sc = new THREE.Scene();
  sc.add(wrap, new THREE.HemisphereLight('#e6f0ff', '#62703e', 1.75), new THREE.AmbientLight('#ffffff', 0.25));
  const sun = new THREE.DirectionalLight('#fff1d6', 3.7); sun.position.set(0.9, 1.6, 1.4); sc.add(sun);
  const w = Math.max(s.x, s.z), h = s.y, H = 512, W = Math.max(64, Math.round((H * w) / h));
  const cam = new THREE.OrthographicCamera(-w / 2, w / 2, h, 0, -w * 4, w * 4); cam.position.set(0, 0, w * 2); cam.lookAt(0, 0, 0);
  const rt = new THREE.WebGLRenderTarget(W, H, {samples: 4});
  const prevRT = gl.getRenderTarget(), prevC = gl.getClearColor(new THREE.Color()), prevA = gl.getClearAlpha(), prevSh = gl.shadowMap.enabled;
  gl.shadowMap.enabled = false; gl.setRenderTarget(rt); gl.setClearColor(0x4f6e2c, 0); gl.clear(); gl.render(sc, cam); // green clear: no dark fringe on the cut leaf edges
  gl.setRenderTarget(prevRT); gl.setClearColor(prevC, prevA); gl.shadowMap.enabled = prevSh;
  return {tex: rt.texture, aspect: w / h};
}

const PLANE = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);
let CACHE: Promise<Sprite[]> | null = null;

export const RAIN_TINT = '#5f8088';
/** Camera-facing tree cards. tint darkens/colours the baked sprites for the time of day (white = baked midday light). */
export const Trees3D: React.FC<{list: TreeSpot[]; tint?: string}> = ({list, tint = '#ffffff'}) => {
  const {gl, invalidate, camera: cam0} = useThree();
  const [sp, setSp] = useState<Sprite[] | null>(null);
  const [hd] = useState(() => delayRender('rc trees'));
  useEffect(() => { if (!CACHE) CACHE = Promise.all(ALL.map((v) => bake(gl, v)));
    CACHE.then((s) => { setSp(s); invalidate(); requestAnimationFrame(() => requestAnimationFrame(() => continueRender(hd))); }).catch((e) => { console.error('trees', e); continueRender(hd); }); }, [gl, hd, invalidate]);
  const groups = useMemo(() => {
    if (!sp) return [];
    const by: TreeSpot[][] = ALL.map(() => []);
    for (const t of list) by[t.kind === 'pine' ? ROUND.length + (t.c % PINE.length) : (t.c + Math.floor(Math.abs(t.p[0] * 3.1 + t.p[2] * 1.7))) % ROUND.length].push(t);
    return by.map((L, i) => {
      const mat = new THREE.MeshBasicMaterial({map: sp[i].tex, alphaTest: 0.5, side: THREE.DoubleSide, color: tint}); if (tint !== '#ffffff' && tint !== RAIN_TINT) mat.color.multiplyScalar(1.4); // dusk: low warm sun lights the crowns (RC 19-27 s trees read bright yellow-green)
      const im = new THREE.InstancedMesh(PLANE, mat, Math.max(1, L.length)); im.count = L.length; im.frustumCulled = false; im.castShadow = true; im.layers.set(3); // NOINK: no ink lines on leaf cards (RC trees have none)
      im.customDepthMaterial = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: sp[i].tex, alphaTest: 0.5});
      const col = new THREE.Color();
      const m = new THREE.Matrix4(), qq = new THREE.Quaternion(), ee = new THREE.Euler();
      L.forEach((t, k) => { ee.set(0, Math.atan2(cam0.position.x - t.p[0], cam0.position.z - t.p[2]), 0); qq.setFromEuler(ee);
        im.setMatrixAt(k, m.compose(new THREE.Vector3(t.p[0], 0, t.p[2]), qq, new THREE.Vector3(t.h * sp[i].aspect, t.h, 1))); });
      L.forEach((t, k) => { const v = 0.86 + ((Math.abs(t.p[0] * 7.3 + t.p[2] * 3.1) % 1) * 0.2); im.setColorAt(k, col.setScalar(v)); });
      return {im, L, aspect: sp[i].aspect};
    });
  }, [sp, list, tint, cam0]);
  const m4 = useMemo(() => new THREE.Matrix4(), []), q = useMemo(() => new THREE.Quaternion(), []), e = useMemo(() => new THREE.Euler(), []);
  const pos = useMemo(() => new THREE.Vector3(), []), scl = useMemo(() => new THREE.Vector3(), []);
  useFrame(({camera}) => {
    for (const g of groups) { g.L.forEach((t, k) => {
      e.set(0, Math.atan2(camera.position.x - t.p[0], camera.position.z - t.p[2]), 0); q.setFromEuler(e);
      g.im.setMatrixAt(k, m4.compose(pos.set(t.p[0], 0, t.p[2]), q, scl.set(t.h * g.aspect, t.h, 1))); });
      g.im.instanceMatrix.needsUpdate = true; }
  });
  return <group>{groups.map((g, i) => <primitive key={i} object={g.im} />)}</group>;
};
