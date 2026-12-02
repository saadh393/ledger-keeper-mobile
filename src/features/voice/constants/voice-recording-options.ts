import type { RecordingConfig } from '@siteed/expo-audio-studio';

export const voiceRecordingConfig: RecordingConfig = {
  sampleRate: 16000,
  channels: 1,
  encoding: 'pcm_16bit',
  interval: 100,
  showNotification: false,
  output: { primary: { enabled: true, format: 'wav' } },
};

export const minVoiceSeconds = 1;

export const voiceLevelIntervalMs = 100;
