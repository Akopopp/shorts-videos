import {stage} from '@story/stage';
import {computePose} from '../chars/rig';
import * as THREE from 'three';
for (const f of [6, 12, 24, 30, 40, 46, 52]) { const st = stage(f); const c = st.people[0]; const p = computePose(c, f, 'front', 1, new THREE.Vector3(0.1, 1.5, 3));
  console.log(f, 'hsq', p.hsq.toFixed(3), 'sq', p.sq.toFixed(3), 'tsy', p.tsy.toFixed(3), 'y', p.y.toFixed(3), 'x', p.x.toFixed(3), 'tilt', p.tilt.toFixed(3), 'lean', p.lean.toFixed(3), 'hy', p.hy.toFixed(3), 'sh', p.sh.toFixed(3), 'nod', p.nod.toFixed(3)); }
