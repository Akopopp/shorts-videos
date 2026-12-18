// 26_zaintest Zain3D: a real 3D toon body with a 2D look (RC "capsule + sphere" bodies).
//  - bean torso (lathe) with a painted blazer / shirt / tie texture, egg head, hair cap, thin ink-stroke limbs, ink-dot hands
//  - the face is a painted sticker on a sphere patch of the head: when the head turns, the face slides round it
//  - toon shading from ONE key light (soft 2-band), a violet night fill, a cyan pool rim, one spec band (shiny cloth / hair)
//  - plum outline as an inverted hull, thick on the side away from the key and toward the ground (~3:1)
//  - face: near-white even at night (V ~0.97), a ~0.13 side gradient toward the key, no blush, no catchlights
import React, {useMemo} from 'react';
import * as THREE from 'three';

type V3 = [number, number, number];
const NOINK = 3;
export const KEY_DIR = new THREE.Vector3(-0.62, 0.55, 0.56).normalize();
const lin = (h: string) => new THREE.Color(h);
const LIGHT = {key: lin('#ffdcb4').multiplyScalar(0.9), fill: lin('#6e5fc0').multiplyScalar(0.55), rim: lin('#5fe6ff').multiplyScalar(0.9), rimDir: new THREE.Vector3(-0.8, -0.15, -0.6).normalize()};

