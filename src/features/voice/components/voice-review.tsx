import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { TextInput } from 'react-native';
import Animated, { FadeOut, useReducedMotion, withSpring, withTiming } from 'react-native-reanimated';
import { Text } from '@/components/ui';
import { motion } from '@/lib/theme/motion';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

const maxInputHeight = 136;

function cardEntering() {
  'worklet';
  return {
    initialValues: { opacity: 0, transform: [{ translateY: 8 }, { scale: 0.98 }] },
    animations: {
      opacity: withTiming(1, { duration: 200 }),
      transform: [{ translateY: withSpring(0, motion.morph) }, { scale: withSpring(1, motion.morph) }],
    },
  };
}

export type VoiceReviewProps = {
  /** Null when live text was off. Then only the audio goes, and the server transcribes it. */
  draft: string | null;
  onChangeDraft: (text: string) => void;
  autoFocus: boolean;
};

export function VoiceReview({ draft, onChangeDraft, autoFocus }: VoiceReviewProps) {
  const { t } = useTranslation();
  const themeColors = useThemeColors();
  const reducedMotion = useReducedMotion();

  return (
    <Animated.View testID="voice-review" entering={reducedMotion ? undefined : cardEntering} exiting={FadeOut.duration(140)} className="pb-3">
      {draft === null
        ? <Text testID="voice-review-offline" className="text-center text-body text-ink-500">{t('voice.reviewOffline')}</Text>
        : (
            <TextInput
              testID="voice-review-input"
              value={draft}
              onChangeText={onChangeDraft}
              autoFocus={autoFocus}
              multiline
              placeholder={t('voice.reviewPlaceholder')}
              placeholderTextColor={themeColors['ink-500']}
              cursorColor={themeColors.accent}
              selectionColor={themeColors.accent}
              accessibilityLabel={t('voice.reviewLabel')}
              className="px-6 py-1 text-center text-body-l text-ink-900"
              style={{ maxHeight: maxInputHeight }}
            />
          )}
    </Animated.View>
  );
}
