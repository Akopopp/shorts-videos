// 17_nobrakes solids: the platform and the station building (people stand on the platform: GROUND = platform height there).
import {PLATFORM} from '../../engine/kits/rcworld/station';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [[-8, 8, 0, 5.5, 6.7, 11.7, 'station']];
export const CAMERA_SOLIDS: Box[] = SOLIDS;
export const LOGIC_SOLIDS: Box[] = SOLIDS;
export const GROUND = (x: number, z: number) => (x > PLATFORM.x0 && x < PLATFORM.x1 && z > PLATFORM.z0 && z < PLATFORM.z1 ? PLATFORM.h : 0);
const W = (kind: string, why: string) => ['lever', 'sparks', 'hankwave', 'crowd', 'ball', 'aisle', 'doc', 'coming', 'pipsees', 'crank', 'scream', 'save', 'slide', 'end'].map((n) => ({key: n + '0', kind, why}));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  ...W('CROP', 'raw camera path per shot (no solver): prop:scene is only a placeholder subject'),
  ...W('FGBLOCK', 'subject is the placeholder prop:scene of the raw path - foreground checked by eye on the stills'),
  {key: 'save', kind: 'LOGIC', why: 'Leo grabs Pip by the arms and lifts him off the track - the contact is the action'},
  ...W('FLOOR', 'people stand on the raised platform, the cab floor, the coach floor and the end platform - not floating')];
