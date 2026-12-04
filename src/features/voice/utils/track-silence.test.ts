import type { SilenceState } from '@/features/voice/utils/track-silence';
import { endOfSpeechMs, getSilenceAction, getSilenceProgress, initialSilenceState, markSpeech, noSpeechMs, trackSilence } from '@/features/voice/utils/track-silence';

const tick = 100;

function feed(levels: number[], state: SilenceState = initialSilenceState) {
  return levels.reduce((current, level) => trackSilence(current, level, tick), state);
}

const quiet = (ms: number) => Array.from<number>({ length: ms / tick }).fill(0.2);

describe('trackSilence', () => {
  it('stops after speech and then quiet', () => {
    const spoken = feed([0.2, 0.2, 0.7, 0.75, 0.7]);
    expect(spoken.heardSpeech).toBe(true);
    expect(getSilenceAction(feed(quiet(endOfSpeechMs - tick), spoken))).toBe('none');
    expect(getSilenceAction(feed(quiet(endOfSpeechMs), spoken))).toBe('stop');
  });

  it('cancels when nobody speaks', () => {
    expect(getSilenceAction(feed(quiet(noSpeechMs - tick)))).toBe('none');
    expect(getSilenceAction(feed(quiet(noSpeechMs)))).toBe('cancel');
  });

  it('adapts to a loud room so steady noise is not speech', () => {
    const state = feed(Array.from<number>({ length: 30 }).fill(0.5));
    expect(state.heardSpeech).toBe(false);
  });

  it('treats new live words as speech even when the level is low', () => {
    const state = markSpeech(feed(quiet(500)));
    expect(state).toMatchObject({ heardSpeech: true, quietMs: 0 });
  });

  it('reports progress only after speech', () => {
    expect(getSilenceProgress(feed(quiet(1000)))).toBe(0);
    expect(getSilenceProgress(feed(quiet(endOfSpeechMs / 2), feed([0.2, 0.8])))).toBeCloseTo(0.5);
  });
});
