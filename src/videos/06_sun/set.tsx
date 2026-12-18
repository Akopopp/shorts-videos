// PATH: code/src/videos/06_sun/set.tsx   (REPLACES v9 - WORLD v10)
// 06_sun set: city (noon / blackout), SPACE set (SPACE_P), white studio (cast3 / castWalk).
// v9 wind clock, props in hands. v10:
//  - SUN: bigger disc (2.1 deg), small realistic sunspot groups (no big grey blob), prominences = soft flame tongues off the limb
//    (no rings), corona kept inside the frame; MOON bigger and lit (earthshine) so it reads, still far from the Earth
//  - car paint / glass reflections toned down (the "white dusty haze" on roofs = sky reflection too strong)
//  - LAMPS_DIE option (default false = lamps stay on, see README)
import React, {useMemo, useRef} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {delayRender, continueRender, staticFile} from 'remotion';
import {setFaceLamp, FACE_LIGHT, FACE_U} from '../../engine/chars/faceLight';
import {setCharShadow, setCharShade, type PersonP} from '../../engine/chars/rig';
import {LOOKS} from '../../engine/chars/charparts';
import {LOOK_LIGHT, LOOK_PREM, LOOK_FOG} from '../../engine/look/look';
import {City, SkyDome} from './street';
import {Life} from './life';
import {glowTex, MATS} from './cityTex';
import {applyRealism, RealismEnv, WIND} from './realism';
import {SHOT_REAL, KIND, sS, sE, wS, VOICE_END} from './timeline';
import * as LY from './layout';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'vo/06_sun_vo.mp3', bed: null};
export const LAMP_GLOWS: [number, number, number][] = [];
export const SHAFTS: [number, number][] = [];
export const STORE_LIGHTS = false;
export const SHADOW_BOX: [number, number, number, number] = [-60, 60, -2, 30];
export const DOF_SCALE = 1;
/** story choice: do the street lamps die at the blackout? false = electricity works (only the Sun is gone) */
export const LAMPS_DIE = false;
const LIFE_KINDS = new Set(['park', 'dark', 'street', 'streetN']);

const setIf = (o: unknown, path: string, key: string, v: number) => { const r = o as Record<string, unknown> | undefined;
  if (r && key in r) r[key] = v; else console.warn(`[06_sun] ${path}.${key} not found - light tweak skipped (keys: ${r ? Object.keys(r).join(',') : 'none'})`); };
const DAY = (LOOK_LIGHT as unknown as Record<string, unknown>).day, PSH = (LOOK_PREM as unknown as {shadow?: unknown}).shadow;
setIf(DAY, 'LOOK_LIGHT.day', 'shadowRadius', 1);
// v12 Sun: lower (26 deg) so it is SEEN in the day sky; a touch warmer like a real afternoon sun; sky fill bluer (shadows pick up the sky)
if (DAY && typeof DAY === 'object') { const D = DAY as Record<string, unknown>; D.sunOff = [...LY.SUN_OFF_DAY]; D.sun = '#ffeed6'; D.skyFill = '#b4b8dc'; }
setIf(DAY, 'LOOK_LIGHT.day', 'hemiI', 1.15);
// v12 aerial perspective: far buildings were 100% fog = flat pale cut-outs in the park wide. Real haze keeps them faintly readable.
LOOK_FOG.day.near = 32; LOOK_FOG.day.far = 330;
setIf(DAY, 'LOOK_LIGHT.day', 'ambI', 0.12);
setIf(PSH, 'LOOK_PREM.shadow', 'extent', 16);
if (PSH && typeof PSH === 'object') for (const k of ['mapSize', 'size', 'res']) if (k in (PSH as object)) (PSH as Record<string, unknown>)[k] = 4096;
FACE_LIGHT.day.shape = [0.26, 0.48, 0.15, 0.5];
FACE_LIGHT.day.rim = [0.76, 0.79, 0.92];
FACE_LIGHT.blackout.lit = [1.1, 0.95, 0.74];
FACE_LIGHT.blackout.rim = [0.3, 0.36, 0.62];
setCharShadow(null);
applyRealism();
{ const M = MATS() as Record<string, THREE.MeshStandardMaterial>;
  if (M.gloss) { M.gloss.envMapIntensity = 0.8; M.gloss.roughness = 0.34; }
  // v13 note: with scene.environment, three r163+ uses scene.environmentIntensity, not material.envMapIntensity; car glass is dimmed by specularIntensity in realism.tsx
  if (M.road) M.road.envMapIntensity = 0.3; if (M.pave) M.pave.envMapIntensity = 0.5; }

