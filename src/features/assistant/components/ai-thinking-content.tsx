import { Sparkles } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { Text } from '@/components/ui';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export function AiThinkingContent() {
  const { t } = useTranslation();
  const themeColors = useThemeColors();
  const reducedMotion = useReducedMotion();
  const turn = useSharedValue(0);

  React.useEffect(() => {
    if (!reducedMotion)
      turn.set(withRepeat(withTiming(1, { duration: 1600, easing: Easing.linear }), -1));
  }, [reducedMotion, turn]);

  const iconStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get() * 360}deg` }] }));

  return (
    <View testID="ai-bar-processing" accessibilityLiveRegion="polite" className="flex-row items-center gap-2">
      <Animated.View style={iconStyle}>
        <Sparkles size={18} strokeWidth={1.75} color={themeColors.link} />
      </Animated.View>
      <Text className="text-row-title font-semibold text-ink-700">{t('assistant.bar.processing')}</Text>
    </View>
  );
}
