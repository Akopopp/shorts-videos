// 12_lottery solids (x0, x1, y0, y1, z0, z1, name): print-room walls, tables, the paper mountain, the billboard poles.
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [
  [-3.6, -1.2, 0, 0.82, -4.1, -3.3, 'print table A'], [-0.6, 1.8, 0, 0.82, -4.3, -3.5, 'print table B'], [2.6, 4.6, 0, 0.82, -4.0, -3.2, 'print table C'],
  [0.5, 2.9, 0, 0.9, -2.7, -0.5, 'paper mountain'], [-4.4, -2.8, 0, 0.6, -1.9, -0.5, 'small mountain'],
  [98.8, 101.2 + 1.5, 0, 6.4, -27.6, -27.0, 'billboard poles'],
];
export const LOGIC_SOLIDS: Box[] = SOLIDS.slice(0, 5);
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
export const GROUND = (_x: number, _z: number) => 0;
