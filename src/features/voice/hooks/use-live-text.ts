import type { LiveStatus } from '@/features/voice/utils/create-live-voice';
import type { LiveText } from '@/features/voice/utils/read-soniox-tokens';
import { randomUUID } from 'expo-crypto';
import { useCallback, useRef, useState } from 'react';
import { createLiveVoice } from '@/features/voice/utils/create-live-voice';

const emptyLiveText: LiveText = { final: '', interim: '' };

/**
 * Live transcript state for one recording. `onWords` fires only when new words arrive.
 * `onNoCredits` fires when the server refuses the session for lack of credits.
 */
export function useLiveText() {
  const [liveText, setLiveText] = useState(emptyLiveText);
  const [liveStatus, setLiveStatus] = useState<LiveStatus>('connecting');
  const statusRef = useRef<LiveStatus>('connecting');

  const open = useCallback((onWords: () => void, onNoCredits: () => void) => {
    setLiveText(emptyLiveText);
    setLiveStatus('connecting');
    statusRef.current = 'connecting';
    let shown = emptyLiveText;
    return createLiveVoice(randomUUID(), {
      onStatus: (status) => {
        statusRef.current = status;
        setLiveStatus(status);
      },
      onText: (text) => {
        // Soniox also sends empty updates during silence. Only new words count as speech.
        if (text.final !== shown.final || (text.interim.trim() && text.interim !== shown.interim))
          onWords();
        shown = text;
        setLiveText(text);
      },
      onNoCredits,
    });
  }, []);

  /** Read from the audio callback, so it must not wait for a render. */
  const isLiveTextOff = useCallback(() => statusRef.current === 'offline', []);

  return { liveText, liveStatus, open, isLiveTextOff };
}
