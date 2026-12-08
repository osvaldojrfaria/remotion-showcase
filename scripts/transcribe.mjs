// Word-level transcription with whisper.cpp, fully local (installed into ./whisper.cpp on the first run).
// Usage: node scripts/transcribe.mjs <audio-or-video> <out.json> [model]   (default model: small.en)
// Output: Remotion Caption[] ({text, startMs, endMs, timestampMs, confidence}), ready for @remotion/captions.
import {downloadWhisperModel, installWhisperCpp, toCaptions, transcribe} from '@remotion/install-whisper-cpp';
import {execFileSync} from 'node:child_process';
import {mkdir, writeFile} from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const [input, output, model = 'small.en'] = process.argv.slice(2);
if (!input || !output) throw new Error('Usage: node scripts/transcribe.mjs <audio-or-video> <out.json> [model]');

const whisperPath = path.join(root, 'whisper.cpp');
const version = '1.5.5';
await installWhisperCpp({to: whisperPath, version});
await downloadWhisperModel({model, folder: whisperPath});

// whisper.cpp wants 16 kHz mono WAV.
await mkdir(path.join(root, 'out'), {recursive: true});
const wav = path.join(root, 'out', 'transcribe-input.wav');
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', input, '-ar', '16000', '-ac', '1', '-c:a', 'pcm_s16le', wav]);

const whisperCppOutput = await transcribe({inputPath: wav, whisperPath, whisperCppVersion: version, model, tokenLevelTimestamps: true});
const {captions} = toCaptions({whisperCppOutput});
await writeFile(output, JSON.stringify(captions, null, 1) + '\n');
console.log(`${captions.length} words -> ${path.relative(root, output)}`);
