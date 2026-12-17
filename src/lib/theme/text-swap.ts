import { withTiming } from 'react-native-reanimated';
import { durations, easeSmoothOut, swapDistance } from '@/lib/theme/motion';

/** Text that changes in place: rises 4 dp and fades in. Opacity and transform only, so it stays smooth on old phones. */
export function textSwapIn() {
  'worklet';
  return {
    initialValues: { opacity: 0, transform: [{ translateY: swapDistance }] },
    animations: {
      opacity: withTiming(1, { duration: durations.quick }),
      transform: [{ translateY: withTiming(0, { duration: durations.fast, easing: easeSmoothOut }) }],
    },
  };
}

/** The old text leaves faster than the new one arrives. */
export function textSwapOut() {
  'worklet';
  return {
    initialValues: { opacity: 1, transform: [{ translateY: 0 }] },
    animations: {
      opacity: withTiming(0, { duration: durations.micro + 40 }),
      transform: [{ translateY: withTiming(-swapDistance, { duration: durations.quick, easing: easeSmoothOut }) }],
    },
  };
}
