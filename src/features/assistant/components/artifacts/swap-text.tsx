import type { StyleProp, TextStyle, ViewStyle } from 'react-native';
import * as React from 'react';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Text } from '@/components/ui';
import { artifactMotion } from '@/features/assistant/components/artifacts/artifact-motion';
import { motion } from '@/lib/theme/motion';

export type SwapTextProps = {
  text: string;
  /** The user is typing this value: set it without motion. */
  live?: boolean;
  /** The new text comes from above instead of below (a value going up, Undo). */
  down?: boolean;
  className?: string;
  style?: StyleProp<TextStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  numberOfLines?: number;
  testID?: string;
};

const outMs = artifactMotion.stateMs;
const inFadeMs = 200;
const rise = artifactMotion.swapRise;

/**
 * Text that changes in place: the old text leaves 4 dp up with a fade
 * (120 ms), then the new one rises 4 dp on the indicator spring. One Text at
 * a time, so the row never holds both widths. Interruptible: a newer value
 * replaces the pending one. First render and `live` changes do not animate.
 */
export function SwapText({ text, live = false, down = false, className, style, containerStyle, numberOfLines, testID }: SwapTextProps) {
  const reducedMotion = useReducedMotion();
  const [shown, setShown] = React.useState(text);
  const latest = React.useRef(text);
  const opacity = useSharedValue(1);
  const y = useSharedValue(0);
  const animated = useAnimatedStyle(() => ({ opacity: opacity.get(), transform: [{ translateY: y.get() }] }));

  React.useEffect(() => {
    latest.current = text;
  });

  React.useEffect(() => {
    if (text === shown) {
      // A newer value went back to the shown one mid-swap: bring it back in.
      if (opacity.get() < 1) {
        opacity.set(withTiming(1, { duration: inFadeMs }));
        y.set(withSpring(0, motion.indicator));
      }
      return;
    }
    if (live || reducedMotion) {
      opacity.set(1);
      y.set(0);
      setShown(text);
      return;
    }
    const direction = down ? -1 : 1;
    const enter = () => {
      setShown(latest.current);
      y.set(rise * direction);
      y.set(withSpring(0, motion.indicator));
      opacity.set(withTiming(1, { duration: inFadeMs, easing: Easing.out(Easing.quad) }));
    };
    y.set(withTiming(-rise * direction, { duration: outMs, easing: Easing.in(Easing.quad) }));
    opacity.set(withTiming(0, { duration: outMs, easing: Easing.in(Easing.quad) }, (finished) => {
      if (finished)
        scheduleOnRN(enter);
    }));
  }, [text, shown, live, down, reducedMotion, opacity, y]);

  return (
    <Animated.View style={[animated, containerStyle]}>
      <Text testID={testID} className={className} style={style} numberOfLines={numberOfLines}>{shown}</Text>
    </Animated.View>
  );
}
