// 22_cast20 timeline: no voice. Sheet PAGES (30 frames each, the still = page start + 20) + one acting SCENE (6 s) at the end.
import {CAST20} from '../../engine/kit/cast20_ids';
export const FPS = 30;
export const PAGES = ['lineup', 'wardrobe', ...CAST20.flatMap((w) => ['turn_' + w, 'faces_' + w, 'poses_' + w]), 'scene', ...CAST20.map((w) => 'heads_' + w)];
export const PAGE_F = 30;
export const PAGE_LEN: Record<string, number> = {scene: 180};
export const WORDS: [string, number, number][] = [];
export const CAPS: [number, number][] = [];
export const SHOT_START: Record<string, number> = (() => { let t = 0; const o: Record<string, number> = {}; for (const p of PAGES) { o[p] = t; t += PAGE_LEN[p] ?? PAGE_F; } return o; })();
export const OLD_TOTAL = PAGES.reduce((a, p) => a + (PAGE_LEN[p] ?? PAGE_F), 0);
export const SHOT_REAL: Record<string, number> = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / 30]));
export const WORDS_REAL = WORDS;
export const END_REAL = OLD_TOTAL / 30;
export const VOICE_END = OLD_TOTAL / 30;
export const WARP: [number, number][] = [[0, 0], [VOICE_END, VOICE_END]];
export const warp = (t: number) => t;
/** the frame to render as the still of a page */
export const STILL = (page: string) => SHOT_START[page] + 20;
