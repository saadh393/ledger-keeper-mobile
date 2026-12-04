import * as React from 'react';
import { VoiceLiveTranscript } from '@/features/voice/components/voice-live-transcript';
import { fireEvent, render, screen } from '@/lib/test-utils';

describe('voiceLiveTranscript', () => {
  it('shows a hint before any words arrive', () => {
    render(<VoiceLiveTranscript text={{ final: '', interim: '' }} status="connecting" onEdit={jest.fn()} />);
    expect(screen.getByTestId('voice-live-hint')).toHaveTextContent(/any language/);
  });

  it('says live text is off when the stream is down', () => {
    render(<VoiceLiveTranscript text={{ final: '', interim: '' }} status="offline" onEdit={jest.fn()} />);
    expect(screen.getByTestId('voice-live-hint')).toHaveTextContent('Live text is off. Your words appear when you send.');
  });

  it('shows final and interim words together', () => {
    render(<VoiceLiveTranscript text={{ final: 'আম কিনেছি', interim: ' ৫০০' }} status="live" onEdit={jest.fn()} />);
    expect(screen.getByTestId('voice-live-text')).toHaveProp('accessibilityLabel', 'আম কিনেছি ৫০০');
    expect(screen.getByText('৫০০')).toBeOnTheScreen();
  });

  it('opens edit when the words are tapped', () => {
    const onEdit = jest.fn();
    render(<VoiceLiveTranscript text={{ final: 'lunch 250', interim: '' }} status="live" onEdit={onEdit} />);
    expect(screen.getByText('Tap to edit')).toBeOnTheScreen();
    fireEvent.press(screen.getByTestId('voice-live-edit'));
    expect(onEdit).toHaveBeenCalledTimes(1);
  });
});
