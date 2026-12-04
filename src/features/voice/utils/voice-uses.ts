import { storage } from '@/lib/storage';

const key = 'voice_uses';
/** After this many sent voice notes, the user knows how it works and the example hint goes away. */
const hintUses = 3;

export function shouldShowVoiceHint() {
  return (storage.getNumber(key) ?? 0) < hintUses;
}

export function countVoiceUse() {
  storage.set(key, (storage.getNumber(key) ?? 0) + 1);
}
