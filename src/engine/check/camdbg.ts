// debug: camera position / fov per frame of the current VIDEO (tsx)
import {camAt, takeState} from '../camera/camera';
import {TAKES} from '@story/takes';
console.log('keys', TAKES[0].keys.length, (TAKES[0].keys[0] as any).path?.p.length, (TAKES[0].keys[0] as any).path?.fov?.length);
for (const f of [0, 1, 2, 3, 6, 12, 27, 50]) { const c = camAt(f / 30) as any, s = takeState(f / 30) as any; console.log(f, c.fov.toFixed(1), c.p.toArray().map((v: number) => v.toFixed(2)).join(','), s.j, s.moving, s.u.toFixed(2)); }
