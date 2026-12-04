import type { LucideIcon } from 'lucide-react-native';
import type { VoicePhase } from '@/features/voice/components/voice-live-status';
import type { VoiceStopReason } from '@/features/voice/utils/voice-recorder-reducer';
import { Clock, Type, Wallet } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut, FadeOutDown } from 'react-native-reanimated';
import { Text } from '@/components/ui';
import { VoiceLiveStatus } from '@/features/voice/components/voice-live-status';
import { formatNumber } from '@/lib/format/number';
import { resolveLanguage } from '@/lib/i18n/resolve-language';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

const stopMessages: Record<VoiceStopReason, { icon: LucideIcon; key: string }> = {
  'time-limit': { icon: Clock, key: 'voice.limitReached' },
  'credit-limit': { icon: Wallet, key: 'voice.creditLimit' },
  'text-limit': { icon: Type, key: 'voice.textLimit' },
};

export type VoiceRecordingBarProps = {
  /** Why the mic stopped on its own. Shown in Review. */
  stopReason: VoiceStopReason | null;
  credits: number | null;
  /** Seconds the balance still pays for, in the last 10 s before a credit cap. Null otherwise. */
  creditSecondsLeft: number | null;
  phase: VoicePhase;
  onGetCredits: () => void;
};

/** Status and cost. No running clock: the liquid in the orb shows the time that matters. */
export function VoiceRecordingBar({ stopReason, credits, creditSecondsLeft, phase, onGetCredits }: VoiceRecordingBarProps) {
  const { t, i18n } = useTranslation();
  const themeColors = useThemeColors();
  const locale = resolveLanguage(i18n.language);
  const stop = stopReason ? stopMessages[stopReason] : null;

  return (
    <Animated.View
      testID="voice-recording-bar"
      entering={FadeInDown.duration(260)}
      exiting={FadeOutDown.duration(160)}
      accessibilityLiveRegion="polite"
      className="items-center gap-2 pb-4"
    >
      {stop
        ? (
            // Neutral ink on purpose: hitting a limit is not an error, and the note can still go.
            <Animated.View key={stopReason} testID="voice-limit" entering={FadeIn.duration(180)} exiting={FadeOut.duration(100)} className="flex-row flex-wrap items-center justify-center gap-x-1.5 px-4">
              <stop.icon size={14} strokeWidth={1.75} color={themeColors['ink-700']} />
              <Text className="shrink text-center text-label text-ink-700">{t(stop.key)}</Text>
              {stopReason === 'credit-limit'
                ? (
                    <Pressable testID="voice-get-credits" accessibilityRole="link" onPress={onGetCredits} hitSlop={14} className="active:opacity-60">
                      <Text className="text-label font-semibold text-link">{t('credits.outOfCredits.cta')}</Text>
                    </Pressable>
                  )
                : null}
            </Animated.View>
          )
        : null}
      <View className="flex-row flex-wrap items-center justify-center gap-2">
        <VoiceLiveStatus phase={phase} />
        {creditSecondsLeft !== null
          ? (
              <Animated.View entering={FadeIn.duration(200)}>
                <Text testID="voice-credit-countdown" className="text-label text-ink-500 tabular-nums">
                  {t('voice.creditSecondsLeft', { seconds: formatNumber(creditSecondsLeft, locale) })}
                </Text>
              </Animated.View>
            )
          : credits === null ? null : <Text testID="voice-credits" className="text-label text-ink-500">{t('voice.credits', { credits: formatNumber(credits, locale) })}</Text>}
      </View>
    </Animated.View>
  );
}
