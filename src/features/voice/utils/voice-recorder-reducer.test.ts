import type { VoiceRecorderEvent, VoiceRecorderState, VoiceRecording } from '@/features/voice/utils/voice-recorder-reducer';
import { initialVoiceRecorderState, joinText, toSendable, voiceRecorderReducer } from '@/features/voice/utils/voice-recorder-reducer';

const recording: VoiceRecording = { uri: 'file:///a.wav', durationSeconds: 3, sizeBytes: 1000, mimeType: 'audio/wav', live: null };

function part(transcript: string | null, token: string, durationSeconds = 2.4): VoiceRecording {
  return { uri: `file:///${token}.wav`, durationSeconds, sizeBytes: 10, mimeType: 'audio/wav', live: transcript === null ? null : { clientAudioId: `id-${token}`, sessionTokens: [token], transcript } };
}

const start = (append = false): VoiceRecorderEvent => ({ type: 'start', voiceAvailable: true, append });
const record = (saved: VoiceRecording, append = false): VoiceRecorderEvent[] => [start(append), { type: 'granted' }, { type: 'stop', stopReason: null }, { type: 'saved', recording: saved }];

function run(...events: VoiceRecorderEvent[]): VoiceRecorderState {
  return events.reduce(voiceRecorderReducer, initialVoiceRecorderState);
}

function from(state: VoiceRecorderState, ...events: VoiceRecorderEvent[]): VoiceRecorderState {
  return events.reduce(voiceRecorderReducer, state);
}

describe('voiceRecorderReducer', () => {
  it('records after permission is granted and saves on stop', () => {
    expect(run(...record(recording))).toEqual({ ...initialVoiceRecorderState, status: 'stopped', recording, usedSeconds: 3 });
  });

  it.each(['permission-denied', 'permission-blocked'] as const)('reports %s', (reason) => {
    expect(run(start(), { type: 'fail', reason })).toMatchObject({ status: 'error', reason });
  });

  it('refuses to start when voice is unavailable', () => {
    expect(run({ type: 'start', voiceAvailable: false, append: false })).toMatchObject({ status: 'error', reason: 'voice-unavailable' });
  });

  it('keeps why the mic stopped on its own', () => {
    expect(run(start(), { type: 'granted' }, { type: 'stop', stopReason: 'credit-limit' })).toMatchObject({ status: 'stopped', stopReason: 'credit-limit' });
  });

  it('reports a too-short recording', () => {
    expect(run(start(), { type: 'granted' }, { type: 'stop', stopReason: null }, { type: 'fail', reason: 'too-short' }))
      .toMatchObject({ status: 'error', reason: 'too-short', recording: null });
  });

  it('ignores a second start while recording or asking', () => {
    const asking = run(start());
    expect(voiceRecorderReducer(asking, start())).toBe(asking);
    const recordingState = voiceRecorderReducer(asking, { type: 'granted' });
    expect(voiceRecorderReducer(recordingState, start())).toBe(recordingState);
  });

  it('ignores events out of order', () => {
    expect(run({ type: 'granted' })).toEqual(initialVoiceRecorderState);
    expect(run({ type: 'stop', stopReason: null })).toEqual(initialVoiceRecorderState);
    expect(run({ type: 'saved', recording })).toEqual(initialVoiceRecorderState);
  });

  it('discards back to idle', () => {
    expect(run(start(), { type: 'granted' }, { type: 'reset' })).toEqual(initialVoiceRecorderState);
  });

  it('starts the draft from the live transcript and keeps edits', () => {
    const review = run(...record(part('lunch 250', 't1')));
    expect(review.draft).toBe('lunch 250');
    expect(from(review, { type: 'edit', draft: 'lunch 260' }).draft).toBe('lunch 260');
  });

  describe('add more', () => {
    const review = from(run(...record(part('lunch 250', 't1'))), { type: 'edit', draft: 'lunch 260 ' });

    it('joins the new words to the edited draft and collects every session', () => {
      const state = from(review, ...record(part('rickshaw 60', 't2', 5.1), true));
      expect(state).toMatchObject({ status: 'stopped', isAppending: false, draft: 'lunch 260 rickshaw 60', usedSeconds: 3 + 6 });
      expect(state.recording).toMatchObject({ uri: 'file:///t1.wav', durationSeconds: 7.5 });
      expect(state.recording?.live).toEqual({ clientAudioId: 'id-t1', sessionTokens: ['t1', 't2'], transcript: 'lunch 260 rickshaw 60' });
    });

    it('holds the earlier note while the part records', () => {
      const state = from(review, start(true), { type: 'granted' });
      expect(state).toMatchObject({ status: 'recording', isAppending: true, draft: 'lunch 260 ', recording: review.recording });
      expect(from(state, { type: 'edit', draft: 'x' })).toBe(state);
    });

    it.each([
      ['no words', part('  ', 't2'), 'nothing-added'],
      ['live text off', part(null, 't2'), 'append-offline'],
    ] as const)('keeps the earlier note when the part has %s', (_, saved, reason) => {
      expect(from(review, ...record(saved, true))).toMatchObject({ status: 'stopped', reason, draft: 'lunch 260 ', recording: review.recording, isAppending: false });
    });

    it.each([
      ['too-short', 'nothing-added'],
      ['no-speech', 'nothing-added'],
      ['recording-failed', 'append-failed'],
      ['no-credits', 'no-credits'],
    ] as const)('keeps the earlier note after %s', (failure, reason) => {
      expect(from(review, start(true), { type: 'granted' }, { type: 'fail', reason: failure }))
        .toMatchObject({ status: 'stopped', reason, draft: 'lunch 260 ', recording: review.recording });
    });

    it('drops only the new part', () => {
      expect(from(review, start(true), { type: 'granted' }, { type: 'drop-part' })).toEqual(review);
    });

    it('starts a new note when the draft is audio only', () => {
      const offline = run(...record(part(null, 't1')));
      expect(from(offline, start(true))).toEqual({ ...initialVoiceRecorderState, status: 'requesting-permission' });
    });

    it('keeps the note when voice turned off', () => {
      expect(from(review, { type: 'start', voiceAvailable: false, append: true })).toEqual({ ...review, reason: 'voice-unavailable' });
    });
  });

  it('restores a discarded note into Review', () => {
    const note = { recording: part('lunch', 't1'), draft: 'lunch 250', usedSeconds: 3 };
    expect(run({ type: 'restore', note })).toEqual({ ...initialVoiceRecorderState, status: 'stopped', ...note });
    const busy = run(start());
    expect(voiceRecorderReducer(busy, { type: 'restore', note })).toBe(busy);
  });
});

describe('joinText', () => {
  it('joins with one space and handles an empty draft', () => {
    expect(joinText(' lunch 250 ', ' rickshaw 60 ')).toBe('lunch 250 rickshaw 60');
    expect(joinText('', 'rickshaw 60')).toBe('rickshaw 60');
    expect(joinText('দুপুরের খাবার', '২৫০ টাকা')).toBe('দুপুরের খাবার ২৫০ টাকা');
  });
});

describe('toSendable', () => {
  it('sends the reviewed draft as the transcript', () => {
    expect(toSendable({ recording: part('lunch', 't1'), draft: ' lunch 250 ' })?.live?.transcript).toBe('lunch 250');
  });

  it('sends audio-only notes as they are', () => {
    expect(toSendable({ recording, draft: null })).toBe(recording);
    expect(toSendable({ recording: null, draft: null })).toBeNull();
  });
});
