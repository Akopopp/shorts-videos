// 22_cast20 layout (pure data): the CAST 20 sheet pages.
//  lineup   : all 20 on four terraces (front = short, back = tall / big), 5 per row, names under the feet.
//  wardrobe : the SAME people in other clothes / hair / hats (base + wear system of kit/cast20.ts).
//  turn_<id>: FRONT / 3-4 / RIGHT on the ground + LEFT / BACK on a terrace behind.
//  faces_<id>: the 15 kit expressions as a grid of heads on terraces.     poses_<id>: walk / wave + two acts of that person.
//  scene    : 6 s of acting (one talks, the others listen and react) - the RC reaction rhythm on idle faces.
import {CAST20_ROWS, CAST20, CAST20_META} from '../../engine/kit/cast20_ids';
export type V3 = [number, number, number];
export const COL_SP = 1.06;
/** row floors (m) and depths: each terrace clears the tallest head (incl. hat) of the row in front of it */
export const ROW_Y = [0, 1.98, 4.2, 6.66];
export const ROW_Z = [0, -1.05, -2.1, -3.15];
/** each person's face on the lineup page (shows who they are) */
export const LINE_EXPR: Record<string, string> = {zain: 'happy', bilal: 'suspicious', bhola: 'laugh', chotu: 'surprised', dada: 'smug', rocky: 'smug', kisan: 'happy',
  hakeem: 'neutral', seth: 'smug', kaptan: 'angry', ustad: 'neutral', rafay: 'suspicious', bablu: 'happy', gudiya: 'happy', ayesha: 'happy', sana: 'smug', mahi: 'happy',
  khala: 'laugh', zara: 'neutral', nani: 'happy'};
export const LINEUP: {who: string; p: V3; face: number; row: number; expr: string}[] = CAST20_ROWS.flatMap((row, r) =>
  row.map((who, i) => ({who, p: [(i - 2) * COL_SP, ROW_Y[r], ROW_Z[r]] as V3, face: (i - 2) * -0.08, row: r, expr: LINE_EXPR[who] ?? 'neutral'})));
export const VIEWS = [{label: 'FRONT', face: 0}, {label: '3/4', face: Math.PI / 4}, {label: 'RIGHT', face: Math.PI / 2}, {label: 'LEFT', face: -Math.PI / 2}, {label: 'BACK', face: Math.PI}];
export const RISE = 2.6, BACK_Z = -1.1;
export const SP = (who: string) => 0.95 + 0.35 * Math.max(0, ((CAST20_META[who]?.wide ?? 1.1) - 1.1));
export function turnSlots(who: string): {p: V3; view: number}[] {
  const s = SP(who);
  return [{p: [-s, 0, 0], view: 0}, {p: [0, 0, 0], view: 1}, {p: [s, 0, 0], view: 2}, {p: [-s / 2, RISE, BACK_Z], view: 3}, {p: [s / 2, RISE, BACK_Z], view: 4}];
}
/** faces page: 3 columns x 5 rows of heads on terraces (row 4 = top; read left to right, top to bottom) */
export const FACE_SP = 0.98, FACE_DY = 1.0, FACE_DZ = 0.6, FACE_LABEL_Y = 1.12;
export function faceSlot(i: number): V3 { const row = 4 - Math.floor(i / 3), col = i % 3; return [(col - 1) * FACE_SP, row * FACE_DY, -row * FACE_DZ]; }
/** poses page: walk + wave in front, the person's two signature acts on the terrace behind */
export const POSE_ACTS: Record<string, [string, string]> = {zain: ['point', 'thumbs'], bilal: ['think', 'cross'], bhola: ['laughBig', 'shrug'], chotu: ['jumpScare', 'facepalm'],
  dada: ['scratch', 'tired'], rocky: ['flex', 'cheer'], kisan: ['hips', 'thumbs'], hakeem: ['think', 'present'], seth: ['proud', 'laughBig'], kaptan: ['hips', 'point'],
  ustad: ['thumbs', 'scratch'], rafay: ['shrug', 'lookSide'], bablu: ['cheer', 'bounce'], gudiya: ['bounce', 'selfhug'], ayesha: ['present', 'think'], sana: ['cross', 'point'],
  mahi: ['wink', 'cheer'], khala: ['laughBig', 'hips'], zara: ['hips', 'point'], nani: ['selfhug', 'nod']};
