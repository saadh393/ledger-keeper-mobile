import type { LiveVoice } from '@/features/voice/utils/create-live-voice';
import type { VoiceRecording } from '@/features/voice/utils/voice-recorder-reducer';
import { useAudioRecorder } from '@siteed/expo-audio-studio';
import { useCallback, useRef, useState } from 'react';
import { minVoiceSeconds, voiceRecordingConfig } from '@/features/voice/constants/voice-recording-options';
import { useLiveText } from '@/features/voice/hooks/use-live-text';
import { base64ToBytes } from '@/features/voice/utils/base64-to-bytes';
import { deleteRecordingFile } from '@/features/voice/utils/delete-recording-file';
import { pcmToLevel } from '@/features/voice/utils/pcm-to-level';
import { requestMicPermission } from '@/features/voice/utils/request-mic-permission';
import { toFileUri } from '@/features/voice/utils/to-file-uri';

type MicHandlers = {
  onWords: () => void;
  onNoCredits: () => void;
  /** Every audio chunk, with its level (0-1) and size. */
  onChunk: (level: number, bytes: number) => void;
  /** Read once the mic is open: false when the user discarded meanwhile, so the mic closes again. */
  isWanted: () => boolean;
};

/** One recording part: the mic, its file, and its live transcript session. No note logic. */
export function useVoiceMic() {
  const recorder = useAudioRecorder();
  const [level, setLevel] = useState(0);
  const { liveText, liveStatus, open: openLive, isLiveTextOff } = useLiveText();
  const liveRef = useRef<LiveVoice | null>(null);

  const closeLive = useCallback(() => {
    liveRef.current?.close();
    liveRef.current = null;
  }, []);

  /** Stops the mic and the live session and deletes what was recorded. Call it only while the mic runs. */
  const drop = useCallback(async () => {
    closeLive();
    try {
      deleteRecordingFile(toFileUri((await recorder.stopRecording()).fileUri));
    }
    catch {
      // The mic was not running.
    }
  }, [closeLive, recorder]);

  /** Asks for the mic, then records and streams live text. Returns a permission denial, 'dropped', or null when recording. Throws when the mic fails. */
  const open = useCallback(async ({ onWords, onNoCredits, onChunk, isWanted }: MicHandlers): Promise<'permission-denied' | 'permission-blocked' | 'dropped' | null> => {
    const denial = await requestMicPermission();
    if (denial)
      return denial;
    const live = openLive(onWords, onNoCredits);
    liveRef.current = live;
    await recorder.startRecording({ ...voiceRecordingConfig, onAudioStream: async ({ data }) => {
      const bytes = base64ToBytes(String(data));
      const chunkLevel = pcmToLevel(bytes);
      setLevel(chunkLevel);
      live.send(bytes);
      onChunk(chunkLevel, bytes.byteLength);
    } });
    if (isWanted())
      return null;
    await drop();
    return 'dropped';
  }, [drop, openLive, recorder]);

  /** Stops the mic and returns the part, or null when it was too short (its file is then deleted). Throws when recording failed. */
  const stop = useCallback(async (): Promise<VoiceRecording | null> => {
    const live = liveRef.current;
    liveRef.current = null;
    try {
      const result = await recorder.stopRecording();
      const durationSeconds = result.durationMs / 1000;
      const uri = toFileUri(result.fileUri);
      if (durationSeconds < minVoiceSeconds) {
        live?.close();
        deleteRecordingFile(uri);
        return null;
      }
      return { uri, durationSeconds, sizeBytes: result.size, mimeType: 'audio/wav', live: await live?.finish() ?? null };
    }
    catch (error) {
      live?.close();
      throw error;
    }
  }, [recorder]);

  return { durationMs: recorder.durationMs, level, liveText, liveStatus, isLiveTextOff, open, stop, drop, closeLive };
}
