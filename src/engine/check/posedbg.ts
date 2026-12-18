// debug: pose channels of the first stage person over frames (tsx): VIDEO=x tsx posedbg.ts f1 f2 ...
import {stage} from '@story/stage';
import {computePose} from '../chars/rig';
import * as THREE from 'three';
const fs = process.argv.slice(2).map(Number);
for (const f of fs.length ? fs : [10, 26, 30]) { const st = stage(f); const c = st.people[0]; const p = computePose(c, f, 'front', 1, new THREE.Vector3(0.4, 1.2, 4.2));
  console.log(f, c.who, 'hd', p.hd.toFixed(3), 'turn', p.turn.toFixed(2), 'look', p.look.toFixed(2), 'u', p.luL.toFixed(2), p.luR.toFixed(2), 'd', p.ldL.toFixed(2), 'bh', p.bhL.toFixed(3), p.bhR.toFixed(3),
    'ba', p.baL.toFixed(2), p.baR.toFixed(2), 'mouth', p.mouth, p.vis, 'mt', p.mt.toFixed(2), 'es', p.es.toFixed(2), 'aL', p.aL.map((v: number) => v.toFixed(2)).join(',')); }
