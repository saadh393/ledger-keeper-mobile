export type VoiceRecorderStatus = 'idle' | 'requesting-permission' | 'recording' | 'stopped' | 'error';

export type VoiceRecorderError
  = | 'permission-denied'
    | 'permission-blocked'
    | 'voice-unavailable'
    | 'too-short'
    | 'no-speech'
    | 'recording-failed'
    /** The server refused to start: the balance does not cover voice. */
    | 'no-credits'
    /** Add more refused: the note has no time (or parts) left. */
    | 'note-full'
    /** Add more heard nothing (or was too short). The earlier text is kept. */
    | 'nothing-added'
    /** Add more could not record. The earlier text is kept. */
    | 'append-failed'
    /** Live text dropped during Add more, so its words are unknown. The earlier text is kept. */
    | 'append-offline';

/** Why the mic stopped on its own. Null when the user or silence stopped it. */
export type VoiceStopReason = 'time-limit' | 'credit-limit' | 'text-limit';

/** One voice note may join several recordings. The first part's clientAudioId keys the whole note. */
export type LiveTranscript = {
  clientAudioId: string;
  sessionTokens: string[];
  transcript: string;
};

export type VoiceRecording = {
  /** Audio of the first part. Only a one-part note can be uploaded; joined notes go by transcript only. */
  uri: string;
  durationSeconds: number;
  sizeBytes: number;
  mimeType: 'audio/wav';
  live: LiveTranscript | null;
};

/** Everything needed to bring a discarded note back. */
export type VoiceNote = {
  recording: VoiceRecording;
  draft: string | null;
  usedSeconds: number;
};

export type VoiceRecorderState = {
  status: VoiceRecorderStatus;
  reason: VoiceRecorderError | null;
  stopReason: VoiceStopReason | null;
  /** The note so far. While adding more, the earlier parts. */
  recording: VoiceRecording | null;
  /** Editable transcript. Null when live text was off, so only the audio can go. */
  draft: string | null;
  /** Recorded seconds of the note, each part rounded up the way the server bills it. */
  usedSeconds: number;
  /** A continuation is starting or recording; `recording` and `draft` hold the earlier note. */
  isAppending: boolean;
};

export type VoiceRecorderEvent
  = | { type: 'start'; voiceAvailable: boolean; append: boolean }
    | { type: 'granted' }
    | { type: 'stop'; stopReason: VoiceStopReason | null }
    | { type: 'saved'; recording: VoiceRecording }
    | { type: 'fail'; reason: VoiceRecorderError }
    | { type: 'notice'; reason: VoiceRecorderError }
    | { type: 'edit'; draft: string }
    | { type: 'drop-part' }
    | { type: 'restore'; note: VoiceNote }
    | { type: 'reset' };

export const initialVoiceRecorderState: VoiceRecorderState = {
  status: 'idle',
  reason: null,
  stopReason: null,
  recording: null,
  draft: null,
  usedSeconds: 0,
  isAppending: false,
};

/** Most recordings one note may join. Same limit as the server. */
export const maxVoiceParts = 10;

const startableStatuses: VoiceRecorderStatus[] = ['idle', 'stopped', 'error'];

const appendFailures: Partial<Record<VoiceRecorderError, VoiceRecorderError>> = {
  'too-short': 'nothing-added',
  'no-speech': 'nothing-added',
  'recording-failed': 'append-failed',
};

/** Add more joins only a note with live text: audio parts cannot be joined on the phone. */
export function canJoin({ recording, draft }: Pick<VoiceRecorderState, 'recording' | 'draft'>) {
  return Boolean(recording?.live) && draft !== null;
}

export function joinText(draft: string, added: string) {
  return [draft.trim(), added.trim()].filter(Boolean).join(' ');
}

/** The note as it goes to the server: the reviewed draft replaces the heard transcript. */
export function toSendable({ recording, draft }: Pick<VoiceRecorderState, 'recording' | 'draft'>): VoiceRecording | null {
  if (!recording?.live || draft === null)
    return recording;
  return { ...recording, live: { ...recording.live, transcript: draft.trim() } };
}

function backToReview(state: VoiceRecorderState, reason: VoiceRecorderError | null): VoiceRecorderState {
  return { ...state, status: 'stopped', reason, stopReason: null, isAppending: false };
}

function savePart(state: VoiceRecorderState, part: VoiceRecording): VoiceRecorderState {
  const usedSeconds = Math.ceil(part.durationSeconds);
  if (!state.isAppending)
    return { ...state, recording: part, draft: part.live?.transcript ?? null, usedSeconds };
  const base = state.recording!;
  if (!part.live)
    return backToReview(state, 'append-offline');
  if (!part.live.transcript.trim())
    return backToReview(state, 'nothing-added');
  const draft = joinText(state.draft ?? '', part.live.transcript);
  return {
    ...state,
    isAppending: false,
    draft,
    usedSeconds: state.usedSeconds + usedSeconds,
    recording: {
      ...base,
      durationSeconds: base.durationSeconds + part.durationSeconds,
      live: { ...base.live!, sessionTokens: [...base.live!.sessionTokens, ...part.live.sessionTokens], transcript: draft },
    },
  };
}

export function voiceRecorderReducer(state: VoiceRecorderState, event: VoiceRecorderEvent): VoiceRecorderState {
  switch (event.type) {
    case 'start':
      if (!startableStatuses.includes(state.status))
        return state;
      if (event.append && state.status === 'stopped' && canJoin(state)) {
        return event.voiceAvailable
          ? { ...state, status: 'requesting-permission', reason: null, stopReason: null, isAppending: true }
          : { ...state, reason: 'voice-unavailable' };
      }
      return event.voiceAvailable
        ? { ...initialVoiceRecorderState, status: 'requesting-permission' }
        : { ...initialVoiceRecorderState, status: 'error', reason: 'voice-unavailable' };
    case 'granted':
      return state.status === 'requesting-permission' ? { ...state, status: 'recording' } : state;
    case 'stop':
      return state.status === 'recording' ? { ...state, status: 'stopped', stopReason: event.stopReason } : state;
    case 'saved':
      return state.status === 'stopped' ? savePart(state, event.recording) : state;
    case 'fail':
      return state.isAppending
        ? backToReview(state, appendFailures[event.reason] ?? event.reason)
        : { ...initialVoiceRecorderState, status: 'error', reason: event.reason };
    case 'notice':
      return { ...state, reason: event.reason };
    case 'edit':
      return state.status === 'stopped' && !state.isAppending && state.recording ? { ...state, draft: event.draft } : state;
    case 'drop-part':
      return state.isAppending ? backToReview(state, null) : state;
    case 'restore':
      return state.status === 'idle' || state.status === 'error'
        ? { ...initialVoiceRecorderState, status: 'stopped', ...event.note }
        : state;
    case 'reset':
      return initialVoiceRecorderState;
  }
}
