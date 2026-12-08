# Remotion Showcase

Programmatic video built with [Remotion](https://www.remotion.dev/) (React + TypeScript).
**Change the data, get a new video.** No manual editing.

## 1. Year in Review: personalized video from data

One template, one JSON file per person, one video each. The three videos below were rendered with a single command.

![Three personalized videos rendered from three JSON files](docs/year-in-review.gif)

Full-quality MP4s: see [Releases](../../releases).

**What it shows**

- Data-driven scenes: animated counters, a monthly bar chart, record cards and a progress ring
- Props validated with a [zod](https://zod.dev/) schema, so every field is editable in Remotion Studio
- Batch rendering from a folder of JSON files with `@remotion/renderer`
- Scene transitions with `@remotion/transitions`, Google Fonts via `@remotion/google-fonts`

**Data format** (`data/year-in-review/maya.json`)

```json
{
  "name": "Maya", "year": 2026, "totalKm": 1284, "runs": 156, "hours": 118,
  "monthlyKm": [72, 80, 95, 104, 118, 96, 88, 110, 124, 162, 131, 104],
  "longestRunKm": 32.4, "fastestPace": "4:52", "topPercent": 5, "accent": "#C6F432"
}
```

All names and numbers are fictional.

## Coming next

2. Animated captions synced word by word to speech
3. Product launch video rendered in 16:9, 9:16 and 1:1 from the same code

## Run it

Requires Node 22.

```bash
npm install
npm run studio                 # preview and edit props in the browser
npm run render                 # one MP4 per JSON in data/year-in-review -> out/
```

## Structure

```
src/
  Root.tsx                     # compositions + schemas
  theme.ts, ui.tsx             # fonts, colors, shared animated components
  year-in-review/              # demo 1: schema, scenes, composition
data/year-in-review/           # sample inputs (fictional)
scripts/render.mjs             # batch renderer
```

## License

Code: MIT. Remotion itself has its own license: free for individuals and small companies, a company license is required for larger teams. See [remotion.dev/license](https://www.remotion.dev/license).
