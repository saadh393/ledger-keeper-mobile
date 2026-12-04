import * as React from 'react';
import { showMessage } from 'react-native-flash-message';
import { OutOfCreditsSheet } from '@/features/credits/components/out-of-credits-sheet';
import { fireEvent, render, screen } from '@/lib/test-utils';

jest.mock('react-native-flash-message', () => ({ showMessage: jest.fn() }));

describe('outOfCreditsSheet', () => {
  it('shows the gap and the perks', () => {
    render(<OutOfCreditsSheet balance={1} voiceCost={3} onDismiss={jest.fn()} />);
    expect(screen.getByText('You\'re out of credits')).toBeOnTheScreen();
    expect(screen.getByTestId('out-of-credits-balance')).toHaveTextContent('You have 1 · a voice note needs ≈3');
    expect(screen.getByText('Scan receipts in one tap')).toBeOnTheScreen();
  });

  it('says buying is coming soon instead of charging', () => {
    render(<OutOfCreditsSheet balance={0} voiceCost={3} onDismiss={jest.fn()} />);
    fireEvent.press(screen.getByTestId('out-of-credits-buy'));
    expect(showMessage).toHaveBeenCalledWith(expect.objectContaining({ message: 'Buying credits is coming soon' }));
  });
});
