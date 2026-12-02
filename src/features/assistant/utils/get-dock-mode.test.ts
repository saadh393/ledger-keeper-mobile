import { getDockMode } from '@/features/assistant/utils/get-dock-mode';

describe('getDockMode', () => {
  it('records while the microphone is busy', () => {
    expect(getDockMode({ voiceStatus: 'recording', isTyping: true, isSending: true })).toBe('recording');
    expect(getDockMode({ voiceStatus: 'stopped', isTyping: false, isSending: false })).toBe('recording');
  });

  it('shows processing while a message is sending', () => {
    expect(getDockMode({ voiceStatus: 'idle', isTyping: true, isSending: true })).toBe('processing');
  });

  it('types when the keyboard was chosen, otherwise waits for voice', () => {
    expect(getDockMode({ voiceStatus: 'error', isTyping: true, isSending: false })).toBe('typing');
    expect(getDockMode({ voiceStatus: 'idle', isTyping: false, isSending: false })).toBe('idle');
  });
});
