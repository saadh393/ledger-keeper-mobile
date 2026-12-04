import type { RateCard } from '@/features/credits/schemas/rate-card-schema';
import { getChatCredits } from '@/features/credits/utils/get-chat-credits';

/** Longest voice note the balance pays for, by the same formula as `getVoiceCredits`. Null when voice is off. */
export function getAffordableVoiceSeconds(rateCard: RateCard, balance: number): number | null {
  const voice = rateCard.items.find(item => item.operation === 'voice');
  const chat = getChatCredits(rateCard);
  if (!voice || chat === null)
    return null;
  const max = rateCard.limits.maxVoiceSeconds;
  const spare = balance - voice.baseCredits - chat;
  if (spare < 0)
    return 0;
  if (voice.unitCredits === 0)
    return max;
  return Math.min(max, Math.floor(spare / voice.unitCredits) * voice.unitSize);
}
