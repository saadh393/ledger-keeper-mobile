import { storage } from '@/lib/storage';

/** Device key (kept after sign-out): the user has reached the last onboarding page once. */
export const ONBOARDING_SEEN_KEY = 'onboarding_seen';

export function hasSeenOnboarding() {
  return storage.getBoolean(ONBOARDING_SEEN_KEY) === true;
}

export function markOnboardingSeen() {
  storage.set(ONBOARDING_SEEN_KEY, true);
}
