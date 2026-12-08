import {zColor} from '@remotion/zod-types';
import {z} from 'zod';

const word = z.object({text: z.string(), start: z.number(), end: z.number()});

export const yearInReviewSchema = z.object({
  name: z.string(),
  year: z.number().int(),
  totalKm: z.number(),
  runs: z.number().int(),
  hours: z.number(),
  monthlyKm: z.array(z.number()).length(12),
  longestRunKm: z.number(),
  fastestPace: z.string().describe('min:sec per km, e.g. 4:52'),
  topPercent: z.number().min(1).max(100),
  accent: zColor(),
  music: z.string().optional().describe('MP3 file name in public/music (not included in the repo)'),
  musicStart: z.number().min(0).optional().describe('seconds into the track where the video starts'),
  narrate: z.boolean().optional().describe('generate a voice-over with scripts/narrate.mjs'),
  narration: z
    .object({scenes: z.array(z.object({file: z.string(), duration: z.number(), words: z.array(word)}))})
    .optional()
    .describe('filled in by the renderer from <name>.narration.json'),
});

export type YearInReviewProps = z.infer<typeof yearInReviewSchema>;
export type Word = z.infer<typeof word>;