const SUN_OFF_FALLBACK = new THREE.Vector3(...LY.SUN_OFF_DAY);
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
function useSunOffset(): THREE.Vector3 {
  const scene = useThree((s) => s.scene), ref = useRef<THREE.DirectionalLight | null>(null), out = useRef(SUN_OFF_FALLBACK.clone());
  if (!ref.current || !ref.current.parent) { let best: THREE.DirectionalLight | null = null; scene.traverse((o) => { const L = o as THREE.DirectionalLight; if (L.isDirectionalLight && L.castShadow) best = L; }); ref.current = best; }
  const L = ref.current;
  if (L) {
    L.updateMatrixWorld(); L.target.updateMatrixWorld(); _a.setFromMatrixPosition(L.matrixWorld); _b.setFromMatrixPosition(L.target.matrixWorld); if (_a.distanceTo(_b) > 1) out.current.copy(_a).sub(_b);
    L.shadow.radius = 1; if (L.shadow.mapSize.x < 4096) { L.shadow.mapSize.set(4096, 4096); L.shadow.map?.dispose(); (L.shadow as unknown as {map: unknown}).map = null; }
    L.shadow.bias = -0.00025; L.shadow.normalBias = 0.015;
  }
  return out.current;
}
let SH_TEX: THREE.Texture | null = null;
const shTex = () => { if (SH_TEX) return SH_TEX; const c = document.createElement('canvas'); c.width = 128; c.height = 512; const g = c.getContext('2d')!;
  g.filter = 'blur(1.5px)'; g.fillStyle = '#fff';
  g.beginPath(); g.ellipse(48, 470, 13, 30, 0, 0, Math.PI * 2); g.ellipse(80, 470, 13, 30, 0, 0, Math.PI * 2); g.fill();
  g.fillRect(40, 300, 14, 175); g.fillRect(74, 300, 14, 175);
  g.beginPath(); g.ellipse(64, 220, 36, 92, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(64, 82, 34, 38, 0, 0, Math.PI * 2); g.fill();
  SH_TEX = new THREE.CanvasTexture(c); return SH_TEX; };
const SH_MATS = new Map<number, THREE.MeshBasicMaterial>();
const shMat = (op: number) => { const q = Math.round(Math.min(1, op) * 20); let m = SH_MATS.get(q);
  if (!m) { m = new THREE.MeshBasicMaterial({map: shTex(), color: '#141a2c', transparent: true, opacity: q / 20, depthWrite: false, side: THREE.DoubleSide, fog: false,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4}); SH_MATS.set(q, m); }
  return m; };
const AO_MAT = new THREE.MeshBasicMaterial({color: '#0c0e16', transparent: true, opacity: 0.5, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5});
const PLANE = new THREE.PlaneGeometry(1, 1);
type Sh = {dx: number; dz: number; k: number; op: number};
const PeopleShadows: React.FC<{people: PersonP[]; get: (c: PersonP) => Sh | null; contact: boolean}> = ({people, get, contact}) => <>{people.map((c, i) => {
  const s = get(c), S = (LOOKS as unknown as Record<string, {scale?: number}>)[c.who]?.scale ?? 1;
  const sk = (c as PersonP & {sitK?: number}).sitK ?? (c.sit ? 1 : 0), seated = sk > 0.5, face = (c as PersonP & {face?: number}).face ?? 0;
  const fx = c.p[0] + (seated ? Math.sin(face) * 0.48 * S : 0), fz = c.p[2] + (seated ? Math.cos(face) * 0.48 * S : 0), y = (c.p[1] || 0) + 0.013;
  const ao = contact && c.act !== 'lie' ? <mesh geometry={PLANE} material={AO_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[fx, y + 0.002, fz]} scale={[0.42 * S, 0.3 * S, 1]} /> : null;
  if (!s || s.op < 0.02 || c.act === 'lie') return <React.Fragment key={i}>{ao}</React.Fragment>;
  const k = Math.min(3, s.k), ang = Math.atan2(s.dx, s.dz);
  const [z0, len] = seated ? [0.5 * k * S, 0.85 * k * S + 0.25] : [-0.1 * S, 1.75 * S * k + 0.2];
  return <React.Fragment key={i}>{ao}<group position={[c.p[0], y, c.p[2]]} rotation={[0, ang, 0]}>
    <mesh geometry={PLANE} material={shMat(s.op)} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, z0 + len / 2]} scale={[0.6 * S, len, 1]} />
  </group></React.Fragment>; })}</>;

// v12 round 2: textures are PRELOADED before the first frame is drawn (Video.tsx awaits preloadSetData). Before, a render chunk that
// started mid-shot (f750) drew its first frame before the Earth texture arrived -> a flat blue Earth for 1 frame = the "blink".
const TEXC = new Map<string, Promise<THREE.Texture | null>>(), TEXR = new Map<string, THREE.Texture | null>();
const loadTex = (file: string) => {
  let p = TEXC.get(file);
  if (!p) { p = new Promise((res) => new THREE.TextureLoader().load(staticFile(file), (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; TEXR.set(file, t); res(t); }, undefined,
    () => { console.warn(`[06_sun] texture public/${file} not found - using the procedural fallback`); TEXR.set(file, null); res(null); })); TEXC.set(file, p); }
  return p;
};
const SET_FILES = ['tex/earth-blue-marble.jpg', 'tex/earth-night.jpg', 'tex/night-sky.png'];
export const preloadSetData = () => Promise.all(SET_FILES.map(loadTex)).then(() => undefined);
const useTex = (file: string) => {
  const [tex, setTex] = React.useState<THREE.Texture | null>(() => TEXR.get(file) ?? null);
  React.useEffect(() => { if (TEXR.has(file)) { setTex(TEXR.get(file) ?? null); return; } const h = delayRender('tex ' + file); loadTex(file).then((t) => { setTex(t); continueRender(h); }); }, [file]);
  return tex;
};
export const useSetData = () => ({day: useTex('tex/earth-blue-marble.jpg'), night: useTex('tex/earth-night.jpg'), stars: useTex('tex/night-sky.png')});
type D = ReturnType<typeof useSetData>;
type P = {d: D; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: any};

