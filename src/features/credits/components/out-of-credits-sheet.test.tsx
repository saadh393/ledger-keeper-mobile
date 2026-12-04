import * as React from 'react';
import { showMessage } from 'react-native-flash-message';
import { withSpring } from 'react-native-reanimated';
import { OutOfCreditsPaywall, OutOfCreditsSheet } from '@/features/credits/components/out-of-credits-sheet';
import { fireEvent, render, screen } from '@/lib/test-utils';

jest.mock('react-native-flash-message', () => ({ showMessage: jest.fn() }));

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

  it('says buying is coming soon instead of charging', () => {
    render(<OutOfCreditsPaywall balance={0} voiceCost={3} onDismiss={jest.fn()} />);
    fireEvent.press(screen.getByTestId('out-of-credits-buy'));
    expect(showMessage).toHaveBeenCalledWith(expect.objectContaining({ message: 'Buying credits is coming soon' }));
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
