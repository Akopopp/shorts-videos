// VIDEO=x node render_range.mjs outdir scale chunk firstIdx lastIdx  -> renders chunks firstIdx..lastIdx (skips done), same names as render_chunks
import {renderMedia, selectComposition} from '@remotion/renderer';
import path from 'path'; import fs from 'fs';
import {browserExecutable, chromiumOptions, concurrency, inputPropsFor, makeBundle} from './render_common.mjs';
const [outDir, scaleS, chunkS, firstS, lastS] = process.argv.slice(2);
const scale = Number(scaleS), chunk = Number(chunkS); fs.mkdirSync(outDir, {recursive: true});
const serveUrl = await makeBundle(), inputProps = inputPropsFor(scale);
const composition = await selectComposition({serveUrl, id: 'Video', inputProps, browserExecutable, chromiumOptions});
const total = composition.durationInFrames;
for (let i = Number(firstS); i <= Number(lastS); i++) {
  const a = i * chunk; if (a >= total) break;
  const out = path.join(outDir, `c${String(i).padStart(3, '0')}.mp4`); if (fs.existsSync(out)) continue;
  const b = Math.min(total - 1, a + chunk - 1), t0 = Date.now();
  await renderMedia({composition, serveUrl, codec: 'h264', outputLocation: out + '.tmp.mp4', frameRange: [a, b], inputProps, scale, concurrency, crf: 16,
    browserExecutable, chromiumOptions, timeoutInMilliseconds: 300000, muted: true});
  fs.renameSync(out + '.tmp.mp4', out);
  console.log(`chunk ${i} frames ${a}-${b} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
console.log('RANGE DONE', firstS, lastS);