// ======================================= SPACE =======================================
const CAMDIR = new THREE.Vector3(0.339, 0.139, 0.93), RIGHT = new THREE.Vector3(0.94, 0, -0.342), UP = new THREE.Vector3().crossVectors(CAMDIR, RIGHT).normalize().negate();
const dirAt = (right: number, up: number) => CAMDIR.clone().multiplyScalar(-1).addScaledVector(RIGHT, Math.tan(right)).addScaledVector(UP, Math.tan(up)).normalize();
export const SPACE_SUN = dirAt(0.314, 0.157), SUN_DIST = 95, SUN_R = 3.5;
/** park: the Sun shrinks and fades out over the last frames before the blackout cut (sky shot looks right at it) */
/** turn Africa / Europe / Asia toward the camera instead of the Pacific (city lights visible after the Sun goes out) */
const EARTH_YAW = -2.967;
const MOON_P = CAMDIR.clone().multiplyScalar(3.3).addScaledVector(dirAt(-0.367, 0.175), 11);
const earthVert = `varying vec2 vUv; varying vec3 vNW; varying vec3 vNV; varying vec3 vPV;
void main(){ vUv=uv; vNW=normalize(mat3(modelMatrix)*normal); vNV=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.0); vPV=mv.xyz; gl_Position=projectionMatrix*mv; }`;
const earthFrag = `uniform sampler2D dayMap; uniform sampler2D nightMap; uniform vec3 sunDir; uniform float lit; uniform float hasTex; uniform float grid;
varying vec2 vUv; varying vec3 vNW; varying vec3 vNV; varying vec3 vPV;
void main(){ float d=dot(normalize(vNW),normalize(sunDir)); float m=smoothstep(-0.08,0.18,d)*lit;
 vec3 day=hasTex>0.5?texture2D(dayMap,vUv).rgb:vec3(0.16,0.32,0.62); vec3 night=hasTex>0.5?texture2D(nightMap,vUv).rgb:vec3(0.02,0.03,0.06);
 float L=smoothstep(0.012,0.11,night.r-0.35*night.b); vec3 nl=night*vec3(0.85,0.95,1.05)+vec3(1.0,0.72,0.38)*L*2.6*grid; vec3 col=mix(nl, day*(0.08+1.05*max(d,0.0)), m);
 gl_FragColor=vec4(col,1.0);
 #include <colorspace_fragment>
}`;
const atmoFrag = `uniform vec3 sunDir; uniform float lit; uniform float heat; varying vec3 vNW; varying vec3 vNV; varying vec3 vPV; varying vec2 vUv;
void main(){ float fr=1.0-abs(dot(normalize(vNV),normalize(-vPV))); float g=pow(fr,5.0);
 float s=smoothstep(-0.35,0.35,dot(normalize(vNW),normalize(sunDir)))*lit;
 gl_FragColor=vec4(vec3(0.32,0.62,1.0)*g*(0.06+1.4*s)+vec3(1.0,0.42,0.16)*pow(fr,4.0)*0.2*heat,1.0); }`;
const moonFrag = `uniform vec3 sunDir; uniform float lit; varying vec3 vNW; varying vec3 vNV; varying vec3 vPV; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
void main(){ vec2 q=vUv*vec2(10.0,5.0); vec2 c=floor(q), f=fract(q); float cr=0.0;
 for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){ vec2 o=vec2(float(i),float(j)); vec2 p=o+vec2(h(c+o),h(c+o+3.1)); float r=0.15+0.3*h(c+o+7.7); float dd=length(f-p);
  cr=max(cr, smoothstep(r,r*0.75,dd)*0.3); }
 vec3 base=vec3(0.66,0.65,0.62)*(0.85+0.3*h(floor(vUv*80.0)))*(1.0-cr);
 float d=max(dot(normalize(vNW),normalize(sunDir)),0.0)*lit; float es=0.28*(0.18+0.82*lit)*max(dot(normalize(vNV),vec3(0.0,0.0,1.0)),0.0);
 gl_FragColor=vec4(base*(es+1.1*d),1.0);
 #include <colorspace_fragment>
}`;
/** photosphere: granulation (2 scales), a few SMALL sunspot groups, limb darkening; HDR white-yellow core */
const sunFrag = `uniform float t; uniform float k; varying vec2 vUv; varying vec3 vNV;
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float cells(vec2 p){ vec2 i=floor(p), f=fract(p); float d=1.0, d2=1.0; for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++){ vec2 o=vec2(float(x),float(y)); vec2 c=o+vec2(h(i+o),h(i+o+5.3))*0.8+0.1+0.08*sin(t*0.7+6.28*h(i+o)); float dd=length(f-c); if(dd<d){ d2=d; d=dd; } else if(dd<d2) d2=dd; } return d2-d; }
void main(){ float mu=max(dot(normalize(vNV),vec3(0.0,0.0,1.0)),0.0);
 float g=smoothstep(0.0,0.35,cells(vUv*vec2(60.0,30.0)))*0.6+smoothstep(0.0,0.3,cells(vUv*vec2(160.0,80.0)))*0.4;
 float band=smoothstep(0.18,0.3,abs(vUv.y-0.5))*smoothstep(0.42,0.3,abs(vUv.y-0.5));
 float sp=n2(vUv*vec2(22.0,11.0)+vec2(3.1,1.7))*band; float umbra=smoothstep(0.86,0.9,sp), pen=smoothstep(0.8,0.86,sp);
 float limb=pow(mu,0.75); vec3 core=vec3(2.1,1.9,1.5), edge=vec3(1.25,0.55,0.18);
 vec3 col=mix(edge,core,limb)*(0.74+0.26*g); col*=1.0-0.28*pen-0.35*umbra; col*=0.32+0.68*limb; col*=k;
 gl_FragColor=vec4(col,1.0); }`;
