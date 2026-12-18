// 25_rcroad RC 43.7-62.26, the rain: falling streaks around the camera, the brake-checker's full-width red tail bar with its
// smeared reflection on the wet road, and its plate.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {CarPose} from './cars';
import {rng} from '../../engine/kits/rcworld/mats';
import {wagonX, replayT} from './traffic';

const cv = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
/** rain: thin pale streaks in a box that follows the camera, falling fast, slightly slanted */
const N_RAIN = 1400;
const Rain: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => {
  const {mesh, seeds} = useMemo(() => {
    const tex = cv(8, 128, (g) => { const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(235,242,255,0)'); gr.addColorStop(0.5, 'rgba(235,242,255,0.9)'); gr.addColorStop(1, 'rgba(235,242,255,0)'); g.fillStyle = gr; g.fillRect(2, 0, 4, 128); });
    const m = new THREE.MeshBasicMaterial({map: tex, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide, fog: false});
    const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.012, 0.55), m, N_RAIN); mesh.frustumCulled = false; mesh.renderOrder = 8;
    const r = rng(311), seeds = Array.from({length: N_RAIN}, () => [r() * 2 - 1, r(), r() * 2 - 1, r()]); return {mesh, seeds}; }, []);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0.12)), P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1);
  const R = 9, H = 7;
  seeds.forEach(([a, b, c, d], i) => { const y = ((b * H - t * (8 + 4 * d)) % H + H) % H; P.set(cam.x + a * R, cam.y - 2.5 + y, cam.z + c * R); S.setScalar(0.7 + 0.6 * d); M.compose(P, Q, S); mesh.setMatrixAt(i, M); });
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};
/** the sedan's rear: a full-width LED bar across the boot lid (bright when braking), plate WHPLSH, red smear on the wet asphalt */
const TailBar: React.FC<{pose?: CarPose; brake: number; door: number}> = ({pose, brake, door}) => {
  const parts = useMemo(() => {
    const bar = new THREE.MeshBasicMaterial({color: new THREE.Color(2.6, 0.12, 0.12), toneMapped: false});
    const glow = new THREE.SpriteMaterial({map: cv(128, 32, (g) => { const r = g.createRadialGradient(64, 16, 0, 64, 16, 64); r.addColorStop(0, 'rgba(255,40,40,0.9)'); r.addColorStop(1, 'rgba(255,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 32); }),
      blending: THREE.AdditiveBlending, depthWrite: false, transparent: true});
    const plate = new THREE.MeshStandardMaterial({map: cv(256, 128, (g) => { g.fillStyle = '#f4f1e6'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#d9a232'; g.fillRect(0, 0, 256, 22);
      g.fillStyle = '#1e2a6e'; g.font = 'bold 64px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('WHPLSH', 128, 76); }), roughness: 0.5});
    const smear = new THREE.MeshBasicMaterial({map: cv(32, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,30,30,0.85)'); gr.addColorStop(1, 'rgba(255,0,0,0)'); g.fillStyle = gr; g.fillRect(6, 0, 20, 256); }),
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false});
    const paint = new THREE.MeshPhysicalMaterial({color: '#6e0a12', roughness: 0.32, clearcoat: 0.35, clearcoatRoughness: 0.06, metalness: 0.15});
    const trim = new THREE.MeshStandardMaterial({color: '#17171a', roughness: 0.5}), inner = new THREE.MeshStandardMaterial({color: '#2a2526', roughness: 0.8});
    const glass = new THREE.MeshPhysicalMaterial({color: '#9fb0c0', roughness: 0.05, transparent: true, opacity: 0.3, depthWrite: false});
    return {bar, glow, plate, smear, paint, trim, inner, glass}; }, []);
  if (!pose) return null;
  const k = 0.55 + 0.45 * brake; parts.bar.color.setRGB(2.6 * k, 0.12 * k, 0.12 * k); parts.glow.opacity = 0.35 + 0.5 * brake; parts.smear.opacity = 0.25 + 0.25 * brake;
  // audi-a6 rear (car space, nose +x): boot lid lip ~x -2.43, lamps at y 0.95, width 1.7 m
  return <group position={pose.p} rotation={[pose.roll ?? 0, pose.yaw, pose.pitch ?? 0, 'YXZ']}>
    <mesh position={[-2.46, 0.93, 0]} material={parts.bar}><boxGeometry args={[0.04, 0.05, 1.62]} /></mesh>
    <sprite position={[-2.55, 0.93, 0]} scale={[2.3, 0.5, 1]} material={parts.glow} />
    <mesh position={[-2.47, 0.58, 0]} rotation={[0, -Math.PI / 2, 0]} material={parts.plate}><planeGeometry args={[0.52, 0.12]} /></mesh>
    {/* RC 47.6+: the driver door (left, -z) swings open on its front hinge; a dark cabin gap shows behind it */}
    {door > 0 && <><mesh position={[-0.05, 0.72, -0.905]} material={parts.inner}><boxGeometry args={[1.1, 0.62, 0.02]} /></mesh>
      <group position={[0.5, 0, -0.92]} rotation={[0, door * 1.05, 0]}>
        <mesh position={[-0.55, 0.68, -0.04]} material={parts.paint}><boxGeometry args={[1.1, 0.6, 0.07]} /></mesh>
        <mesh position={[-0.55, 0.68, 0.0]} material={parts.inner}><boxGeometry args={[1.04, 0.54, 0.06]} /></mesh>
        <mesh position={[-0.6, 1.17, -0.04]} material={parts.glass}><boxGeometry args={[0.95, 0.38, 0.01]} /></mesh>
        <mesh position={[-0.6, 1.37, -0.04]} material={parts.trim}><boxGeometry args={[0.98, 0.03, 0.04]} /></mesh>
        <mesh position={[-1.08, 1.17, -0.04]} material={parts.trim}><boxGeometry args={[0.03, 0.42, 0.04]} /></mesh></group></>}
    {[-0.62, 0.62].map((z) => <mesh key={z} position={[-3.3, 0.01, z]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} material={parts.smear}><planeGeometry args={[0.12, 1.6]} /></mesh>)}
  </group>;
};
/** the wagon's wood side panels (RC: dark walnut strip between the beltline trim and the rocker, thin gold edge lines) */
const Woodie: React.FC<{pose?: CarPose}> = ({pose}) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({roughness: 0.35, metalness: 0.05, envMapIntensity: 0.6, polygonOffset: true, polygonOffsetFactor: -2,
    map: cv(1024, 96, (g) => { g.fillStyle = '#3a160c'; g.fillRect(0, 0, 1024, 96); const r = rng(5);
      for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(${90 + r() * 40},${40 + r() * 20},${20 + r() * 10},${0.25 + r() * 0.3})`; g.lineWidth = 1 + r() * 2; g.beginPath(); const y = r() * 96; g.moveTo(0, y);
        for (let x = 0; x <= 1024; x += 64) g.lineTo(x, y + Math.sin(x * 0.01 + i) * 3); g.stroke(); }
      g.fillStyle = '#c8a050'; g.fillRect(0, 0, 1024, 5); g.fillRect(0, 91, 1024, 5); })}), []);
  if (!pose) return null;
  return <group position={pose.p} rotation={[pose.roll ?? 0, pose.yaw, pose.pitch ?? 0, 'YXZ']}>
    {[-1, 1].map((sd) => <mesh key={sd} position={[-0.5, 0.74, sd * WOOD_Z]} rotation={[0, sd > 0 ? 0 : Math.PI, 0]} material={mat}><planeGeometry args={[4.1, 0.42]} /></mesh>)}</group>;
};
export const WOOD_Z = 1.0;
/** a soft cool fill inside the cabin for the interior shots (RC's cabin reads bright, the overcast pouring in through the glass) */
const CabinFill: React.FC<{pose?: CarPose}> = ({pose}) => pose ? <group position={pose.p} rotation={[0, pose.yaw, 0]}>
  <pointLight position={[0.3, 0.95, 0.2]} color="#e6edf6" intensity={4} distance={3.5} decay={1.2} /></group> : null;
export const EndSet: React.FC<{t: number; cam: THREE.Vector3; poses: CarPose[]}> = ({t, cam, poses}) => {
  const brake = Math.max(0, Math.min(1, (t - 45.85) / 0.1));
  return <><Rain t={t} cam={cam} /><TailBar pose={poses.find((p) => p.id === 'whip')} brake={brake} door={Math.max(0, Math.min(1, (t - 47.6) / 0.3))} /><Woodie pose={poses.find((p) => p.id === 'wagon')} />
    {!(t >= 55.3 && t < 60.2) && <DashcamUnit pose={poses.find((p) => p.id === 'wagon')} />}
    {((t >= 50 && t < 55.3) || t >= 60.2) && <CabinFill pose={poses.find((p) => p.id === 'wagon')} />}
    {t >= 55.3 && t < 60.2 && <DashcamHud mph={t < 56.45 ? 0 : Math.max(0, (wagonX(replayT(t) + 0.05) - wagonX(replayT(t))) / 0.05 * 2.237)} secs={t < 56.45 ? 2551 + (t - 55.3) : 2510 + (t - 56.45)} />}
    {t >= 46.8 && t < 50 && <WiperDrops t={t} sweep={[47.2, 47.9]} rig={RIG_POV} />}
    {t >= 55.3 && t < 60.2 && <WiperDrops t={t} sweep={[56.85, 57.3]} rig={RIG_DCAM} />}
    {t >= 46.8 && t < 50 && <OldDash mph={Math.max(0, (wagonX(t + 0.05) - wagonX(t)) / 0.05 * 2.237)} />}</>;
};

/** RC 46.3-50 POV dash of the old wagon, built in screen space for the rainpov camera (fov 58, 540x960): wipers parked on the
 *  cream hood, a dark grey-green dash top with a row of defrost slots, a black cluster (speedo 0-120 MPH with odometer, tach,
 *  fuel), two vents on the right and the big grey-green wheel rim low at the left. */
const PW = 540, PH = 960, PFOC = (PH / 2) / Math.tan((58 * Math.PI) / 360);
const PS = (x: number, y: number, d: number): [number, number, number] => [((x - PW / 2) / PFOC) * d, (-(y - PH / 2) / PFOC) * d, -d];
function drawDash(g: CanvasRenderingContext2D, mph: number) {
  g.clearRect(0, 0, 1080, 800);
  const P = (pts: [number, number][], fill: string | CanvasGradient) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = fill; g.fill(); };
  // wipers parked on the hood
  g.lineCap = 'round'; g.strokeStyle = '#2b2f33'; g.lineWidth = 11; g.beginPath(); g.moveTo(40, 212); g.lineTo(690, 96); g.stroke(); g.beginPath(); g.moveTo(700, 112); g.lineTo(1080, 62); g.stroke();
  g.strokeStyle = '#4b5056'; g.lineWidth = 4; g.beginPath(); g.moveTo(190, 168); g.lineTo(690, 80); g.stroke();
  // cowl + dash top
  P([[0, 232], [1080, 120], [1080, 800], [0, 800]], '#2a2f2e');
  let gr = g.createLinearGradient(0, 140, 0, 330); gr.addColorStop(0, '#3a403e'); gr.addColorStop(1, '#4a504d');
  P([[0, 250], [1080, 140], [1080, 330], [0, 360]], gr);
  g.fillStyle = '#1d2a3c'; for (let i = 0; i < 34; i++) { const u = i / 33, x = 130 + u * 950, y = 235 - u * 107; g.fillRect(x, y - 3, 16, 7); }
  // dash face, crease line on the right
  gr = g.createLinearGradient(0, 300, 0, 800); gr.addColorStop(0, '#4c524f'); gr.addColorStop(0.5, '#454b48'); gr.addColorStop(1, '#2e3331');
  P([[0, 345], [1080, 300], [1080, 800], [0, 800]], gr);
  g.strokeStyle = '#5b625e'; g.lineWidth = 3; g.beginPath(); g.moveTo(650, 440); g.lineTo(1080, 380); g.stroke();
  // cluster hood + black face
  P([[0, 300], [600, 270], [660, 300], [670, 560], [640, 600], [0, 640]], '#262a2a');
  P([[0, 335], [600, 300], [630, 330], [640, 540], [610, 570], [0, 610]], '#0c0d0e');
  const dial = (cx: number, cy: number, r: number, labels: string[], v: number, redFrom = 99) => {
    g.fillStyle = '#060708'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.strokeStyle = '#3a3e42'; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke();
    const a0 = Math.PI * 0.72, a1 = Math.PI * 2.28, n = labels.length - 1;
    for (let i = 0; i <= n * 2; i++) { const a = a0 + ((a1 - a0) * i) / (n * 2), q = i % 2 ? 0.88 : 0.8; g.strokeStyle = i / 2 >= redFrom ? '#e8382a' : '#f0f0f0'; g.lineWidth = i % 2 ? 3 : 5;
      g.beginPath(); g.moveTo(cx + Math.cos(a) * r * 0.93, cy + Math.sin(a) * r * 0.93); g.lineTo(cx + Math.cos(a) * r * q, cy + Math.sin(a) * r * q); g.stroke(); }
    if (redFrom < 99) { g.strokeStyle = '#e8382a'; g.lineWidth = 10; g.beginPath(); g.arc(cx, cy, r * 0.88, a0 + (a1 - a0) * redFrom / n, a1); g.stroke(); }
    g.fillStyle = '#f2f2f2'; g.font = `bold ${Math.round(r * 0.19)}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle';
    labels.forEach((s, i) => { const a = a0 + ((a1 - a0) * i) / n; g.fillText(s, cx + Math.cos(a) * r * 0.63, cy + Math.sin(a) * r * 0.63); });
    const a = a0 + (a1 - a0) * v; g.strokeStyle = '#ff9a1a'; g.lineWidth = 8; g.shadowColor = '#ffb030'; g.shadowBlur = 10;
    g.beginPath(); g.moveTo(cx - Math.cos(a) * r * 0.12, cy - Math.sin(a) * r * 0.12); g.lineTo(cx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r * 0.82); g.stroke(); g.shadowBlur = 0;
    g.fillStyle = '#1b1d20'; g.beginPath(); g.arc(cx, cy, r * 0.13, 0, 7); g.fill(); };
  dial(185, 472, 118, ['0', '20', '40', '60', '80', '100', '120'], Math.min(1, mph / 120));
  g.fillStyle = '#e8e8e8'; g.fillRect(150, 516, 74, 22); g.fillStyle = '#111'; g.font = 'bold 18px Arial'; g.textAlign = 'center'; g.fillText('182452', 187, 528);
  g.fillStyle = '#e0e0e0'; g.font = 'bold 14px Arial'; g.fillText('MPH', 185, 436); g.fillText('MILES', 187, 552);
  dial(415, 428, 92, ['0', '1', '2', '3', '4', '5', '6', '7'], 0.12 + 0.3 * Math.min(1, mph / 60), 5.5);
  dial(565, 380, 46, ['E', '', 'F'], 0.5);
  g.fillStyle = '#0c0d0e'; g.beginPath(); g.arc(-10, 480, 60, 0, 7); g.fill(); g.fillStyle = '#e8382a'; g.fillRect(6, 470, 14, 6);
  // vents
  const vent = (x: number, y: number, w: number, h: number) => { g.fillStyle = '#5a605c'; g.beginPath(); g.roundRect(x - 6, y - 6, w + 12, h + 12, 16); g.fill();
    g.fillStyle = '#121414'; g.beginPath(); g.roundRect(x, y, w, h, 12); g.fill(); g.strokeStyle = '#2c302f'; g.lineWidth = 4; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(x + (w * i) / 6, y + 4); g.lineTo(x + (w * i) / 6, y + h - 4); g.stroke(); } };
  vent(715, 485, 140, 92); vent(925, 445, 128, 82);
  g.fillStyle = '#3a3f3c'; g.fillRect(740, 600, 300, 110);
  // steering wheel rim (grey-green, lit on top)
  g.lineWidth = 46; const wg = g.createLinearGradient(0, 520, 0, 800); wg.addColorStop(0, '#78807b'); wg.addColorStop(0.25, '#5a625d'); wg.addColorStop(1, '#3c423f'); g.strokeStyle = wg;
  g.beginPath(); g.ellipse(430, 1120, 440, 560, 0, Math.PI * 1.02, Math.PI * 1.98); g.stroke();
  g.fillStyle = '#2f3432'; g.beginPath(); g.ellipse(330, 800, 120, 70, 0, Math.PI, 2 * Math.PI); g.fill();
}
function drawLiner(g: CanvasRenderingContext2D) {
  // RC 46.8: dark taupe headliner, a big lighter visor panel, a slot above it, a pale trim strip and the dark windshield header
  let gr = g.createLinearGradient(0, 0, 0, 600); gr.addColorStop(0, '#24211f'); gr.addColorStop(1, '#33302c'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 600);
  g.fillStyle = '#3d3934'; g.beginPath(); g.moveTo(0, 200); g.lineTo(1040, 200); g.lineTo(960, 470); g.lineTo(0, 460); g.closePath(); g.fill();
  g.fillStyle = '#46413b'; g.beginPath(); g.moveTo(0, 210); g.lineTo(1010, 210); g.lineTo(950, 300); g.lineTo(0, 300); g.closePath(); g.fill();
  g.fillStyle = '#1b1918'; g.fillRect(320, 176, 290, 70);
  g.fillStyle = '#56504a'; g.fillRect(0, 450, 1080, 52); g.fillStyle = '#1e1c1c'; g.fillRect(0, 500, 1080, 100);
  g.fillStyle = '#2b2a2c'; g.fillRect(904, 516, 36, 56);
}
export const OldDash: React.FC<{mph: number}> = ({mph}) => {
  const parts = useMemo(() => {
    const quad = (y0: number, y1: number, d: number, mat: THREE.Material, ro: number) => { const a = PS(0, y0, d), b = PS(540, y1, d), geo = new THREE.PlaneGeometry(b[0] - a[0], a[1] - b[1]); geo.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -d);
      const m = new THREE.Mesh(geo, mat); m.renderOrder = ro; m.frustumCulled = false; return m; };
    const c = document.createElement('canvas'); c.width = 1080; c.height = 800; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const dash = quad(560, 960, 0.3, new THREE.MeshBasicMaterial({map: tex, transparent: true, alphaTest: 0.5, depthTest: false, toneMapped: false}), 21);
    const liner = quad(0, 300, 0.3, new THREE.MeshBasicMaterial({map: cv(1080, 600, drawLiner), transparent: true, depthTest: false, toneMapped: false}), 21);
    // the long cream hood (3D, so the scene's light falls on it): its far edge at y 566, curving a little at the centre
    const pos: number[] = [], idx: number[] = []; const nx = 16, ny = 4;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / ny, d = 3.2 + (1.1 - 3.2) * v, y = 566 + (660 - 566) * v - 8 * Math.sin(Math.PI * u) * (1 - v);
      pos.push(...PS(-60 + 660 * u, y, d)); }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, cc = a + nx + 1, e = cc + 1; idx.push(a, cc, b, b, cc, e); }
    const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hg.setIndex(idx); hg.computeVertexNormals();
    const hood = new THREE.Mesh(hg, new THREE.MeshStandardMaterial({color: '#b8b2a2', roughness: 0.5, metalness: 0.05, envMapIntensity: 0.4, side: THREE.DoubleSide})); hood.frustumCulled = false;
    // locked to the camera that actually renders: its matrixWorld is copied just before each draw (the take's sampled camera can
    // run a frame apart from camOf while the wagon moves fast)
    for (const m of [dash, liner, hood]) { m.matrixAutoUpdate = false; m.onBeforeRender = (_r, _s, cm) => { if ((cm as THREE.PerspectiveCamera).isPerspectiveCamera) m.matrixWorld.copy(cm.matrixWorld); }; }
    const grp = new THREE.Group(); grp.add(dash, liner, hood); return {c, tex, grp, last: -1}; }, []);
  const m = Math.round(mph); if (m !== parts.last) { drawDash(parts.c.getContext('2d')!, m); parts.tex.needsUpdate = true; parts.last = m; }
  return <primitive object={parts.grp} />;
};

/** a plane covering screen pixels (x0, y0)-(x1, y1) of the 540x960 frame, locked to whichever camera renders it (any fov) */
function screenPlane(x0: number, y0: number, x1: number, y1: number, mat: THREE.Material, ro = 22) {
  const d = 0.3, a = PS(x0, y0, d), b = PS(x1, y1, d), geo = new THREE.PlaneGeometry(b[0] - a[0], a[1] - b[1]); geo.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -d);
  const m = new THREE.Mesh(geo, mat); m.renderOrder = ro; m.frustumCulled = false; m.matrixAutoUpdate = false; const T58 = Math.tan((29 * Math.PI) / 180), S = new THREE.Matrix4();
  m.onBeforeRender = (_r, _s, cm) => { const pc = cm as THREE.PerspectiveCamera; if (!pc.isPerspectiveCamera) return; const k = Math.tan((pc.fov * Math.PI) / 360) / T58;
    m.matrixWorld.multiplyMatrices(pc.matrixWorld, S.makeScale(k, k, 1)); };
  return m;
}
/** RC 55.3-60.2 dashcam footage: REC dot, date and clock, speed, FRONT 1080P, and the dark rounded corners of the wide lens */
const pad = (n: number) => String(n).padStart(2, '0');
export const DashcamHud: React.FC<{mph: number; secs: number}> = ({mph, secs}) => {
  const parts = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 1080; c.height = 220; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const hud = screenPlane(0, 0, 540, 110, new THREE.MeshBasicMaterial({map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false}), 23);
    const vig = screenPlane(0, 0, 540, 960, new THREE.MeshBasicMaterial({transparent: true, depthTest: false, depthWrite: false, toneMapped: false, map: cv(270, 480, (g) => {
      const r = g.createRadialGradient(135, 230, 150, 135, 240, 330); r.addColorStop(0, 'rgba(8,16,24,0)'); r.addColorStop(0.75, 'rgba(8,16,24,0.25)'); r.addColorStop(1, 'rgba(4,8,12,0.85)'); g.fillStyle = r; g.fillRect(0, 0, 270, 480);
      g.fillStyle = '#0d1115'; g.beginPath(); g.moveTo(0, 404); g.quadraticCurveTo(135, 392, 270, 404); g.lineTo(270, 480); g.lineTo(0, 480); g.fill(); g.fillStyle = '#2a3036'; g.fillRect(0, 404, 270, 2); })}), 22);
    const grp = new THREE.Group(); grp.add(vig, hud); return {c, tex, grp, last: ''}; }, []);
  const s = Math.floor(secs), clock = `11/07/2026  ${pad(6 + Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)} AM`, key = `${Math.round(mph)}|${clock}`;
  if (key !== parts.last) { const g = parts.c.getContext('2d')!; g.clearRect(0, 0, 1080, 220); g.lineJoin = 'round';
    const txt = (t: string, x: number, y: number, size: number, al: CanvasTextAlign) => { g.font = `bold ${size}px "DejaVu Sans Condensed", "Arial Narrow", Arial`; g.textAlign = al; g.textBaseline = 'middle';
      g.strokeStyle = 'rgba(0,0,0,0.85)'; g.lineWidth = 6; g.strokeText(t, x, y); g.fillStyle = '#f4f4f4'; g.fillText(t, x, y); };
    g.fillStyle = '#e8141c'; g.strokeStyle = '#000'; g.lineWidth = 4; g.beginPath(); g.arc(72, 126, 13, 0, 7); g.fill(); g.stroke();
    txt('REC', 96, 127, 30, 'left'); txt(clock, 60, 174, 26, 'left'); txt(`${Math.round(mph)}  MPH`, 1020, 125, 40, 'right'); txt('FRONT  1080P', 1020, 176, 20, 'right');
    parts.tex.needsUpdate = true; parts.last = key; }
  return <primitive object={parts.grp} />;
};
/** the dashcam unit on the windshield (car space), black body, lens facing out, red record LED */
const DashcamUnit: React.FC<{pose?: CarPose}> = ({pose}) => {
  const mats = useMemo(() => ({body: new THREE.MeshStandardMaterial({color: '#1b1c1f', roughness: 0.45}), lens: new THREE.MeshStandardMaterial({color: '#0a0c10', roughness: 0.05, metalness: 0.6}),
    ring: new THREE.MeshStandardMaterial({color: '#9aa0a8', roughness: 0.3, metalness: 0.8}), led: new THREE.MeshBasicMaterial({color: new THREE.Color(4, 0.2, 0.2), toneMapped: false})}), []);
  if (!pose) return null;
  return <group position={pose.p} rotation={[0, pose.yaw, 0]}><group position={[DCAM[0], DCAM[1], DCAM[2]]}>
    <mesh material={mats.body}><boxGeometry args={[0.07, 0.075, 0.13]} /></mesh>
    <mesh material={mats.body} position={[-0.05, 0.06, 0]}><boxGeometry args={[0.05, 0.05, 0.03]} /></mesh>
    <mesh material={mats.ring} position={[0.037, 0, -0.01]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.026, 0.026, 0.008, 24]} /></mesh>
    <mesh material={mats.lens} position={[0.042, 0, -0.01]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.018, 0.018, 0.006, 24]} /></mesh>
    <mesh material={mats.led} position={[0.037, 0.022, 0.04]}><sphereGeometry args={[0.007, 10, 8]} /></mesh>
    <mesh material={mats.led} position={[-0.037, 0.022, 0.04]}><sphereGeometry args={[0.007, 10, 8]} /></mesh></group></group>;
};
export const DCAM: [number, number, number] = [0.32, 1.3, 0.0];

