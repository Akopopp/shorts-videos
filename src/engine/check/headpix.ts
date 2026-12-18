// pixel position (1080x1920) of every stage person's head at the given frames (for QA crops): VIDEO=x tsx headpix.ts f1 f2 ...
import {stage} from '@story/stage';
import {camAt, applyCam} from '../camera/camera';
import {LOOKS} from '../chars/cp_core';
import * as THREE from 'three';
const CAM = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.05, 500), V = new THREE.Vector3(), W = new THREE.Vector3(), out: unknown[] = [];
for (const f of process.argv.slice(2).map(Number)) {
  applyCam(CAM, camAt(f / 30)); CAM.aspect = 1080 / 1920; CAM.updateProjectionMatrix(); CAM.updateMatrixWorld(true);
  stage(f).people.forEach((c, i) => {
    const k = (LOOKS as unknown as Record<string, {scale?: number; headK?: number}>)[c.who]; const sc = k?.scale ?? 1, hy = (process.env.BODY ? 1.15 : 1.63) * sc;
    V.set(c.p[0], c.p[1] + hy, c.p[2]).project(CAM); W.set(c.p[0] + (process.env.BODY ? 0.75 : 0.45 * (k?.headK ?? 1)) * sc, c.p[1] + hy, c.p[2]).project(CAM);
    out.push({f, i, who: c.who, x: Math.round((V.x * 0.5 + 0.5) * 1080), y: Math.round((-V.y * 0.5 + 0.5) * 1920), r: Math.round(Math.abs(W.x - V.x) * 0.5 * 1080)});
  });
}
console.log(JSON.stringify(out));
