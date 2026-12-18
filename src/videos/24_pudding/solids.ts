type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [];
export const CAMERA_SOLIDS: Box[] = SOLIDS;
export const LOGIC_SOLIDS: Box[] = SOLIDS;
export const GROUND = (_x: number, _z: number) => 0;
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  ...['a0', 'c0', 'd0', 'f0', 'g0', 'h0', 'i0', 'j0', 'l0', 'o0', 'r0', 'u0', 'v0', 'y0'].flatMap((key) => [{key, kind: 'CROP', why: 'RC framing: MCU / macro inserts crop on purpose'},
    {key, kind: 'FGBLOCK', why: 'RC framing: the cart load / props sit in the foreground on purpose'}]),
  {key: 'v0', kind: 'FLOOR', why: 'the airline clerk stands on the office floor behind the window (street kit deck at 0.55 m)'}];
