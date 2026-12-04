/**
 * Phone-side end-of-speech detection. Soniox endpoint detection is off on the backend.
 * While live text works, only new Soniox words count as speech: room noise never makes words.
 * Without live text we fall back to the mic level: it must stay clearly above the noise floor
 * for a short run, so clicks and bumps do not count.
 */
export type SilenceState = {
  floor: number | null;
  loudMs: number;
  heardSpeech: boolean;
  quietMs: number;
};

export type SilenceAction = 'none' | 'stop' | 'cancel';

export const initialSilenceState: SilenceState = { floor: null, loudMs: 0, heardSpeech: false, quietMs: 0 };

/** Quiet time after speech before the mic stops. */
export const endOfSpeechMs = 2500;
/** Time with no speech at all before the recording is cancelled. */
export const noSpeechMs = 10000;

const speechMargin = 0.2;
const sustainedMs = 300;
const floorFall = 0.3;
const floorRise = 0.05;

/** `level` is null when the level must not count as speech (live words decide instead). */
export function trackSilence(state: SilenceState, level: number | null, elapsedMs: number): SilenceState {
  if (level === null)
    return { ...state, quietMs: state.quietMs + elapsedMs };
  const floor = state.floor ?? level;
  const isLoud = level - floor > speechMargin;
  const loudMs = isLoud ? state.loudMs + elapsedMs : 0;
  const isSpeech = loudMs >= sustainedMs;
  return {
    floor: level < floor ? floor + (level - floor) * floorFall : isLoud ? floor : floor + (level - floor) * floorRise,
    loudMs,
    heardSpeech: state.heardSpeech || isSpeech,
    quietMs: isSpeech ? 0 : state.quietMs + elapsedMs,
  };
}

/** New live words are speech. */
export function markSpeech(state: SilenceState): SilenceState {
  return { ...state, heardSpeech: true, quietMs: 0 };
}

export function getSilenceAction({ heardSpeech, quietMs }: SilenceState): SilenceAction {
  if (heardSpeech)
    return quietMs >= endOfSpeechMs ? 'stop' : 'none';
  return quietMs >= noSpeechMs ? 'cancel' : 'none';
}

/** 0 → 1 as whichever timer is running fills: the slow no-speech one, or the short end-of-speech one. */
export function getSilenceProgress({ heardSpeech, quietMs }: SilenceState): number {
  return Math.min(1, quietMs / (heardSpeech ? endOfSpeechMs : noSpeechMs));
}
