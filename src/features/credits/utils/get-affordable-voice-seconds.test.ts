import { getAffordableVoiceSeconds } from '@/features/credits/utils/get-affordable-voice-seconds';
import { getVoiceCredits } from '@/features/credits/utils/get-voice-credits';

const rateCard = {
  items: [
    { operation: 'chat', unit: 'message', baseCredits: 1, unitCredits: 0, unitSize: 1 },
    { operation: 'voice', unit: 'second', baseCredits: 1, unitCredits: 1, unitSize: 30 },
  ],
  limits: { maxMessageChars: 500, maxVoiceSeconds: 120, maxReceiptBytes: 5_000_000 },
};

describe('getAffordableVoiceSeconds', () => {
  it('returns the longest note the balance pays for', () => {
    expect(getAffordableVoiceSeconds(rateCard, 2)).toBe(0);
    expect(getAffordableVoiceSeconds(rateCard, 3)).toBe(30);
    expect(getAffordableVoiceSeconds(rateCard, 4)).toBe(60);
    expect(getAffordableVoiceSeconds(rateCard, 100)).toBe(120);
    expect(getAffordableVoiceSeconds(rateCard, -5)).toBe(0);
  });

  it('agrees with the cost estimate', () => {
    for (const balance of [3, 4, 5, 6]) {
      const seconds = getAffordableVoiceSeconds(rateCard, balance)!;
      expect(getVoiceCredits(rateCard, seconds)).toBeLessThanOrEqual(balance);
      if (seconds < 120)
        expect(getVoiceCredits(rateCard, seconds + 1)).toBeGreaterThan(balance);
    }
  });

  it('pays the full limit when seconds are free, and nothing when voice is off', () => {
    const flat = { ...rateCard, items: [rateCard.items[0], { ...rateCard.items[1], unitCredits: 0 }] };
    expect(getAffordableVoiceSeconds(flat, 2)).toBe(120);
    expect(getAffordableVoiceSeconds({ ...rateCard, items: [rateCard.items[0]] }, 100)).toBeNull();
  });
});