// ---------- materials ----------
const TOON_VS = `varying vec3 vN; varying vec3 vW; varying vec2 vUv;
void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
const TOON_FS = `uniform vec3 uCol; uniform sampler2D uMap; uniform float uUseMap; uniform vec3 uKeyDir; uniform vec3 uKey; uniform vec3 uFill; uniform vec3 uRim; uniform vec3 uRimDir; uniform float uSpec; uniform float uShadeLo;
varying vec3 vN; varying vec3 vW; varying vec2 vUv;
void main(){ vec3 n = normalize(vN); vec3 v = normalize(cameraPosition - vW);
  vec3 base = uUseMap > 0.5 ? texture2D(uMap, vUv).rgb : uCol;
  float nl = dot(n, uKeyDir);
  float lit = smoothstep(-0.15, 0.35, nl);                 // soft 2-band toon terminator
  vec3 c = base * (uFill + uKey * mix(uShadeLo, 1.0, lit));
  vec3 h = normalize(uKeyDir + v);
  c += uKey * uSpec * smoothstep(0.94, 0.965, dot(n, h)) * lit;            // one hard spec band (marker gloss)
  float fr = 1.0 - max(dot(n, v), 0.0);
  c += uRim * smoothstep(0.5, 0.8, fr) * max(dot(n, uRimDir), 0.0) * 0.6; // cyan pool bounce on the far edge
  gl_FragColor = vec4(c, 1.0); }`;
function toon(col: string, o: {map?: THREE.Texture; spec?: number; lo?: number} = {}) {
  return new THREE.ShaderMaterial({vertexShader: TOON_VS, fragmentShader: TOON_FS, uniforms: {
    uCol: {value: lin(col)}, uMap: {value: o.map ?? null}, uUseMap: {value: o.map ? 1 : 0}, uKeyDir: {value: KEY_DIR}, uKey: {value: LIGHT.key}, uFill: {value: LIGHT.fill},
    uRim: {value: LIGHT.rim}, uRimDir: {value: LIGHT.rimDir}, uSpec: {value: o.spec ?? 0.25}, uShadeLo: {value: o.lo ?? 0.38}}});
}
// skin: almost flat white-cream; only a gentle gradient toward the key
const SKIN_FS = `uniform vec3 uCol; uniform vec3 uKeyDir; varying vec3 vN; varying vec3 vW; varying vec2 vUv;
void main(){ vec3 n = normalize(vN); float g = 0.5 + 0.5 * dot(n, uKeyDir); vec3 c = uCol * (0.87 + 0.13 * g);
  gl_FragColor = vec4(c, 1.0); }`;
const skinMat = (col: string) => new THREE.ShaderMaterial({vertexShader: TOON_VS, fragmentShader: SKIN_FS, uniforms: {uCol: {value: lin(col)}, uKeyDir: {value: KEY_DIR}}});
// face sticker: the painted features, shaded with the same gradient as the skin under them
const DECAL_FS = `uniform sampler2D uMap; uniform vec3 uKeyDir; varying vec3 vN; varying vec3 vW; varying vec2 vUv;
void main(){ vec4 t = texture2D(uMap, vUv); if (t.a < 0.04) discard; vec3 n = normalize(vN); float g = 0.5 + 0.5 * dot(n, uKeyDir);
  gl_FragColor = vec4(t.rgb * (0.88 + 0.12 * g), t.a); }`;
// outline hull: pushed out along the normal, thicker away from the key and toward the ground
const HULL_VS = `uniform float uW; uniform vec3 uKeyDir;
void main(){ vec3 nW = normalize(mat3(modelMatrix) * normal); float away = 0.5 - 0.5 * dot(nW, uKeyDir); float down = max(-nW.y, 0.0);
  vec4 w = modelMatrix * vec4(position, 1.0); w.xyz += nW * uW * (0.45 + 0.95 * away + 0.35 * down); gl_Position = projectionMatrix * viewMatrix * w; }`;
const HULL_FS = `uniform vec3 uInk; void main(){ gl_FragColor = vec4(uInk, 1.0); }`;
const hullMat = (w: number) => new THREE.ShaderMaterial({vertexShader: HULL_VS, fragmentShader: HULL_FS, side: THREE.BackSide, uniforms: {uW: {value: w}, uKeyDir: {value: KEY_DIR}, uInk: {value: lin('#241726')}}});

// ---------- painted textures ----------
const canvas = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function blazerTex() {
  const c = canvas(1024, 512), g = c.getContext('2d')!, cx = 512;
  g.fillStyle = '#2160c4'; g.fillRect(0, 0, 1024, 512);
  // marker-colouring streaks (glossy, not flat)
  for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(255,255,255,${0.025 + 0.03 * ((i * 37) % 7) / 7})`; g.lineWidth = 6 + (i % 5) * 3; g.beginPath(); const x = (i * 113) % 1024; g.moveTo(x, 0); g.lineTo(x + 30, 512); g.stroke(); }
  // shirt V
  g.fillStyle = '#f7f4ee'; g.beginPath(); g.moveTo(cx - 70, 0); g.lineTo(cx + 70, 0); g.lineTo(cx, 250); g.closePath(); g.fill();
  // tie: knot + blade, tucked in at the V's point
  g.fillStyle = '#e63946'; g.beginPath(); g.moveTo(cx - 20, 8); g.lineTo(cx + 20, 8); g.lineTo(cx + 13, 44); g.lineTo(cx - 13, 44); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(cx - 12, 44); g.lineTo(cx + 12, 44); g.lineTo(cx + 22, 200); g.lineTo(cx, 238); g.lineTo(cx - 22, 200); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(120,10,25,0.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - 12, 44); g.lineTo(cx + 12, 44); g.stroke();
  // lapels (ink lines along the V) and a slightly darker lapel band
  g.strokeStyle = '#1b2e66'; g.lineWidth = 7; g.beginPath(); g.moveTo(cx - 74, 0); g.lineTo(cx - 2, 262); g.moveTo(cx + 74, 0); g.lineTo(cx + 2, 262); g.stroke();
  g.fillStyle = 'rgba(10,25,80,0.22)'; g.beginPath(); g.moveTo(cx - 74, 0); g.lineTo(cx - 120, 0); g.lineTo(cx - 6, 270); g.closePath(); g.fill(); g.beginPath(); g.moveTo(cx + 74, 0); g.lineTo(cx + 120, 0); g.lineTo(cx + 6, 270); g.closePath(); g.fill();
  // front edge + buttons + pocket lines
  g.strokeStyle = '#18295c'; g.lineWidth = 5; g.beginPath(); g.moveTo(cx, 262); g.lineTo(cx - 6, 512); g.stroke();
  g.fillStyle = '#16244f'; for (const y of [318, 392]) { g.beginPath(); g.arc(cx + 14, y, 9, 0, 7); g.fill(); }
  g.lineWidth = 5; g.beginPath(); g.moveTo(cx - 175, 380); g.lineTo(cx - 70, 384); g.moveTo(cx + 70, 384); g.lineTo(cx + 175, 380); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

