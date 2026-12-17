import type { LayoutChangeEvent } from 'react-native';
import { Mic } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { PixelRatio, Pressable, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { Text } from '@/components/ui';
import { useRotatingIndex } from '@/features/assistant/utils/use-rotating-index';
import { textSwapIn, textSwapOut } from '@/lib/theme/text-swap';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type AiSpeakContentProps = {
  label: string;
  disabled: boolean;
  onPress: () => void;
  onLongPress?: () => void;
  onPressOut?: () => void;
};

const examples = ['spent', 'salary', 'lent', 'food'] as const;
const rotateMs = 3200;
/** Below this width (at 100% text size) the example would show only a word or two, so it hides. */
const minExampleWidth = 56;

/**
 * Label first: "Tap to speak" stays on one line at its full size. The example takes what is left
 * and hides when that is too narrow. The label shrinks only when it alone cannot fit (300 dp at 130%).
 */
export function AiSpeakContent({ label, disabled, onPress, onLongPress, onPressOut }: AiSpeakContentProps) {
  const { t } = useTranslation();
  const themeColors = useThemeColors();
  const [exampleWidth, setExampleWidth] = React.useState(0);
  const showExample = exampleWidth >= minExampleWidth * PixelRatio.getFontScale();
  const index = useRotatingIndex(examples.length, rotateMs, showExample);

  const onExampleLayout = (event: LayoutChangeEvent) => setExampleWidth(event.nativeEvent.layout.width);

  return (
    <Pressable
      testID="ai-bar-mic"
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      onLongPress={onLongPress}
      onPressOut={onPressOut}
      className={`size-full flex-row items-center gap-2.5 pr-4 pl-1.5 active:opacity-90 ${disabled ? 'opacity-50' : ''}`}
    >
      <View className="size-9 items-center justify-center rounded-full bg-on-accent">
        <Mic size={18} strokeWidth={2} color={themeColors.accent} />
      </View>
      <Text testID="ai-bar-speak-label" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} className="shrink text-row-title font-bold text-on-accent">
        {t('assistant.bar.speak')}
      </Text>
      <View testID="ai-bar-speak-example" onLayout={onExampleLayout} className="h-5 min-w-0 flex-1 justify-center overflow-hidden">
        {showExample
          ? (
              <Animated.View key={index} entering={textSwapIn} exiting={textSwapOut} className="absolute inset-x-0">
                <Text numberOfLines={1} className="text-meta text-on-accent opacity-75">
                  {`“${t(`assistant.sheet.examples.${examples[index]}`)}”`}
                </Text>
              </Animated.View>
            )
          : null}
      </View>
    </Pressable>
  );
}
