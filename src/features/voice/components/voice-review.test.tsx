import * as React from 'react';
import { VoiceReview } from '@/features/voice/components/voice-review';
import { fireEvent, render, screen } from '@/lib/test-utils';

describe('voiceReview', () => {
  it('lets the user edit the transcript', () => {
    const onChangeDraft = jest.fn();
    render(<VoiceReview draft="lunch 25" onChangeDraft={onChangeDraft} autoFocus={false} />);
    fireEvent.changeText(screen.getByTestId('voice-review-input'), 'lunch 250');
    expect(onChangeDraft).toHaveBeenCalledWith('lunch 250');
  });

  it('explains that words come later when live text was off', () => {
    render(<VoiceReview draft={null} onChangeDraft={jest.fn()} autoFocus={false} />);
    expect(screen.queryByTestId('voice-review-input')).toBeNull();
    expect(screen.getByTestId('voice-review-offline')).toHaveTextContent('Voice note is ready. Your words appear after you send.');
  });
});
