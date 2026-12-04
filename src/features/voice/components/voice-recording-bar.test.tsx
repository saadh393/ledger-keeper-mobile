import * as React from 'react';
import { VoiceRecordingBar } from '@/features/voice/components/voice-recording-bar';
import { render, screen } from '@/lib/test-utils';

const base = { elapsedSeconds: 12, maxSeconds: 120, hitLimit: false, credits: 3, phase: 'connecting' as const };

describe('voiceRecordingBar', () => {
  it('shows the timer against the limit and the credit estimate', () => {
    render(<VoiceRecordingBar {...base} />);
    expect(screen.getByText('Listening…')).toBeOnTheScreen();
    expect(screen.getByTestId('voice-timer')).toHaveTextContent('0:12 / 2:00');
    expect(screen.getByTestId('voice-credits')).toHaveTextContent('≈3 credits');
  });

  it('shows the time limit message when the limit is hit', () => {
    render(<VoiceRecordingBar {...base} elapsedSeconds={120} hitLimit />);
    expect(screen.getByTestId('voice-timer')).toHaveTextContent('Time limit reached');
  });

  it('shows only the length once the mic stops', () => {
    render(<VoiceRecordingBar {...base} phase="review" />);
    expect(screen.getByText('Review')).toBeOnTheScreen();
    expect(screen.getByTestId('voice-timer')).toHaveTextContent('0:12');
  });

  it('hides the estimate when there is none', () => {
    render(<VoiceRecordingBar {...base} credits={null} />);
    expect(screen.queryByTestId('voice-credits')).toBeNull();
  });
});
