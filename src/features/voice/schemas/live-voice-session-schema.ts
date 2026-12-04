import { z } from 'zod';

export const liveVoiceSessionSchema = z.object({
  apiKey: z.string().min(1),
  expiresAt: z.string(),
  websocketUrl: z.string().min(1),
  config: z.record(z.string(), z.unknown()),
  maxSeconds: z.number(),
  sessionToken: z.string().min(1),
});

export type LiveVoiceSession = z.infer<typeof liveVoiceSessionSchema>;

export const endedLiveVoiceSessionSchema = z.object({ sessionToken: z.string().min(1) });
