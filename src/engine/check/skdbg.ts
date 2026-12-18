import {stage} from '@story/stage';
import {SK, LOOKS} from '../chars/charparts';
stage(0);
console.log(JSON.stringify(SK), 'scale', (LOOKS as any).sleeper.scale, 'headK', (LOOKS as any).sleeper.headK);
