import type { VoiceRecording } from '@/features/voice/utils/voice-recorder-reducer';
import { useRef, useState } from 'react';
import { useVoiceRecorder } from '@/features/voice/hooks/use-voice-recorder';
import { getHoldRelease } from '@/features/voice/utils/get-hold-release';
import { countVoiceUse, shouldShowVoiceHint } from '@/features/voice/utils/voice-uses';

type Review = {
  recording: VoiceRecording | null;
  /** Editable transcript. Null when live text was off, so only the audio can go. */
  draft: string | null;
};

export function useVoiceInput(onRecording: (recording: VoiceRecording) => boolean) {
  const recorder = useVoiceRecorder();
  const holdStartedAt = useRef<number | null>(null);
  const [review, setReview] = useState<Review>({ recording: null, draft: null });
  const [focusDraft, setFocusDraft] = useState(false);
  // Read once per recording start, so the hint does not vanish mid-recording.
  const [showHint, setShowHint] = useState(shouldShowVoiceHint);

  // Start a fresh draft each time a new recording is saved.
  if (review.recording !== recorder.recording)
    setReview({ recording: recorder.recording, draft: recorder.recording?.live?.transcript ?? null });

  const submit = (recording: VoiceRecording | null) => {
    if (recording && onRecording(recording)) {
      countVoiceUse();
      recorder.release();
    }
  };

  const tap = () => {
    setFocusDraft(false);
    setShowHint(shouldShowVoiceHint());
    void recorder.start({ autoStop: true });
  };

  const hold = () => {
    holdStartedAt.current = Date.now();
    setFocusDraft(false);
    void recorder.start({ autoStop: false });
  };

  const release = async () => {
    const startedAt = holdStartedAt.current;
    if (startedAt === null)
      return;
    holdStartedAt.current = null;
    if (getHoldRelease(Date.now() - startedAt) === 'cancel')
      await recorder.discard();
    else
      submit(await recorder.stop());
  };

  /** Stop listening and open the transcript for editing. */
  const edit = () => {
    setFocusDraft(true);
    void recorder.stop();
  };

  const recordAgain = async () => {
    await recorder.discard();
    tap();
  };

  const setDraft = (draft: string) => setReview(current => ({ ...current, draft }));

  const send = async () => {
    const recording = recorder.recording ?? await recorder.stop();
    const live = recording?.live;
    const isReviewed = recording === review.recording && review.draft !== null;
    submit(recording && live && isReviewed ? { ...recording, live: { ...live, transcript: review.draft!.trim() } } : recording);
  };

  const isReviewing = recorder.status === 'stopped' && Boolean(recorder.recording);
  const isFinishing = recorder.status === 'stopped' && !recorder.recording;

  return {
    ...recorder,
    draft: review.draft,
    setDraft,
    focusDraft,
    showHint,
    isReviewing,
    isFinishing,
    tap,
    hold,
    release,
    edit,
    recordAgain,
    send,
  };
}
