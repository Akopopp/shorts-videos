// 20_rcbell solids: none for the raw camera path; the sleeper sits in bed (waived FLOOR).
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [];
export const CAMERA_SOLIDS: Box[] = SOLIDS;
export const LOGIC_SOLIDS: Box[] = SOLIDS;
export const GROUND = (_x: number, _z: number) => 0;
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'bed0', kind: 'CROP', why: 'raw camera path matched to the reference'}, {key: 'bed0', kind: 'FGBLOCK', why: 'the footboard in the foreground is the RC framing'},
  {key: 'bed0', kind: 'FLOOR', why: 'the sleeper sits on the mattress'}];
