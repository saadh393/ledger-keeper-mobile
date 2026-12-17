import type { OutOfCreditsSheetProps } from '@/features/credits/components/out-of-credits-sheet';
import { useAudioRecorder } from '@siteed/expo-audio-studio';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import MockAdapter from 'axios-mock-adapter';
import * as React from 'react';
import { BackHandler } from 'react-native';
import { AiBar } from '@/features/assistant/components/ai-bar';
import { useAssistantStore } from '@/features/assistant/store/use-assistant-store';
import { apiClient } from '@/lib/api/client';
import { act, fireEvent, render, screen, waitFor } from '@/lib/test-utils';

type HoldHandlers = { onStart?: () => void; onFinalize?: () => void };
const mockHold: HoldHandlers = {};

// Records the hold-to-talk callbacks, so a test can press and lift the finger like the native gesture does.
jest.mock('react-native-gesture-handler', () => {
  const { View } = jest.requireActual('react-native');
  const longPress = () => {
    const gesture: Record<string, unknown> = {};
    for (const name of ['enabled', 'maxDistance', 'shouldCancelWhenOutside', 'runOnJS', 'minDuration'])
      gesture[name] = () => gesture;
    gesture.onStart = (fn: () => void) => {
      mockHold.onStart = fn;
      return gesture;
    };
    gesture.onFinalize = (fn: () => void) => {
      mockHold.onFinalize = fn;
      return gesture;
    };
    return gesture;
  };
  return { Gesture: { LongPress: longPress }, GestureDetector: ({ children }: { children: React.ReactNode }) => children, GestureHandlerRootView: View };
});

// The paywall itself has its own tests; here only the data it gets matters.
jest.mock('@/features/credits/components/out-of-credits-sheet', () => ({
  OutOfCreditsSheet: ({ balance, affordableSeconds, cause, onDismiss }: OutOfCreditsSheetProps) => {
    const { Pressable, Text } = jest.requireActual('react-native');
    return (
      <Pressable testID="paywall" onPress={onDismiss}>
        <Text testID="paywall-data">{`${balance}|${affordableSeconds}|${cause}`}</Text>
      </Pressable>
    );
  },
}));

// Its animation needs the real Reanimated runtime.
jest.mock('@/features/voice/components/voice-liquid', () => ({ VoiceLiquid: () => null }));

// Voice 1 credit per 15 s, chat at least 2: 3 credits pay for 15 s, 2 credits for none.
const rateCard = {
  items: [
    { operation: 'chat', unit: 'token', baseCredits: 1, unitCredits: 1, unitSize: 1000 },
    { operation: 'voice', unit: 'second', baseCredits: 0, unitCredits: 1, unitSize: 15 },
  ],
  limits: { maxMessageChars: 2000, maxVoiceSeconds: 120, maxReceiptBytes: 5242880 },
};
const account = (balance: number) => ({ balance, held: 0, lifetimeGranted: 100, lifetimeSpent: 0 });

const recorder = {
  startRecording: jest.fn(async () => ({ fileUri: 'file:///note.wav', mimeType: 'audio/wav' })),
  stopRecording: jest.fn(async () => ({ fileUri: 'file:///note.wav', durationMs: 4000, size: 128000, mimeType: 'audio/wav' })),
  isRecording: false,
  durationMs: 0,
};