/** face parameters (all features painted on the sticker) */
export type Face = {lid: number; lx: number; ly: number; wide?: boolean; brow: number; browIn: number; mouth: 'line' | 'wavy' | 'o' | 'frown' | 'flat'; blink?: boolean};
const faceCache = new Map<string, THREE.CanvasTexture>();
// sticker canvas covers phi PI/2 +- 1.2 (u) and theta 0.85..2.35 (v)
const FW = 512, FH = 384, PHI = 2.4, TH0 = 0.85, TH = 1.5;
const fx = (phi: number) => FW / 2 + (phi / PHI) * FW;            // phi offset from the front
const fy = (theta: number) => ((theta - TH0) / TH) * FH;
function faceTex(F: Face) {
  const key = JSON.stringify(F); const hit = faceCache.get(key); if (hit) return hit;
  const c = canvas(FW, FH), g = c.getContext('2d')!; const INK = '#241726';
  g.lineCap = 'round'; g.lineJoin = 'round';
  const ey = fy(1.5), sep = 0.37;
  for (const s of [-1, 1]) {
    const x = fx(s * sep), rx = F.wide ? 39 : 34, ry = F.wide ? 43 : 38;
    if (F.blink) { g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(x - rx, ey + 4); g.quadraticCurveTo(x, ey + 12, x + rx, ey + 4); g.stroke(); continue; }
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, 7); g.fill();
    // pupil (ring eyes when wide: small pupil); clipped to the white
    g.save(); g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, 7); g.clip();
    g.fillStyle = INK; g.beginPath(); g.arc(x + F.lx * 13, ey + F.ly * 13 + 3, F.wide ? 9 : 16, 0, 7); g.fill();
    // upper lid: skin-coloured band from the top down to the lid line (lidded deadpan)
    if (!F.wide && F.lid > 0) { const ly = ey - ry + 2 * ry * F.lid; g.fillStyle = '#fff7f0'; g.fillRect(x - rx - 2, ey - ry - 2, 2 * rx + 4, ly - (ey - ry) + 2);
      g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(x - rx - 1, ly + s * 1.5); g.lineTo(x + rx + 1, ly - s * 1.5); g.stroke(); }
    g.restore();
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, 7); g.stroke();
    // brows: short thick strokes; brow = lift, browIn = inner end up (worry) / down (angry)
    const by = ey - ry - 20 - F.brow * 14, inner = x - s * 26, outer = x + s * 30;
    g.lineWidth = 12; g.beginPath(); g.moveTo(inner, by - F.browIn * 9); g.lineTo(outer, by + F.browIn * 3); g.stroke();
  }
  // glasses: round-rect frames over both eyes + bridge (zain:engineer)
  g.strokeStyle = '#1a1420'; g.lineWidth = 6;
  for (const s of [-1, 1]) { const x = fx(s * sep); g.beginPath(); g.roundRect(x - 52, ey - 44, 104, 86, 26); g.stroke(); }
  g.beginPath(); g.moveTo(fx(-sep) + 52, ey - 8); g.quadraticCurveTo(fx(0), ey - 18, fx(sep) - 52, ey - 8); g.stroke();
  // temples running back toward the ears
  g.beginPath(); g.moveTo(fx(-sep) - 52, ey - 12); g.lineTo(fx(-1.1), ey - 8); g.moveTo(fx(sep) + 52, ey - 12); g.lineTo(fx(1.1), ey - 8); g.stroke();
  // mouth
  const mx = fx(0.02), my = fy(2.02); g.strokeStyle = INK; g.lineWidth = 7; g.save(); g.translate(mx, my); g.scale(1.35, 1.35); g.translate(-mx, -my);
  if (F.mouth === 'o') { g.fillStyle = '#5a1f2a'; g.beginPath(); g.ellipse(mx, my, 9, 12, 0, 0, 7); g.fill(); g.stroke(); }
  else if (F.mouth === 'wavy') { g.beginPath(); g.moveTo(mx - 24, my + 2); g.bezierCurveTo(mx - 12, my - 7, mx - 4, my + 8, mx + 6, my); g.bezierCurveTo(mx + 14, my - 7, mx + 20, my + 4, mx + 26, my); g.stroke(); }
  else if (F.mouth === 'frown') { g.beginPath(); g.moveTo(mx - 22, my + 6); g.quadraticCurveTo(mx, my - 6, mx + 22, my + 6); g.stroke(); }
  else { g.beginPath(); g.moveTo(mx - 20, my + 1); g.quadraticCurveTo(mx, my + (F.mouth === 'flat' ? 0 : 3), mx + 20, my - 1); g.stroke(); }
  g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; faceCache.set(key, t); return t;
}

