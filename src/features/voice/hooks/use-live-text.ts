import type { LiveStatus } from '@/features/voice/utils/create-live-voice';
import type { LiveText } from '@/features/voice/utils/read-soniox-tokens';
import { randomUUID } from 'expo-crypto';
import { useCallback, useState } from 'react';
import { createLiveVoice } from '@/features/voice/utils/create-live-voice';

const emptyLiveText: LiveText = { final: '', interim: '' };

/** Live transcript state for one recording. `onWords` fires only when new words arrive. */
export function useLiveText() {
  const [liveText, setLiveText] = useState(emptyLiveText);
  const [liveStatus, setLiveStatus] = useState<LiveStatus>('connecting');

  const open = useCallback((onWords: () => void) => {
    setLiveText(emptyLiveText);
    setLiveStatus('connecting');
    let shown = emptyLiveText;
    return createLiveVoice(randomUUID(), {
      onStatus: setLiveStatus,
      onText: (text) => {
        // Soniox also sends empty updates during silence. Only new words count as speech.
        if (text.final !== shown.final || (text.interim.trim() && text.interim !== shown.interim))
          onWords();
        shown = text;
        setLiveText(text);
      },
    });
  }, []);

  return { liveText, liveStatus, open };
}
