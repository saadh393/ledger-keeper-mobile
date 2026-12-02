import type { LiveStatus, LiveVoice } from '@/features/voice/utils/create-live-voice';
import type { LiveText } from '@/features/voice/utils/read-soniox-tokens';
import type { VoiceRecorderError, VoiceRecorderEvent, VoiceRecording } from '@/features/voice/utils/voice-recorder-reducer';
import { useAudioRecorder } from '@siteed/expo-audio-studio';
import { getRecordingPermissionsAsync, requestRecordingPermissionsAsync } from 'expo-audio';
import { randomUUID } from 'expo-crypto';
import { useCallback, useRef, useState } from 'react';
import { getVoiceLimit, useRateCard } from '@/features/credits';
import { minVoiceSeconds, voiceRecordingConfig } from '@/features/voice/constants/voice-recording-options';
import { useVoiceAutoStop } from '@/features/voice/hooks/use-voice-auto-stop';
import { base64ToBytes } from '@/features/voice/utils/base64-to-bytes';
import { createLiveVoice } from '@/features/voice/utils/create-live-voice';
import { deleteRecordingFile } from '@/features/voice/utils/delete-recording-file';
import { getPermissionDenial } from '@/features/voice/utils/get-permission-denial';
import { pcmToLevel } from '@/features/voice/utils/pcm-to-level';
import { toFileUri } from '@/features/voice/utils/to-file-uri';
import { initialVoiceRecorderState, voiceRecorderReducer } from '@/features/voice/utils/voice-recorder-reducer';

const emptyLiveText: LiveText = { final: '', interim: '' };

export function useVoiceRecorder() {
  const recorder = useAudioRecorder();
  const maxSeconds = getVoiceLimit(useRateCard().data);
  const [state, setState] = useState(initialVoiceRecorderState);
  const [level, setLevel] = useState(0);
  const [liveText, setLiveText] = useState(emptyLiveText);
  const [liveStatus, setLiveStatus] = useState<LiveStatus>('connecting');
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

  const start = useCallback(async (): Promise<VoiceRecorderError | null> => {
    send({ type: 'start', voiceAvailable: maxSeconds !== null });
    if (stateRef.current.status !== 'requesting-permission')
      return stateRef.current.reason;
    try {
      const before = await getRecordingPermissionsAsync();
      const denial = getPermissionDenial(before, before.granted ? before : await requestRecordingPermissionsAsync());
      if (denial) {
        send({ type: 'fail', reason: denial });
        return denial;
      }
      setLiveText(emptyLiveText);
      setLiveStatus('connecting');
      const live = createLiveVoice(randomUUID(), { onText: setLiveText, onStatus: setLiveStatus });
      liveRef.current = live;
      await recorder.startRecording({ ...voiceRecordingConfig, onAudioStream: async ({ data }) => {
        const bytes = base64ToBytes(String(data));
        setLevel(pcmToLevel(bytes));
        live.send(bytes);
      } });
      send({ type: 'granted' });
      return null;
    }
    catch {
      liveRef.current?.close();
      send({ type: 'fail', reason: 'recording-failed' });
      return 'recording-failed';
    }
  }, [maxSeconds, recorder, send]);

  const stop = useCallback(() => finish(false), [finish]);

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

  const release = useCallback(() => send({ type: 'reset' }), [send]);

  const isRecording = state.status === 'recording';

  useVoiceAutoStop(finish, { isRecording, maxSeconds, durationMs: recorder.durationMs });

  return {
    ...state,
    elapsedSeconds: Math.floor(isRecording ? recorder.durationMs / 1000 : state.recording?.durationSeconds ?? 0),
    level: isRecording ? level : 0,
    liveText,
    liveStatus,
    maxSeconds,
    start,
    stop,
    discard,
    release,
  };
}
