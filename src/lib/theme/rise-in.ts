import { withTiming } from 'react-native-reanimated';
import { messageMs, standardEasing } from '@/lib/theme/motion';

export function riseIn(offset: number) {
  return () => {
    'worklet';
    const timing = { duration: messageMs, easing: standardEasing };
    return {
      initialValues: { opacity: 0, transform: [{ translateY: offset }] },
      animations: { opacity: withTiming(1, timing), transform: [{ translateY: withTiming(0, timing) }] },
    };
  };
}
