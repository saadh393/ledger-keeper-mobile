import type { SonioxStream } from '@/features/voice/utils/open-soniox-stream';
import type { LiveText } from '@/features/voice/utils/read-soniox-tokens';
import type { LiveTranscript } from '@/features/voice/utils/voice-recorder-reducer';
import { endLiveVoice } from '@/features/voice/api/end-live-voice';
import { startLiveVoice } from '@/features/voice/api/start-live-voice';
import { openSonioxStream } from '@/features/voice/utils/open-soniox-stream';
import { toApiError } from '@/lib/api';
import { logNetworkEvent } from '@/lib/network-log/log-network-event';

const FINISH_TIMEOUT_MS = 3000;

export type LiveStatus = 'connecting' | 'live' | 'offline';

export type LiveVoiceHandlers = {
  onText: (text: LiveText) => void;
  onStatus: (status: LiveStatus) => void;
  /** The server refused the session because the balance does not cover voice. */
  onNoCredits: () => void;
};

export type LiveVoice = {
  send: (chunk: Uint8Array) => void;
  finish: () => Promise<LiveTranscript | null>;
  close: () => void;
};

export function createLiveVoice(clientAudioId: string, { onText, onStatus, onNoCredits }: LiveVoiceHandlers): LiveVoice {
  const buffered: Uint8Array[] = [];
  let stream: SonioxStream | null = null;
  let isClosed = false;

  const session = startLiveVoice(clientAudioId)
    .then((value) => {
      if (isClosed)
        return null;
      stream = openSonioxStream(value, { onText, onOpen: () => onStatus('live'), onDrop: () => onStatus('offline') });
      buffered.splice(0).forEach(chunk => stream!.send(chunk));
      return value;
    })
    .catch((error: unknown) => {
      logNetworkEvent('LIVE', 'voice/session', error);
      isClosed = true;
      buffered.length = 0;
      if (toApiError(error).kind === 'insufficient_credits')
        onNoCredits();
      else
        onStatus('offline');
      return null;
    });

  return {
    send: (chunk) => {
      if (stream)
        stream.send(chunk);
      else if (!isClosed)
        buffered.push(chunk);
    },
    finish: async () => {
      const value = await session;
      if (!value || !stream)
        return null;
      // Seal the stop time now, while the last words arrive. If it fails, the original token still sends.
      const ended = endLiveVoice(value.sessionToken).catch((error: unknown) => {
        logNetworkEvent('LIVE', 'voice/session/end', error);
        return value.sessionToken;
      });
      try {
        const transcript = await stream.finish(FINISH_TIMEOUT_MS);
        return { clientAudioId, sessionTokens: [await ended], transcript };
      }
      catch (error) {
        logNetworkEvent('LIVE', 'soniox', error);
        return null;
      }
    },
    close: () => {
      isClosed = true;
      buffered.length = 0;
      stream?.close();
    },
  };
}
