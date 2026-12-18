// 14_stylekit solids: the brick wall behind the set. The studio risers are not solids (the camera never goes near them).
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [[-18, 18, 0, 7, -4.6, -4.2, 'wall']];
export const CAMERA_SOLIDS: Box[] = SOLIDS;
export const LOGIC_SOLIDS: Box[] = SOLIDS;
export const GROUND = (_x: number, _z: number) => 0;
const W = (keys: string[], kinds: string[], why: string) => keys.flatMap((k) => kinds.flatMap((kind) => [{key: k, kind, why}, {key: k + '~', kind, why}]));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  ...W(['turnMax0', 'turnGus0', 'turnMae0', 'turnReed0', 'faces0', 'cast0'], ['FLOOR'], 'character sheet: the back rows stand on studio risers (y > 0 on purpose)'),
];