describe('aiBar voice and credits', () => {
  let mock: MockAdapter;
  let queryClient: QueryClient;
  const onRecording = jest.fn(() => true);

  beforeEach(() => {
    mock = new MockAdapter(apiClient);
    queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    mock.onGet('/credits/rates').reply(200, rateCard);
    // No live transcript: the note goes as audio. These tests are about starting and stopping.
    mock.onPost('/voice/session').reply(503);
    jest.mocked(useAudioRecorder).mockReturnValue(recorder as unknown as ReturnType<typeof useAudioRecorder>);
    act(() => useAssistantStore.setState({ pending: null, draft: '' }));
    onRecording.mockClear();
    recorder.stopRecording.mockClear();
  });

  afterEach(() => {
    mock.restore();
    queryClient.clear();
    jest.restoreAllMocks();
  });

  async function renderBar() {
    render(<QueryClientProvider client={queryClient}><AiBar onSend={jest.fn()} onReceipt={jest.fn()} onRecording={onRecording} /></QueryClientProvider>);
    await waitFor(() => expect(mock.history.get.filter(request => request.url === '/credits/me').length).toBeGreaterThan(0));
    await waitFor(() => expect(queryClient.getQueryData(['credits', 'rates'])).toBeDefined());
    fireEvent(screen.getByTestId('ai-dock-row'), 'layout', { nativeEvent: { layout: { width: 360, height: 64 } } });
    expect(await screen.findByTestId('ai-bar-mic')).toBeOnTheScreen();
  }

  const balanceReads = () => mock.history.get.filter(request => request.url === '/credits/me').length;

  // BUG-1: with the "Not enough credits" notice on, every tap must still open the paywall.
  it('opens the paywall on every tap while the notice shows, and reloads the balance each time', async () => {
    mock.onGet('/credits/me').reply(200, account(2));
    await renderBar();

    for (let round = 0; round < 2; round++) {
      const reads = balanceReads();
      fireEvent.press(screen.getByTestId('ai-bar-mic'));
      expect(await screen.findByTestId('paywall-data')).toHaveTextContent('2|0|start');
      expect(screen.getByTestId('voice-notice-text')).toHaveTextContent('Not enough credits for voice');
      await waitFor(() => expect(balanceReads()).toBe(reads + 1));
      fireEvent.press(screen.getByTestId('paywall'));
      expect(screen.queryByTestId('paywall')).not.toBeOnTheScreen();
    }
  });

  // BUG-1: credits added while the app runs used to stay invisible until a restart.
  it('starts recording on the next tap once the reloaded balance pays for it', async () => {
    mock.onGet('/credits/me').replyOnce(200, account(2)).onGet('/credits/me').reply(200, account(10));
    await renderBar();

    fireEvent.press(screen.getByTestId('ai-bar-mic'));
    expect(await screen.findByTestId('paywall')).toBeOnTheScreen();
    await waitFor(() => expect(balanceReads()).toBe(2));
    fireEvent.press(screen.getByTestId('paywall'));

    fireEvent.press(screen.getByTestId('ai-bar-mic'));
    expect(await screen.findByTestId('voice-discard')).toBeOnTheScreen();
    expect(screen.queryByTestId('paywall')).not.toBeOnTheScreen();
  });

  it('stops and discards the recording on Android back instead of leaving the app', async () => {
    mock.onGet('/credits/me').reply(200, account(10));
    const back = jest.spyOn(BackHandler, 'addEventListener');
    await renderBar();

    fireEvent.press(screen.getByTestId('ai-bar-mic'));
    expect(await screen.findByTestId('voice-discard')).toBeOnTheScreen();
    const handler = back.mock.calls.at(-1)![1] as () => boolean;
    let handled = false;
    await act(async () => {
      handled = handler();
    });

    expect(handled).toBe(true);
    await waitFor(() => expect(screen.queryByTestId('voice-discard')).not.toBeOnTheScreen());
    back.mockRestore();
  });

  // BUG-6: the mic button is swapped out when recording starts. The lift must still stop it,
  // so a short hold ends by the user (no credit-limit line), long before the 14 s credit cap.
  it('stops a hold when the finger lifts after the button is swapped out', async () => {
    mock.onGet('/credits/me').reply(200, account(3));
    await renderBar();
    const now = jest.spyOn(Date, 'now').mockReturnValue(1_000);

    await act(async () => mockHold.onStart!());
    await waitFor(() => expect(screen.queryByTestId('ai-bar-mic')).not.toBeOnTheScreen());
    now.mockReturnValue(4_000);
    await act(async () => mockHold.onFinalize!());

    expect(recorder.stopRecording).toHaveBeenCalled();
    // A hold from idle sends on release, so the note never reached a credit-limit Review.
    await waitFor(() => expect(onRecording).toHaveBeenCalledTimes(1));
    expect(screen.queryByText('Your credits covered this much. You can still send it.')).not.toBeOnTheScreen();
  });

  it('opens the paywall with cause "server" when the server refuses a voice send', async () => {
    mock.onGet('/credits/me').reply(200, account(3));
    await renderBar();
    expect(screen.queryByTestId('paywall')).not.toBeOnTheScreen();
    const voice = { uri: 'file:///n.wav', durationSeconds: 14, sizeBytes: 1, mimeType: 'audio/wav' as const, live: null };
    act(() => useAssistantStore.setState({ pending: { text: '', key: 'k', voice, failure: { reason: 'credits', retryKey: null } } }));
    // 3 credits pay for 15 s; one second is kept spare for billing. No note is in Review, so 14 s are left.
    expect(await screen.findByTestId('paywall-data')).toHaveTextContent('3|14|server');
  });
});
