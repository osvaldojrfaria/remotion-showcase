import {zColor} from '@remotion/zod-types';
import {z} from 'zod';

export const launchSchema = z.object({
  appName: z.string(),
  tagline: z.string(),
  accent: zColor(),
  cta: z.string(),
  platforms: z.string(),
  music: z.string().optional().describe('MP3 file name in public/music (not included in the repo)'),
  musicStart: z.number().min(0).optional(),
});

export type LaunchProps = z.infer<typeof launchSchema>;
