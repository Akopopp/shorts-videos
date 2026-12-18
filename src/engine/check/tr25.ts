import {traffic} from '../../videos/25_rcroad/traffic';
import {camAt} from '../camera/camera';
for (const f of JSON.parse(process.argv[2])) { const c = camAt(f / 30) as any; console.log(f, c.shot, c.p.toArray().map((v: number) => v.toFixed(1)).join(','), traffic(f / 30).map((p: any) => p.id + '@' + p.p.map((v: number) => v.toFixed(1)).join(',')).join(' ')); }
