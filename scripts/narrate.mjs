// Voice-over for every JSON in data/year-in-review with "narrate": true, via ElevenLabs text-to-speech with timestamps.
// The script of each scene is written from the data, so every person gets their own narration.
// Output: public/narration/<name>/<scene>.mp3 (not in git) and data/year-in-review/<name>.narration.json (word timings).
// Lines that did not change are reused, so running it again costs no credits.
// Needs ELEVENLABS_API_KEY in .env; optional ELEVENLABS_VOICE_ID (default: Liam) and ELEVENLABS_MODEL_ID.
import {spawnSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {mkdir, readFile, readdir, writeFile} from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
try {
  process.loadEnvFile(path.join(root, '.env'));
} catch {}
const KEY = process.env.ELEVENLABS_API_KEY;
const VOICE = process.env.ELEVENLABS_VOICE_ID || 'TX3LPaxmHKxFdv7VOQHJ';
const MODEL = process.env.ELEVENLABS_MODEL_ID || 'eleven_multilingual_v2';
if (!KEY) throw new Error('Missing ELEVENLABS_API_KEY in .env');

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const SCENES = ['intro', 'distance', 'months', 'records', 'rank', 'outro'];

const pace = (p) => {
  const [m, s] = p.split(':').map(Number);
  return `${m} minutes ${s} seconds per kilometer`;
};

const script = (d) => {
  const best = d.monthlyKm.indexOf(Math.max(...d.monthlyKm));
  return [
    `Hey ${d.name}! Let's look back at your ${d.year} in running.`,
    `You ran ${d.totalKm.toLocaleString('en-US')} kilometers, in ${d.runs} runs.`,
    `Your strongest month was ${MONTHS[best]}, with ${Math.round(d.monthlyKm[best])} kilometers.`,
    `Longest run: ${d.longestRunKm} kilometers. Fastest pace: ${pace(d.fastestPace)}.`,
    `That puts you in the top ${d.topPercent} percent of all runners.`,
    `See you in ${d.year + 1}, ${d.name}!`,
  ];
};

// Character timings from ElevenLabs -> word timings (seconds from the start of the clip).
const toWords = ({characters, character_start_times_seconds: st, character_end_times_seconds: en}) => {
  const words = [];
  let cur = null;
  characters.forEach((c, i) => {
    if (/\s/.test(c)) {
      cur = null;
      return;
    }
    if (!cur) words.push((cur = {text: '', start: st[i], end: en[i]}));
    cur.text += c;
    cur.end = en[i];
  });
  return words;
};

const duration = (file) =>
  Number(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], {encoding: 'utf8'}).stdout);

const dataDir = path.join(root, 'data/year-in-review');
for (const file of (await readdir(dataDir)).filter((f) => f.endsWith('.json') && !f.endsWith('.narration.json'))) {
  const data = JSON.parse(await readFile(path.join(dataDir, file), 'utf8'));
  if (!data.narrate) continue;
  const name = path.basename(file, '.json');
  const outJson = path.join(dataDir, `${name}.narration.json`);
  const old = existsSync(outJson) ? JSON.parse(await readFile(outJson, 'utf8')) : {scenes: []};
  await mkdir(path.join(root, 'public/narration', name), {recursive: true});
  const scenes = [];
  for (const [i, text] of script(data).entries()) {
    const rel = `narration/${name}/${SCENES[i]}.mp3`;
    const mp3 = path.join(root, 'public', rel);
    const prev = old.scenes[i];
    if (prev?.text === text && old.voice === VOICE && existsSync(mp3)) {
      scenes.push(prev);
      continue;
    }
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE}/with-timestamps?output_format=mp3_44100_128`, {
      method: 'POST',
      headers: {'xi-api-key': KEY, 'Content-Type': 'application/json'},
      body: JSON.stringify({
        text,
        model_id: MODEL,
        voice_settings: {stability: 0.45, similarity_boost: 0.8, style: 0.3, use_speaker_boost: true},
      }),
    });
    if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${await res.text()}`);
    const j = await res.json();
    await writeFile(mp3, Buffer.from(j.audio_base64, 'base64'));
    scenes.push({text, file: rel, duration: Number(duration(mp3).toFixed(3)), words: toWords(j.alignment)});
    console.log(`voiced ${rel} (${text.length} characters)`);
  }
  await writeFile(outJson, JSON.stringify({voice: VOICE, model: MODEL, credit: 'Voice: elevenlabs.io', scenes}, null, 2) + '\n');
}
