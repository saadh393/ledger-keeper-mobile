import type { ReceiptCaptureError } from '@/features/receipts/types';
import type { VoiceRecorderError } from '@/features/voice/utils/voice-recorder-reducer';
import * as React from 'react';
import { View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { AiBarCounter } from '@/features/assistant/components/ai-bar-counter';
import { AiBarHint } from '@/features/assistant/components/ai-bar-hint';
import { ReceiptNotice } from '@/features/receipts/components/receipt-notice';
import { VoiceNotice } from '@/features/voice/components/voice-notice';

export type AiBarNoticeProps = {
  chatCredits?: number | null;
  voiceNotice: VoiceRecorderError | null;
  receiptNotice: ReceiptCaptureError | 'unavailable' | null;
  count: number;
  max?: number;
  showCounter: boolean;
  isOverLimit: boolean;
};

export function AiBarNotice({ chatCredits, voiceNotice, receiptNotice, count, max, showCounter, isOverLimit }: AiBarNoticeProps) {
  const notice = chatCredits === null
    ? <AiBarHint chatCredits={chatCredits} />
    : voiceNotice
      ? <VoiceNotice reason={voiceNotice} />
      : receiptNotice
        ? <ReceiptNotice reason={receiptNotice} />
        : null;

  if (!notice && !showCounter)
    return null;

  return (
    <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(150)} className="mt-1.5 flex-row items-center px-2">
      {notice ?? <View className="flex-1" />}
      {showCounter && max ? <AiBarCounter count={count} max={max} isOverLimit={isOverLimit} /> : null}
    </Animated.View>
  );
}
