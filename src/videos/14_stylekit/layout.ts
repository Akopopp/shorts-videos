// 14_stylekit layout (pure data): where every figure of every sheet page stands, and what each page camera must frame.
// Back rows stand on raised GRASS TERRACES (own floor line + contact shadow) so 5 figures fit a 9:16 frame at a readable size.
// v2: faces page rows 1.0 m apart (labels sit in the gap under each chin), kit v2 proportions (head centre ~1.61 m, top ~2.05 m).
export type V3 = [number, number, number];
export const RISE = 2.15;
export const BACK_Z = -1.0;
export const VIEWS = [{label: 'FRONT', face: 0}, {label: '3/4', face: Math.PI / 4}, {label: 'RIGHT', face: Math.PI / 2}, {label: 'LEFT', face: -Math.PI / 2}, {label: 'BACK', face: Math.PI}];
export const TURN: Record<string, string> = {turnMax: 'max', turnGus: 'gus', turnMae: 'mae', turnReed: 'reed'};
const SP: Record<string, number> = {max: 0.96, gus: 1.0, mae: 0.96, reed: 1.36};
/** half width of a figure incl. hat brim (m) */
export const halfOf = (who: string) => (who === 'reed' ? 0.66 : 0.48);
export function turnSlots(who: string): {p: V3; view: number}[] {
  const s = SP[who];
  return [{p: [-s, 0, 0], view: 0}, {p: [0, 0, 0], view: 1}, {p: [s, 0, 0], view: 2}, {p: [-s / 2, RISE, BACK_Z], view: 3}, {p: [s / 2, RISE, BACK_Z], view: 4}];
}
/** faces page: 3 columns x 5 rows of heads on terraces (row 4 = top; read left to right, top to bottom) */
export const FACE_SP = 0.92, FACE_DY = 1.0, FACE_DZ = 0.6;
/** label height above a row's floor: in the gap between this row's chin (~1.23) and the lower row's head top */
export const FACE_LABEL_Y = 1.12;
export function faceSlot(i: number): V3 { const row = 4 - Math.floor(i / 3), col = i % 3; return [(col - 1) * FACE_SP, row * FACE_DY, -row * FACE_DZ]; }
export const POSES: V3[] = [[-1.25, 0, 0], [0, 0, 0], [1.25, 0, 0]];
export const POSE_LABELS = ['WALK', 'POINT + TALK', 'HOLD A PROP'];
export const CAST_SLOTS: {who: string; p: V3; face: number; act: string; expr: string}[] = [
  {who: 'leo', p: [-1.7, 0, 0], face: 0.2, act: 'present', expr: 'happy'}, {who: 'nina', p: [-0.57, 0, 0], face: 0.1, act: 'cross', expr: 'smug'},
  {who: 'bruno', p: [0.6, 0, 0], face: -0.1, act: 'idle', expr: 'laugh'}, {who: 'pip', p: [1.7, 0, 0], face: -0.2, act: 'wave', expr: 'happy'},
  {who: 'doc', p: [-1.7, RISE, BACK_Z], face: 0.2, act: 'think', expr: 'suspicious'}, {who: 'vic', p: [-0.57, RISE, BACK_Z], face: 0.1, act: 'cross', expr: 'smug'},
  {who: 'rosa', p: [0.57, RISE, BACK_Z], face: -0.1, act: 'idle', expr: 'happy'}, {who: 'cole', p: [1.7, RISE, BACK_Z], face: -0.2, act: 'idle', expr: 'neutral'}];
/** what each page camera frames: bottom / top (m), half width (m), depth of the framing centre */
export type Frame = {ybot: number; ytop: number; half: number; zc: number};
const turnF = (who: string): Frame => ({ybot: -0.12, ytop: RISE + 2.2, half: SP[who] + halfOf(who), zc: -0.4});
export const FRAMES: Record<string, Frame> = {
  turnMax: turnF('max'), turnGus: turnF('gus'), turnMae: turnF('mae'), turnReed: turnF('reed'),
  faces: {ybot: 1.0, ytop: 4 * FACE_DY + 2.12, half: FACE_SP + 0.46, zc: -1.2},
  poses: {ybot: -0.12, ytop: 2.2, half: 1.25 + 0.62, zc: 0},
  cast: {ybot: -0.12, ytop: RISE + 2.3, half: 1.7 + 0.6, zc: -0.4},
};