// ---------- geometry ----------
const torsoGeo = (() => {
  const prof: [number, number][] = [[0.0, 0.33], [0.165, 0.335], [0.192, 0.4], [0.202, 0.48], [0.197, 0.56], [0.183, 0.64], [0.166, 0.72], [0.15, 0.78], [0.122, 0.835], [0.075, 0.872], [0.0, 0.89]];
  const sp = new THREE.SplineCurve(prof.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(40); sp[0].set(0, 0.33); sp[sp.length - 1].set(0, 0.89);
  return new THREE.LatheGeometry(sp, 48, -Math.PI, Math.PI * 2); })();
const HEAD_S: V3 = [0.215, 0.235, 0.2];
const eggify = (g: THREE.BufferGeometry, k = 0.05) => { const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 + k * y)); p.setZ(i, p.getZ(i) * (1 + k * y)); } g.computeVertexNormals(); return g; };
const headGeo = eggify(new THREE.SphereGeometry(1, 48, 36));
const faceGeo = eggify(new THREE.SphereGeometry(1.012, 48, 36, Math.PI / 2 - PHI / 2, PHI, TH0, TH));
const hairGeo = eggify(new THREE.SphereGeometry(1.045, 40, 24, 0, Math.PI * 2, 0, 1.12));
const sphereGeo = new THREE.SphereGeometry(1, 20, 14);

/** a thin ink limb: tube through shoulder -> elbow -> hand */
function limbGeo(a: V3, b: V3, c: V3, r: number) {
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), new THREE.Vector3(2 * b[0] - (a[0] + c[0]) / 2, 2 * b[1] - (a[1] + c[1]) / 2, 2 * b[2] - (a[2] + c[2]) / 2), new THREE.Vector3(...c));
  return new THREE.TubeGeometry(curve, 16, r, 8, false);
}

// ---------- pose ----------
export type Pose = {yaw: number; lean: number; dip: number; hYaw: number; hPitch: number; hRoll: number; sink: number;
  lArm: [V3, V3]; rArm: [V3, V3]};   // [elbow, hand] in body space (x = his left, toward screen right when facing the lens)

