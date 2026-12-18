import * as THREE from 'three';
import {camAt} from '../camera/camera';
import {traffic} from '../../videos/25_rcroad/traffic';
const [fs, pts] = JSON.parse(process.argv[2]);
for (const f of fs) {
  const t = f / 30, c = camAt(t) as any, red = traffic(t).find((p: any) => p.id === 'red')!;
  const cam = new THREE.PerspectiveCamera(c.fov, 540 / 960, 0.1, 1000); cam.position.copy(c.p); cam.lookAt(c.l); cam.updateMatrixWorld();
  const o = pts.map((q: number[]) => { const v = new THREE.Vector3(red.p[0] + q[0], q[1], red.p[2] + q[2]).project(cam); return [Math.round((v.x + 1) * 270), Math.round((1 - v.y) * 480)]; });
  console.log(f, c.shot, 'cam', c.p.toArray().map((v: number) => v.toFixed(2)).join(','), 'fov', c.fov.toFixed(1), 'red', red.p.map((v: number) => v.toFixed(2)).join(','), JSON.stringify(o));
}
