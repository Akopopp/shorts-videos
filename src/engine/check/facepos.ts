// debug: screen position (px, 1080x1920) of the drawn FACE centre (j.head + face offset) and px per metre, per frame
import * as THREE from 'three';
import {camAt, applyCam} from '../camera/camera';
import {stage} from '@story/stage';
import {charPts3d} from '../chars/solve25';
const fs = process.argv.slice(2).map(Number), cam = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.05, 500);
for (const f of fs) {
  const c = camAt(f / 30); applyCam(cam, c); const st = stage(f), q = charPts3d(st.people[0], f, cam.position.clone());
  const P = q.head.clone().add(new THREE.Vector3(0, 0.04, 0)), v = P.clone().project(cam), d = cam.position.distanceTo(P), ppm = 1920 / (2 * d * Math.tan((c.fov * Math.PI) / 360));
  console.log(f, Math.round((v.x + 1) * 540), Math.round((1 - v.y) * 960), Math.round(ppm));
}