/** corona: soft inner glow + 140 fine streamers + 3 flame-tongue prominences off the limb */
let CORONA: THREE.Texture | null = null;
const coronaTex = () => { if (CORONA) return CORONA; const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d')!, m = S / 2, r0 = S * 0.165;
  const gr = g.createRadialGradient(m, m, r0 * 0.95, m, m, m); gr.addColorStop(0, 'rgba(255,240,210,.95)'); gr.addColorStop(0.06, 'rgba(255,226,180,.5)'); gr.addColorStop(0.22, 'rgba(255,205,150,.14)'); gr.addColorStop(0.6, 'rgba(255,190,130,.03)'); gr.addColorStop(1, 'rgba(255,180,120,0)');
  g.fillStyle = gr; g.fillRect(0, 0, S, S); let s = 3; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  g.globalCompositeOperation = 'lighter'; g.filter = 'blur(3px)';
  for (let i = 0; i < 140; i++) { const a = r() * Math.PI * 2, L = r0 * (1.25 + Math.pow(r(), 2) * 1.7), w = 0.006 + r() * 0.016, gr2 = g.createLinearGradient(m, m, m + Math.cos(a) * L, m + Math.sin(a) * L);
    gr2.addColorStop(0, `rgba(255,232,200,${0.04 + r() * 0.07})`); gr2.addColorStop(1, 'rgba(255,220,180,0)'); g.fillStyle = gr2; g.beginPath(); g.moveTo(m + Math.cos(a) * r0, m + Math.sin(a) * r0);
    g.lineTo(m + Math.cos(a - w) * L, m + Math.sin(a - w) * L); g.lineTo(m + Math.cos(a + w) * L, m + Math.sin(a + w) * L); g.closePath(); g.fill(); }
  g.filter = 'blur(4px)';
  for (const a of [0.8, 2.6, 4.6]) { g.save(); g.translate(m + Math.cos(a) * r0 * 1.06, m + Math.sin(a) * r0 * 1.06); g.rotate(a); g.scale(1, 0.32);
    const pg = g.createRadialGradient(0, 0, 0, 0, 0, r0 * 0.16); pg.addColorStop(0, 'rgba(255,130,80,.6)'); pg.addColorStop(0.6, 'rgba(255,100,60,.25)'); pg.addColorStop(1, 'rgba(255,90,50,0)');
    g.fillStyle = pg; g.beginPath(); g.arc(0, 0, r0 * 0.16, 0, Math.PI * 2); g.fill(); g.restore(); }
  CORONA = new THREE.CanvasTexture(c); CORONA.colorSpace = THREE.SRGBColorSpace; return CORONA; };
/** v14 per-segment space state (seconds since the segment start lt, absolute t): Sun body k, Earth light, the light stream
 *  (0 = at the Sun, 1 = at the Earth: particles between tail and head), atmosphere heat, city-light grid (blink) */
type SpaceCfg = {sun: number; lit: number; beam: [number, number] | null; heat: number; grid: number; fade: number};
const sm = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
const T_OFF = wS(1, 4) + 0.12;
export function spaceCfg(name: string, t: number): SpaceCfg {
  const lt = t - (SHOT_REAL[name] ?? 0), c: SpaceCfg = {sun: 0, lit: 0, beam: null, heat: 0, grid: 1, fade: 0};
  if (name === 'space') { c.sun = 1 - sm((t - T_OFF) / 0.35); c.lit = 1; c.beam = [Math.max(0, (t - T_OFF) * 0.022), 1]; }
  else if (name === 'space2') { c.lit = 1; c.beam = [0.12 + 0.04 * lt, 1]; }
  else if (name === 'space3') { c.grid = 1; }
  else if (name === 'space4') { c.heat = 1; }
  else if (name === 'space5') { c.sun = sm((lt - 0.25) / 0.5); c.beam = lt > 0.3 ? [0, Math.min(0.92, 0.035 + 0.045 * (lt - 0.3))] : null; }
  else if (name === 'space6') { c.sun = 1; c.beam = [0, Math.min(1, 0.9 + 0.12 * lt)]; c.lit = sm((lt - 0.7) / 1.6); }
  else if (name === 'space7') { c.sun = 1 - sm((t - sS(70)) / 5.0); c.lit = 1 - sm((t - sS(71) - 1.0) / 3.5); c.beam = [Math.max(0, (t - sS(70) - 2.0) * 0.06), 1];
    c.fade = sm((t - (VOICE_END - 1.6)) / 1.4); }
  return c;
}
const BEAM_N = 7000;
const beamVert = `attribute vec3 seed; uniform vec3 A; uniform vec3 B; uniform vec3 U1; uniform vec3 U2; uniform float uT; uniform vec2 win; uniform float rA; uniform float rB; uniform float px;
varying float vA;
void main(){ float s=fract(seed.x+uT*0.16); float on=step(win.x,s)*step(s,win.y);
 float edge=smoothstep(win.x,win.x+0.025,s)*(1.0-smoothstep(win.y-0.02,win.y,s)); float r=mix(rA,rB,s)*sqrt(seed.y); float a=seed.z*6.2832;
 vec3 p=mix(A,B,s)+U1*cos(a)*r+U2*sin(a)*r; vec4 mv=modelViewMatrix*vec4(p,1.0); gl_Position=projectionMatrix*mv;
 gl_PointSize=on*clamp(px*(0.6+0.8*fract(seed.x*91.7))/max(0.5,-mv.z),1.4,26.0); vA=on*(0.25+0.75*edge)*(0.5+0.5*fract(seed.y*53.1))*mix(1.0,0.3,smoothstep(0.88,1.0,s)); }`;
const beamFrag = `varying float vA; void main(){ vec2 q=gl_PointCoord-0.5; float d=length(q); if(d>0.5) discard; float g=exp(-d*d*18.0);
 gl_FragColor=vec4(vec3(1.0,0.86,0.58)*g*vA*1.6,1.0); }`;
