import * as React from 'react';
import { VoiceLiveTranscript } from '@/features/voice/components/voice-live-transcript';
import { fireEvent, render, screen } from '@/lib/test-utils';

describe('voiceLiveTranscript', () => {
  it('shows a hint before any words arrive', () => {
    render(<VoiceLiveTranscript text={{ final: '', interim: '' }} status="connecting" showHint onEdit={jest.fn()} />);
    expect(screen.getByTestId('voice-live-hint')).toHaveTextContent(/any language/);
  });

  it('stays quiet for returning users', () => {
    render(<VoiceLiveTranscript text={{ final: '', interim: '' }} status="live" showHint={false} onEdit={jest.fn()} />);
    expect(screen.queryByTestId('voice-live-hint')).toBeNull();
  });

  it('says live text is off when the stream is down', () => {
    render(<VoiceLiveTranscript text={{ final: '', interim: '' }} status="offline" showHint={false} onEdit={jest.fn()} />);
    expect(screen.getByTestId('voice-live-hint')).toHaveTextContent('Live text is off. Your words appear when you send.');
  });

  it('shows final and interim words together', () => {
    render(<VoiceLiveTranscript text={{ final: 'আম কিনেছি', interim: ' ৫০০' }} status="live" showHint onEdit={jest.fn()} />);
    expect(screen.getByTestId('voice-live-text')).toHaveProp('accessibilityLabel', 'আম কিনেছি ৫০০');
    expect(screen.getByText('৫০০')).toBeOnTheScreen();
  });

  it('opens edit when the words are tapped', () => {
    const onEdit = jest.fn();
    render(<VoiceLiveTranscript text={{ final: 'lunch 250', interim: '' }} status="live" showHint onEdit={onEdit} />);
    expect(screen.getByText('Tap to edit')).toBeOnTheScreen();
    fireEvent.press(screen.getByTestId('voice-live-edit'));
    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  it('keeps the earlier text in place and adds the new words after it', () => {
    render(<VoiceLiveTranscript text={{ final: 'rickshaw', interim: ' 60' }} status="live" showHint onEdit={jest.fn()} earlier="lunch 250" />);
    expect(screen.getByTestId('voice-live-text')).toHaveProp('accessibilityLabel', 'lunch 250 rickshaw 60');
    expect(screen.queryByTestId('voice-live-hint')).toBeNull();
  });
});
