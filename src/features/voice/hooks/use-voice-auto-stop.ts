import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { voiceLevelIntervalMs } from '@/features/voice/constants/voice-recording-options';
import { getSilenceAction, getSilenceProgress, initialSilenceState, markSpeech, trackSilence } from '@/features/voice/utils/track-silence';

/** 16 kHz mono 16-bit PCM: 32 bytes per millisecond. */
const pcmBytesPerMs = 32;

type AutoStopInput = {
  isRecording: boolean;
  maxSeconds: number | null;
  durationMs: number;
};

type AutoStopActions = {
  finish: (hitLimit: boolean) => unknown;
  /** Nobody spoke: throw the recording away. */
  cancel: () => unknown;
};

/**
 * Stops the mic on its own: at the time limit, when the app goes to the background,
 * and (when silence watching is on) after the user stops talking.
 */
export function useVoiceAutoStop({ finish, cancel }: AutoStopActions, { isRecording, maxSeconds, durationMs }: AutoStopInput) {
  const [silenceProgress, setSilenceProgress] = useState(0);
  const silenceRef = useRef(initialSilenceState);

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

  const resetSilence = useCallback(() => {
    silenceRef.current = initialSilenceState;
    setSilenceProgress(0);
  }, []);

  const onWords = useCallback(() => {
    silenceRef.current = markSpeech(silenceRef.current);
  }, []);

  const onLevel = useCallback((level: number | null, chunkBytes: number) => {
    silenceRef.current = trackSilence(silenceRef.current, level, chunkBytes / pcmBytesPerMs);
    setSilenceProgress(getSilenceProgress(silenceRef.current));
    const action = getSilenceAction(silenceRef.current);
    if (action === 'stop') {
      void Haptics.selectionAsync();
      finish(false);
    }
    else if (action === 'cancel') {
      cancel();
    }
  }, [cancel, finish]);

  return { silenceProgress, resetSilence, onWords, onLevel };
}