const Beam: React.FC<{a: THREE.Vector3; b: THREE.Vector3; win: [number, number]; t: number; rA: number; rB: number; px?: number}> = ({a, b, win, t, rA, rB, px = 60}) => {
  const geo = useMemo(() => { const g = new THREE.BufferGeometry(), pos = new Float32Array(BEAM_N * 3), sd = new Float32Array(BEAM_N * 3); let q = 91;
    const r = () => ((q = (q * 16807) % 2147483647) / 2147483647); for (let i = 0; i < BEAM_N; i++) sd.set([r(), r(), r()], i * 3);
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('seed', new THREE.BufferAttribute(sd, 3)); return g; }, []);
  const U = useMemo(() => ({A: {value: new THREE.Vector3()}, B: {value: new THREE.Vector3()}, U1: {value: new THREE.Vector3()}, U2: {value: new THREE.Vector3()}, uT: {value: 0},
    win: {value: new THREE.Vector2()}, rA: {value: 1}, rB: {value: 1}, px: {value: px}}), [px]);
  const mat = useMemo(() => new THREE.ShaderMaterial({vertexShader: beamVert, fragmentShader: beamFrag, uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false}), [U]);
  const dir = b.clone().sub(a).normalize(), u1 = new THREE.Vector3(0, 1, 0).cross(dir).normalize(), u2 = dir.clone().cross(u1).normalize();
  U.A.value.copy(a); U.B.value.copy(b); U.U1.value.copy(u1); U.U2.value.copy(u2); U.uT.value = t; U.win.value.set(win[0], win[1]); U.rA.value = rA; U.rB.value = rB;
  return <points geometry={geo} material={mat} frustumCulled={false} renderOrder={40} />;
};
export const SpaceScene: React.FC<{d: D; f: number; name: string}> = ({d, f, name}) => {
  const C = spaceCfg(name, f / 30), k = C.sun, kk = k * k * (3 - 2 * k);
  const U = useMemo(() => ({dayMap: {value: d.day}, nightMap: {value: d.night}, sunDir: {value: SPACE_SUN.clone()}, lit: {value: 1}, hasTex: {value: d.day && d.night ? 1 : 0}, heat: {value: 0}, grid: {value: 1}}), [d.day, d.night]);
  U.lit.value = C.lit; U.heat.value = C.heat; U.grid.value = C.grid;
  const SU = useMemo(() => ({t: {value: 0}, k: {value: 1}}), []); SU.t.value = f / 30; SU.k.value = 0.15 + 0.85 * kk;
  const M = useMemo(() => ({
    stars: d.stars ? new THREE.MeshBasicMaterial({map: d.stars, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false, color: new THREE.Color(0.9, 0.9, 1.0)}) : null,
    atmo: new THREE.ShaderMaterial({vertexShader: earthVert, fragmentShader: atmoFrag, uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending}),
    moon: new THREE.ShaderMaterial({vertexShader: earthVert, fragmentShader: moonFrag, uniforms: U}),
    sun: new THREE.ShaderMaterial({vertexShader: earthVert, fragmentShader: sunFrag, uniforms: SU, toneMapped: false}),
    corona: new THREE.SpriteMaterial({map: coronaTex(), depthWrite: false, toneMapped: false, fog: false, blending: THREE.AdditiveBlending, color: new THREE.Color(1.25, 1.15, 1.0)}),
    glow: new THREE.SpriteMaterial({map: glowTex(), depthWrite: false, toneMapped: false, fog: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.45, 0.38, 0.28)}),
  }), [d.stars, U, SU]);
  const pts = useMemo(() => { const n = 5000, a = new Float32Array(n * 3), col = new Float32Array(n * 3); let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n; i++) { const th = r() * 6.283, ph = Math.acos(2 * r() - 1), R = 150, b = 0.3 + 0.6 * r(); a.set([R * Math.sin(ph) * Math.cos(th), R * Math.cos(ph), R * Math.sin(ph) * Math.sin(th)], i * 3); col.set([b, b, b * 1.05], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g; }, []);
  const sunV = SPACE_SUN.clone().multiplyScalar(SUN_DIST), sunP = sunV.toArray(), toE = sunV.clone().normalize().multiplyScalar(-1);
  return (
    <group position={LY.SPACE_P}>
      {M.stars ? <mesh material={M.stars} renderOrder={-10}><sphereGeometry args={[220, 48, 32]} /></mesh> : null}
      <points geometry={pts}><pointsMaterial size={1.2} sizeAttenuation={false} vertexColors toneMapped={false} fog={false} /></points>
      <group rotation={[0.41, f * 0.0015 + EARTH_YAW, 0]}><mesh><sphereGeometry args={[1, 96, 64]} /><shaderMaterial vertexShader={earthVert} fragmentShader={earthFrag} uniforms={U} /></mesh></group>
      <mesh material={M.atmo}><sphereGeometry args={[1.025, 96, 64]} /></mesh>
      <mesh material={M.moon} position={MOON_P.toArray()}><sphereGeometry args={[0.45, 48, 32]} /></mesh>
      {C.beam && C.beam[1] > C.beam[0] + 0.002 && <Beam a={sunV.clone().addScaledVector(toE, SUN_R * 1.02)} b={toE.clone().multiplyScalar(-1.05)} win={C.beam} t={f / 30} rA={SUN_R * 0.8} rB={1.35} px={240} />}
      {k > 0.001 && <>
        <mesh material={M.sun} position={sunP} rotation={[0, f * 0.002, 0]} scale={0.35 + 0.65 * kk}><sphereGeometry args={[SUN_R, 128, 96]} /></mesh>
        <sprite material={M.corona} position={sunP} scale={[SUN_R * 6 * kk, SUN_R * 6 * kk, 1]} renderOrder={50} />
        <sprite material={M.glow} position={sunP} scale={[SUN_R * 3 * (0.5 + 0.5 * kk), SUN_R * 3 * (0.5 + 0.5 * kk), 1]} renderOrder={51} />
      </>}
    </group>
  );
};

