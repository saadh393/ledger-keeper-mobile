/**
 * Phone-side end-of-speech detection. Soniox endpoint detection is off on the backend,
 * so we watch the mic level against an adaptive noise floor instead.
 * Speech is a level clearly above the room noise, or new words from the live stream.
 */
export type SilenceState = {
  floor: number | null;
  heardSpeech: boolean;
  quietMs: number;
};

export type SilenceAction = 'none' | 'stop' | 'cancel';

export const initialSilenceState: SilenceState = { floor: null, heardSpeech: false, quietMs: 0 };

/** Quiet time after speech before the mic stops. */
export const endOfSpeechMs = 2000;
/** Time with no speech at all before the recording is cancelled. */
export const noSpeechMs = 8000;

const speechMargin = 0.15;
const floorRise = 0.02;

export function trackSilence(state: SilenceState, level: number, elapsedMs: number): SilenceState {
  const floor = state.floor === null || level < state.floor ? level : state.floor + (level - state.floor) * floorRise;
  const isSpeech = state.floor !== null && level - state.floor > speechMargin;
  return {
    floor,
    heardSpeech: state.heardSpeech || isSpeech,
    quietMs: isSpeech ? 0 : state.quietMs + elapsedMs,
  };
}

/** New live words count as speech even when the mic level is low. */
export function markSpeech(state: SilenceState): SilenceState {
  return { ...state, heardSpeech: true, quietMs: 0 };
}

export function getSilenceAction({ heardSpeech, quietMs }: SilenceState): SilenceAction {
  if (heardSpeech)
    return quietMs >= endOfSpeechMs ? 'stop' : 'none';
  return quietMs >= noSpeechMs ? 'cancel' : 'none';
}

/** 0 → 1 as the end-of-speech timer runs. Only shows after speech, so the start stays calm. */
export function getSilenceProgress({ heardSpeech, quietMs }: SilenceState): number {
  return heardSpeech ? Math.min(1, quietMs / endOfSpeechMs) : 0;
}
