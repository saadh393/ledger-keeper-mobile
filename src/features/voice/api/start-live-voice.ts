import type { LiveVoiceSession } from '@/features/voice/schemas/live-voice-session-schema';
import { liveVoiceSessionSchema } from '@/features/voice/schemas/live-voice-session-schema';
import { apiClient, parse } from '@/lib/api';

const SESSION_TIMEOUT_MS = 8000;

export async function startLiveVoice(clientAudioId: string): Promise<LiveVoiceSession> {
  const response = await apiClient.post('/voice/session', { clientAudioId }, { timeout: SESSION_TIMEOUT_MS });
  return parse(liveVoiceSessionSchema, response.data);
}
