import type { ReceiptCaptureError } from '@/features/receipts/types';
import type { VoiceRecorderError } from '@/features/voice/utils/voice-recorder-reducer';
import * as React from 'react';
import { View } from 'react-native';
import Animated, { FadeIn, FadeOut, useReducedMotion, withSpring, withTiming } from 'react-native-reanimated';
import { AiBarCounter } from '@/features/assistant/components/ai-bar-counter';
import { AiBarHint } from '@/features/assistant/components/ai-bar-hint';
import { ReceiptNotice } from '@/features/receipts/components/receipt-notice';
import { VoiceNotice } from '@/features/voice/components/voice-notice';
import { motion } from '@/lib/theme/motion';

type Notices = {
  voiceNotice: VoiceRecorderError | null;
  receiptNotice: ReceiptCaptureError | 'unavailable' | null;
};

/** Steady states ("voice is off", "receipts are off") live under the row. They do not appear on a tap, so they never move the row. */
const isSteady = ({ voiceNotice, receiptNotice }: Notices) => voiceNotice === 'voice-unavailable' || (!voiceNotice && receiptNotice === 'unavailable');

function noticeFor({ voiceNotice, receiptNotice }: Notices) {
  return voiceNotice ? <VoiceNotice reason={voiceNotice} /> : receiptNotice ? <ReceiptNotice reason={receiptNotice} /> : null;
}

export type AiBarNoticeProps = Notices & {
  chatCredits?: number | null;
  count: number;
  max?: number;
  showCounter: boolean;
  isOverLimit: boolean;
};

/** The line under the dock row: chat-off hint, steady voice/receipt state, and the character counter. */
export function AiBarNotice({ chatCredits, voiceNotice, receiptNotice, count, max, showCounter, isOverLimit }: AiBarNoticeProps) {
  const notice = chatCredits === null
    ? <AiBarHint chatCredits={chatCredits} />
    : isSteady({ voiceNotice, receiptNotice }) ? noticeFor({ voiceNotice, receiptNotice }) : null;

  if (!notice && !showCounter)
    return null;

  return (
    <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(150)} className="mt-1.5 flex-row items-center px-2">
      {notice ?? <View className="flex-1" />}
      {showCounter && max ? <AiBarCounter count={count} max={max} isOverLimit={isOverLimit} /> : null}
    </Animated.View>
  );
}

/** Rises 8 dp on the morph spring with a slight scale; leaves faster than it came. */
function pillEntering() {
  'worklet';
  return {
    initialValues: { opacity: 0, transform: [{ translateY: 8 }, { scale: 0.97 }] },
    animations: {
      opacity: withTiming(1, { duration: 180 }),
      transform: [{ translateY: withSpring(0, motion.morph) }, { scale: withSpring(1, motion.morph) }],
    },
  };
}

function pillExiting() {
  'worklet';
  return {
    initialValues: { opacity: 1, transform: [{ translateY: 0 }] },
    animations: {
      opacity: withTiming(0, { duration: 140 }),
      transform: [{ translateY: withSpring(4, motion.settle) }],
    },
  };
}

const noticeMs = 5000;

export type AiDockNoticeProps = Notices & {
  /** Distance from the bottom of the AI bar. Set it to float the pill above the bar; leave it out to place the pill in the flow (inside the voice panel). */
  bottom?: number;
};

/**
 * A notice that follows a tap ("Not enough credits for voice", "No speech detected").
 * It floats above the dock row instead of under it, so the mic never moves under the user's finger.
 */
export function AiDockNotice({ bottom, ...notices }: AiDockNoticeProps) {
  const reducedMotion = useReducedMotion();
  const key = notices.voiceNotice ?? notices.receiptNotice;
  const [hiddenKey, setHiddenKey] = React.useState<string | null>(null);
  // A cleared notice resets the timer, so the same notice after a new try shows again.
  if (!key && hiddenKey)
    setHiddenKey(null);

  // It floats over the ledger, so it leaves on its own.
  React.useEffect(() => {
    if (!key)
      return;
    const timer = setTimeout(() => setHiddenKey(key), noticeMs);
    return () => clearTimeout(timer);
  }, [key]);

  if (isSteady(notices) || hiddenKey === key)
    return null;
  const notice = noticeFor(notices);
  if (!notice)
    return null;

  return (
    <Animated.View
      testID="ai-dock-notice"
      entering={reducedMotion ? FadeIn.duration(150) : pillEntering}
      exiting={reducedMotion ? FadeOut.duration(120) : pillExiting}
      accessibilityLiveRegion="polite"
      className={`min-h-11 flex-row items-center rounded-2xl border border-border bg-surface-container px-4 py-1 ${bottom === undefined ? 'mb-2' : 'absolute inset-x-4'}`}
      style={bottom === undefined ? undefined : { bottom, elevation: 4 }}
    >
      {notice}
    </Animated.View>
  );
}
