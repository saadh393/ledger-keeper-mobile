import type { PartCap } from '@/features/voice/utils/get-voice-budget';
import type { VoiceStopReason } from '@/features/voice/utils/voice-recorder-reducer';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { voiceLevelIntervalMs } from '@/features/voice/constants/voice-recording-options';
import { getSilenceAction, getSilenceProgress, initialSilenceState, markSpeech, trackSilence } from '@/features/voice/utils/track-silence';

/** 16 kHz mono 16-bit PCM: 32 bytes per millisecond. */
const pcmBytesPerMs = 32;

type AutoStopInput = {
  /** Null when not recording. */
  cap: PartCap | null;
  durationMs: number;
};

type AutoStopActions = {
  finish: (stopReason: VoiceStopReason | null) => unknown;
  /** Nobody spoke: throw the recording away. */
  cancel: () => unknown;
};

/**
 * Stops the mic on its own: at the time or credit cap, at the text limit, when the app goes to the background,
 * and (when silence watching is on) after the user stops talking.
 */
export function useVoiceAutoStop({ finish, cancel }: AutoStopActions, { cap, durationMs }: AutoStopInput) {
  const [silenceProgress, setSilenceProgress] = useState(0);
  const silenceRef = useRef(initialSilenceState);

  const capSeconds = cap?.capSeconds ?? null;
  const capReason = cap?.capReason ?? 'time-limit';
  const isTextFull = cap?.isTextFull ?? false;

  useEffect(() => {
    if (capSeconds === null)
      return;
    if (isTextFull)
      finish('text-limit');
    else if (durationMs >= capSeconds * 1000 - voiceLevelIntervalMs)
      finish(capReason);
  }, [capReason, capSeconds, durationMs, finish, isTextFull]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (appState) => {
      if (appState === 'background')
        finish(null);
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
      finish(null);
    }
    else if (action === 'cancel') {
      cancel();
    }
  }, [cancel, finish]);

  return { silenceProgress, resetSilence, onWords, onLevel };
}
