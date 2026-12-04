import type { VoiceRecorderState } from '@/features/voice/utils/voice-recorder-reducer';
import { getPartCap, getStart, getVoiceBudget } from '@/features/voice/utils/get-voice-budget';
import { initialVoiceRecorderState } from '@/features/voice/utils/voice-recorder-reducer';

const fresh = { maxSeconds: 120, usedSeconds: 0, parts: 0 };

describe('getVoiceBudget', () => {
  it('caps at the time limit when the balance is unknown or large', () => {
    expect(getVoiceBudget({ ...fresh, affordableSeconds: null })).toEqual({ capSeconds: 120, capReason: 'time-limit', block: null, creditSeconds: Infinity });
    expect(getVoiceBudget({ ...fresh, affordableSeconds: 600 })).toEqual({ capSeconds: 120, capReason: 'time-limit', block: null, creditSeconds: 599 });
  });

  it('caps at what the credits pay for, one second spare for the server clock', () => {
    expect(getVoiceBudget({ ...fresh, affordableSeconds: 30 })).toEqual({ capSeconds: 29, capReason: 'credit-limit', block: null, creditSeconds: 29 });
  });

  it('opens the paywall under 10 s of credit', () => {
    expect(getVoiceBudget({ ...fresh, affordableSeconds: 10 }).block).toBe('no-credits');
    expect(getVoiceBudget({ ...fresh, affordableSeconds: 11 }).block).toBeNull();
    expect(getVoiceBudget({ ...fresh, affordableSeconds: 0 })).toMatchObject({ capSeconds: 0, block: 'no-credits' });
  });

  it('tells how many seconds the balance still pays for after the note, never below 0', () => {
    expect(getVoiceBudget({ ...fresh, affordableSeconds: 15 }).creditSeconds).toBe(14);
    // A 14 s note that stopped at the credit cap: Add more needs 1 s spare for each of 2 parts.
    expect(getVoiceBudget({ maxSeconds: 120, affordableSeconds: 15, usedSeconds: 14, parts: 1 }).creditSeconds).toBe(0);
  });

  it('counts the whole note for add more', () => {
    expect(getVoiceBudget({ maxSeconds: 120, affordableSeconds: 60, usedSeconds: 20, parts: 1 })).toEqual({ capSeconds: 38, capReason: 'credit-limit', block: null, creditSeconds: 38 });
    expect(getVoiceBudget({ maxSeconds: 120, affordableSeconds: 600, usedSeconds: 100, parts: 2 })).toEqual({ capSeconds: 20, capReason: 'time-limit', block: null, creditSeconds: 497 });
  });

  it('near the end of the note, asks credit only for the time left', () => {
    expect(getVoiceBudget({ maxSeconds: 120, affordableSeconds: 124, usedSeconds: 115, parts: 1 })).toMatchObject({ capSeconds: 5, block: null });
  });

  it('refuses add more with under 3 s or 10 parts left', () => {
    expect(getVoiceBudget({ maxSeconds: 120, affordableSeconds: null, usedSeconds: 118, parts: 1 }).block).toBe('note-full');
    expect(getVoiceBudget({ maxSeconds: 120, affordableSeconds: null, usedSeconds: 30, parts: 10 }).block).toBe('note-full');
  });
});

const review: VoiceRecorderState = {
  ...initialVoiceRecorderState,
  status: 'stopped',
  draft: 'lunch 250',
  usedSeconds: 20,
  recording: { uri: 'file:///a.wav', durationSeconds: 19.5, sizeBytes: 1, mimeType: 'audio/wav', live: { clientAudioId: 'a', sessionTokens: ['t1'], transcript: 'lunch 250' } },
};
const limits = { maxSeconds: 120, affordableSeconds: 60, maxChars: 20 };

describe('getStart', () => {
  it('adds to a note with live text and counts it', () => {
    expect(getStart(review, true, limits)).toEqual({ joins: true, block: null });
    expect(getStart(review, true, { ...limits, affordableSeconds: 30 })).toEqual({ joins: true, block: 'no-credits' });
  });

  it('starts fresh from idle or an audio-only note', () => {
    expect(getStart(initialVoiceRecorderState, true, { ...limits, affordableSeconds: 30 })).toEqual({ joins: false, block: null });
    expect(getStart({ ...review, draft: null }, true, limits).joins).toBe(false);
  });
});

describe('getPartCap', () => {
  const adding = { ...review, status: 'recording' as const, isAppending: true };

  it('is null when not recording', () => {
    expect(getPartCap(review, limits, { spoken: '', partSeconds: 0 })).toBeNull();
  });

  it('counts down the last 10 s of the credit cap', () => {
    expect(getPartCap(adding, limits, { spoken: '', partSeconds: 10 })).toEqual({ capSeconds: 38, capReason: 'credit-limit', secondsLeft: null, isTextFull: false });
    expect(getPartCap(adding, limits, { spoken: '', partSeconds: 30.2 })?.secondsLeft).toBe(8);
  });

  it('is full when the draft plus the new words reach the text limit', () => {
    expect(getPartCap(adding, limits, { spoken: 'rickshaw', partSeconds: 1 })?.isTextFull).toBe(false);
    expect(getPartCap(adding, limits, { spoken: 'rickshaw 6', partSeconds: 1 })?.isTextFull).toBe(true);
  });
});
