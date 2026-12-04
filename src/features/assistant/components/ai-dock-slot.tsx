import type { GestureType } from 'react-native-gesture-handler';
import type { DockFrame } from '@/features/assistant/utils/get-dock-layout';
import * as React from 'react';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useReducedMotion, withSpring, withTiming } from 'react-native-reanimated';
import { motion } from '@/lib/theme/motion';

export type AiDockSlotProps = {
  frame: DockFrame;
  color: string;
  borderColor: string;
  children: React.ReactNode;
  /** Lives on the slot, so it keeps tracking the finger while the content inside is swapped. */
  gesture?: GestureType;
  testID?: string;
};

const colorTiming = { duration: 240 };

export function AiDockSlot({ frame, color, borderColor, children, gesture, testID }: AiDockSlotProps) {
  const reducedMotion = useReducedMotion();
  const { x, y, width, height, radius } = frame;

  const style = useAnimatedStyle(() => {
    const move = (value: number) => (reducedMotion ? value : withSpring(value, motion.morph));
    const fade = (value: string) => (reducedMotion ? value : withTiming(value, colorTiming));
    return {
      width: move(width),
      height: move(height),
      borderRadius: move(radius),
      backgroundColor: fade(color),
      borderColor: fade(borderColor),
      transform: [{ translateX: move(x) }, { translateY: move(y) }],
    };
  });

  const slot = (
    <Animated.View testID={testID} className="absolute top-0 left-0 overflow-hidden border" style={style}>
      {children}
    </Animated.View>
  );
  return gesture ? <GestureDetector gesture={gesture}>{slot}</GestureDetector> : slot;
}
