// 16_train solids: the platform and the station building (people stand on the platform: GROUND = platform height there).
import {PLATFORM} from '../../engine/kits/rcworld/station';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [[-8, 8, 0, 5.5, 6.7, 11.7, 'station']];
export const CAMERA_SOLIDS: Box[] = SOLIDS;
export const LOGIC_SOLIDS: Box[] = SOLIDS;
export const GROUND = (x: number, z: number) => (x > PLATFORM.x0 && x < PLATFORM.x1 && z > PLATFORM.z0 && z < PLATFORM.z1 ? PLATFORM.h : 0);
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'one0', kind: 'CROP', why: 'raw camera path (one take, no solver): prop:scene is only a placeholder subject'},
  {key: 'one0', kind: 'FGBLOCK', why: 'subject is the placeholder prop:scene of the raw path - foreground checked by eye on the stills'},
  {key: 'one0', kind: 'FLOOR', why: 'the crowd stands on the raised platform (1.0 m) and the driver on the cab floor - not floating'}];
