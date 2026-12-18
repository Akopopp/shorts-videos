import * as THREE from 'three';
import '../camera/camera';
import '../../videos/25_rcroad/stage';
import {charPts3d} from '../chars/solve25';
const cam = new THREE.Vector3(0, 1.5, 8);
for (const who of ['zain', 'chotu'] as const) for (const sit of [false, true]) {
  const q = charPts3d({who, p: [0, 0, 0], sit} as any, 100, cam);
  console.log(who, sit, 'top', q.top.y.toFixed(2), 'head', q.head.y.toFixed(2), 'hips', q.hips.y.toFixed(2), 'feetL', q.footL.toArray().map(v=>v.toFixed(2)).join(','));
}
