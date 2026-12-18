// world joints of the first person per frame (head / hips / hands / shoulders), camera from takes.ts CAM
import {stage} from '@story/stage';
import {charPts3d} from '../chars/solve25';
import * as THREE from 'three';
const F = process.argv.slice(2).map(Number);
const v = (p: THREE.Vector3) => `(${p.x.toFixed(3)},${p.y.toFixed(3)},${p.z.toFixed(3)})`;
for (const f of F.length ? F : [0, 9, 12, 22, 25, 36, 44, 52]) {
  const st = stage(f), c = st.people[0], q = charPts3d(c, f, new THREE.Vector3(0.37, 1.55, 4.5));
  console.log(f, 'head', v(q.head), 'hips', v(q.hips), 'sh', v(q.shoulders), 'hL', v(q.handL), 'hR', v(q.handR));
}
