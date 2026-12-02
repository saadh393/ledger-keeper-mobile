import * as React from 'react';
import { VoiceLiveTranscript } from '@/features/voice/components/voice-live-transcript';
import { render, screen } from '@/lib/test-utils';

describe('voiceLiveTranscript', () => {
  it('shows a hint before any words arrive', () => {
    render(<VoiceLiveTranscript text={{ final: '', interim: '' }} status="connecting" />);
    expect(screen.getByTestId('voice-live-hint')).toHaveTextContent(/any language/);
  });

  it('says live text is off when the stream is down', () => {
    render(<VoiceLiveTranscript text={{ final: '', interim: '' }} status="offline" />);
    expect(screen.getByTestId('voice-live-hint')).toHaveTextContent('Live text is off. Your words appear when you send.');
  });

  it('shows final and interim words together', () => {
    render(<VoiceLiveTranscript text={{ final: 'আম কিনেছি', interim: ' ৫০০' }} status="live" />);
    expect(screen.getByTestId('voice-live-text')).toHaveTextContent('আম কিনেছি ৫০০');
  });
});
