import {stage} from '@story/stage';
import {SHAPES} from '../chars/charparts';
import {headPts} from '../chars/cp_head';
stage(0);
const S = (SHAPES as any).sleeper; console.log('prof', JSON.stringify(S.prof), 'sq', S.sq, 'w', S.w, 'h', S.h);
const P = headPts('sleeper' as any, 'front', 0.279, 0.272);
for (const i of [0, 36, 56, 60, 64, 68, 72, 76, 80, 84]) { const [x, y] = P[i]; console.log(i * 2.5, 'deg', x.toFixed(4), y.toFixed(4), 'r', Math.hypot(x / 0.279, y / 0.272).toFixed(3)); }
