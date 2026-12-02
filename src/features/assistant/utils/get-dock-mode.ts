import type { VoiceRecorderStatus } from '@/features/voice/utils/voice-recorder-reducer';

export type DockMode = 'idle' | 'typing' | 'recording' | 'processing';

const recordingStatuses: VoiceRecorderStatus[] = ['requesting-permission', 'recording', 'stopped'];

export function getDockMode({ voiceStatus, isTyping, isSending }: { voiceStatus: VoiceRecorderStatus; isTyping: boolean; isSending: boolean }): DockMode {
  if (recordingStatuses.includes(voiceStatus))
    return 'recording';
  if (isSending)
    return 'processing';
  return isTyping ? 'typing' : 'idle';
}
