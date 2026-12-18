// 23_rcmine solids: none that matter (open room); the camera paths are matched to RC frames.
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [];
export const CAMERA_SOLIDS: Box[] = SOLIDS;
export const LOGIC_SOLIDS: Box[] = SOLIDS;
export const GROUND = (_x: number, _z: number) => 0;
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  ...['a0', 'b0'].flatMap((key) => [{key, kind: 'CROP', why: 'raw camera path matched to the RC reference: prop:room is a placeholder subject'},
    {key, kind: 'FGBLOCK', why: 'raw camera path matched to the RC reference - framing checked against the RC frames'}])];