/** windshield rain drops and a wiper sweep, screen-locked (RC rainpov wiper up at 47.33, dashcam blade sweeps past the lens ~57.0) */
type WiperRig = {piv: [number, number][]; L: number; w: number; phi0: number; amp: number};
export const RIG_POV: WiperRig = {piv: [[110, 655], [330, 655]], L: 250, w: 7, phi0: 0.22, amp: 1.7};
export const RIG_DCAM: WiperRig = {piv: [[35, 1150]], L: 1500, w: 46, phi0: 0.2, amp: 1.3};
export const WiperDrops: React.FC<{t: number; sweep: [number, number]; rig: WiperRig}> = ({t, sweep, rig}) => {
  const parts = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 540; c.height = 960; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const mesh = screenPlane(0, 0, 540, 960, new THREE.MeshBasicMaterial({map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false}), 20.5);
    const r = rng(77), drops = Array.from({length: 160}, () => ({x: r() * 540, y: r() * 900, s: 1.5 + r() * 4, a: 0.25 + r() * 0.35}));
    return {c, tex, mesh, drops, last: -1}; }, []);
  const [a, b] = sweep, on = t >= a && t <= b, u = on ? (t - a) / (b - a) : 0, k = Math.sin(Math.PI * u), reach = t < a ? 0 : u < 0.5 && on ? k : 1, key = Math.round(k * 300) + (u > 0.5 ? 1000 : 0) + (t > b ? 2000 : 0);
  if (key !== parts.last) { const g = parts.c.getContext('2d')!; g.clearRect(0, 0, 540, 960); const phi = rig.phi0 + rig.amp * k, maxPhi = rig.phi0 + rig.amp * reach;
    for (const d of parts.drops) { const wiped = t >= a && t < b + 2 && rig.piv.some(([px, py]) => { const th = Math.atan2(py - d.y, d.x - px); return Math.hypot(d.x - px, py - d.y) < rig.L && th > rig.phi0 - 0.05 && th < maxPhi; });
      if (wiped) continue; g.fillStyle = `rgba(215,228,240,${d.a})`; g.beginPath(); g.ellipse(d.x, d.y, d.s, d.s * 1.25, 0, 0, 7); g.fill(); g.fillStyle = `rgba(40,55,70,${d.a * 0.5})`; g.beginPath(); g.ellipse(d.x + d.s * 0.3, d.y + d.s * 0.5, d.s * 0.6, d.s * 0.5, 0, 0, 7); g.fill(); }
    for (const [px, py] of rig.piv) { const ex = px + Math.cos(phi) * rig.L, ey = py - Math.sin(phi) * rig.L;
      g.strokeStyle = '#121518'; g.lineCap = 'round'; g.lineWidth = rig.w; g.beginPath(); g.moveTo(px, py); g.lineTo(ex, ey); g.stroke(); g.lineWidth = rig.w * 0.35; g.strokeStyle = '#3a4046'; g.beginPath(); g.moveTo(px, py); g.lineTo(ex, ey); g.stroke(); }
    parts.tex.needsUpdate = true; parts.last = key; }
  return <primitive object={parts.mesh} />;
};
