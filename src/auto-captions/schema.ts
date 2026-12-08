import {zColor} from '@remotion/zod-types';
import {z} from 'zod';

export const autoCaptionsSchema = z.object({
  style: z.enum(['pop', 'highlight', 'karaoke']).describe('caption style'),
  accent: zColor(),
  footage: z.string().describe('video file in public/'),
  label: z.string().describe('small title above the video'),
  credit: z.string(),
});

export type AutoCaptionsProps = z.infer<typeof autoCaptionsSchema>;
