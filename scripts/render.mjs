// Batch render: one video per JSON file.
// Usage: node scripts/render.mjs [compositionId] [dataFolder]
//   default: YearInReview data/year-in-review  ->  out/YearInReview-<file>.mp4
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import {mkdir, readFile, readdir} from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const id = process.argv[2] ?? 'YearInReview';
const dataDir = path.resolve(root, process.argv[3] ?? 'data/year-in-review');
const outDir = path.join(root, 'out');
await mkdir(outDir, {recursive: true});

const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts')});
const files = (await readdir(dataDir)).filter((f) => f.endsWith('.json')).sort();

for (const file of files) {
  const inputProps = JSON.parse(await readFile(path.join(dataDir, file), 'utf8'));
  const composition = await selectComposition({serveUrl, id, inputProps});
  const outputLocation = path.join(outDir, `${id}-${path.basename(file, '.json')}.mp4`);
  await renderMedia({composition, serveUrl, inputProps, outputLocation, codec: 'h264', crf: 18, imageFormat: 'jpeg', concurrency: 2});
  console.log('rendered', path.relative(root, outputLocation));
}
