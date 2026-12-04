import type { VoiceNote, VoiceRecorderEvent } from '@/features/voice/utils/voice-recorder-reducer';
import { useCallback, useRef, useState } from 'react';
import { initialVoiceRecorderState, voiceRecorderReducer } from '@/features/voice/utils/voice-recorder-reducer';

/** The note's state machine. `stateRef` is read from audio and network callbacks, which must not wait for a render. */
export function useVoiceNoteState() {
  const [state, setState] = useState(initialVoiceRecorderState);
  const stateRef = useRef(state);

  const send = useCallback((event: VoiceRecorderEvent) => {
    stateRef.current = voiceRecorderReducer(stateRef.current, event);
    setState(stateRef.current);
  }, []);

  /** Forgets the note without deleting its file (it was sent, or is kept for Undo). */
  const release = useCallback(() => send({ type: 'reset' }), [send]);
  const setDraft = useCallback((draft: string) => send({ type: 'edit', draft }), [send]);
  const restore = useCallback((note: VoiceNote) => send({ type: 'restore', note }), [send]);

  return { state, stateRef, send, release, setDraft, restore };
}
