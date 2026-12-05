import type { LayoutChangeEvent, StyleProp, ViewStyle } from 'react-native';
import * as React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { motion } from '@/lib/theme/motion';

export type MorphHeightProps = {
  children: React.ReactNode;
  className?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/**
 * Springs its height to the height of its children on `motion.morph` (card
 * resize, tray open / close, editor swap). The first layout is taken as is, so
 * a card from history does not animate. Children are measured in an absolute
 * layer, so the spring never makes them reflow. Clips while it moves.
 */
export function MorphHeight({ children, className, style, testID }: MorphHeightProps) {
  const reducedMotion = useReducedMotion();
  const height = useSharedValue(0);
  const [measured, setMeasured] = React.useState(false);
  const animated = useAnimatedStyle(() => ({ height: height.get() }));

  const onLayout = (event: LayoutChangeEvent) => {
    const next = event.nativeEvent.layout.height;
    if (!measured) {
      height.set(next);
      setMeasured(true);
      return;
    }
    height.set(reducedMotion ? next : withSpring(next, motion.morph));
  };

  return (
    <Animated.View testID={testID} className={className} style={[style, measured ? [styles.clip, animated] : undefined]}>
      <View onLayout={onLayout} style={measured ? styles.measure : undefined}>{children}</View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
  measure: { position: 'absolute', top: 0, left: 0, right: 0 },
});
