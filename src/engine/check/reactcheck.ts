// REACTION CHECK (v24): does a story act as much as Rick Clips? For every person ON SCREEN, count FACE BEATS (eye lids / brows /
// gaze / eye size / expression change, merged within 4 frames), the mouth apart, and the longest HOLD without a face change inside
// one on-screen run. RC reference in ENGINE units = our four frame-matched RC benchmarks (18_rcbench, 19_rctrench, 20_rcbell,
// 21_rcstreet): 3.4-6.0 beats/s while acting, median gap ~0.2 s, longest hold 0.25-0.6 s. (Measured on the RC videos themselves
// with the image method, rcmatch/react: a visible eye/brow change every ~0.5 s over all face time, active gags 3-6/s.)
//   VIDEO=x npx tsx --tsconfig src/videos/x/tsconfig.json src/engine/check/reactcheck.ts [f0 f1]
import {stage, TOTAL} from '@story/stage';
import * as STG from '@story/stage';
import {computePose} from '../chars/rig';
import * as THREE from 'three';
import {camAt, applyCam} from '../camera/camera';
import {LOOKS} from '../chars/cp_core';
// v29: a story may export REACT_TARGET from stage.ts - the v24 numbers below came from dialogue scenes; the v28 hook rule (RC holds
// dead still and changes on beats, a blink ~every 1.3 s) needs looser holds, so 24_pudding sets its own target
const RC = {beatsLo: 3.4, beatsHi: 6.0, gap: 0.2, holdMax: 0.8, ...((STG as unknown as {REACT_TARGET?: object}).REACT_TARGET ?? {})};
const a = process.argv.slice(2).map(Number), f0 = a[0] ?? 0, f1 = a[1] ?? (TOTAL as number);
// EYE / BROW / GAZE beats (what RC's measurement counted: the upper face) - the mouth (talking) is counted apart
const CH: [string, number][] = [['luL', 0.1], ['luR', 0.1], ['ldL', 0.1], ['ldR', 0.1], ['bhL', 0.007], ['bhR', 0.007], ['baL', 0.06], ['baR', 0.06],
  ['look', 0.14], ['lookY', 0.14], ['es', 0.08], ['turn', 0.12], ['nod', 0.05]];
type Track = {held: Record<string, number | string>; beats: number[]; mouth: number[]; frames: number; last: number; runStart: number; holds: number[]};
const T = new Map<string, Track>();
const cam = new THREE.Vector3(0, 1.4, 6), CAMERA = new THREE.PerspectiveCamera(40, 9 / 16, 0.05, 500), V = new THREE.Vector3();
/** only frames where the face is ON SCREEN count (the head projected inside the 9:16 frame, in front of the camera) */
const onScreen = (c: {who: string; p: number[]}) => { const k = (LOOKS as unknown as Record<string, {scale?: number}>)[c.who]?.scale ?? 1;
  V.set(c.p[0], c.p[1] + 1.6 * k, c.p[2]).project(CAMERA); return V.z < 1 && Math.abs(V.x) < 0.95 && Math.abs(V.y) < 0.95; };
for (let f = f0; f < f1; f++) {
  const st = stage(f); applyCam(CAMERA, camAt(f / 30));
  st.people.forEach((c, i) => {
    if (!onScreen(c as unknown as {who: string; p: number[]})) return;
    const key = `${c.who}#${i}`, p = computePose(c, f, 'front', 1, cam) as unknown as Record<string, number | string | boolean>;
    let t = T.get(key); if (!t) { t = {held: {}, beats: [], mouth: [], frames: 0, last: -9, runStart: f, holds: []}; T.set(key, t); }
    if (f - t.last > 1) { t.runStart = f; t.held = {}; }   // a new on-screen run: the hold clock restarts
    t.last = f;
    t.frames++;
    let changed = false;
    for (const [ch, step] of CH) { const v = p[ch] as number; if (typeof v !== 'number') continue;
      const h = t.held[ch] as number | undefined; if (h === undefined) { t.held[ch] = v; continue; }
      if (Math.abs(v - h) > step) { t.held[ch] = v; changed = true; } }
    for (const ch of ['expr', 'blink']) { const v = String(p[ch]); if (t.held[ch] === undefined) t.held[ch] = v; else if (t.held[ch] !== v) { t.held[ch] = v; changed = true; } }
    if (changed && (t.beats.length === 0 || f - t.beats[t.beats.length - 1] > 4)) { const prevB = t.beats.length ? Math.max(t.beats[t.beats.length - 1], t.runStart) : t.runStart; t.holds.push((f - prevB) / 30); t.beats.push(f); }
    let mch = false;
    for (const ch of ['vis', 'mouth']) { const v = String(p[ch]); const k2 = 'm_' + ch; if (t.held[k2] === undefined) t.held[k2] = v; else if (t.held[k2] !== v) { t.held[k2] = v; mch = true; } }
    if (mch && (t.mouth.length === 0 || f - t.mouth[t.mouth.length - 1] > 4)) t.mouth.push(f);
  });
}
console.log(`REACTION CHECK  frames ${f0}-${f1}  (RC in engine units: ${RC.beatsLo}-${RC.beatsHi} eye/brow beats/s, median gap ~${RC.gap}s, longest hold <= ${RC.holdMax}s)`);
for (const [k, t] of T) {
  const secs = t.frames / 30, bps = t.beats.length / Math.max(secs, 1e-6), gaps = t.beats.slice(1).map((b, i) => (b - t.beats[i]) / 30).sort((x, y) => x - y);
  const med = gaps.length ? gaps[Math.floor(gaps.length / 2)] : 0, hold = t.holds.length ? Math.max(...t.holds) : secs;
  const ok = bps >= RC.beatsLo * 0.85 && hold <= RC.holdMax;
  const hi = bps > RC.beatsHi * 1.3;
  console.log(`  ${hi ? 'BUSY' : ok ? 'OK  ' : 'LOW '} ${k.padEnd(14)} ${secs.toFixed(1)}s  eye/brow beats ${t.beats.length} = ${bps.toFixed(2)}/s  median gap ${med.toFixed(2)}s  longest hold ${hold.toFixed(2)}s  | mouth ${(t.mouth.length / Math.max(secs, 1e-6)).toFixed(2)}/s`);
}
