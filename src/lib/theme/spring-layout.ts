import type { LayoutAnimationsValues, WithSpringConfig } from 'react-native-reanimated';
import { withSpring } from 'react-native-reanimated';

/** Layout transition that moves and resizes with a motion-token spring. */
export function springLayout(config: WithSpringConfig) {
  return (values: LayoutAnimationsValues) => {
    'worklet';
    return {
      initialValues: {
        originX: values.currentOriginX,
        originY: values.currentOriginY,
        width: values.currentWidth,
        height: values.currentHeight,
      },
      animations: {
        originX: withSpring(values.targetOriginX, config),
        originY: withSpring(values.targetOriginY, config),
        width: withSpring(values.targetWidth, config),
        height: withSpring(values.targetHeight, config),
      },
    };
  };
}
