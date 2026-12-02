import type { LiveText } from '@/features/voice/utils/read-soniox-tokens';

export function tailLiveText({ final, interim }: LiveText, maxChars: number): LiveText {
  const budget = maxChars - interim.length;
  if (final.length <= budget)
    return { final, interim };
  const cut = final.slice(Math.max(0, final.length - budget));
  const wordStart = cut.indexOf(' ');
  return { final: `…${wordStart === -1 ? cut : cut.slice(wordStart + 1)}`, interim };
}
