import type { TextStyle } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { fontFamily } from '@/lib/theme/font-family';
import { motion } from '@/lib/theme/motion';

type SwapTextProps = {
  text: string;
  /** Forward = the old text leaves up, the new one comes from below. */
  forward: boolean;
  color: SharedValue<string>;
  style: TextStyle & { fontWeight: '400' | '700' };
  delay?: number;
  reduced: boolean;
  testID?: string;
  header?: boolean;
};

const OUT = { duration: 120, easing: Easing.in(Easing.ease) };
const IN_FADE = { duration: 200, easing: Easing.out(Easing.ease) };

/** Headline or sub that swaps its text: out 120 ms ease-in, in on motion.indicator (_ui/onboarding.md §7). */
export function SwapText({ text, forward, color, style, delay = 0, reduced, testID, header }: SwapTextProps) {
  const { i18n } = useTranslation();
  const [shown, setShown] = React.useState(text);
  const shownRef = React.useRef(text);
  const opacity = useSharedValue(1);
  const y = useSharedValue(0);
  const dir = forward ? 1 : -1;

  const swapIn = React.useCallback((next: string) => {
    shownRef.current = next;
    setShown(next);
    y.set(4 * dir);
    y.set(withSpring(0, motion.indicator));
    opacity.set(withTiming(1, IN_FADE));
  }, [dir, opacity, y]);

  React.useEffect(() => {
    if (reduced) {
      shownRef.current = text;
      setShown(text);
      opacity.set(1);
      y.set(0);
      return;
    }
    if (text === shownRef.current) {
      // Came back before the old text left: settle in place.
      opacity.set(withTiming(1, IN_FADE));
      y.set(withSpring(0, motion.indicator));
      return;
    }
    y.set(withDelay(delay, withTiming(-4 * dir, OUT)));
    opacity.set(withDelay(delay, withTiming(0, OUT, (finished) => {
      if (finished)
        scheduleOnRN(swapIn, text);
    })));
  }, [text, reduced, delay, dir, swapIn, opacity, y]);

  const animated = useAnimatedStyle(() => ({
    color: color.value,
    opacity: opacity.value,
    transform: [{ translateY: y.value }],
  }));

  const { fontWeight, ...rest } = style;
  return (
    <Animated.Text
      testID={testID}
      accessibilityRole={header ? 'header' : undefined}
      style={[rest, { fontFamily: fontFamily(fontWeight, i18n.language) }, animated]}
    >
      {shown}
    </Animated.Text>
  );
}
