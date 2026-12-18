import * as THREE from 'three';
import '../camera/camera';
import {camAt} from '../camera/camera';
const povCam = (t: number) => { const c = camAt(t) as any; return {p: c.p.toArray(), l: c.l.toArray(), fov: c.fov}; };
import {traffic} from '../../videos/25_rcroad/traffic';
const args = JSON.parse(process.argv[2]);
for (const [f, px, py, hy] of args) {
  const t = f / 30, c = povCam(t) as any, red = traffic(t).find((p: any) => p.id === 'red')!;
  const cam = new THREE.PerspectiveCamera(c.fov, 540 / 960, 0.1, 1000);
  cam.position.set(...(c.p as [number, number, number])); cam.lookAt(...(c.l as [number, number, number])); cam.updateMatrixWorld();
  const ray = (x: number, y: number) => { const v = new THREE.Vector3(x / 270 - 1, 1 - y / 480, 0.5).unproject(cam).sub(cam.position).normalize(); return v; };
  const d = ray(px, py), s = -cam.position.y / d.y, g = cam.position.clone().addScaledVector(d, s);
  // height of the head top pixel at that ground point's depth (vertical plane facing camera)
  const dh = ray(px, hy), hor = Math.hypot(g.x - cam.position.x, g.z - cam.position.z), hd = Math.hypot(dh.x, dh.z), top = cam.position.y + dh.y / hd * hor;
  console.log(f, 'ground', g.x.toFixed(2), g.z.toFixed(2), 'red-local', (g.x - red.p[0]).toFixed(2), (g.z - red.p[2]).toFixed(2), 'dist', hor.toFixed(2), 'height', top.toFixed(2));
}
