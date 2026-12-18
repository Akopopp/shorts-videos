// 19_rctrench solids: none for the raw camera path; people stand on crates (waived FLOOR).
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [];
export const CAMERA_SOLIDS: Box[] = SOLIDS;
export const LOGIC_SOLIDS: Box[] = SOLIDS;
export const GROUND = (_x: number, _z: number) => 0;
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'trench0', kind: 'CROP', why: 'raw camera path matched to the reference'}, {key: 'trench0', kind: 'FGBLOCK', why: 'the out-of-focus foreground sandbags are the RC framing'},
  {key: 'trench0', kind: 'FLOOR', why: 'the soldiers stand on crate stacks (0.92 m)'}];
