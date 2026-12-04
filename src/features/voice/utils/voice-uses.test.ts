import { countVoiceUse, shouldShowVoiceHint } from '@/features/voice/utils/voice-uses';
import { storage } from '@/lib/storage';

describe('voice uses', () => {
  beforeEach(() => {
    const values = new Map<string, number>();
    jest.mocked(storage.getNumber).mockImplementation(key => values.get(key));
    jest.mocked(storage.set).mockImplementation((key, value) => void values.set(key, value as number));
  });

  it('shows the hint for the first three voice notes only', () => {
    expect(shouldShowVoiceHint()).toBe(true);
    countVoiceUse();
    countVoiceUse();
    expect(shouldShowVoiceHint()).toBe(true);
    countVoiceUse();
    expect(shouldShowVoiceHint()).toBe(false);
  });
});
