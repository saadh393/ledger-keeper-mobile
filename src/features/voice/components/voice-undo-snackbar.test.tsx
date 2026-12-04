import * as React from 'react';
import { VoiceUndoSnackbar } from '@/features/voice/components/voice-undo-snackbar';
import { fireEvent, render, screen } from '@/lib/test-utils';

describe('voiceUndoSnackbar', () => {
  it('says the note is gone and brings it back on Undo', () => {
    const onUndo = jest.fn();
    render(<VoiceUndoSnackbar barHeight={64} onUndo={onUndo} />);
    expect(screen.getByText('Note discarded')).toBeOnTheScreen();
    fireEvent.press(screen.getByTestId('voice-undo'));
    expect(onUndo).toHaveBeenCalledTimes(1);
  });
});
