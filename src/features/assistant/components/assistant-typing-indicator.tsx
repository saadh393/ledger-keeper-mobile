import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

const pulse = { '0%': { opacity: 0.3 }, '40%': { opacity: 1 }, '80%': { opacity: 0.3 }, '100%': { opacity: 0.3 } };
const dots = [0, 160, 320];

export function AssistantTypingIndicator() {
  const { t } = useTranslation();
  const reducedMotion = useReducedMotion();

  return (
    <View testID="assistant-typing" accessible accessibilityLabel={t('assistant.send.typing')} className="flex-row gap-1.5 px-4 py-3">
      {dots.map(delay => (
        <Animated.View
          key={delay}
          className="size-2 rounded-full bg-ink-500"
          style={reducedMotion
            ? { opacity: 0.6 }
            : { animationName: pulse, animationDuration: 1200, animationDelay: delay, animationIterationCount: 'infinite', animationTimingFunction: 'ease-in-out' }}
        />
      ))}
    </View>
  );
}
