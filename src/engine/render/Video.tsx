// PATH: code/src/engine/render/Video.tsx   (REPLACES the file - v4 part B)
// The composition every video renders (story = @story).
// ARCTIC v1: per-set practicals (LAMP_GLOWS, SHAFTS, STORE_LIGHTS, SHADOW_BOX exports of the story set.tsx); old sets unchanged.
// v2: RC captions (per-word pop), foreground pass. v3: DOF_SCALE, wide-shot fog x2, one-line captions.
// v4:
//  - TRENDING CAPTIONS when the story timeline exports CAPTION_STYLE = 'rc2' (engine/render/captions.ts: measured word layout, spoken
//    word yellow + pop, 1-3 words, one line, one size, never overlapping). Other videos keep the v3 caption.
//  - CLOUD WIPE: the story set.tsx may export CLOUD_WIPES = [{t, d}] - a soft cloud drifts across the lens and covers the whole frame
//    for ~0.3 s around real time t (hides a camera cut; d = half duration of the pass, default 0.5 s)
import '@fontsource/archivo-black/400.css';
import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, Audio, staticFile, delayRender, continueRender, getInputProps} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree, useFrame} from '@react-three/fiber';
import {EffectComposer} from '@react-three/postprocessing';
import {BlendFunction, BloomEffect, NoiseEffect, ToneMappingEffect, ToneMappingMode} from 'postprocessing';
import * as THREE from 'three';
import {InkPass, GradeEffect, GradeParams, LensBlur, NOINK} from '../look/ink';
import {LOOK_LIGHT, LOOK_FOG, LOOK_CHAR_TINT, LOOK_HALO, LOOK_GRADE, LOOK_BLACK, LOOK_BLOOM, LOOK_NOISE, LOOK_DOF, LOOK_BG, LOOK_PREM, LOOK_COLOUR, RENDER_CAM, todAt, isPolar, X, XV} from '../look/look';
import {AOPass, PREM, ColourEffect} from '../look/premium';
import {FinEffect} from '../look/fin';
import {TOTAL, shotAt, type V3, warp} from '../core/clock';
import {stage, velocities} from '../core/staging';
import {camAt, applyCam, flashAt, Cam} from '../camera/camera';
import {SAFE_AREA} from '../camera/takes_api';
import {Character, setCharTint, CARD_SHADOW, charPts3d} from '../chars/rig';
import {setFaceLight, sunOffset} from '../chars/faceLight';
import {WORDS, CAPS} from '@story/timeline';
import * as TLX from '@story/timeline';
import {INTERIOR} from '@story/look';
import * as SETMOD from '@story/set';
import {AUDIO, SetBefore, SetAfter, useSetData} from '@story/set';
const OVERLAY = (SETMOD as unknown as {Overlay?: React.FC<{f: number; width: number; height: number}>}).Overlay;
import {moodAt} from '../kits/grocery/store';
import {CAP, buildCaptions, captionAt, popScale, capCentre} from './captions';
export {TOTAL};
const plane = new THREE.PlaneGeometry(1, 1);
const SETX = SETMOD as unknown as {LAMP_GLOWS?: V3[]; SHAFTS?: [number, number][]; STORE_LIGHTS?: boolean; SHADOW_BOX?: [number, number, number, number]; DOF_SCALE?: number;
  CLOUD_WIPES?: {t: number; d?: number}[]};
const TL = TLX as unknown as {CAPTION_STYLE?: string};
const LAMPS: V3[] = SETX.LAMP_GLOWS ?? [[0, 2.95, -10], [0, 2.95, -6], [0, 2.95, -2], [0, 2.95, 1.5]];
const SHAFTS: [number, number][] = SETX.SHAFTS ?? [[-0.9, -3], [0.7, -7], [0.2, 0]];
const STORE_LIGHTS = SETX.STORE_LIGHTS !== false;
const SHADOW_BOX: [number, number, number, number] = SETX.SHADOW_BOX ?? [-40, 40, 2, 16];
const DOF_SCALE = SETX.DOF_SCALE ?? 1;
const WIPES = SETX.CLOUD_WIPES ?? [];
const RC2 = TL.CAPTION_STYLE === 'rc2';

