import type { SendMessageResponse } from '@/features/assistant/schemas/conversation-schema';
import type { LiveTranscript } from '@/features/voice/utils/voice-recorder-reducer';
import { AI_TIMEOUT_MS } from '@/features/assistant/api/send-message';
import { sendMessageResponseSchema } from '@/features/assistant/schemas/conversation-schema';
import { apiClient, parse } from '@/lib/api';

export async function sendLiveVoice(conversationId: string, live: LiveTranscript): Promise<SendMessageResponse> {
  const response = await apiClient.post(
    `/conversations/${conversationId}/voice/transcript`,
    { sessionTokens: live.sessionTokens, transcript: live.transcript },
    { timeout: AI_TIMEOUT_MS },
  );
  return parse(sendMessageResponseSchema, response.data);
}
