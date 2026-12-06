import type { SharedValue } from 'react-native-reanimated';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { motion } from '@/lib/theme/motion';

type PageDotsProps = {
  index: number;
  count: number;
  hidden: boolean;
  disabled: boolean;
  color: SharedValue<string>;
  reduced: boolean;
  onPress: (k: number) => void;
};

const FADE = { duration: 160 };

function Dot({ current, color, reduced }: { current: boolean; color: SharedValue<string>; reduced: boolean }) {
  const width = useSharedValue(current ? 26 : 8);
  const opacity = useSharedValue(current ? 1 : 0.32);
  React.useEffect(() => {
    width.value = reduced ? (current ? 26 : 8) : withSpring(current ? 26 : 8, motion.indicator);
    opacity.value = reduced ? (current ? 1 : 0.32) : withTiming(current ? 1 : 0.32, FADE);
  }, [current, reduced, opacity, width]);
  const style = useAnimatedStyle(() => ({ width: width.value, opacity: opacity.value, backgroundColor: color.value }));
  return <Animated.View style={[styles.dot, style]} />;
}

/** Page dots. On the last page they fade out and move 10 dp left, so the Google button has the row. */
export function PageDots({ index, count, hidden, disabled, color, reduced, onPress }: PageDotsProps) {
  const { t } = useTranslation();
  const shown = useSharedValue(hidden ? 0 : 1);
  React.useEffect(() => {
    shown.value = reduced ? (hidden ? 0 : 1) : withTiming(hidden ? 0 : 1, FADE);
  }, [hidden, reduced, shown]);
  const row = useAnimatedStyle(() => ({ opacity: shown.value, transform: [{ translateX: (1 - shown.value) * -10 }] }));

  return (
    <Animated.View style={[styles.row, row]} pointerEvents={hidden ? 'none' : 'auto'}>
      {Array.from({ length: count }, (_, k) => (
        <Pressable
          key={k}
          testID={`onboarding-dot-${k + 1}`}
          accessibilityRole="button"
          accessibilityLabel={t('onboarding.page', { n: k + 1, count })}
          accessibilityState={{ selected: k === index, disabled }}
          disabled={disabled}
          onPress={() => onPress(k)}
          style={styles.hit}
        >
          <Dot current={k === index} color={color} reduced={reduced} />
        </Pressable>
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  hit: { paddingVertical: 20, paddingHorizontal: 3 },
  dot: { height: 8, borderRadius: 4 },
});
