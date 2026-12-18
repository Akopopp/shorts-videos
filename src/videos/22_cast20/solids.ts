import {CAST20} from '../../engine/kit/cast20_ids';
// 22_cast20 solids: the brick wall behind the set. The studio risers are not solids (the camera never goes near them).
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [[-20, 20, 0, 11, -5.4, -5.0, 'wall']];
export const CAMERA_SOLIDS: Box[] = SOLIDS;
export const LOGIC_SOLIDS: Box[] = SOLIDS;
export const GROUND = (_x: number, _z: number) => 0;
const W = (keys: string[], kinds: string[], why: string) => keys.flatMap((k) => kinds.flatMap((kind) => [{key: k, kind, why}, {key: k + '~', kind, why}]));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  ...W(['lineup0', 'wardrobe0', ...CAST20.flatMap((w) => ['turn_' + w + '0', 'faces_' + w + '0', 'poses_' + w + '0'])], ['FLOOR'], 'character sheet: the back rows stand on studio risers (y > 0 on purpose)'),
];


