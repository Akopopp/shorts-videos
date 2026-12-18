// 13_charkit solids: an empty studio (nothing to collide with).
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [];
export const LOGIC_SOLIDS: Box[] = [];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
export const GROUND = (_x: number, _z: number) => 0;
