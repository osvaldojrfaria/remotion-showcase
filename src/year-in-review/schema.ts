import {zColor} from '@remotion/zod-types';
import {z} from 'zod';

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
});

export type YearInReviewProps = z.infer<typeof yearInReviewSchema>;
