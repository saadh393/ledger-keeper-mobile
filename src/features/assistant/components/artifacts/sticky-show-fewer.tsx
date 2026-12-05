import type { View } from 'react-native';
import type { AnimatedRef } from 'react-native-reanimated';
import { ChevronUp } from 'lucide-react-native';
import * as React from 'react';
import { Pressable } from 'react-native';
import Animated, { FadeOut, measure, useAnimatedStyle, useFrameCallback, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { Text } from '@/components/ui';
import { ArtifactScrollContext, EDGE_GAP, SHOW_FEWER_SPACE } from '@/features/assistant/hooks/use-artifact-scroll';
import { motion, standardEasing } from '@/lib/theme/motion';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export type StickyShowFewerProps = {
  listRef: AnimatedRef<View>;
  label: string;
  count: string;
  onPress: () => void;
  testID: string;
};

/** The pill rises in like a toast: 8 dp, scale 0.97, morph spring. Never from scale 0. */
function pillEnter() {
  'worklet';
  return {
    initialValues: { opacity: 0, transform: [{ translateY: 8 }, { scale: 0.97 }] },
    animations: {
      opacity: withTiming(1, { duration: 200, easing: standardEasing }),
      transform: [{ translateY: withSpring(0, motion.morph) }, { scale: withSpring(1, motion.morph) }],
    },
  };
}

/**
 * "Show fewer" for an expanded list. It rests under the last row and, while
 * the list runs past the bottom of the screen, floats at the bottom edge of the
 * visible area (like CSS `position: sticky`). The parent reserves
 * SHOW_FEWER_SPACE at the end of the list and renders this as the last child.
 */
export function StickyShowFewer({ listRef, label, count, onPress, testID }: StickyShowFewerProps) {
  const scroll = React.use(ArtifactScrollContext);
  const colors = useThemeColors();
  const reducedMotion = useReducedMotion();
  const lift = useSharedValue(0);
  const pressed = useSharedValue(1);

  // Measures on the UI thread every frame while the pill is mounted, so it
  // follows scrolling, the keyboard and rows that open or close.
  useFrameCallback(() => {
    if (!scroll)
      return;
    const list = measure(listRef);
    const view = measure(scroll.ref);
    if (!list || !view)
      return;
    const toEdge = view.pageY + view.height - EDGE_GAP - (list.pageY + list.height);
    const next = Math.max(Math.min(0, toEdge), SHOW_FEWER_SPACE - list.height);
    if (next !== lift.get())
      lift.set(next);
  }, Boolean(scroll));

  const liftStyle = useAnimatedStyle(() => ({ transform: [{ translateY: lift.get() }] }));
  const pressStyle = useAnimatedStyle(() => ({ transform: [{ scale: pressed.get() }] }));
  const press = (to: number) => pressed.set(reducedMotion ? 1 : withSpring(to, motion.press));

  // Three layers so each transform has one owner: scroll lift, entrance, press.
  return (
    <Animated.View
      exiting={FadeOut.duration(120).easing(standardEasing)}
      pointerEvents="box-none"
      className="absolute inset-x-0 bottom-0 items-center"
      style={[{ height: SHOW_FEWER_SPACE, paddingTop: 8 }, liftStyle]}
    >
      <Animated.View entering={reducedMotion ? undefined : pillEnter}>
        <AnimatedPressable
          testID={testID}
          accessibilityRole="button"
          accessibilityLabel={`${label}, ${count}`}
          onPress={onPress}
          onPressIn={() => press(0.97)}
          onPressOut={() => press(1)}
          className="min-h-10 flex-row items-center gap-1.5 rounded-full bg-ink-900 pr-4 pl-3"
          style={[{ elevation: 6 }, pressStyle]}
        >
          <ChevronUp size={16} strokeWidth={2} color={colors['paper-100']} />
          <Text className="text-label font-semibold text-paper-100">{label}</Text>
          <Text className="text-label text-paper-100 tabular-nums opacity-70">{`· ${count}`}</Text>
        </AnimatedPressable>
      </Animated.View>
    </Animated.View>
  );
}
