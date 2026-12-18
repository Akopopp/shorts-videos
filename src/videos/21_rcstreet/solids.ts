// 21_rcstreet solids: none for the raw camera paths; the official stands on the raised fire-escape landing (0.55 m, waived FLOOR).
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [];
export const CAMERA_SOLIDS: Box[] = SOLIDS;
export const LOGIC_SOLIDS: Box[] = SOLIDS;
export const GROUND = (_x: number, _z: number) => 0;
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'yell0', kind: 'CROP', why: 'raw camera path matched to the reference'}, {key: 'window0', kind: 'CROP', why: 'raw camera path matched to the reference'},
  {key: 'yell0', kind: 'FGBLOCK', why: 'matched framing'}, {key: 'window0', kind: 'FGBLOCK', why: 'the iron railing in the foreground is the RC framing'},
  {key: 'window0', kind: 'FLOOR', why: 'the official stands on the fire-escape landing deck (STREET.win.deck = 0.55 m)'}];
