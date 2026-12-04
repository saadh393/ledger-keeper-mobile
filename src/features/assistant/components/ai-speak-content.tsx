import { Mic } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import Animated, { FadeInDown, FadeOutUp } from 'react-native-reanimated';
import { Text } from '@/components/ui';
import { useRotatingIndex } from '@/features/assistant/utils/use-rotating-index';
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

export function AiSpeakContent({ label, disabled, onPress, onLongPress, onPressOut }: AiSpeakContentProps) {
  const { t } = useTranslation();
  const themeColors = useThemeColors();
  const index = useRotatingIndex(examples.length, rotateMs);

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
      <Text className="text-row-title font-bold text-on-accent">{t('assistant.bar.speak')}</Text>
      <View className="h-5 min-w-0 flex-1 justify-center overflow-hidden">
        <Animated.View key={index} entering={FadeInDown.duration(260)} exiting={FadeOutUp.duration(200)} className="absolute inset-x-0">
          <Text numberOfLines={1} className="text-meta text-on-accent opacity-75">
            {`“${t(`assistant.sheet.examples.${examples[index]}`)}”`}
          </Text>
        </Animated.View>
      </View>
    </Pressable>
  );
}
