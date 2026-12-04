import type { VoiceRecorderState, VoiceStopReason } from '@/features/voice/utils/voice-recorder-reducer';
import { canJoin, initialVoiceRecorderState, joinText, maxVoiceParts } from '@/features/voice/utils/voice-recorder-reducer';

/** A recording may start only when the balance pays for at least this much. Phone-side UX rule; the server checks 1 s. */
export const minStartSeconds = 10;
/** Add more needs at least this much note time left to be worth starting. */
const minNoteSecondsLeft = 3;
/**
 * The server bills each part from when its session is issued (just before the mic opens) to when it is ended
 * (just after the mic stops). Keep one second per part spare, so the capped note never costs more than the balance.
 */
const billingSlackSeconds = 1;

export type VoiceBudgetInput = {
  maxSeconds: number;
  /** Whole-note seconds the balance pays for. Null when the balance is not known: the server decides. */
  affordableSeconds: number | null;
  /** Seconds and parts the note already holds. Zero for a fresh note. */
  usedSeconds: number;
  parts: number;
};

export type VoiceBudget = {
  /** The next part stops on its own after this many seconds. */
  capSeconds: number;
  capReason: Extract<VoiceStopReason, 'time-limit' | 'credit-limit'>;
  /** Why the next part must not start, or null. */
  block: 'no-credits' | 'note-full' | null;
  /** Seconds of voice the balance still pays for after what the note already uses. 0 when it is used up; Infinity when the balance is not known. */
  creditSeconds: number;
};

export function getVoiceBudget({ maxSeconds, affordableSeconds, usedSeconds, parts }: VoiceBudgetInput): VoiceBudget {
  const timeLeft = maxSeconds - usedSeconds;
  const creditLeft = affordableSeconds === null ? Infinity : affordableSeconds - usedSeconds - billingSlackSeconds * (parts + 1);
  const isCreditCap = creditLeft < timeLeft;
  const isFull = timeLeft < minNoteSecondsLeft || parts >= maxVoiceParts;
  return {
    capSeconds: Math.max(0, Math.min(timeLeft, creditLeft)),
    capReason: isCreditCap ? 'credit-limit' : 'time-limit',
    // Near the note's end, the credit rule asks only for the time that is left.
    block: isFull ? 'note-full' : creditLeft < Math.min(minStartSeconds, timeLeft) ? 'no-credits' : null,
    creditSeconds: Math.max(0, creditLeft),
  };
}

/** Budget for the next (or current) part. The note counts only when the part joins it. Null when voice is off. */
export function getNoteBudget(note: VoiceRecorderState, maxSeconds: number | null, affordableSeconds: number | null): VoiceBudget | null {
  if (maxSeconds === null)
    return null;
  const joins = canJoin(note);
  return getVoiceBudget({
    maxSeconds,
    affordableSeconds,
    usedSeconds: joins ? note.usedSeconds : 0,
    parts: joins ? note.recording!.live!.sessionTokens.length : 0,
  });
}

/** Whether a start adds to the note in Review, and what stops it from starting. */
export function getStart(note: VoiceRecorderState, append: boolean, { maxSeconds, affordableSeconds }: VoiceLimits) {
  const joins = append && note.status === 'stopped' && canJoin(note);
  return { joins, block: getNoteBudget(joins ? note : initialVoiceRecorderState, maxSeconds, affordableSeconds)?.block ?? null };
}

export type VoiceLimits = {
  maxSeconds: number | null;
  affordableSeconds: number | null;
  maxChars?: number;
};

export type PartCap = Pick<VoiceBudget, 'capSeconds' | 'capReason'> & {
  /** Seconds before the cap, only in the last 10 s, so the UI can count down. */
  secondsLeft: number | null;
  /** The note's text (earlier draft plus live words) reached the message limit. */
  isTextFull: boolean;
};

/** Limits of the part being recorded: when it stops on its own, and how close that is. Null when not recording. */
export function getPartCap(note: VoiceRecorderState, { maxSeconds, affordableSeconds, maxChars }: VoiceLimits, { spoken, partSeconds }: { spoken: string; partSeconds: number }): PartCap | null {
  const budget = getNoteBudget(note, maxSeconds, affordableSeconds);
  if (note.status !== 'recording' || !budget)
    return null;
  const left = Math.max(0, Math.ceil(budget.capSeconds - partSeconds));
  return {
    capSeconds: budget.capSeconds,
    capReason: budget.capReason,
    secondsLeft: left <= minStartSeconds ? left : null,
    isTextFull: maxChars !== undefined && joinText(note.isAppending ? note.draft ?? '' : '', spoken).length >= maxChars,
  };
}
