import type { ViewProps } from 'react-native';
import * as React from 'react';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import Animated, { useAnimatedReaction, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { durations, easeSmoothOut } from '@/lib/theme/motion';

type SmoothKeyboardStickyViewProps = ViewProps & {
  /** Extra lift while the keyboard is open (the keyboard already covers the nav bar). */
  openedOffset?: number;
};

const glide = { duration: durations.fast, easing: easeSmoothOut };

/**
 * Sticks to the top of the keyboard like KeyboardStickyView. When the keyboard opens or closes it
 * follows the keyboard frame by frame. When the keyboard is already open and only changes height
 * (a blank switches between the number pad and the letters), Android resizes it in one jump; here the
 * dock glides to the new height instead of snapping. UI thread only.
 */
export function SmoothKeyboardStickyView({ openedOffset = 0, style, children, ...props }: SmoothKeyboardStickyViewProps) {
  const { height, progress } = useReanimatedKeyboardAnimation();
  const translateY = useSharedValue(0);

  useAnimatedReaction(
    () => ({ height: height.value, progress: progress.value }),
    (now, before) => {
      const target = now.height + now.progress * openedOffset;
      const stayedOpen = before !== null && before.progress > 0.99 && now.progress > 0.99;
      translateY.value = stayedOpen && before.height !== now.height ? withTiming(target, glide) : target;
    },
    [openedOffset],
  );
  const stickStyle = useAnimatedStyle(() => ({ transform: [{ translateY: translateY.value }] }));

  return (
    <Animated.View style={[stickStyle, style]} {...props}>
      {children}
    </Animated.View>
  );
}
