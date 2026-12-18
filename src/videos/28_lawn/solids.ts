import {SHOTS} from './timeline';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [];
export const CAMERA_SOLIDS: Box[] = SOLIDS;
export const LOGIC_SOLIDS: Box[] = SOLIDS;
export const GROUND = (_x: number, _z: number) => 0;
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = SHOTS.flatMap(([n]) => [
  {key: n + '0', kind: 'CROP', why: 'raw camera path; Zain3D is not a card character'}, {key: n + '0', kind: 'FGBLOCK', why: 'flower pot foreground is intended'}]);
