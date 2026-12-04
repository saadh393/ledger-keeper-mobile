import * as React from 'react';
import { VoiceRecordingBar } from '@/features/voice/components/voice-recording-bar';
import { fireEvent, render, screen } from '@/lib/test-utils';

const base = { stopReason: null, credits: 3, creditSecondsLeft: null, phase: 'connecting' as const, onGetCredits: jest.fn() };

describe('voiceRecordingBar', () => {
  it('shows the status and the credit estimate, with no clock', () => {
    render(<VoiceRecordingBar {...base} />);
    expect(screen.getByText('Listening…')).toBeOnTheScreen();
    expect(screen.getByTestId('voice-credits')).toHaveTextContent('≈3 credits');
    expect(screen.queryByText(/\d:\d\d/)).toBeNull();
  });

  it('shows the time limit message when the limit is hit', () => {
    render(<VoiceRecordingBar {...base} stopReason="time-limit" />);
    expect(screen.getByTestId('voice-limit')).toHaveTextContent('Time limit reached');
    expect(screen.queryByTestId('voice-get-credits')).toBeNull();
  });

  it('reassures after a credit stop and offers credits', () => {
    const onGetCredits = jest.fn();
    render(<VoiceRecordingBar {...base} stopReason="credit-limit" onGetCredits={onGetCredits} />);
    expect(screen.getByTestId('voice-limit')).toHaveTextContent(/Your credits covered this much. You can still send it./);
    fireEvent.press(screen.getByTestId('voice-get-credits'));
    expect(onGetCredits).toHaveBeenCalledTimes(1);
  });

  it('shows the text limit message', () => {
    render(<VoiceRecordingBar {...base} stopReason="text-limit" />);
    expect(screen.getByTestId('voice-limit')).toHaveTextContent('Text limit reached');
  });

  it('counts down the last seconds the credits pay for, in place of the estimate', () => {
    render(<VoiceRecordingBar {...base} phase="live" creditSecondsLeft={7} />);
    expect(screen.getByTestId('voice-credit-countdown')).toHaveTextContent('7 s left on your credits');
    expect(screen.queryByTestId('voice-credits')).toBeNull();
  });

  it('shows the review status once the mic stops', () => {
    render(<VoiceRecordingBar {...base} phase="review" />);
    expect(screen.getByText('Review')).toBeOnTheScreen();
  });

  it('hides the estimate when there is none', () => {
    render(<VoiceRecordingBar {...base} credits={null} />);
    expect(screen.queryByTestId('voice-credits')).toBeNull();
  });
});
