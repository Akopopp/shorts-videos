// debug: screen position (px of a 1080x1920 frame) of a world point over frames: VIDEO=x tsx headpos.ts x y z f1 f2 ...
import * as THREE from 'three';
import {camAt, applyCam} from '../camera/camera';
const [x, y, z, ...fs] = process.argv.slice(2).map(Number);
const cam = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.05, 500);
for (const f of fs) { const c = camAt(f / 30); applyCam(cam, c); const v = new THREE.Vector3(x, y, z).project(cam);
  const d = cam.position.distanceTo(new THREE.Vector3(x, y, z)), pxPerM = 1920 / (2 * d * Math.tan((c.fov * Math.PI) / 360));
  console.log(f, Math.round((v.x + 1) * 540), Math.round((1 - v.y) * 960), Math.round(pxPerM)); }
