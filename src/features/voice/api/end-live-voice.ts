import { endedLiveVoiceSessionSchema } from '@/features/voice/schemas/live-voice-session-schema';
import { apiClient, parse } from '@/lib/api';

const END_TIMEOUT_MS = 5000;

/** Seals the stop time into the token, so review and edit time is not billed. */
export async function endLiveVoice(sessionToken: string): Promise<string> {
  const response = await apiClient.post('/voice/session/end', { sessionToken }, { timeout: END_TIMEOUT_MS });
  return parse(endedLiveVoiceSessionSchema, response.data).sessionToken;
}
