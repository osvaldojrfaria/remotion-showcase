// Batch render: one video per JSON file.
// Usage: node scripts/render.mjs [compositionId] [dataFolder] [names...]
//   default: YearInReview data/year-in-review  ->  out/YearInReview-<file>.mp4
// Videos with sound (music or voice-over) are normalized to -14 LUFS (streaming standard) with a limiter so peaks stay below 0 dBFS.
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import {spawnSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {mkdir, readFile, readdir, unlink} from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const id = process.argv[2] ?? 'YearInReview';
const dataDir = path.resolve(root, process.argv[3] ?? 'data/year-in-review');
const outDir = path.join(root, 'out');
await mkdir(outDir, {recursive: true});

const ffmpeg = (args) => spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...args], {encoding: 'utf8'}).stderr;
const loudness = (file) => {
  const log = ffmpeg(['-i', file, '-af', 'ebur128=peak=true', '-f', 'null', '-']);
  return {
    lufs: Number(
      log
        .match(/I:\s+(-?[\d.]+) LUFS/g)
        .pop()
        .split(/\s+/)[1],
    ),
    peak: Number(
      log
        .match(/Peak:\s+(-?[\d.]+) dBFS/g)
        .pop()
        .split(/\s+/)[1],
    ),
  };
};

const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts')});
const only = process.argv.slice(4);
const files = (await readdir(dataDir))
  .filter((f) => f.endsWith('.json') && !/\.(narration|captions)\.json$/.test(f))
  .filter((f) => !only.length || only.includes(path.basename(f, '.json')))
  .sort();

for (const file of files) {
  const inputProps = JSON.parse(await readFile(path.join(dataDir, file), 'utf8'));
  const narration = path.join(dataDir, file.replace(/\.json$/, '.narration.json'));
  if (existsSync(narration)) inputProps.narration = JSON.parse(await readFile(narration, 'utf8'));
  const composition = await selectComposition({serveUrl, id, inputProps});
  const final = path.join(outDir, `${id}-${path.basename(file, '.json')}.mp4`);
  const hasSound = Boolean(inputProps.music || inputProps.narration || inputProps.footage);
  const raw = hasSound ? final.replace(/\.mp4$/, '.raw.mp4') : final;
  await renderMedia({composition, serveUrl, inputProps, outputLocation: raw, codec: 'h264', crf: 18, imageFormat: 'jpeg', concurrency: 2});
  if (hasSound) {
    const gain = -14 - loudness(raw).lufs;
    ffmpeg([
      '-y',
      '-i',
      raw,
      '-c:v',
      'copy',
      '-af',
      `volume=${gain.toFixed(2)}dB,alimiter=limit=0.75:level=false`,
      '-c:a',
      'aac',
      '-b:a',
      '320k',
      '-ar',
      '48000',
      '-movflags',
      '+faststart',
      final,
    ]);
    await unlink(raw);
    const m = loudness(final);
    console.log(`rendered ${path.relative(root, final)}  ${m.lufs} LUFS, true peak ${m.peak} dBFS`);
  } else {
    console.log(`rendered ${path.relative(root, final)}`);
  }
}
