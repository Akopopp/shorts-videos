// v29 shared render settings: run every render script from inside engine/ on ANY machine (no hard-coded paths).
//   VIDEO=24_pudding      the story folder (required)
//   CHROME=/path/to/chrome   optional; default = the Chrome Headless Shell that Remotion downloads by itself
//   GL=angle|swangle|egl|vulkan   default: angle on macOS (GPU), swangle elsewhere (CPU). On a Linux / Windows GPU box try GL=angle or GL=vulkan.
//   CONC=2                parallel frames per render (GPU machines: 2-4)
//   TEXSCALE=2            character texture resolution (1080x1920 finals: ~2, face close-ups more); default 2 at scale >= 1, else 1.6
//   EXP=...               engine experiment flags (look.ts X()), default none
import path from 'path';
import fs from 'fs';
import {bundle} from '@remotion/bundler';
export const root = process.cwd();
if (!fs.existsSync(path.join(root, 'src/videos'))) { console.error('run this from inside the engine/ folder'); process.exit(1); }
export const VIDEO = process.env.VIDEO;
if (!VIDEO || !fs.existsSync(path.join(root, 'src/videos', VIDEO))) { console.error(`set VIDEO=<folder in src/videos> (got ${VIDEO})`); process.exit(1); }
export const browserExecutable = process.env.CHROME || null;
export const chromiumOptions = {gl: process.env.GL || (process.platform === 'darwin' ? 'angle' : 'swangle')};
export const concurrency = Number(process.env.CONC || 1);
export const inputPropsFor = (scale) => ({exp: process.env.EXP || '', texScale: Number(process.env.TEXSCALE || (scale >= 1 ? 2 : 1.6))});
export const makeBundle = () => bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public'),
  webpackOverride: (c) => ({...c, resolve: {...c.resolve, alias: {...(c.resolve?.alias ?? {}), '@story': path.join(root, 'src/videos', VIDEO)}}})});
/** SHOT_START (frames) and END_REAL (s) read straight from the story's timeline.ts (no TS runtime needed) */
export function shotTable() {
  const src = fs.readFileSync(path.join(root, 'src/videos', VIDEO, 'timeline.ts'), 'utf8');
  const m = src.match(/SHOT_START[^=]*=\s*(\{[^}]*\})/), e = src.match(/END_REAL\s*=\s*([0-9.]+)/);
  const shots = m ? JSON.parse(m[1].replace(/([a-zA-Z_]\w*)\s*:/g, '"$1":').replace(/'/g, '"')) : {a: 0};
  return {shots, end: e ? Number(e[1]) : 10};
}
