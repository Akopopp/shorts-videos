// 06_sun solids: everything from layout.ts (the same numbers street.tsx draws).
// WAIVERS: each key covers all frames of that camera key. Only prop close-ups / wides are waived; no character shot gets a new waiver.
import {worldSolids, GROUND_AT, type Box} from './layout';
const ALL: Box[] = worldSolids();
export const SOLIDS: Box[] = ALL;
export const CAMERA_SOLIDS: Box[] = ALL;
export const LOGIC_SOLIDS: Box[] = ALL.filter((b) => b[2] < 1.0 && b[6] !== 'bench');
export const GROUND = GROUND_AT;
const W = (keys: string[], kinds: string[], why: string) => keys.flatMap((k) => kinds.flatMap((kind) => [{key: k, kind, why}, {key: k + '~', kind, why}]));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  ...W(['park1', 'dark1'], ['CROP', 'OCCL'], 'wide path keys: the whole street is the subject, Ray is small on purpose'),
  ...W(['street0', 'streetN0'], ['CROP', 'OCCL', 'FGBLOCK'], 'reverse wide path keys: no character subject, the street itself is the shot'),
  ...W(['sitTurn0'], ['OCCL', 'CROP'], 'orbit check shot: from behind, the bench backrest correctly covers Ray\'s back'),
  ...W(['look0', 'look1', 'look2', 'look3', 'look4'], ['CROP', 'OCCL', 'FGBLOCK', 'SUBJ'], 'realism close-ups of props (car, tree, road, wall, glass), no character subject'),
  ...W(['sunCU0'], ['CROP', 'OCCL', 'FGBLOCK', 'SUBJ'], 'Sun close-up, the subject prop (Earth) is behind the camera on purpose'),
  ...W(['cars0', 'cars1', 'cars2'], ['CROP', 'OCCL', 'FGBLOCK', 'SUBJ'], 'car proof close-ups (side / 3/4 front / 3/4 rear), no character subject'),
  ...W(['space0', 'space20', 'space30', 'space40', 'space50', 'space60', 'space70', 'orbit0', 'orbit20', 'orbit21', 'orbit22'], ['CROP', 'OCCL', 'FGBLOCK', 'SUBJ'],
    'v14 space / orbit-diagram paths: no character, the camera rides from the Sun to the Earth (or follows the moving Earth), so the prop centre leaves the frame on purpose'),
  ...W(['dark0', 'dark30', 'park21', 'park31', 'park40', 'streetN20'], ['CROP', 'OCCL'],
    'v14 sky / skyline moves with no character subject: the tilt and pan across the night sky (no Moon) and the crane over the roofs leave the prop centre on purpose'),
];
