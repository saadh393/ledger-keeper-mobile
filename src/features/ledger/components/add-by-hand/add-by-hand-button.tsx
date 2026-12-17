import { Plus } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable } from 'react-native';
import Animated, { FadeOut, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { durations, motion } from '@/lib/theme/motion';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Badge-style pop for the + button: a short scale-up on the pop spring; opacity and transform only. */
function popIn() {
  'worklet';
  return {
    initialValues: { opacity: 0, transform: [{ scale: 0.8 }] },
    animations: { opacity: withSpring(1, motion.indicator), transform: [{ scale: withSpring(1, motion.pop) }] },
  };
}

/** The + over the dock that opens Add by hand. Hidden while the dock is typing or recording. */
export function AddByHandButton({ bottom, onPress }: { bottom: number; onPress: () => void }) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const pressStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  const press = (to: number) => !reducedMotion && scale.set(withSpring(to, motion.press));

  return (
    <Animated.View entering={reducedMotion ? undefined : popIn} exiting={FadeOut.duration(durations.quick)} className="absolute right-4" style={{ bottom }}>
      <AnimatedPressable
        testID="add-by-hand-button"
        accessibilityRole="button"
        accessibilityLabel={t('ledger.byHand.open')}
        onPress={onPress}
        onPressIn={() => press(0.97)}
        onPressOut={() => press(1)}
        className="size-14 items-center justify-center rounded-[18px] bg-selected"
        style={[pressStyle, { elevation: 4 }]}
      >
        <Plus size={24} strokeWidth={2.25} color={colors['on-selected']} />
      </AnimatedPressable>
    </Animated.View>
  );
}