export const Zain3D: React.FC<{p: V3; pose: Pose; face: Face}> = ({p, pose, face}) => {
  const M = useMemo(() => ({blazer: toon('#2160c4', {map: blazerTex(), spec: 0.12, lo: 0.7}), skin: skinMat('#fff7f0'), hair: toon('#2b1d16', {spec: 0.12, lo: 0.6}),
    pants: toon('#2b2f3a', {spec: 0.15}), shoe: toon('#1b1618', {spec: 0.5}), limb: toon('#2a2224', {spec: 0.1, lo: 0.7}), hand: toon('#fff7f0', {spec: 0, lo: 0.8}),
    hull: hullMat(0.017), hullThin: hullMat(0.009),
    decal: new THREE.ShaderMaterial({vertexShader: TOON_VS, fragmentShader: DECAL_FS, transparent: true, depthWrite: false, uniforms: {uMap: {value: null}, uKeyDir: {value: KEY_DIR}}}),
    blob: new THREE.MeshBasicMaterial({color: '#05030f', transparent: true, opacity: 0.45, depthWrite: false})}), []);
  M.decal.uniforms.uMap.value = faceTex(face);
  const neck: V3 = [0, 0.86 - pose.sink, 0];
  const L = (n: string) => n;  // keys
  const shoulderL: V3 = [0.15, 0.76, 0.0], shoulderR: V3 = [-0.15, 0.76, 0.0];
  const armL = useMemo(() => limbGeo(shoulderL, pose.lArm[0], pose.lArm[1], 0.019), [JSON.stringify(pose.lArm)]);
  const armR = useMemo(() => limbGeo(shoulderR, pose.rArm[0], pose.rArm[1], 0.019), [JSON.stringify(pose.rArm)]);
  const legs = useMemo(() => [limbGeo([0.075, 0.3, 0], [0.078, 0.17, 0.005], [0.08, 0.05, 0], 0.028), limbGeo([-0.075, 0.3, 0], [-0.078, 0.17, 0.005], [-0.08, 0.05, 0], 0.028)], []);
  const part = (geo: THREE.BufferGeometry, mat: THREE.Material, hull = M.hull, props: Record<string, unknown> = {}) => <>
    <mesh geometry={geo} material={mat} layers={NOINK} {...props} /><mesh geometry={geo} material={hull} layers={NOINK} {...props} /></>;
  void L;
  return <group position={p}>
    {/* contact shadow */}
    <mesh material={M.blob} rotation={[-Math.PI / 2, 0, 0]} position={[0.03, 0.006, -0.02]} scale={[0.27, 0.17, 1]} renderOrder={1} layers={NOINK}><circleGeometry args={[1, 32]} /></mesh>
    <group rotation={[0, pose.yaw, 0]}>
      {/* legs + shoes */}
      {legs.map((g, i) => <React.Fragment key={i}>{part(g, M.pants, M.hullThin)}</React.Fragment>)}
      {[1, -1].map((s) => <React.Fragment key={s}>{part(sphereGeo, M.shoe, M.hullThin, {position: [s * 0.085, 0.035, 0.04], scale: [0.05, 0.035, 0.085]})}</React.Fragment>)}
      {/* upper body: leans / dips from the hips */}
      <group position={[0, 0.27, 0]} rotation={[pose.dip, 0, pose.lean]}><group position={[0, -0.34, 0]}>
        {part(torsoGeo, M.blazer)}
        {part(armL, M.limb, M.hullThin)}{part(armR, M.limb, M.hullThin)}
        {[pose.lArm[1], pose.rArm[1]].map((h, i) => <React.Fragment key={'h' + i}>{part(sphereGeo, M.hand, M.hullThin, {position: h, scale: 0.04})}</React.Fragment>)}
        {/* head: turns as a real 3D egg, the face sticker slides round with it */}
        <group position={neck} rotation={[pose.hPitch, pose.hYaw, pose.hRoll, 'YXZ']}>
          <group position={[0, 0.2, 0]} scale={HEAD_S}>
            {part(headGeo, M.skin)}
            <mesh geometry={faceGeo} material={M.decal} layers={NOINK} renderOrder={3} />
            {/* hair: a cap tipped back so the forehead shows, plus a side-part fringe */}
            <group rotation={[-0.3, 0, 0]}>{part(hairGeo, M.hair)}</group>
            {part(sphereGeo, M.hair, M.hullThin, {position: [0.22, 0.7, 0.55], rotation: [0.7, 0.25, -0.35], scale: [0.62, 0.2, 0.3]})}
            {/* ears */}
            {[1, -1].map((s) => <React.Fragment key={'e' + s}>{part(sphereGeo, M.skin, M.hullThin, {position: [s * 0.97, -0.02, 0.0], scale: [0.09, 0.16, 0.1]})}</React.Fragment>)}
          </group>
        </group>
      </group></group>
    </group>
  </group>;
};