export const ACT_EXPR: Record<string, string> = {walk: 'happy', wave: 'happy', point: 'neutral', thumbs: 'smug', think: 'suspicious', cross: 'smug', laughBig: 'laugh',
  shrug: 'worried', jumpScare: 'shock', facepalm: 'sad', scratch: 'suspicious', tired: 'sad', flex: 'grin', cheer: 'laugh', proud: 'smug', hips: 'angry', present: 'happy',
  lookSide: 'suspicious', bounce: 'happy', selfhug: 'happy', wink: 'happy', nod: 'happy'};
export function poseSlots(who: string): {p: V3; act: string; face: number}[] {
  const s = SP(who) * 0.85, [a, b] = POSE_ACTS[who] ?? ['point', 'think'];
  return [{p: [-s, 0, 0], act: 'walk', face: Math.PI / 2}, {p: [s, 0, 0], act: 'wave', face: -0.2}, {p: [-s, RISE, BACK_Z], act: a, face: 0.25}, {p: [s, RISE, BACK_Z], act: b, face: -0.25}];
}
/** wardrobe page: Zain x 4 in front, Ayesha x 3 behind (variant names are resolved in stage.ts) */
export const WARD_SLOTS: {key: string; label: string; p: V3}[] = [
  {key: 'zain', label: 'Zain', p: [-1.65, 0, 0]}, {key: 'zain:winter', label: 'winter', p: [-0.55, 0, 0]}, {key: 'zain:wedding', label: 'wedding', p: [0.55, 0, 0]},
  {key: 'zain:sport', label: 'sport', p: [1.65, 0, 0]},
  {key: 'ayesha', label: 'Ayesha', p: [-1.1, RISE, BACK_Z]}, {key: 'ayesha:office', label: 'office', p: [0, RISE, BACK_Z]}, {key: 'ayesha:party', label: 'party', p: [1.1, RISE, BACK_Z]}];
/** scene: five people, one talks to the others, who react (6 s) */
export const SCENE: {who: string; p: V3; face: number}[] = [
  {who: 'zain', p: [-1.3, 0, 0.2], face: 0.55}, {who: 'ayesha', p: [-0.15, 0, -0.35], face: -0.25}, {who: 'bhola', p: [1.0, 0, -0.2], face: -0.4},
  {who: 'seth', p: [0.5, 0, -1.4], face: -0.2}, {who: 'mahi', p: [-0.8, 0, -1.5], face: 0.15}];
/** heads_<id>: QA page - the head (hair / hat / glasses / ears) at 8 yaw angles, 3 x 3 grid of heads (last cell empty) */
export const HEAD_YAWS = [0, 45, 90, 135, 180, -135, -90, -45];
export function headSlot(i: number): V3 { const row = 2 - Math.floor(i / 3), col = i % 3; return [(col - 1) * FACE_SP, row * FACE_DY, -row * FACE_DZ]; }
export const HEADS: Record<string, string> = Object.fromEntries(CAST20.map((w) => ['heads_' + w, w]));
export const TURN: Record<string, string> = Object.fromEntries(CAST20.map((w) => ['turn_' + w, w]));
export const FACES: Record<string, string> = Object.fromEntries(CAST20.map((w) => ['faces_' + w, w]));
export const POSES: Record<string, string> = Object.fromEntries(CAST20.map((w) => ['poses_' + w, w]));
/** what each page camera frames: bottom / top (m), half width (m), depth of the framing centre */
export type Frame = {ybot: number; ytop: number; half: number; zc: number};
export const FRAMES: Record<string, Frame> = {
  lineup: {ybot: -0.75, ytop: ROW_Y[3] + 2.95, half: 2 * COL_SP + 0.62, zc: -1.6},
  wardrobe: {ybot: -0.3, ytop: RISE + 2.75, half: 1.65 + 0.62, zc: -0.45},
  scene: {ybot: -0.2, ytop: 2.6, half: 1.75, zc: -0.6},
  ...Object.fromEntries(CAST20.map((w) => ['turn_' + w, {ybot: -0.15, ytop: RISE + 2.75, half: SP(w) + 0.6, zc: -0.45}])),
  ...Object.fromEntries(CAST20.map((w) => ['faces_' + w, {ybot: 1.0, ytop: 4 * FACE_DY + 2.12, half: FACE_SP + 0.5, zc: -1.2}])),
  ...Object.fromEntries(CAST20.map((w) => { const hy = 1.61 * (CAST20_META[w]?.scale ?? 1); return ['heads_' + w, {ybot: hy - 0.62, ytop: 2 * FACE_DY + hy + 0.72, half: FACE_SP + 0.5, zc: -0.6}]; })),
  ...Object.fromEntries(CAST20.map((w) => ['poses_' + w, {ybot: -0.3, ytop: RISE + 2.75, half: SP(w) * 0.85 + 0.85, zc: -0.45}])),
};
