import type { SilenceState } from '@/features/voice/utils/track-silence';
import { endOfSpeechMs, getSilenceAction, getSilenceProgress, initialSilenceState, markSpeech, noSpeechMs, trackSilence } from '@/features/voice/utils/track-silence';

const tick = 100;

function feed(levels: (number | null)[], state: SilenceState = initialSilenceState) {
  return levels.reduce((current, level) => trackSilence(current, level, tick), state);
}

const quiet = (ms: number, level: number | null = 0.2) => Array.from<number | null>({ length: ms / tick }).fill(level);
const speech = [0.2, 0.2, 0.7, 0.75, 0.7, 0.72];

describe('trackSilence', () => {
  it('stops after sustained speech and then quiet', () => {
    const spoken = feed(speech);
    expect(spoken.heardSpeech).toBe(true);
    expect(getSilenceAction(feed(quiet(endOfSpeechMs - tick), spoken))).toBe('none');
    expect(getSilenceAction(feed(quiet(endOfSpeechMs), spoken))).toBe('stop');
  });

  it('cancels when nobody speaks', () => {
    expect(getSilenceAction(feed(quiet(noSpeechMs - tick)))).toBe('none');
    expect(getSilenceAction(feed(quiet(noSpeechMs)))).toBe('cancel');
  });

  it('ignores short spikes like clicks and bumps', () => {
    const state = feed([0.2, 0.2, 0.8, 0.2, 0.85, 0.2, 0.2, 0.8, 0.8, 0.2]);
    expect(state.heardSpeech).toBe(false);
  });

  it('adapts to a loud room so steady noise is not speech', () => {
    expect(feed(Array.from<number>({ length: 30 }).fill(0.5)).heardSpeech).toBe(false);
  });

  it('counts only live words when the level is ignored', () => {
    expect(feed(quiet(noSpeechMs, null))).toMatchObject({ heardSpeech: false, quietMs: noSpeechMs });
    expect(markSpeech(feed(quiet(500, null)))).toMatchObject({ heardSpeech: true, quietMs: 0 });
  });

  it('fills slowly before speech and fast after it', () => {
    expect(getSilenceProgress(feed(quiet(noSpeechMs / 2)))).toBeCloseTo(0.5);
    expect(getSilenceProgress(feed(quiet(1000), feed(speech)))).toBeCloseTo(1000 / endOfSpeechMs);
  });
});
