// 18_rcbench solids: none that matter (open room); walls are far from the camera path.
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [];
export const CAMERA_SOLIDS: Box[] = SOLIDS;
export const LOGIC_SOLIDS: Box[] = SOLIDS;
export const GROUND = (_x: number, _z: number) => 0;
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'bench0', kind: 'CROP', why: 'raw camera path matched to the reference: prop:room is a placeholder subject'},
  {key: 'bench0', kind: 'FGBLOCK', why: 'raw camera path matched to the reference - framing checked against the RC frames'}];
