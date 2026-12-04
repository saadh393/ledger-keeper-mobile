import * as React from 'react';
import { withSpring } from 'react-native-reanimated';
import { OutOfCreditsPaywall, OutOfCreditsSheet } from '@/features/credits/components/out-of-credits-sheet';
import { act, fireEvent, render, screen } from '@/lib/test-utils';

describe('outOfCreditsPaywall', () => {
  it('shows the gap, the perks and the free-forever note', () => {
    render(<OutOfCreditsPaywall balance={1} voiceCost={3} onDismiss={jest.fn()} />);
    expect(screen.getByText('Keep talking to your ledger')).toBeOnTheScreen();
    expect(screen.getByTestId('out-of-credits-balance')).toHaveTextContent('You have 1 credit · voice needs ≈3 to start');
    expect(screen.getByText('Scan receipts in one tap')).toBeOnTheScreen();
    expect(screen.getByText('Adding transactions by hand is always free.')).toBeOnTheScreen();
  });

  it('uses the plural for a zero balance', () => {
    render(<OutOfCreditsPaywall balance={0} voiceCost={4} onDismiss={jest.fn()} />);
    expect(screen.getByTestId('out-of-credits-balance')).toHaveTextContent('You have 0 credits · voice needs ≈4 to start');
  });

  it('tells how many seconds the balance pays for and why voice cannot start', () => {
    render(<OutOfCreditsPaywall balance={3} voiceCost={5} affordableSeconds={6} cause="start" onDismiss={jest.fn()} />);
    expect(screen.getByTestId('out-of-credits-balance')).toHaveTextContent('You have 3 credits · enough for about 6 s. Voice needs 10 s to start.');
  });

  it('says the note used the credits up, without a bare balance', () => {
    render(<OutOfCreditsPaywall balance={0} voiceCost={5} affordableSeconds={0} cause="note-at-cap" onDismiss={jest.fn()} />);
    expect(screen.getByTestId('out-of-credits-balance')).toHaveTextContent('This note used the rest of your credits. Send it as it is, or get more to keep talking.');
  });

  it('uses a generic line when the server refused', () => {
    render(<OutOfCreditsPaywall balance={8} voiceCost={5} cause="server" onDismiss={jest.fn()} />);
    expect(screen.getByTestId('out-of-credits-balance')).toHaveTextContent('Your balance is too low for voice right now.');
  });

  it('answers "Get credits" in place, stays open, then turns back', () => {
    jest.useFakeTimers();
    const onDismiss = jest.fn();
    render(<OutOfCreditsPaywall balance={0} voiceCost={3} onDismiss={onDismiss} />);
    fireEvent.press(screen.getByTestId('out-of-credits-buy'));
    expect(screen.getByTestId('out-of-credits-buy-label')).toHaveTextContent('Coming soon');
    expect(screen.getByTestId('out-of-credits-soon')).toHaveTextContent('Buying credits isn\'t open yet. Nothing was charged.');
    expect(screen.getByTestId('out-of-credits-sheet')).toBeOnTheScreen();
    act(() => jest.advanceTimersByTime(2500));
    expect(screen.getByTestId('out-of-credits-buy-label')).toHaveTextContent('Get credits');
    expect(screen.queryByTestId('out-of-credits-soon')).not.toBeOnTheScreen();
    expect(onDismiss).not.toHaveBeenCalled();
    jest.useRealTimers();
  });

  it('closes from the X and from "Not now" once the exit spring ends', () => {
    jest.mocked(withSpring).mockImplementation(((value: number, _config: unknown, done?: (finished: boolean) => void) => {
      done?.(true);
      return value;
    }) as typeof withSpring);
    for (const id of ['out-of-credits-close', 'out-of-credits-later']) {
      const onDismiss = jest.fn();
      const { unmount } = render(<OutOfCreditsPaywall balance={0} voiceCost={3} onDismiss={onDismiss} />);
      fireEvent.press(screen.getByTestId(id));
      expect(onDismiss).toHaveBeenCalledTimes(1);
      unmount();
    }
  });

  it('keeps the old name for existing callers', () => {
    expect(OutOfCreditsSheet).toBe(OutOfCreditsPaywall);
  });
});
