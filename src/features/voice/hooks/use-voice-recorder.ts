import type { LiveVoice } from '@/features/voice/utils/create-live-voice';
import type { VoiceRecorderError, VoiceRecorderEvent, VoiceRecording } from '@/features/voice/utils/voice-recorder-reducer';
import { useAudioRecorder } from '@siteed/expo-audio-studio';
import * as Haptics from 'expo-haptics';
import { useCallback, useRef, useState } from 'react';
import { getVoiceLimit, useRateCard } from '@/features/credits';
import { minVoiceSeconds, voiceRecordingConfig } from '@/features/voice/constants/voice-recording-options';
import { useLiveText } from '@/features/voice/hooks/use-live-text';
import { useVoiceAutoStop } from '@/features/voice/hooks/use-voice-auto-stop';
import { base64ToBytes } from '@/features/voice/utils/base64-to-bytes';
import { deleteRecordingFile } from '@/features/voice/utils/delete-recording-file';
import { pcmToLevel } from '@/features/voice/utils/pcm-to-level';
import { requestMicPermission } from '@/features/voice/utils/request-mic-permission';
import { toFileUri } from '@/features/voice/utils/to-file-uri';
import { initialVoiceRecorderState, voiceRecorderReducer } from '@/features/voice/utils/voice-recorder-reducer';

export type VoiceStartOptions = {
  /** Stop on its own when the user goes quiet. Off for hold-to-talk, where the finger decides. */
  autoStop: boolean;
};

export function useVoiceRecorder() {
  const recorder = useAudioRecorder();
  const maxSeconds = getVoiceLimit(useRateCard().data);
  const [state, setState] = useState(initialVoiceRecorderState);
  const [level, setLevel] = useState(0);
  const { liveText, liveStatus, open: openLive, isLiveTextOff } = useLiveText();
  const stateRef = useRef(state);
  const liveRef = useRef<LiveVoice | null>(null);

  const send = useCallback((event: VoiceRecorderEvent) => {
    stateRef.current = voiceRecorderReducer(stateRef.current, event);
    setState(stateRef.current);
  }, []);

  const finish = useCallback(async (hitLimit: boolean): Promise<VoiceRecording | null> => {
    if (stateRef.current.status !== 'recording')
      return null;
    send({ type: 'stop', hitLimit });
    const live = liveRef.current;
    liveRef.current = null;
    try {
      const result = await recorder.stopRecording();
      const durationSeconds = result.durationMs / 1000;
      const uri = toFileUri(result.fileUri);
      if (durationSeconds < minVoiceSeconds) {
        live?.close();
        deleteRecordingFile(uri);
        send({ type: 'fail', reason: 'too-short' });
        return null;
      }
      const recording: VoiceRecording = { uri, durationSeconds, sizeBytes: result.size, mimeType: 'audio/wav', live: await live?.finish() ?? null };
      send({ type: 'saved', recording });
      return recording;
    }
    catch {
      live?.close();
      send({ type: 'fail', reason: 'recording-failed' });
      return null;
    }
  }, [recorder, send]);

  const discard = useCallback(async () => {
    const wasRecording = stateRef.current.status === 'recording';
    const uri = stateRef.current.recording?.uri ?? null;
    send({ type: 'reset' });
    liveRef.current?.close();
    liveRef.current = null;
    if (wasRecording)
      deleteRecordingFile(toFileUri((await recorder.stopRecording()).fileUri));
    deleteRecordingFile(uri);
  }, [recorder, send]);

  const isRecording = state.status === 'recording';
  const cancel = useCallback(() => void discard().then(() => send({ type: 'fail', reason: 'no-speech' })), [discard, send]);
  const { silenceProgress, resetSilence, onWords, onLevel } = useVoiceAutoStop({ finish, cancel }, { isRecording, maxSeconds, durationMs: recorder.durationMs });

  const start = useCallback(async ({ autoStop }: VoiceStartOptions): Promise<VoiceRecorderError | null> => {
    send({ type: 'start', voiceAvailable: maxSeconds !== null });
    if (stateRef.current.status !== 'requesting-permission')
      return stateRef.current.reason;
    try {
      const denial = await requestMicPermission();
      if (denial) {
        send({ type: 'fail', reason: denial });
        return denial;
      }
      resetSilence();
      const live = openLive(onWords);
      liveRef.current = live;
      await recorder.startRecording({ ...voiceRecordingConfig, onAudioStream: async ({ data }) => {
        const bytes = base64ToBytes(String(data));
        const level = pcmToLevel(bytes);
        setLevel(level);
        live.send(bytes);
        if (!autoStop || stateRef.current.status !== 'recording')
          return;
        onLevel(isLiveTextOff() ? level : null, bytes.byteLength);
      } });
      send({ type: 'granted' });
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      return null;
    }
    catch {
      liveRef.current?.close();
      send({ type: 'fail', reason: 'recording-failed' });
      return 'recording-failed';
    }
  }, [isLiveTextOff, maxSeconds, onLevel, onWords, openLive, recorder, resetSilence, send]);

  const stop = useCallback(() => finish(false), [finish]);

  const release = useCallback(() => send({ type: 'reset' }), [send]);

  return {
    ...state,
    elapsedSeconds: Math.floor(isRecording ? recorder.durationMs / 1000 : state.recording?.durationSeconds ?? 0),
    level: isRecording ? level : 0,
    silenceProgress: isRecording ? silenceProgress : 0,
    liveText,
    liveStatus,
    maxSeconds,
    start,
    stop,
    discard,
    release,
  };
}
