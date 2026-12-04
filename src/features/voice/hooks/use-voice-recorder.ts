import type { CreditGateCause } from '@/features/credits/components/out-of-credits-sheet';
import type { VoiceRecorderError, VoiceRecorderEvent, VoiceRecorderState, VoiceStopReason } from '@/features/voice/utils/voice-recorder-reducer';
import * as Haptics from 'expo-haptics';
import { useCallback } from 'react';
import { getVoiceLimit, useRateCard } from '@/features/credits';
import { useVoiceAutoStop } from '@/features/voice/hooks/use-voice-auto-stop';
import { useVoiceMic } from '@/features/voice/hooks/use-voice-mic';
import { useVoiceNoteState } from '@/features/voice/hooks/use-voice-note-state';
import { deleteRecordingFile } from '@/features/voice/utils/delete-recording-file';
import { getPartCap, getStart } from '@/features/voice/utils/get-voice-budget';

export type VoiceStartOptions = {
  /** Stop on its own when the user goes quiet. Off for hold-to-talk, where the finger decides. */
  autoStop: boolean;
  /** Add the new words to the note in Review. Ignored when the note cannot join (no live text). */
  append: boolean;
};

export type VoiceRecorderOptions = {
  /** Whole-note seconds the balance pays for. Null when not known yet: the server decides. */
  affordableSeconds: number | null;
  /** The balance cannot pay for a start, by the phone's check or the server's. */
  onNoCredits: (cause: CreditGateCause) => void;
};

const notRecording = { capSeconds: null, capReason: null, secondsLeft: null, isTextFull: false };

/**
 * A voice note made of one or more parts (record, review, add more), with its time and credit caps.
 * `elapsedSeconds` counts the whole note: earlier parts plus the part being recorded.
 */
// One state machine: start, stop, drop and the caps share the same refs. Splitting it further reads worse.
// eslint-disable-next-line max-lines-per-function
export function useVoiceRecorder({ affordableSeconds, onNoCredits }: VoiceRecorderOptions) {
  const mic = useVoiceMic();
  const { stop: stopMic, drop: dropMic, closeLive, open: openMic, isLiveTextOff } = mic;
  const rateCard = useRateCard().data;
  const maxSeconds = getVoiceLimit(rateCard);
  const maxChars = rateCard?.limits.maxMessageChars;
  const { state, stateRef, send, release, setDraft, restore } = useVoiceNoteState();

  /** Returns the state after the part is saved (or refused), or null when nothing was recording. */
  const finish = useCallback(async (stopReason: VoiceStopReason | null): Promise<VoiceRecorderState | null> => {
    if (stateRef.current.status !== 'recording')
      return null;
    send({ type: 'stop', stopReason });
    const stopped = stateRef.current;
    // The user may discard (or start again) while the part finishes. Then this part is stale.
    const isCurrent = () => stateRef.current === stopped;
    try {
      const part = await stopMic();
      if (isCurrent())
        send(part ? { type: 'saved', recording: part } : { type: 'fail', reason: 'too-short' });
      // An added part lives on only as words: the joined note is sent by transcript, never as audio.
      if (part && stateRef.current.recording !== part)
        deleteRecordingFile(part.uri);
    }
    catch {
      if (isCurrent())
        send({ type: 'fail', reason: 'recording-failed' });
    }
    return stateRef.current;
  }, [send, stateRef, stopMic]);

  /** Applies `event`, then stops the mic and deletes the current part's audio, if a part was recording. */
  const dropPart = useCallback(async (event: VoiceRecorderEvent) => {
    const wasRecording = stateRef.current.status === 'recording';
    send(event);
    if (wasRecording)
      await dropMic();
    else
      closeLive();
  }, [closeLive, dropMic, send, stateRef]);

  /** While adding more, drops only the new part. Otherwise drops the whole note. */
  const discard = useCallback(async () => {
    const { isAppending, recording } = stateRef.current;
    await dropPart(isAppending ? { type: 'drop-part' } : { type: 'reset' });
    if (!isAppending)
      deleteRecordingFile(recording?.uri ?? null);
  }, [dropPart, stateRef]);

  /** Nobody spoke, or the server refused the session. Only a part that is starting or recording; an earlier note stays in Review. */
  const abort = useCallback((reason: 'no-speech' | 'no-credits') => {
    if (stateRef.current.status !== 'recording' && stateRef.current.status !== 'requesting-permission')
      return;
    void dropPart({ type: 'fail', reason });
    if (reason === 'no-credits')
      onNoCredits('server');
  }, [dropPart, onNoCredits, stateRef]);
  const cancel = useCallback(() => abort('no-speech'), [abort]);

  const isRecording = state.status === 'recording';
  const partSeconds = isRecording ? mic.durationMs / 1000 : 0;
  const cap = getPartCap(state, { maxSeconds, affordableSeconds, maxChars }, { spoken: `${mic.liveText.final}${mic.liveText.interim}`, partSeconds });
  const { silenceProgress, resetSilence, onWords, onLevel } = useVoiceAutoStop({ finish, cancel }, { cap, durationMs: mic.durationMs });

  const start = useCallback(async ({ autoStop, append }: VoiceStartOptions): Promise<VoiceRecorderError | null> => {
    const { joins, block } = getStart(stateRef.current, append, { maxSeconds, affordableSeconds });
    if (block) {
      send({ type: 'notice', reason: block });
      if (block === 'no-credits')
        onNoCredits(joins ? 'note-at-cap' : 'start');
      return block;
    }
    send({ type: 'start', voiceAvailable: maxSeconds !== null, append: joins });
    if (stateRef.current.status !== 'requesting-permission')
      return stateRef.current.reason;
    resetSilence();
    try {
      const outcome = await openMic({ onWords, onNoCredits: () => abort('no-credits'), isWanted: () => stateRef.current.status === 'requesting-permission', onChunk: (level, bytes) => {
        if (autoStop && stateRef.current.status === 'recording')
          onLevel(isLiveTextOff() ? level : null, bytes);
      } });
      if (outcome === 'dropped')
        return stateRef.current.reason;
      send(outcome ? { type: 'fail', reason: outcome } : { type: 'granted' });
      if (!outcome)
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      return outcome;
    }
    catch {
      closeLive();
      send({ type: 'fail', reason: 'recording-failed' });
      return 'recording-failed';
    }
  }, [abort, affordableSeconds, closeLive, isLiveTextOff, maxSeconds, onLevel, onNoCredits, onWords, openMic, resetSilence, send, stateRef]);

  const stop = useCallback(() => finish(null), [finish]);
  return {
    ...state,
    elapsedSeconds: Math.floor((state.recording?.durationSeconds ?? 0) + partSeconds),
    level: isRecording ? mic.level : 0,
    silenceProgress: isRecording ? silenceProgress : 0,
    liveText: mic.liveText,
    liveStatus: mic.liveStatus,
    maxSeconds,
    /** capSeconds, capReason, secondsLeft: when this part stops on its own, and why. Null when not recording. */
    ...(cap ?? notRecording),
    start,
    stop,
    discard,
    release,
    setDraft,
    restore,
  };
}