// ======================================= ORBIT DIAGRAM (P03, P08-P09) =======================================
const T_SNAP = wS(31, 3);
const ringMat = (c: string, op: number) => new THREE.MeshBasicMaterial({color: new THREE.Color(c), transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false});
export const OrbitScene: React.FC<{d: D; f: number; name: string}> = ({d, f, name}) => {
  const t = f / 30, snap = name === 'orbit2' ? T_SNAP : undefined, lit = name === 'orbit' ? 1 : 0;
  const O = new THREE.Vector3(...LY.ORBIT_P), Ep = new THREE.Vector3(...LY.orbEarth(t, snap));
  const U = useMemo(() => ({dayMap: {value: d.day}, nightMap: {value: d.night}, sunDir: {value: new THREE.Vector3()}, lit: {value: 1}, hasTex: {value: d.day && d.night ? 1 : 0}, heat: {value: 0}, grid: {value: 1}}), [d.day, d.night]);
  U.sunDir.value.copy(O).sub(Ep).normalize(); U.lit.value = lit;
  const M = useMemo(() => ({
    stars: d.stars ? new THREE.MeshBasicMaterial({map: d.stars, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false, color: new THREE.Color(0.75, 0.78, 0.9)}) : null,
    atmo: new THREE.ShaderMaterial({vertexShader: earthVert, fragmentShader: atmoFrag, uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending}),
    orbit: ringMat('#6f8fd8', 0.55), ghost: ringMat('#8a6a5a', 0.5), light: ringMat('#ffd27a', 0.9), grav: ringMat('#62d6ff', 0.9), tether: ringMat('#62d6ff', 0.85),
    path: ringMat('#ffffff', 0.7), ember: new THREE.MeshBasicMaterial({color: '#2a120a', fog: false}),
    emberGlow: new THREE.SpriteMaterial({map: glowTex(), depthWrite: false, toneMapped: false, fog: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.32, 0.1, 0.04)}),
  }), [d.stars, U]);
  const rel = Ep.clone().sub(O), L = rel.length();
  // light + gravity front (P03): leaves the dead Sun before the segment, reaches ~0.9 of the orbit by its end
  const front = name === 'orbit' ? 6 + 2.0 * (t - SHOT_REAL.orbit) : -1;
  const cut = snap !== undefined ? sm((t - snap) / 0.55) : 0, tetherOn = snap === undefined || t < snap + 0.6;
  const yaw = Math.atan2(rel.x, rel.z);
  const tang = snap !== undefined ? new THREE.Vector3(...LY.orbEarth(snap + 10, snap)).sub(new THREE.Vector3(...LY.orbEarth(snap, snap))).normalize() : null;
  const p0 = snap !== undefined ? new THREE.Vector3(...LY.orbEarth(snap, snap)) : null;
  return (
    <group>
      {M.stars ? <mesh material={M.stars} position={O.toArray()} renderOrder={-10}><sphereGeometry args={[260, 48, 32]} /></mesh> : null}
      <mesh material={M.orbit} position={O.toArray()} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[LY.ORB_R, 0.07, 6, 360]} /></mesh>
      {/* where the Sun was: a cold ember inside a dashed ring */}
      <mesh material={M.ember} position={O.toArray()}><sphereGeometry args={[2.2, 48, 32]} /></mesh>
      <sprite material={M.emberGlow} position={O.toArray()} scale={[9, 9, 1]} />
      {Array.from({length: 24}, (_, i) => { const a = (i / 24) * Math.PI * 2;
        return <mesh key={i} material={M.ghost} position={[O.x + 3.6 * Math.cos(a), O.y, O.z + 3.6 * Math.sin(a)]} rotation={[0, -a, 0]}><boxGeometry args={[0.07, 0.07, 0.5]} /></mesh>; })}
      {front > 0 && front < LY.ORB_R + 4 && <>
        <mesh material={M.light} position={[O.x, O.y + 0.25, O.z]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[front, 0.12, 6, 360]} /></mesh>
        <mesh material={M.grav} position={[O.x, O.y - 0.25, O.z]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[front, 0.12, 6, 360]} /></mesh></>}
      {tetherOn && (snap === undefined || t < snap) && <mesh material={M.tether} position={O.clone().add(rel.clone().multiplyScalar(0.5)).toArray()} rotation={[Math.PI / 2, yaw, 0, 'YXZ']}>
        <cylinderGeometry args={[0.09, 0.09, L - LY.EARTH_R_ORB, 10]} /></mesh>}
      {snap !== undefined && t >= snap && cut < 1 && p0 && (() => { const r0 = p0.clone().sub(O), y0 = Math.atan2(r0.x, r0.z), Ln = r0.length() * 0.5 * (1 - cut);
        return <>{[0, 1].map((j) => { const c = j ? O.clone().addScaledVector(r0, 0.5 - (0.5 - (1 - cut) * 0.25)) : O.clone().addScaledVector(r0, 0.25 * (1 - cut));
          const fromEnd = j ? p0.clone().addScaledVector(r0.clone().normalize(), -(LY.EARTH_R_ORB + Ln / 2)) : O.clone().addScaledVector(r0.clone().normalize(), Ln / 2 + 0.01); void c;
          return <mesh key={j} material={M.tether} position={(j ? fromEnd.clone().add(Ep.clone().sub(p0)) : fromEnd).toArray()} rotation={[Math.PI / 2, y0, 0, 'YXZ']}><cylinderGeometry args={[0.09, 0.09, Math.max(0.01, Ln), 10]} /></mesh>; })}</>; })()}
      {tang && p0 && t >= snap! && Array.from({length: 40}, (_, i) => { const s0 = i * 1.2 - ((t * 0.9) % 1.2), c = p0.clone().addScaledVector(tang, s0 + 0.35);
        return <mesh key={i} material={M.path} position={c.toArray()} rotation={[Math.PI / 2, Math.atan2(tang.x, tang.z), 0, 'YXZ']}><cylinderGeometry args={[0.05, 0.05, 0.6, 6]} /></mesh>; })}
      <group position={Ep.toArray()}><group rotation={[0.41, f * 0.004 + EARTH_YAW, 0]} scale={LY.EARTH_R_ORB}><mesh><sphereGeometry args={[1, 96, 64]} /><shaderMaterial vertexShader={earthVert} fragmentShader={earthFrag} uniforms={U} /></mesh></group>
        <mesh material={M.atmo} scale={LY.EARTH_R_ORB}><sphereGeometry args={[1.025, 64, 48]} /></mesh></group>
    </group>
  );
};

