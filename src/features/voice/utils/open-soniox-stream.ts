import type { LiveVoiceSession } from '@/features/voice/schemas/live-voice-session-schema';
import type { LiveText, SonioxToken } from '@/features/voice/utils/read-soniox-tokens';
import { readSonioxTokens } from '@/features/voice/utils/read-soniox-tokens';
import { logNetworkEvent } from '@/lib/network-log/log-network-event';

type SonioxMessage = {
  tokens?: SonioxToken[];
  finished?: boolean;
  error_code?: number;
  error_message?: string;
};

export type SonioxStream = {
  send: (chunk: Uint8Array) => void;
  finish: (timeoutMs: number) => Promise<string>;
  close: () => void;
};

export type SonioxHandlers = {
  onText: (text: LiveText) => void;
  onOpen: () => void;
  onDrop: () => void;
};

export function openSonioxStream(session: LiveVoiceSession, { onText, onOpen, onDrop }: SonioxHandlers): SonioxStream {
  const socket = new WebSocket(session.websocketUrl, ['soniox-api-key', session.apiKey]);
  const queue: Uint8Array[] = [];
  let final = '';
  let isOpen = false;
  let isEnding = false;

  const isLive = () => socket.readyState === WebSocket.OPEN;
  const end = () => isLive() && socket.send('');

  const result = new Promise<string>((resolve, reject) => {
    socket.onopen = () => {
      isOpen = true;
      logNetworkEvent('WS', 'soniox');
      onOpen();
      socket.send(JSON.stringify(session.config));
      queue.splice(0).forEach(chunk => socket.send(chunk));
      if (isEnding)
        end();
    };
    socket.onmessage = (event) => {
      const message = JSON.parse(String(event.data)) as SonioxMessage;
      if (message.error_code) {
        logNetworkEvent('WS', 'soniox', new Error(`soniox-${message.error_code}: ${message.error_message ?? ''}`));
        onDrop();
        reject(new Error(message.error_message ?? `soniox-${message.error_code}`));
        socket.close();
        return;
      }
      const text = readSonioxTokens(final, message.tokens ?? []);
      final = text.final;
      onText(text);
      if (message.finished)
        resolve(final.trim());
    };
    socket.onerror = (event) => {
      logNetworkEvent('WS', 'soniox', new Error(`soniox-socket-error: ${(event as { message?: string }).message ?? ''}`));
      if (!isEnding)
        onDrop();
      reject(new Error('soniox-socket-error'));
    };
    socket.onclose = (event) => {
      if (!isEnding) {
        logNetworkEvent('WS', 'soniox', new Error(`soniox-closed: ${event.code} ${event.reason ?? ''}`));
        onDrop();
      }
      reject(new Error('soniox-closed'));
    };
  });
  result.catch(() => {});

  return {
    send: (chunk) => {
      if (isEnding)
        return;
      if (!isOpen)
        queue.push(chunk);
      else if (isLive())
        socket.send(chunk);
    },
    finish: (timeoutMs) => {
      isEnding = true;
      if (isOpen)
        end();
      let timer: ReturnType<typeof setTimeout> | undefined;
      const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('soniox-timeout')), timeoutMs);
      });
      return Promise.race([result, timeout]).finally(() => {
        clearTimeout(timer);
        socket.close();
      });
    },
    close: () => {
      isEnding = true;
      socket.close();
    },
  };
}
