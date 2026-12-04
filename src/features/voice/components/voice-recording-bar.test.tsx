import * as React from 'react';
import { VoiceRecordingBar } from '@/features/voice/components/voice-recording-bar';
import { render, screen } from '@/lib/test-utils';

const base = { hitLimit: false, credits: 3, phase: 'connecting' as const };

describe('voiceRecordingBar', () => {
  it('shows the status and the credit estimate, with no clock', () => {
    render(<VoiceRecordingBar {...base} />);
    expect(screen.getByText('Listening…')).toBeOnTheScreen();
    expect(screen.getByTestId('voice-credits')).toHaveTextContent('≈3 credits');
    expect(screen.queryByText(/\d:\d\d/)).toBeNull();
  });

  it('shows the time limit message when the limit is hit', () => {
    render(<VoiceRecordingBar {...base} hitLimit />);
    expect(screen.getByTestId('voice-limit')).toHaveTextContent('Time limit reached');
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
