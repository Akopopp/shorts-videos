// v26 ROTOSCOPE: where must each character's head be (in OUR world) so that OUR camera sees it exactly where the reference (RC)
// shows it, frame by frame. Input TRK=json {who: {frame: [cx, cy] in reference pixels}} + REFW / REFH (reference frame size).
// Output (stdout) {who: {frame: [dr, du, d]}}: the head's offset from its staged position (p + 1.63 * scale up) in metres,
// dr = along the camera's horizontal right axis, du = world up, d = camera distance. The offset lies on the plane through the
// staged head that faces the camera (depth is kept). Usage: VIDEO=x TRK=t.json REFW=720 REFH=1280 tsx roto.ts
import {stage} from '@story/stage';
import {camAt, applyCam} from '../camera/camera';
import {LOOKS} from '../chars/cp_core';
import * as THREE from 'three';
import * as fs from 'fs';
const CAM = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.05, 500);
const T = JSON.parse(fs.readFileSync(process.env.TRK!, 'utf8')) as Record<string, Record<string, [number, number]>>;
const RW = Number(process.env.REFW ?? 720), RH = Number(process.env.REFH ?? 1280), HC = Number(process.env.HC ?? 1.63);
const out: Record<string, Record<number, [number, number, number]>> = {};
const fwd = new THREE.Vector3(), dir = new THREE.Vector3(), P = new THREE.Vector3(), H0 = new THREE.Vector3(), right = new THREE.Vector3();
for (const who of Object.keys(T)) {
  out[who] = {};
  for (const fs_ of Object.keys(T[who])) {
    const f = Number(fs_), [cx, cy] = T[who][fs_];
    applyCam(CAM, camAt(f / 30)); CAM.aspect = 1080 / 1920; CAM.updateProjectionMatrix(); CAM.updateMatrixWorld(true);
    const c = stage(f).people.find((q) => q.who === who); if (!c) continue;
    const sc = (LOOKS as unknown as Record<string, {scale?: number}>)[who]?.scale ?? 1;
    H0.set(c.p[0], c.p[1] + HC * sc, c.p[2]);
    CAM.getWorldDirection(fwd);
    dir.set((2 * cx) / RW - 1, 1 - (2 * cy) / RH, 0.5).unproject(CAM).sub(CAM.position).normalize();
    const t = H0.clone().sub(CAM.position).dot(fwd) / dir.dot(fwd);
    P.copy(CAM.position).addScaledVector(dir, t);
    right.set(1, 0, 0).applyQuaternion(CAM.quaternion); right.y = 0; right.normalize();
    const D = P.sub(H0);
    out[who][f] = [+D.dot(right).toFixed(4), +D.y.toFixed(4), +H0.distanceTo(CAM.position).toFixed(3)];
  }
}
console.log(JSON.stringify(out));
