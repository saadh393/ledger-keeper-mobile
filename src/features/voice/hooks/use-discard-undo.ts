import type { VoiceNote } from '@/features/voice/utils/voice-recorder-reducer';
import { useCallback, useEffect, useRef, useState } from 'react';
import { deleteRecordingFile } from '@/features/voice/utils/delete-recording-file';

/** How long "Note discarded · Undo" can bring the note back. */
export const discardUndoMs = 4000;

type Discarded = {
  note: VoiceNote;
  timer: ReturnType<typeof setTimeout>;
};

/** Holds a discarded note for a short Undo window, then deletes its audio. */
export function useDiscardUndo() {
  const discardedRef = useRef<Discarded | null>(null);
  const [canUndo, setCanUndo] = useState(false);

  /** Ends the window. Returns the note when it is kept (Undo); otherwise deletes its audio. */
  const settle = useCallback((keep: boolean) => {
    const discarded = discardedRef.current;
    if (!discarded)
      return null;
    clearTimeout(discarded.timer);
    discardedRef.current = null;
    setCanUndo(false);
    if (!keep)
      deleteRecordingFile(discarded.note.recording.uri);
    return discarded.note;
  }, []);

  const hold = useCallback((note: VoiceNote) => {
    settle(false);
    discardedRef.current = { note, timer: setTimeout(() => settle(false), discardUndoMs) };
    setCanUndo(true);
  }, [settle]);

  useEffect(() => () => void settle(false), [settle]);

  return { canUndo, hold, settle };
}