// ======================================= PLANES (P07: planes keep flying) =======================================
const PL_BODY = new THREE.MeshBasicMaterial({color: '#1d2028', fog: false});
const navM = (c: [number, number, number]) => new THREE.SpriteMaterial({map: glowTex(), depthWrite: false, toneMapped: false, fog: false, blending: THREE.AdditiveBlending, color: new THREE.Color(...c)});
const NAV = {r: navM([2.2, 0.15, 0.1]), g: navM([0.15, 2.0, 0.5]), w: navM([2.6, 2.6, 2.8])};
const Planes: React.FC<{f: number; night: boolean}> = ({f, night}) => { const t = f / 30;
  return <>{[0, 1].map((i) => { const x = -150 + ((t * (11 + i * 3) + i * 140) % 300), y = 70 + i * 18, z = 150 - i * 40, s = 1 + i * 0.2, strobe = ((t + i * 0.37) % 1.1) < 0.09;
    return <group key={i} position={[x, y, z]} scale={s}>
      <mesh material={PL_BODY} scale={[5.2, 0.7, 0.7]}><boxGeometry /></mesh>
      <mesh material={PL_BODY} position={[0.3, 0, 0]} scale={[1.3, 0.12, 7.2]}><boxGeometry /></mesh>
      <mesh material={PL_BODY} position={[-2.4, 0.4, 0]} scale={[0.7, 0.9, 0.12]}><boxGeometry /></mesh>
      {night && <><sprite material={NAV.r} position={[0.3, 0, -3.6]} scale={[2.6, 2.6, 1]} /><sprite material={NAV.g} position={[0.3, 0, 3.6]} scale={[2.6, 2.6, 1]} />
        {strobe && <sprite material={NAV.w} position={[-2.6, 0.2, 0]} scale={[4.5, 4.5, 1]} />}<sprite material={NAV.r} position={[0, -0.4, 0]} scale={[1.6, 1.6, 1]} /></>}
    </group>; })}</>; };

const Studio: React.FC = () => (
  <group position={[LY.CAST_X, 0, 0]}>
    <mesh position={[0, 3, LY.CAST_Z - 3]}><planeGeometry args={[40, 20]} /><meshBasicMaterial color="#ffffff" /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, LY.CAST_Z]}><planeGeometry args={[40, 20]} /><meshBasicMaterial color="#f1f3f6" /></mesh>
  </group>
);

export const SetBefore: React.FC<P> = ({d, f, st, cam, vel, tod}) => {
  const shot = st.extra[0], kind = KIND[shot] ?? shot, night = tod === 'blackout', lk = st.extra.find((s) => s.startsWith('lk')), btS = st.extra.find((s) => s.startsWith('bt'));
  const bt = btS ? +btS.slice(2) : undefined;
  const lampK0 = night ? (lk ? Math.max(0, Math.min(1, +lk.slice(2))) : 1) : 0, lampK = LAMPS_DIE && night ? 0 : lampK0;
  const space = kind === 'space' || kind === 'orbit', city = !shot.startsWith('cast') && !space;
  const sun = useSunOffset();
  WIND.value = f / 30;
  setFaceLamp(city && lampK > 0.3 ? [LY.KEY_LAMP[0], LY.LAMP_HEAD_Y, LY.KEY_LAMP[2]] : null);
  if (!night) { FACE_U.fFormK.value = 0.32; FACE_U.fChinK.value = 0.35; }
  setCharShade(!night && !space ? () => ({lx: sun.x, ly: sun.y, lz: sun.z}) : null);
  if (shot.startsWith('cast')) return <Studio />;
  if (kind === 'space') return <SpaceScene d={d} f={f} name={shot} />;
  if (kind === 'orbit') return <OrbitScene d={d} f={f} name={shot} />;
  const sunSh: Sh = {dx: -sun.x, dz: -sun.z, k: Math.hypot(sun.x, sun.z) / Math.max(0.5, sun.y), op: 0.58};
  const get = (c: PersonP): Sh | null => {
    if (!night) return sunSh;
    const dx = c.p[0] - LY.KEY_LAMP[0], dz = c.p[2] - LY.KEY_LAMP[2], dd = Math.hypot(dx, dz);
    return dd > 9 || dd < 0.2 || lampK < 0.3 ? null : {dx, dz, k: dd / (LY.LAMP_HEAD_Y - 0.9), op: 0.55 * lampK * (1 - dd / 9)};
  };
  // P12 "some cities blink": the grid dips twice for a moment on the word "blink"
  const tb = wS(51, 11), u = f / 30 - tb, grid = shot === 'streetN2' && u > -0.15 && u < 0.75 ? (u < 0.08 ? 0.15 : u < 0.22 ? 1 : u < 0.36 ? 0.1 : u < 0.5 ? 0.7 : 1) : 1;
  return (<>
    <RealismEnv night={night} />
    <SkyDome night={night} f={f} cam={cam} sunK={1} />
    <City night={night} lampK={lampK * grid} grid={grid} f={f} cam={cam} />
    <Planes f={f} night={night} />
    {LIFE_KINDS.has(kind) && <Life f={f} cam={cam} night={night} bt={bt} t0={SHOT_REAL[shot] ?? 0} people={st.people} vel={vel ?? []} />}
    <PeopleShadows people={st.people} get={get} contact={!night || lampK > 0.3} />
  </>);
};
export const SetAfter: React.FC<P> = () => null;

