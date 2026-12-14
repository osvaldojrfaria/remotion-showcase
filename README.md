# Remotion Showcase

Programmatic video built with [Remotion](https://www.remotion.dev/) (React + TypeScript).
**Change the data, get a new video.** No manual editing.

## 1. Year in Review: personalized video from data

One template, one JSON file per person, one video each. The three videos below were rendered with a single command.

![Three personalized videos rendered from three JSON files](docs/year-in-review.gif)

Full-quality MP4s: [Maya](https://github.com/osvaldojrfaria/remotion-showcase/releases/download/v1.2.0/YearInReview-maya.mp4) · [Leo](https://github.com/osvaldojrfaria/remotion-showcase/releases/download/v1.2.0/YearInReview-leo.mp4) · [Priya](https://github.com/osvaldojrfaria/remotion-showcase/releases/download/v1.2.0/YearInReview-priya.mp4) · [Sam, with voice-over](https://github.com/osvaldojrfaria/remotion-showcase/releases/download/v1.2.0/YearInReview-sam.mp4)

### With a personalized voice-over

Same template, fourth JSON file, plus `"narrate": true`. The script is written from Sam's numbers, spoken by an ElevenLabs voice, and each scene stretches to fit its line while the captions follow the voice word by word.

<a href="https://github.com/osvaldojrfaria/remotion-showcase/releases/download/v1.2.0/YearInReview-sam.mp4"><img src="docs/sam-narrated.gif" width="320" alt="Sam's video: captions light up word by word as the voice-over speaks"></a>

**The GIF has no sound:** [download the MP4 with the voice-over](https://github.com/osvaldojrfaria/remotion-showcase/releases/download/v1.2.0/YearInReview-sam.mp4) (28 s, 22 MB).

**What it shows**

- Data-driven scenes: animated counters, a monthly bar chart, record cards and a progress ring
- **Audio-reactive visuals**: the soundtrack is analyzed with `@remotion/media-utils`, and the background glow, outlines and numbers pulse with the bass
- Motion design in code: kinetic type with blur, a self-drawing route, shine sweeps, confetti bursts, film grain and a slow camera push-in
- Music cut per video (`musicStart`) so a track's peak can land on a key scene, then normalized to -14 LUFS with FFmpeg
- **Personalized voice-over** (`scripts/narrate.mjs`): data → script → ElevenLabs API → word timings that drive scene length, karaoke captions and music ducking
- Props validated with a [zod](https://zod.dev/) schema, so every field is editable in Remotion Studio
- Batch rendering from a folder of JSON files with `@remotion/renderer`
- Scene transitions with `@remotion/transitions`, Google Fonts via `@remotion/google-fonts`

**Data format** (`data/year-in-review/maya.json`)

```json
{
  "name": "Maya", "year": 2026, "totalKm": 1284, "runs": 156, "hours": 118,
  "monthlyKm": [72, 80, 95, 104, 118, 96, 88, 110, 124, 162, 131, 104],
  "longestRunKm": 32.4, "fastestPace": "4:52", "topPercent": 5, "accent": "#C6F432",
  "music": "alexzavesa-sport-energy-electro-51-636657.mp3", "musicStart": 0
}
```

All names and numbers are fictional.

## 2. Auto Captions: real speech, transcribed locally, three caption styles

A real recording with no script: President Kennedy at Rice University, 1962 ("We choose to go to the Moon"). The speech is transcribed **on the machine** with [whisper.cpp](https://github.com/ggerganov/whisper.cpp) (via `@remotion/install-whisper-cpp`, no API, no cost) into word-level timings, and the same clip is rendered in three caption styles.

![The same clip in three caption styles](docs/auto-captions.gif)

| Style | What it does |
|---|---|
| `pop` | 1–2 words at a time, big and uppercase, popping in |
| `highlight` | short phrases; the spoken word sits on a colored pill |
| `karaoke` | the whole sentence; words fill in as they are spoken |

**What it shows**

- `scripts/transcribe.mjs`: installs whisper.cpp and the model on the first run, converts the audio and writes Remotion captions (`data/auto-captions/kennedy-moon.captions.json`)
- Captions are split by sentence and punctuation (never mid-phrase), with punctuation glued to the previous word
- Vertical layout for 4:3 archive footage: sharp video on top of a blurred copy of itself
- Style is a single prop, so a client can pick one and reuse it on every video

Footage: [President Kennedy's Speech at Rice University](https://commons.wikimedia.org/wiki/File:President_Kennedy%27s_Speech_at_Rice_University.ogv), NASA, public domain (Wikimedia Commons). Clip from 9:00 to 9:29. The video file is not in the repository; to rebuild it:

```bash
mkdir -p footage-src public/footage
curl -L -o footage-src/kennedy-rice-1962.ogv "https://upload.wikimedia.org/wikipedia/commons/1/16/President_Kennedy%27s_Speech_at_Rice_University.ogv"
ffmpeg -ss 540 -t 29.4 -i footage-src/kennedy-rice-1962.ogv -c:v libx264 -crf 18 -c:a aac public/footage/kennedy-moon.mp4
npm run transcribe -- public/footage/kennedy-moon.mp4 data/auto-captions/kennedy-moon.captions.json
npm run render -- AutoCaptions data/auto-captions
```

## 3. Product Launch: one component, three formats

A launch video for a fictional task app ("Tasquo"). The whole product UI, desktop and mobile, is built with React components (no screenshots), and the same code renders **16:9, 9:16 and 1:1**: the layout reads the frame size and adapts, and so does the app inside it.

![The same video in 16:9, 9:16 and 1:1](docs/launch.gif)

**What it shows**

- A working-looking app: sidebar, kanban board, a cursor that drags a card from *Doing* to *Done*, a check, today's progress going up
- A matching mobile app: tabs, list, bottom navigation; a finger taps the checkbox and the card moves to *Done*
- Responsive video: 16:9 shows the desktop app, 9:16 the phone app, 1:1 both side by side, perfectly in sync (same frame timeline); the benefit cards switch between a row and a column
- Kinetic opening (scattered work sucked into one point), logo with a self-drawing check, wipe and slide transitions, a light theme
- Text, colors and music are props (`data/launch/tasquo.json`), so it is a reusable template for any app

```bash
npm run render -- LaunchLandscape data/launch
npm run render -- LaunchPortrait data/launch
npm run render -- LaunchSquare data/launch
```

"Tasquo" is an invented name for this demo, not a real product.

## 4. Code Case Study: a refactoring story in 36 seconds

A 16:9 walkthrough of a real open-source project, [legacy-cpp-modernization](https://github.com/osvaldojrfaria/legacy-cpp-modernization): a C++98 telecom billing job modernized to C++20. Every number on screen comes from that repository's benchmark and tests.

![Case study video: legacy crash, findings, commits, 54x speedup](docs/case-study.gif)

**What it shows**

- Code that types itself, then a crash in a terminal panel (red glow, screen shake)
- A git log that fills in commit by commit, with real hashes
- Bars drawn to scale (8.9 s, 10.2 s, 0.17 s) and a speedup counter
- All text, numbers, commits and colors are props (`data/case-study/legacy-cpp.json`): the same template tells any engineering case study

```bash
npm run render -- CaseStudy data/case-study
```

## Music

Tracks from [Pixabay](https://pixabay.com/music/) under the [Pixabay Content License](https://pixabay.com/service/license-summary/). The license does not allow redistributing the audio files on their own, so they are **not in this repository**: download any track, put it in `public/music/` and set `music` in the JSON. Without `music`, the video renders silent.

| Video | Track | Artist |
|---|---|---|
| Maya | Sport Energy Electro (#636657) | alexzavesa |
| Leo | Happy Indie Rock (#636610) | audiocopper |
| Priya | Epical Inspiring (#644471) | hot_dope |
| Sam | Sport Promo Motivational (#637705) | audioera |
| Tasquo launch | Promo Inspiring Background Music (#637718) | audioera |
| Code case study | Epical Inspiring (#644471) | hot_dope |

Sam's voice-over: generated with [elevenlabs.io](https://elevenlabs.io) (voice "Liam"). The audio files are not in the repository either; `data/year-in-review/sam.narration.json` keeps the script and the word timings.

## Run it

Requires Node 22.

```bash
npm install
npm run studio                 # preview and edit props in the browser
npm run narrate                # voice-over for JSONs with "narrate": true (ElevenLabs key in .env, see .env.example)
npm run render                 # one MP4 per JSON in data/year-in-review -> out/ (needs ffmpeg for loudness)
npm run render -- YearInReview data/year-in-review sam   # just one
scripts/verify.sh              # type check, lint, formatting, secret scan: required before every push
```

Checks run locally: `scripts/verify.sh` records the verified commit and the `pre-push` hook refuses anything else (enable it once with `git config core.hooksPath .githooks`). The GitHub workflow runs the same checks only on demand.

## Structure

```
src/
  Root.tsx                     # compositions + schemas
  theme.ts, ui.tsx             # fonts, colors, shared animated components
  audio.tsx                    # soundtrack + bass analysis shared via React context
  captions.tsx                 # karaoke captions from word timings
  year-in-review/              # demo 1: schema, scenes, composition
  auto-captions/               # demo 2: pagination, caption styles, composition
  launch/                      # demo 3: desktop + mobile app UI, responsive scenes, three compositions
  case-study/                  # demo 4: editor, terminal, git log, bar chart scenes
data/year-in-review/           # sample inputs (fictional)
data/auto-captions/            # style variants + Whisper captions
data/launch/                   # launch video props
data/case-study/               # case study props (numbers from the C++ repo)
scripts/render.mjs             # batch renderer + loudness normalization
scripts/narrate.mjs            # data -> script -> ElevenLabs voice + word timings
scripts/transcribe.mjs         # local speech-to-text with whisper.cpp
```

## License

Code: MIT. Remotion itself has its own license: free for individuals and small companies, a company license is required for larger teams. See [remotion.dev/license](https://www.remotion.dev/license).
