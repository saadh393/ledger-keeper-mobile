import type { VoicePhase } from '@/features/voice/components/voice-live-status';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { Text } from '@/components/ui';
import { VoiceLiveStatus } from '@/features/voice/components/voice-live-status';
import { formatVoiceDuration } from '@/features/voice/utils/format-voice-duration';
import { formatNumber } from '@/lib/format/number';
import { resolveLanguage } from '@/lib/i18n/resolve-language';

export type VoiceRecordingBarProps = {
  elapsedSeconds: number;
  maxSeconds: number | null;
  hitLimit: boolean;
  credits: number | null;
  phase: VoicePhase;
};

export function VoiceRecordingBar({ elapsedSeconds, maxSeconds, hitLimit, credits, phase }: VoiceRecordingBarProps) {
  const { t, i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const elapsed = formatVoiceDuration(elapsedSeconds, locale);
  // While listening, show the limit. Once stopped, only the length matters.
  const timer = maxSeconds === null || phase === 'review' || phase === 'finishing'
    ? elapsed
    : t('voice.timer', { elapsed, max: formatVoiceDuration(maxSeconds, locale) });

  return (
    <Animated.View
      testID="voice-recording-bar"
      entering={FadeInDown.duration(260)}
      exiting={FadeOutDown.duration(160)}
      accessibilityLiveRegion="polite"
      className="flex-row items-center justify-center gap-2 pb-4"
    >
      <VoiceLiveStatus phase={phase} />
      <Text testID="voice-timer" className="text-label font-semibold text-ink-900" style={{ fontVariant: ['tabular-nums'] }}>
        {hitLimit ? t('voice.limitReached') : timer}
      </Text>
      {credits === null ? null : <Text className="text-label text-ink-500">·</Text>}
      {credits === null ? null : <Text testID="voice-credits" className="text-label text-ink-500">{t('voice.credits', { credits: formatNumber(credits, locale) })}</Text>}
    </Animated.View>
  );
}
