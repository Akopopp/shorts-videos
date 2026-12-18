// 25_rcroad solids: none (raw camera paths matched to RC). No characters yet, so the subject-framing gate is waived per take.
import {SHOTS} from './timeline';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [];
export const CAMERA_SOLIDS: Box[] = SOLIDS;
export const LOGIC_SOLIDS: Box[] = SOLIDS;
export const GROUND = (_x: number, _z: number) => 0;
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = SHOTS.flatMap(([n]) => [
  {key: n + '0', kind: 'CROP', why: 'raw camera path matched to the RC reference; world-only pass, no characters yet'},
  {key: n + '0', kind: 'FGBLOCK', why: 'cars in the foreground are the RC framing'}]);