/** kit stories: character cards live on the NOINK layer - the shadow cameras must see that layer so the figures cast real shadows */
const cardLayer = (l: THREE.Light) => { if (CARD_SHADOW.on && l.shadow) l.shadow.camera.layers.enable(NOINK); };
/** interior pendant spot (story set.tsx may tune it: export IN_SPOT_OVR) */
const IN_SPOT = {angle: 0.95, penumbra: 0.85, dist: 8, col: '#ffcf8a', map: 512, radius: 4, ...((SETMOD as unknown as {IN_SPOT_OVR?: object}).IN_SPOT_OVR ?? {})};
const Rig: React.FC<{c: Cam}> = ({c}) => { const {camera} = useThree(); const pc = camera as THREE.PerspectiveCamera;
  // kit stories (RENDER_CAM.auto): near plane follows the shot - far for wide shots (no stripe artifacts), close for macro inserts
  if (RENDER_CAM.auto) pc.near = Math.min(RENDER_CAM.near, Math.max(0.02, c.p.distanceTo(c.l) * 0.12));
  applyCam(pc, c); return null; };
const col = (h: string) => new THREE.Color(h);
const mix = (a: string, b: string, k: number) => col(a).lerp(col(b), k);
const radial = (inner = 0.35) => { if (typeof document === 'undefined') return null as any; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(inner, 'rgba(255,255,255,0.45)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const glowTex = radial();
const shaftTex = (() => { if (typeof document === 'undefined') return null as any; const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d')!;
  const v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, 'rgba(255,255,255,0.9)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 64, 256);
  g.globalCompositeOperation = 'destination-in'; const h = g.createLinearGradient(0, 0, 64, 0); h.addColorStop(0, 'rgba(0,0,0,0)'); h.addColorStop(0.5, 'rgba(0,0,0,1)'); h.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = h; g.fillRect(0, 0, 64, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();

const Lights: React.FC<{f: number; extra: string[]; at: THREE.Vector3}> = ({f, extra, at}) => {
  const tod = todAt(f), polar = isPolar(tod), k = polar ? 0 : moodAt(f);
  const spotT = useMemo(() => new THREE.Object3D(), []), keyT = useMemo(() => new THREE.Object3D(), []), poolT = useMemo(() => new THREE.Object3D(), []);
  const sh = shotAt(f), wk = !!INTERIOR && INTERIOR.shots.includes(sh.name);
  const ox = wk ? INTERIOR.centre[0] : Math.max(SHADOW_BOX[0], Math.min(SHADOW_BOX[1], at.x)), oz = wk ? INTERIOR.centre[1] : Math.max(SHADOW_BOX[2], Math.min(SHADOW_BOX[3], at.z));
  const sw = extra.includes('sunsweep') ? (sh.t - 0.5) * 2 : 0;
  const P = LOOK_PREM, IN = wk ? P.interior : null;
  keyT.position.set(ox, 0, oz); poolT.position.set(...(IN ? INTERIOR.pool : [2.6, 0, 2.7]) as V3);
  const L0 = LOOK_LIGHT[tod];
  const L = {...L0, hemiI: L0.hemiI * XV('fill', 1), ambI: L0.ambI * XV('fill', 1), sunI: L0.sunI * XV('sun', 1)};
  { const ev = XV('ev', 1); L.sunI *= ev; L.hemiI *= ev; L.ambI *= ev; L.rimI *= ev; L.bounceI *= ev; }
  if (IN) { L.sunI *= IN.sun; L.hemiI *= IN.sky; L.ambI *= IN.amb; L.rimI *= IN.rim; }
  const SH = P.shadow.extent, SM = P.shadow.mapSize;
  const sunD = sunOffset(L.sunOff, sw); PREM.premSunDir.value.copy(sunD).normalize();
  const sd = PREM.premSunDir.value, sunP: V3 = P.shadow.dist > 0 ? [ox + sd.x * P.shadow.dist, sd.y * P.shadow.dist, oz + sd.z * P.shadow.dist] : [ox + sunD.x, sunD.y, oz + sunD.z];
  const sun = mix(L.sun, '#6d86e8', k), amb = mix(L.amb, '#4a62c8', k);
  const spot = extra.includes('spot') || extra.includes('spot2');
  spotT.position.set(...(extra.includes('spot2') ? [1.2, 0, 1.2] as V3 : [0, 0, 1.2] as V3));
  const bias = polar ? -0.0006 : -0.0004, nb = polar ? 0.045 : 0.03;
  return (<>
    <primitive object={spotT} /><primitive object={keyT} /><primitive object={poolT} />
    <ambientLight intensity={L.ambI + 0.3 * k} color={amb} />
    <hemisphereLight args={[mix(L.skyFill, '#4a62c0', k), mix(L.groundFill, '#141c40', k), L.hemiI + 0.1 * k]} />
    <directionalLight onUpdate={cardLayer} position={sunP} target={keyT} intensity={L.sunI - 1.8 * k} color={sun} castShadow={L.sunI - 1.8 * k > 0.001} shadow-mapSize={[SM, SM]}
      shadow-camera-left={-SH} shadow-camera-right={SH} shadow-camera-top={SH} shadow-camera-bottom={-SH} shadow-camera-near={1} shadow-camera-far={P.shadow.far} shadow-bias={bias} shadow-normalBias={nb} shadow-radius={L.shadowRadius} />
    <directionalLight position={[ox - 4, 4, oz - 9]} intensity={L.rimI + 0.35 * k} color={mix(L.rim, '#7fa0ff', k)} />
    <directionalLight position={[0, -2, 6]} intensity={L.bounceI * (1 - k)} color={L.bounce} />
    {spot && <spotLight position={[0.3, 3.4, 1.6]} target={spotT} angle={0.38} penumbra={0.9} intensity={70} color={'#fff0d4'} castShadow shadow-bias={-0.0004} />}
    {STORE_LIGHTS && k > 0.02 && <spotLight position={[2.6, 3.0, 2.3]} target={poolT} angle={0.62} penumbra={1} decay={1.6} distance={9} intensity={22 * k} color={'#ffb35e'} />}
    {STORE_LIGHTS && k > 0.02 && <pointLight position={[2.6, 2.6, 4.6]} intensity={4 * k} distance={7} color={'#7f9cff'} />}
    {STORE_LIGHTS && k < 0.98 && <pointLight position={[0, 2.8, 1.5]} intensity={5 * (1 - k)} distance={9} color={'#ffcf8a'} />}
    {wk && !IN && <pointLight position={INTERIOR.warm} intensity={14} distance={9} decay={1.4} color={'#ffd9a0'} />}
    {IN && <spotLight onUpdate={cardLayer} position={INTERIOR.lamp} target={poolT} angle={IN_SPOT.angle} penumbra={IN_SPOT.penumbra} intensity={IN.lamp} distance={IN_SPOT.dist} decay={1.5} color={IN_SPOT.col} castShadow shadow-mapSize={[IN_SPOT.map, IN_SPOT.map]} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-radius={IN_SPOT.radius} />}
    {IN && <pointLight position={INTERIOR.lampPt} intensity={4 * XV('lpt', 1)} distance={5} decay={1.6} color={'#ffcf8a'} />}
    {IN && IN.cool > 0 && <pointLight position={INTERIOR.cool} intensity={IN.cool} distance={8} decay={1.4} color={'#8eaaf0'} />}
  </>);
};

const addMat = (c: string, o: number, map: THREE.Texture) => new THREE.MeshBasicMaterial({color: c, map, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, fog: false});
const FX: React.FC<{f: number; people: {p: V3}[]; carts: {p: V3}[]; cam: THREE.Vector3}> = ({f, people, carts, cam}) => {
  const tod = todAt(f), k = isPolar(tod) ? 0 : moodAt(f);
  const mats = useMemo(() => ({
    contact: new THREE.MeshBasicMaterial({color: '#0a0818', map: glowTex, transparent: true, opacity: 0.6, depthWrite: false, fog: false}),
    halo: addMat('#ffffff', 0.2, glowTex), lamp: addMat('#ffffff', 0.8, glowTex), shaft: addMat('#ffffff', 0.1, shaftTex),
  }), []);
  const H = LOOK_HALO[tod]; mats.halo.color.set(mix(H.color, '#7f9cff', k)); mats.halo.opacity = H.opacity + 0.1 * k;
  mats.lamp.color.set(mix('#ffd490', '#ffb060', k)); mats.lamp.opacity = 0.5 + 0.2 * k;
  mats.shaft.color.set(mix('#ffe0a8', '#6f8cff', k)); mats.shaft.opacity = 0.11 * (1 - k);
  mats.contact.opacity = (isPolar(tod) ? 0.45 : 0.55) + 0.1 * k;
  const ry = (p: V3) => Math.atan2(cam.x - p[0], cam.z - p[2]);
  return (<>
    {(carts ?? []).map((c, i) => <mesh key={'c' + i} geometry={plane} material={mats.contact} rotation={[-Math.PI / 2, 0, 0]} position={[c.p[0], c.p[1] + 0.008, c.p[2]]} scale={[1.0, 0.7, 1]} renderOrder={1} />)}
    {people.map((p, i) => <group key={'p' + i}>
      <mesh geometry={plane} material={mats.contact} rotation={[-Math.PI / 2, 0, 0]} position={[p.p[0], p.p[1] + 0.009, p.p[2]]} scale={[0.95, 0.55, 1]} renderOrder={1} />
      <mesh geometry={plane} material={mats.halo} rotation={[0, ry(p.p), 0]} position={[p.p[0] - Math.sin(ry(p.p)) * 0.12, p.p[1] + 0.95, p.p[2] - Math.cos(ry(p.p)) * 0.12]} scale={[1.7, 2.3, 1]} renderOrder={-1} />
    </group>)}
    {LAMPS.map((l, i) => <mesh key={'l' + i} geometry={plane} material={mats.lamp} position={[l[0], l[1] - 0.12, l[2] + 0.2]} rotation={[0, ry(l), 0]} scale={1.3} />)}
    {SHAFTS.map(([x, z], i) => <mesh key={'s' + i} geometry={plane} material={mats.shaft} position={[x, 1.8, z]} rotation={[0, 0.5, 0.28]} scale={[0.9, 4, 1]} />)}
  </>);
};

const FG_MATS = (() => { if (typeof document === 'undefined') return null as any; const soft = radial(0.55);
  return {snow: new THREE.MeshBasicMaterial({map: soft, color: '#e8eeff', transparent: true, opacity: 0.85, depthTest: false, depthWrite: false, fog: false}),
    post: new THREE.MeshBasicMaterial({color: '#1a1c28', transparent: true, opacity: 0.9, depthTest: false, depthWrite: false, fog: false}),
    sign: new THREE.MeshBasicMaterial({color: '#c8342a', transparent: true, opacity: 0.9, depthTest: false, depthWrite: false, fog: false})}; })();
const FgPass: React.FC<{c: Cam}> = ({c}) => {
  if (!c.fg) return null;
  const fwd = c.l.clone().sub(c.p).normalize(), right = fwd.clone().cross(new THREE.Vector3(0, 1, 0)).normalize(), up = right.clone().cross(fwd);
  const d = 0.7, halfW = Math.tan((c.fov * Math.PI) / 360) * d * (9 / 16), x = c.fg.side * (1.3 - 2.6 * c.fg.u) * halfW;
  const pos = c.p.clone().addScaledVector(fwd, d).addScaledVector(right, x).addScaledVector(up, c.fg.kind === 'snow' ? -0.4 * halfW : 0);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, up, fwd.clone().negate()));
  const s: [number, number, number] = c.fg.kind === 'snow' ? [halfW * 0.55, halfW * 0.5, 1] : c.fg.kind === 'post' ? [halfW * 0.12, halfW * 6, 1] : [halfW * 0.6, halfW * 0.4, 1];
  return <mesh geometry={plane} material={FG_MATS[c.fg.kind]} position={pos} quaternion={q} scale={s} renderOrder={1000} layers={3} />;
};

const GRADE_NIGHT: GradeParams = {ky: [0.02, 0.1, 0.25, 0.5, 0.78, 0.93, 1], sat: [1.1, 1.0, 0.85], tintS: [0.05, -0.02], tintM: [0.045, -0.02], tintH: [0.015, 0.0], vig: [0.42, 0.36]};
const _sv = new THREE.Vector3();
const Post: React.FC<{k: number; focus: number; cInf: number; tod: ReturnType<typeof todAt>; anchor: THREE.Vector3}> = ({k, focus, cInf, tod, anchor}) => {
  const {camera, scene} = useThree();
  const fx = useMemo(() => {
    const b = new BloomEffect({blendFunction: BlendFunction.ADD, intensity: LOOK_BLOOM.intensity, luminanceThreshold: LOOK_BLOOM.threshold, luminanceSmoothing: LOOK_BLOOM.smoothing, mipmapBlur: true, levels: 6, radius: LOOK_BLOOM.radius});
    const g = new GradeEffect(LOOK_GRADE.day, 1); g.black = LOOK_BLACK;
    const n = new NoiseEffect({blendFunction: BlendFunction.OVERLAY, premultiply: true}); n.blendMode.opacity.value = LOOK_NOISE;
    const tm = X('agx') ? ToneMappingMode.AGX : X('aces') ? ToneMappingMode.ACES_FILMIC : X('reinhard') ? ToneMappingMode.REINHARD2 : ToneMappingMode.NEUTRAL;
    const A = LOOK_PREM.ao, ao = new AOPass(camera as THREE.PerspectiveCamera, {radius: XV('aor', A.radius), strength: XV('ao', A.strength), bias: 0.004, color: A.color, scale: A.scale, gain: XV('aog', A.gain)});
    const cv = LOOK_COLOUR ? new ColourEffect(LOOK_COLOUR.day) : null;
    return {ao, ink: new InkPass(scene, camera as THREE.PerspectiveCamera), bloom: b, tone: new ToneMappingEffect({mode: tm}), grade: g, noise: n, lens: new LensBlur({maxCoC: 18, nearScale: 1.1}), cv, fin: new FinEffect()};
  }, [camera, scene]);
  fx.lens.focus = Math.max(0.3, focus); fx.lens.cInf = cInf * LOOK_DOF.cInfScale * DOF_SCALE; fx.lens.farDim = 0.08;
  { const G = LOOK_GRADE[tod]; fx.grade.set({...G, sat: [G.sat[0], G.sat[1], XV('hsat', G.sat[2])]}, GRADE_NIGHT, k); }
  fx.bloom.intensity = LOOK_BLOOM.intensity + 0.25 * k + (tod === 'polar' ? XV('pbloom', 0.12) : 0);
  const P = LOOK_PREM;
  PREM.premCookie.value.x = XV('cookie', isPolar(tod) ? 0 : P.cookie.strength); PREM.premCookie.value.y = XV('ck', P.cookie.tile); PREM.premMacro.value.x = XV('macro', P.macro); PREM.premMacro.value.w = XV('macroh', P.macroGround); PREM.premGround.value.x = XV('ground', P.ground);
  fx.ao.enabledAO = XV('ao', P.ao.strength) > 0; fx.ao.debug = XV('aodbg', 0);
  { camera.updateMatrixWorld(); _sv.copy(anchor).project(camera); }
  fx.ao.set({subj: new THREE.Vector2(_sv.x * 0.5 + 0.5, _sv.y * 0.5 + 0.5), pool: [XV('pool', P.pool.gain), XV('edge', P.pool.edge), XV('poolr', P.pool.radius)], fg: [XV('fg', 0), 0.35, 0.85], focus});
  fx.bloom.luminanceMaterial.threshold = XV('bt', LOOK_BLOOM.threshold); fx.bloom.intensity *= XV('bi', 1);
  fx.ink.set(P.ink); fx.fin.sync();
  if (fx.cv && LOOK_COLOUR) fx.cv.set(LOOK_COLOUR[tod]);
  if (X('nograde')) fx.grade.amount = 0; if (X('nolens')) fx.lens.cInf = 0; if (X('nonoise')) fx.noise.blendMode.opacity.value = 0; if (X('nobloom')) fx.bloom.intensity = 0;
  useEffect(() => () => { fx.ink.dispose(); fx.lens.dispose(); fx.ao.dispose(); }, [fx]);
  return useMemo(() => (
    <EffectComposer multisampling={4}>
      <primitive object={fx.ao} dispose={null} /><primitive object={fx.bloom} dispose={null} />{!X('noink') && <primitive object={fx.ink} dispose={null} />}
      <primitive object={fx.lens.pre} dispose={null} /><primitive object={fx.lens.main} dispose={null} />
      {!X('notone') && <primitive object={fx.tone} dispose={null} />}{fx.cv && !X('nocolour') && <primitive object={fx.cv} dispose={null} />}<primitive object={fx.grade} dispose={null} /><primitive object={fx.fin} dispose={null} /><primitive object={fx.noise} dispose={null} />
    </EffectComposer>), [fx]);
};

// ---------- v3 captions (other videos): ONE line, ONE size, per-word pop-in ----------
const CAP_Y = 0.62;
const popIn = (dt: number) => { if (dt < 0) return 0; const t = Math.min(1, dt / 0.16), c = 2.2; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const CaptionV3: React.FC<{f: number; width: number; height: number}> = ({f, width, height}) => {
  const t = f / 30; let ci = -1;
  for (let i = 0; i < CAPS.length; i++) if (WORDS[CAPS[i][0]][1] <= t) ci = i;
  if (ci < 0) return null;
  const [a, b] = CAPS[ci], end = WORDS[b][2] + 0.6, next = CAPS[ci + 1] ? WORDS[CAPS[ci + 1][0]][1] : 1e9;
  if (t > Math.min(end, next)) return null;
  const k = width / 1080, words = WORDS.slice(a, b + 1).map((w) => ({txt: w[0].replace(/["”“]/g, '').toLowerCase(), t0: w[1]}));
  const avail = width * (1 - SAFE_AREA.right) - 80 * k, chars = words.reduce((s, w) => s + w.txt.length, 0) + (words.length - 1) * 0.8;
  const fs = Math.min(82 * k, avail / Math.max(1, chars * 0.68));
  const cx = (width * (1 - SAFE_AREA.right)) / 2;
  return (
    <div style={{position: 'absolute', left: cx, top: height * CAP_Y, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center',
      fontFamily: '"Archivo Black", Impact, sans-serif', fontSize: fs, lineHeight: 1, color: '#fff'}}>
      {words.map((w, i) => { const s = popIn(t - w.t0);
        return <span key={i} style={{display: 'inline-block', margin: `0 ${fs * 0.14}px`, transform: `scale(${s.toFixed(3)})`, transformOrigin: '50% 70%', opacity: s > 0 ? 1 : 0,
          WebkitTextStroke: `${fs * 0.15}px #0b0a14`, paintOrder: 'stroke fill', textShadow: `0 ${fs * 0.06}px 0 rgba(0,0,0,.55)`}}>{w.txt}</span>; })}
    </div>
  );
};
// ---------- v4 trending captions (CAPTION_STYLE 'rc2') ----------
let capFontP: Promise<void> | null = null;
/** RC caption font (Montserrat variable, OFL) from public/fonts; resolves even if loading fails (falls back to Archivo Black) */
const loadCapFont = () => (capFontP ??= typeof document === 'undefined' ? Promise.resolve() :
  new FontFace('RCCap', `url(${staticFile('fonts/Montserrat-wght.ttf')})`, {weight: '100 900'}).load().then((ff) => { document.fonts.add(ff); }).catch(() => undefined));
/** v29: real caption widths from the loaded font (canvas measureText) instead of the Archivo Black advance table */
let capCtx: CanvasRenderingContext2D | null = null;
const installCapMeasure = () => { if (typeof document === 'undefined' || CAP.measure) return; capCtx = document.createElement('canvas').getContext('2d');
  if (capCtx) CAP.measure = (txt: string, size: number) => { capCtx!.font = `${CAP.weight} ${size}px ${CAP.font}`; return capCtx!.measureText(txt).width; }; };
const CaptionRC2: React.FC<{f: number; width: number; height: number}> = ({f, width, height}) => {
  const [fh] = useState(() => (CAP.whole ? delayRender('rc caption font') : null));
  const [measured, setMeasured] = useState(false);
  useEffect(() => { if (fh !== null) loadCapFont().then(() => { installCapMeasure(); setMeasured(true); }); }, [fh]);
  useEffect(() => { if (measured && fh !== null) continueRender(fh); }, [measured, fh]);
  const chunks = useMemo(() => buildCaptions(WORDS as [string, number, number][], CAPS as [number, number][], width), [width, measured]);
  const t = f / 30, hit = captionAt(chunks, t); if (!hit) return null;
  const {chunk, active} = hit, {cx, cy} = capCentre(width, height), fs = chunk.size;
  if (CAP.whole) return (
    <div style={{position: 'absolute', left: cx, top: cy, transform: 'translate(-50%, -50%)', fontFamily: CAP.font, fontWeight: CAP.weight, fontSize: fs, lineHeight: 1,
      whiteSpace: 'nowrap', color: CAP.fill, pointerEvents: 'none', WebkitTextStroke: `${(fs * CAP.outlineEm * 2).toFixed(2)}px ${CAP.ink}`, paintOrder: 'stroke fill',
      textShadow: `0 ${(fs * 0.05).toFixed(1)}px ${(fs * 0.12).toFixed(1)}px rgba(0,0,0,.55)`}}>{chunk.words.map((w) => w.txt).join(' ')}</div>
  );
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width, height, pointerEvents: 'none'}}>
      {chunk.words.map((w, i) => { const on = i === active, s = on ? popScale(t - w.t0) : 1;
        return <div key={i} style={{position: 'absolute', left: cx + w.x, top: cy, transform: `translate(-50%, -50%) scale(${s.toFixed(3)})`, transformOrigin: '50% 55%',
          fontFamily: '"Archivo Black", Impact, sans-serif', fontSize: fs, lineHeight: 1, whiteSpace: 'nowrap', color: on ? CAP.hi : CAP.fill,
          WebkitTextStroke: `${(fs * CAP.outlineEm * 2).toFixed(2)}px ${CAP.ink}`, paintOrder: 'stroke fill',
          textShadow: `0 ${(fs * 0.06).toFixed(1)}px ${(fs * 0.14).toFixed(1)}px rgba(0,0,0,.6)`}}>{w.txt}</div>; })}
    </div>
  );
};
// ---------- v4 cloud wipe across the lens ----------
const CloudWipe: React.FC<{rt: number; width: number; height: number}> = ({rt, width: W, height: H}) => {
  for (const w of WIPES) {
    const D = w.d ?? 0.5, u = (rt - (w.t - D)) / (2 * D);
    if (u <= 0 || u >= 1) continue;
    const C = 3.4 * W, left = W - (C + W) * u, sc = 1 + 0.18 * Math.sin(Math.PI * u), dy = -0.05 * H * (u - 0.5);
    const puffs: [number, number, number][] = [];
    for (let i = 0; i < 9; i++) { const yy = (H * (i + 0.5)) / 9;
      puffs.push([0.5 * W + (i % 2 ? -0.12 : 0.05) * W, yy, (0.22 + 0.1 * ((i * 0.37) % 1)) * W]);
      puffs.push([2.9 * W + (i % 2 ? 0.1 : -0.06) * W, yy, (0.24 + 0.1 * ((i * 0.61) % 1)) * W]); }
    return (
      <div style={{position: 'absolute', left, top: dy, width: C, height: H, transform: `scale(${sc.toFixed(3)})`, transformOrigin: `${(W * 0.5 - left).toFixed(0)}px 50%`, filter: `blur(${(W * 0.022).toFixed(1)}px)`}}>
        <div style={{position: 'absolute', left: 0.5 * W, top: -0.12 * H, width: 2.4 * W, height: 1.24 * H, background: 'linear-gradient(180deg,#e4e9fb,#aeb9df)'}} />
        {puffs.map(([x, y, r], i) => <div key={i} style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: 'radial-gradient(circle at 40% 35%, #f2f5fe, #aab5dc)'}} />)}
      </div>
    );
  }
  return null;
};

const fontsReady = typeof document !== 'undefined' ? document.fonts.load('400 80px "Archivo Black"').then(() => document.fonts.ready) : Promise.resolve();
export const Video: React.FC = () => {
  const f = useCurrentFrame(), {width, height} = useVideoConfig();
  const [ready, setReady] = useState(false);
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => { Promise.all([fontsReady, (SETMOD as unknown as {preloadSetData?: () => Promise<void>}).preloadSetData?.()]).then(() => { setReady(true); continueRender(h); }); }, [h]);
  if (!ready) return null;
  return <Inner f={warp(f / 30) * 30} rt={f / 30} width={width} height={height} />;
};

// Dec 16 QA probe: per frame, every person's head as screen pixels + two geometry checks, logged as "QA {...}" for tools (stills_dbg -> qa_heads.json)
//  roof: a ray straight up from the head centre hits a non-character mesh below the head top (head poking through a roof / ceiling)
//  face: a hand sits inside the lower face (arm or prop drawn over the mouth)
import {AuditPass, AUDIT} from '../check/audit3d';
const AUDIT_ON = !!(getInputProps() as any).audit;
const QAProbe: React.FC<{f: number; people: any[]; cam: THREE.Vector3; vel: any[]}> = ({f, people, cam, vel}) => {
  const {scene, camera, size} = useThree();
  const last = React.useRef('');
  useFrame(() => {
    if (typeof window === 'undefined') return;
    scene.updateMatrixWorld(true); (camera as THREE.PerspectiveCamera).updateMatrixWorld(true);
    const meshes: THREE.Object3D[] = []; scene.traverse((o) => { if ((o as any).isMesh && (o as any).geometry) meshes.push(o); });
    const cast = (r: THREE.Raycaster) => { const all: THREE.Intersection[] = []; for (const m of meshes) { try { r.intersectObject(m, false, all); } catch (e) { /* skip */ } } return all.sort((a, b) => a.distance - b.distance); };
    const rc = new THREE.Raycaster(), px = (v: THREE.Vector3) => { const q = v.clone().project(camera); return [Math.round((q.x + 1) / 2 * size.width), Math.round((1 - q.y) / 2 * size.height), q.z]; };
    const solid = (o: THREE.Object3D) => { let x: THREE.Object3D | null = o; while (x) { if ((x as any).userData?.qaChar) return false; x = x.parent; } const m = (o as any).material; return !(m && (m.transparent && m.opacity < 0.95)) && (o as any).isMesh; };
    const out = people.map((c, i) => { try {
      const q = charPts3d(c, f, cam, vel[i]), h = px(q.head), t = px(q.top), ch = px(q.chin), l = px(q.cheekL), r = px(q.cheekR);
      const bot = c.sit ? q.hips.y + 0.12 : q.top.y; rc.set(new THREE.Vector3(q.head.x, q.top.y + 1.5, q.head.z), new THREE.Vector3(0, -1, 0)); rc.far = 1.5 + Math.max(0, q.top.y - bot);
      const hits = c.sit ? cast(rc) : [], first = hits.find((x) => solid(x.object)), hit = first && first.point.y > bot && first.point.y < q.top.y ? first : undefined;
      const fx0 = Math.min(l[0], r[0]), fx1 = Math.max(l[0], r[0]), ey = px(q.eyes)[1], cy = ch[1];
      const my = ey + 0.35 * (cy - ey), inR = (a: number[]) => a[0] > fx0 + 0.15 * (fx1 - fx0) && a[0] < fx1 - 0.15 * (fx1 - fx0) && a[1] > my && a[1] < cy;
      const inFace = ([[q.elbowL, q.handL], [q.elbowR, q.handR]] as THREE.Vector3[][]).some(([e, hv]) => { for (let k = 0; k <= 12; k++) if (inR(px(e.clone().lerp(hv, k / 12)))) return true; return false; });
      return {who: c.who, x: h[0], y: h[1], top: t[1], chin: ch[1], w: Math.abs(r[0] - l[0]), z: h[2], roof: hit ? +(q.top.y - hit.point.y).toFixed(3) : 0, face: inFace, sit: !!c.sit};
    } catch (e) { return {who: c.who, err: String(e)}; } });
    const msg = 'QA ' + JSON.stringify({f: Math.round(f), W: size.width, H: size.height, p: out}); if (msg !== last.current) { last.current = msg; console.log(msg); }
  });
  return null;
};
const Inner: React.FC<{f: number; rt: number; width: number; height: number}> = ({f, rt, width, height}) => {
  const d = useSetData(), st = stage(f), cc = camAt(rt), cam = cc.p, tod = todAt(f), k = isPolar(tod) ? 0 : moodAt(f), fl = flashAt(rt), vel = velocities(f, st);
  const FG = LOOK_FOG[tod], wide = cc.p.distanceTo(cc.anchor) > 25 ? 2 : 1;
  setCharTint(new THREE.Color(LOOK_CHAR_TINT[tod]).lerp(new THREE.Color('#a3aedb'), k));
  { const sh = shotAt(f), sw = st.extra.includes('sunsweep') ? (sh.t - 0.5) * 2 : 0; setFaceLight(tod, k, sunOffset(LOOK_LIGHT[tod].sunOff, sw)); }
  const bg = new THREE.Color(LOOK_BG[tod]).lerp(new THREE.Color('#1a2350'), k), fogC = new THREE.Color(FG.color).lerp(new THREE.Color('#1a2350'), k);
  const voice = (getInputProps() as any).voice !== false;
  return (
    <AbsoluteFill style={{backgroundColor: '#000', overflow: 'hidden'}}>
      {voice && AUDIO.voice && <Audio src={staticFile(AUDIO.voice)} />}
      {AUDIO.bed && <Audio src={staticFile(AUDIO.bed)} />}
      <div style={{position: 'absolute', inset: 0, filter: cc.blur > 0.5 ? `blur(${cc.blur}px)` : undefined, transform: cc.blur > 0.5 ? `scale(${1 + cc.blur * 0.004})` : undefined}}>
      <ThreeCanvas width={width} height={height} shadows="percentage" gl={{antialias: false}} camera={{fov: 38, near: RENDER_CAM.near, far: 450}}>
        <color attach="background" args={[bg]} />
        {!X('nofog') && <fog attach="fog" args={[fogC, FG.near * wide, FG.far * wide]} />}
        <Rig c={cc} />
        <Lights f={f} extra={st.extra} at={cc.anchor} />
        <SetBefore d={d} f={f} st={st} cam={cam} vel={vel} tod={tod} />
        {(AUDIT.actors = st.people.map((p, i) => ({id: i + ':' + (p as any).who, pos: [p.p[0], p.p[1] + 0.06 * Math.min(1, (p as any).sitK ?? 0), p.p[2]] as [number, number, number], s: (p as any).s ?? 1})), null)}
        {st.people.map((p, i) => (!p.bg || Math.abs(p.p[0] - cam.x) < 32) && <group key={i} userData={AUDIT_ON ? {qaChar: true, cardVis: i + ':' + (p as any).who} : {qaChar: true}}><Character c={p} f={f} cam={cam} vel={vel[i]} /></group>)}
        {!AUDIT_ON && <QAProbe f={f} people={st.people} cam={cam} vel={vel} />}
        <SetAfter d={d} f={f} st={st} cam={cam} vel={vel} tod={tod} />
        {!AUDIT_ON && <FX f={f} people={st.people} carts={(st as any).carts ?? []} cam={cam} />}
        {!AUDIT_ON && <FgPass c={cc} />}
        {AUDIT_ON ? <AuditPass frame={f} /> : <Post k={k} focus={cc.focus} cInf={cc.cInf} tod={tod} anchor={cc.anchor} />}
      </ThreeCanvas>
      </div>
      {fl > 0 && <AbsoluteFill style={{backgroundColor: '#fff', opacity: fl}} />}
      {WIPES.length > 0 && <CloudWipe rt={rt} width={width} height={height} />}
      {!X('nocaps') && (RC2 ? <CaptionRC2 f={f} width={width} height={height} /> : <CaptionV3 f={f} width={width} height={height} />)}
      {OVERLAY && <OVERLAY f={f} width={width} height={height} />}
    </AbsoluteFill>
  );
};