// ======================================= 2D OVERLAY (counters, labels, end card) =======================================
let antonP: Promise<void> | null = null;
const loadAnton = () => (antonP ??= typeof document === 'undefined' ? Promise.resolve() :
  new FontFace('AntonOV', `url(${staticFile('fonts/Anton-Regular.ttf')})`).load().then((ff) => { document.fonts.add(ff); }).catch(() => undefined));
const ov = (a: number, b: number, t: number, fi = 0.35, fo = 0.35) => Math.min(sm((t - a) / fi), 1 - sm((t - b + fo) / fo));
const mmss = (s: number) => { const v = Math.max(0, Math.ceil(s)); return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`; };
const Box: React.FC<{o: number; top?: number; label: string; big: string; color?: string; w: number}> = ({o, top = 0.07, label, big, color = '#ffffff', w}) => o <= 0.001 ? null : (
  <div style={{position: 'absolute', left: 0, right: 0, top: `${top * 100}%`, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: o, transform: `translateY(${(1 - o) * -12}px)`,
    fontFamily: 'AntonOV, "Archivo Black", sans-serif', color, textShadow: '0 4px 24px rgba(0,0,0,.65)'}}>
    <div style={{fontSize: w * 0.0125, letterSpacing: w * 0.0028, opacity: 0.85}}>{label}</div>
    <div style={{fontSize: w * 0.058, lineHeight: 1.0, fontVariantNumeric: 'tabular-nums'}}>{big}</div>
  </div>);
export const Overlay: React.FC<{f: number; width: number; height: number}> = ({f, width: w}) => {
  const [h] = React.useState(() => delayRender('anton'));
  React.useEffect(() => { loadAnton().then(() => continueRender(h)); }, [h]);
  const t = f / 30, R_ = SHOT_REAL;
  // P04: 8:20 runs down to zero over the countdown sentence (story time, not real time)
  const c1a = sS(13), c1b = R_.dark, c1 = 500 * (1 - Math.max(0, Math.min(1, (t - c1a) / (c1b - c1a - 0.15))));
  const c2a = sS(60), c2b = R_.park4, c2 = 500 * (1 - Math.max(0, Math.min(1, (t - c2a) / (c2b - c2a - 0.1))));
  const d0 = sS(32), d1 = sE(32), km = 14000 * sm((t - d0 - 0.3) / (d1 - d0 - 0.6));
  const p0 = sS(51), pct = Math.round(100 * (1 - sm((t - p0 - 0.6) / 1.4)));
  const end = VOICE_END, black = sm((t - (end - 1.6)) / 1.4), sub = ov(sS(73) - 0.2, end - 1.2, t, 0.3, 0.5);
  return <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
    <Box w={w} o={ov(c1a, c1b + 0.25, t, 0.3, 0.25)} label="TIME UNTIL DARKNESS" big={mmss(c1)} color={c1 < 1 ? '#ff6a4a' : '#ffffff'} />
    <Box w={w} o={ov(c2a, c2b + 0.1, t, 0.3, 0.2)} label="UNTIL SUNLIGHT RETURNS" big={mmss(c2)} color="#ffd27a" />
    <Box w={w} o={ov(d0, sE(33) + 0.2, t)} label="DISTANCE TRAVELLED" big={`${Math.round(km).toLocaleString('en-US')} km`} color="#7fe0ff" />
    <Box w={w} o={ov(sS(35), sE(36) + 0.2, t)} label="OFF ITS NORMAL PATH" big="< 1 km" color="#ffffff" />
    <Box w={w} o={ov(p0, sE(52) + 0.2, t)} label="SOLAR POWER" big={`${pct}%`} color={pct < 50 ? '#ff6a4a' : '#ffd27a'} />
    {sub > 0.001 && <div style={{position: 'absolute', left: 0, right: 0, bottom: '12%', display: 'flex', justifyContent: 'center', opacity: sub, transform: `scale(${0.9 + 0.1 * sub})`}}>
      <div style={{fontFamily: 'AntonOV, "Archivo Black", sans-serif', fontSize: w * 0.028, letterSpacing: w * 0.002, color: '#fff', background: '#e62117', borderRadius: w * 0.01,
        padding: `${w * 0.006}px ${w * 0.022}px`, boxShadow: '0 8px 40px rgba(0,0,0,.5)'}}>SUBSCRIBE</div></div>}
    {black > 0.001 && <div style={{position: 'absolute', inset: 0, background: '#000', opacity: black}} />}
  </div>;
};
