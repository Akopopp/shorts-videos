// 15_world solids: the counter (people and camera keep out of it). Walls are far from every key.
import {COUNTER} from '../../engine/kits/rcworld/shop';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [[COUNTER.x0, COUNTER.x1, 0, COUNTER.h, COUNTER.z - COUNTER.d / 2, COUNTER.z + COUNTER.d / 2, 'counter']];
export const CAMERA_SOLIDS: Box[] = SOLIDS;
export const LOGIC_SOLIDS: Box[] = SOLIDS;
export const GROUND = (_x: number, _z: number) => 0;
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'wide1', kind: 'FGBLOCK', why: 'one motion-blurred frame in the middle of the whip pan to the TV (RC whips sweep past people)'}];
