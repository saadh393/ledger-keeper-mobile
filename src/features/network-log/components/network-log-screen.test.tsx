import type { NetworkLogEntry } from '@/lib/network-log/types';
import * as Clipboard from 'expo-clipboard';
import * as React from 'react';
import { NetworkLogClearButton } from '@/features/network-log/components/network-log-clear-button';
import { NetworkLogScreen } from '@/features/network-log/components/network-log-screen';
import { formatLogCopy, formatLogMeta } from '@/features/network-log/utils/format-log-entry';
import { useNetworkLogStore } from '@/lib/network-log/use-network-log-store';
import { fireEvent, render, screen, waitFor } from '@/lib/test-utils';

jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn(() => Promise.resolve(true)) }));

const failed: NetworkLogEntry = {
  id: 'a',
  at: Date.UTC(2026, 11, 3, 2, 12, 5, 7),
  method: 'POST',
  path: '/voice/session',
  status: 503,
  durationMs: 120,
  error: 'live_voice_unavailable: Live voice is unavailable',
  requestId: 'req-1',
};

describe('networkLogScreen', () => {
  beforeEach(() => useNetworkLogStore.getState().clear());

  it('shows the empty state', () => {
    render(<NetworkLogScreen />);
    expect(screen.getByTestId('network-log-empty')).toBeOnTheScreen();
  });

  it('shows a failed request and copies its details', async () => {
    useNetworkLogStore.getState().add(failed);
    render(<NetworkLogScreen />);

    expect(screen.getByText('/voice/session')).toBeOnTheScreen();
    expect(screen.getByText('503')).toBeOnTheScreen();
    expect(screen.getByText(failed.error!)).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId('network-log-row-a'));
    await waitFor(() => expect(Clipboard.setStringAsync).toHaveBeenCalledWith(formatLogCopy(failed)));
  });

  it('clears the log', () => {
    useNetworkLogStore.getState().add(failed);
    render(<NetworkLogClearButton />);
    fireEvent.press(screen.getByTestId('network-log-clear'));
    expect(useNetworkLogStore.getState().entries).toEqual([]);
  });
});

describe('formatLogMeta', () => {
  it('joins time, duration and request id', () => {
    expect(formatLogMeta(failed)).toMatch(/^\d{2}:12:05\.007 · 120 ms · req-1$/);
  });

  it('copies every field', () => {
    expect(formatLogCopy(failed)).toBe([
      'POST /voice/session',
      'status: 503',
      'time: 2026-12-03T02:12:05.007Z',
      'duration: 120 ms',
      'x-request-id: req-1',
      'error: live_voice_unavailable: Live voice is unavailable',
    ].join('\n'));
  });
});
