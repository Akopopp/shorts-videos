import {camAt} from '../camera/camera';
for (const f of [40, 44, 45, 46, 60, 99, 100, 200]) { const c = camAt(f / 30) as any; console.log(f, c.fov.toFixed(1), c.p.toArray().map((v: number) => v.toFixed(2)).join(','), c.l.toArray().map((v: number) => v.toFixed(2)).join(','), c.shot); }
