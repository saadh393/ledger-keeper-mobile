import type { VoiceRecorderOptions } from '@/features/voice/hooks/use-voice-recorder';
import type { VoiceRecording } from '@/features/voice/utils/voice-recorder-reducer';
import { useRef, useState } from 'react';
import { useDiscardUndo } from '@/features/voice/hooks/use-discard-undo';
import { useVoiceRecorder } from '@/features/voice/hooks/use-voice-recorder';
import { getHoldRelease } from '@/features/voice/utils/get-hold-release';
import { canJoin, toSendable } from '@/features/voice/utils/voice-recorder-reducer';
import { countVoiceUse, shouldShowVoiceHint } from '@/features/voice/utils/voice-uses';

export function useVoiceInput(onRecording: (recording: VoiceRecording) => boolean, options: VoiceRecorderOptions) {
  const recorder = useVoiceRecorder(options);
  const holdStartedAt = useRef<number | null>(null);
  const holdAppends = useRef(false);
  const undo = useDiscardUndo();
  const [focusDraft, setFocusDraft] = useState(false);
  // Read once per recording start, so the hint does not vanish mid-recording.
  const [showHint, setShowHint] = useState(shouldShowVoiceHint);

  const isReviewing = recorder.status === 'stopped' && Boolean(recorder.recording) && !recorder.isAppending;
  const isFinishing = recorder.status === 'stopped' && (!recorder.recording || recorder.isAppending);
  const canAddMore = isReviewing && canJoin(recorder);

  const submit = (recording: VoiceRecording | null) => {
    if (recording && onRecording(recording)) {
      countVoiceUse();
      recorder.release();
    }
  };

  /** From idle: a new note. In Review: Add more, or Record again when the note has no live text to join. */
  const begin = async (autoStop: boolean) => {
    undo.settle(false);
    if (isReviewing && !canAddMore)
      await recorder.discard();
    setFocusDraft(false);
    setShowHint(shouldShowVoiceHint());
    await recorder.start({ autoStop, append: true });
  };

  const tap = () => void begin(true);

  const hold = () => {
    holdStartedAt.current = Date.now();
    holdAppends.current = canAddMore;
    void begin(false);
  };

  /** A hold from idle sends on release. A hold in Review adds its words and stays in Review. */
  const release = async () => {
    const startedAt = holdStartedAt.current;
    if (startedAt === null)
      return;
    holdStartedAt.current = null;
    if (getHoldRelease(Date.now() - startedAt) === 'cancel') {
      if (recorder.status === 'recording' || recorder.status === 'requesting-permission')
        await recorder.discard();
      return;
    }
    const state = await recorder.stop();
    if (state && !holdAppends.current)
      submit(toSendable(state));
  };

  /** Stop listening and open the transcript for editing. */
  const edit = () => {
    setFocusDraft(true);
    void recorder.stop();
  };

  /** While recording: drops the recording (or only the added part). In Review: drops the whole note, with Undo. */
  const discard = () => {
    if (!isReviewing) {
      void recorder.discard();
      return;
    }
    undo.hold({ recording: recorder.recording!, draft: recorder.draft, usedSeconds: recorder.usedSeconds });
    recorder.release();
  };

  const undoDiscard = () => {
    const note = undo.settle(true);
    if (note)
      recorder.restore(note);
  };

  const send = async () => {
    const wasRecording = recorder.status === 'recording';
    const state = wasRecording ? await recorder.stop() : recorder;
    // The part being added just failed: stay in Review so the user sees why and decides. A second Send sends.
    if (!state || (wasRecording && (state.reason === 'append-offline' || state.reason === 'append-failed')))
      return;
    // The balance fell since recording (spent elsewhere). Keep the note and ask for credits.
    if (state.recording && options.affordableSeconds !== null && state.usedSeconds > options.affordableSeconds) {
      options.onNoCredits();
      return;
    }
    submit(toSendable(state));
  };

  return {
    ...recorder,
    focusDraft,
    showHint,
    isReviewing,
    isFinishing,
    canAddMore,
    canUndoDiscard: undo.canUndo,
    tap,
    hold,
    release,
    edit,
    discard,
    undoDiscard,
    send,
  };
}
