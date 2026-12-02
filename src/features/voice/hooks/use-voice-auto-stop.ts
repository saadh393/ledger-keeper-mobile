import { useEffect } from 'react';
import { AppState } from 'react-native';
import { voiceLevelIntervalMs } from '@/features/voice/constants/voice-recording-options';

type AutoStopInput = {
  isRecording: boolean;
  maxSeconds: number | null;
  durationMs: number;
};

export function useVoiceAutoStop(finish: (hitLimit: boolean) => unknown, { isRecording, maxSeconds, durationMs }: AutoStopInput) {
  useEffect(() => {
    if (isRecording && maxSeconds !== null && durationMs >= maxSeconds * 1000 - voiceLevelIntervalMs)
      finish(true);
  }, [durationMs, finish, isRecording, maxSeconds]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (appState) => {
      if (appState === 'background')
        finish(false);
    });
    return () => subscription.remove();
  }, [finish]);
}
