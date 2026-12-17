import type { VoiceCaret } from '@/features/voice/utils/get-caret-offset';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { TextInput, useWindowDimensions } from 'react-native';
import Animated, { FadeOut, useReducedMotion, withSpring, withTiming } from 'react-native-reanimated';
import { Text } from '@/components/ui';
import { voiceTextScreenShare } from '@/features/voice/constants/voice-recording-options';
import { getCaretOffset } from '@/features/voice/utils/get-caret-offset';
import { motion } from '@/lib/theme/motion';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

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
  /** The word tapped on the live text. The caret opens there; without it, at the end. */
  caret?: VoiceCaret | null;
};

export function VoiceReview({ draft, onChangeDraft, autoFocus, caret = null }: VoiceReviewProps) {
  const { t } = useTranslation();
  const themeColors = useThemeColors();
  const reducedMotion = useReducedMotion();
  // Same cap as the live text, so the panel keeps its height when it turns editable. Longer text scrolls inside.
  const maxInputHeight = Math.round(useWindowDimensions().height * voiceTextScreenShare);
  // Controlled only for the first frame, to place the caret; after that the user moves it freely.
  const [selection, setSelection] = React.useState(() => {
    if (!autoFocus || draft === null)
      return undefined;
    const offset = getCaretOffset(draft, caret);
    return { start: offset, end: offset };
  });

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
              selection={selection}
              onSelectionChange={() => selection && setSelection(undefined)}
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
