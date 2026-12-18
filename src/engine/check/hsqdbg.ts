// debug: head squash (hsq) + body squash per frame for the first stage person: VIDEO=x tsx hsqdbg.ts f1 f2 ...
import {stage} from '@story/stage';
import {computePose} from '../chars/rig';
import * as THREE from 'three';
const fs = process.argv.slice(2).map(Number);
for (const f of fs) { const st = stage(f); const c = st.people[0]; const p = computePose(c, f, 'front', 1, new THREE.Vector3(0.4, 1.2, 4.2));
  console.log(f, 'hsq', p.hsq.toFixed(3), 'sq', p.sq.toFixed(3), 'tsy', p.tsy.toFixed(3), 'expr', p.expr); }
