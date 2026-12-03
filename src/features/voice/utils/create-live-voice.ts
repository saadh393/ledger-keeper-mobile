import type { SonioxStream } from '@/features/voice/utils/open-soniox-stream';
import type { LiveText } from '@/features/voice/utils/read-soniox-tokens';
import type { LiveTranscript } from '@/features/voice/utils/voice-recorder-reducer';
import { startLiveVoice } from '@/features/voice/api/start-live-voice';
import { openSonioxStream } from '@/features/voice/utils/open-soniox-stream';
import { logNetworkEvent } from '@/lib/network-log/log-network-event';

const FINISH_TIMEOUT_MS = 3000;

export type LiveStatus = 'connecting' | 'live' | 'offline';

export type LiveVoiceHandlers = {
  onText: (text: LiveText) => void;
  onStatus: (status: LiveStatus) => void;
};

export type LiveVoice = {
  send: (chunk: Uint8Array) => void;
  finish: () => Promise<LiveTranscript | null>;
  close: () => void;
};

export function createLiveVoice(clientAudioId: string, { onText, onStatus }: LiveVoiceHandlers): LiveVoice {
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
      onStatus('offline');
      isClosed = true;
      buffered.length = 0;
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
      try {
        return { clientAudioId, sessionToken: value.sessionToken, transcript: await stream.finish(FINISH_TIMEOUT_MS) };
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
