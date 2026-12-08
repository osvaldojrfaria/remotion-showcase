import {zColor} from '@remotion/zod-types';
import {z} from 'zod';

export const caseStudySchema = z.object({
  kicker: z.string(),
  title: z.string(),
  subtitle: z.string(),
  accent: zColor(),
  problem: z.object({
    headline: z.string(),
    code: z.array(z.string()).describe('Source lines shown in the editor panel'),
    error: z.string().describe('What the terminal prints when it fails'),
  }),
  findings: z.object({
    headline: z.string(),
    items: z.array(z.object({value: z.string(), label: z.string()})).max(3),
  }),
  commits: z.object({
    headline: z.string(),
    list: z.array(z.object({sha: z.string(), message: z.string()})).max(10),
  }),
  speed: z.object({
    headline: z.string(),
    unit: z.string(),
    bars: z
      .array(z.object({label: z.string(), value: z.number().positive()}))
      .min(2)
      .max(4),
    speedup: z.number().positive().describe('Measured speedup from the benchmark medians, shown as N×'),
    note: z.string(),
  }),
  checks: z.object({headline: z.string(), items: z.array(z.string()).max(6)}),
  repo: z.string(),
  closing: z.string(),
  music: z.string().optional().describe('MP3 file name in public/music (not included in the repo)'),
  musicStart: z.number().min(0).optional(),
});

export type CaseStudyProps = z.infer<typeof caseStudySchema>;
