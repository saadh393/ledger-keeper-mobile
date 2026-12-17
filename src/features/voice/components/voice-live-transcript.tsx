import type { GestureResponderEvent } from 'react-native';
import type { LiveStatus } from '@/features/voice/utils/create-live-voice';
import type { VoiceCaret } from '@/features/voice/utils/get-caret-offset';
import type { LiveText } from '@/features/voice/utils/read-soniox-tokens';
import { PencilLine } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeOut, useReducedMotion, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Text } from '@/components/ui';
import { voiceTextScreenShare } from '@/features/voice/constants/voice-recording-options';
import { motion } from '@/lib/theme/motion';
import { springLayout } from '@/lib/theme/spring-layout';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

const fadeHeight = 20;

const wordLayout = springLayout(motion.indicator);

function wordEntering() {
  'worklet';
  return {
    initialValues: { opacity: 0, transform: [{ translateY: 6 }, { scale: 0.96 }] },
    animations: {
      opacity: withTiming(1, { duration: 220 }),
      transform: [{ translateY: withSpring(0, motion.indicator) }, { scale: withSpring(1, motion.indicator) }],
    },
  };
}

function splitWords(text: string) {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/) : [];
}

function wordTone(index: number, earlierCount: number, finalCount: number) {
  if (index < earlierCount)
    return 'text-ink-700';
  return index < finalCount ? 'text-ink-900' : 'text-ink-500';
}

export type VoiceLiveTranscriptProps = {
  text: LiveText;
  status: LiveStatus;
  /** Example phrases for new users. Returning users get a clean, quiet panel. */
  showHint: boolean;
  /** Opens edit. A tap on a word passes where it landed, so the caret starts there. */
  onEdit: (caret?: VoiceCaret | null) => void;
  /** While adding more: the note so far. It stays in place, quieter, and the new words follow it. */
  earlier?: string | null;
};

export function VoiceLiveTranscript({ text, status, showHint, onEdit, earlier = null }: VoiceLiveTranscriptProps) {
  const { t } = useTranslation();
  const themeColors = useThemeColors();
  const reducedMotion = useReducedMotion();
  const [contentHeight, setContentHeight] = React.useState(0);
  // Grows with the words up to a share of the screen, so it fits any phone and font size. Older lines then slide under the fade.
  const maxHeight = Math.round(useWindowDimensions().height * voiceTextScreenShare);
  const earlierWords = splitWords(earlier ?? '');
  const words = [...earlierWords, ...splitWords(`${text.final}${text.interim}`)];
  const earlierCount = earlierWords.length;
  const finalCount = earlierCount + splitWords(text.final).length;
  const isEmpty = words.length === 0;
  // Word widths from layout, kept in a ref: a tap reads them, nothing re-renders.
  const wordWidths = React.useRef<number[]>([]);
  const editAt = (index: number) => (event: GestureResponderEvent) => {
    const width = wordWidths.current[index];
    onEdit({ word: index, ratio: width ? event.nativeEvent.locationX / width : 1 });
  };

  return (
    <Animated.View testID="voice-live-transcript" entering={FadeIn.duration(200)} exiting={FadeOut.duration(140)} className="min-h-[52px] justify-end px-6 pb-3">
      {isEmpty
        ? (status === 'offline' || showHint) && (
            <Animated.View key={status} entering={FadeIn.duration(220)} exiting={FadeOut.duration(120)}>
              <Text testID="voice-live-hint" className="text-center text-body text-ink-500">
                {t(status === 'offline' ? 'voice.offlineHint' : 'voice.hint')}
              </Text>
            </Animated.View>
          )
        : (
            <Pressable
              testID="voice-live-edit"
              accessibilityRole="button"
              accessibilityLabel={t('voice.tapToEdit')}
              accessibilityHint={t('voice.editHint')}
              onPress={() => onEdit(null)}
              className="items-center gap-2"
            >
              <View className="w-full justify-end overflow-hidden" style={{ maxHeight }}>
                <View
                  testID="voice-live-text"
                  accessible
                  accessibilityLabel={words.join(' ')}
                  onLayout={event => setContentHeight(event.nativeEvent.layout.height)}
                  className="flex-row flex-wrap justify-center gap-x-[5px]"
                >
                  {words.map((word, index) => (
                    <Animated.View
                      // Index keys: a word refines in place while Soniox firms it up, it does not re-enter.
                      // eslint-disable-next-line react/no-array-index-key
                      key={index}
                      // Earlier words were already on screen in Review: only the new ones rise in.
                      entering={reducedMotion || index < earlierCount ? undefined : wordEntering}
                      layout={reducedMotion ? undefined : wordLayout}
                      onLayout={(event) => {
                        wordWidths.current[index] = event.nativeEvent.layout.width;
                      }}
                    >
                      <Text onPress={editAt(index)} suppressHighlighting className={`text-body-l ${wordTone(index, earlierCount, finalCount)}`}>{word}</Text>
                    </Animated.View>
                  ))}
                </View>
                {contentHeight > maxHeight
                  ? (
                      <Svg pointerEvents="none" width="100%" height={fadeHeight} style={{ position: 'absolute', top: 0 }}>
                        <Defs>
                          <LinearGradient id="transcript-fade" x1="0" y1="0" x2="0" y2="1">
                            <Stop offset="0" stopColor={themeColors['paper-100']} stopOpacity={1} />
                            <Stop offset="1" stopColor={themeColors['paper-100']} stopOpacity={0} />
                          </LinearGradient>
                        </Defs>
                        <Rect width="100%" height={fadeHeight} fill="url(#transcript-fade)" />
                      </Svg>
                    )
                  : null}
              </View>
              {status === 'offline'
                ? null
                : (
                    <Animated.View entering={FadeIn.duration(240).delay(300)} className="flex-row items-center gap-1 rounded-full bg-surface-container px-2.5 py-1">
                      <PencilLine size={12} strokeWidth={2} color={themeColors['ink-500']} />
                      <Text className="text-meta text-ink-500">{t('voice.tapToEdit')}</Text>
                    </Animated.View>
                  )}
            </Pressable>
          )}
    </Animated.View>
  );
}
