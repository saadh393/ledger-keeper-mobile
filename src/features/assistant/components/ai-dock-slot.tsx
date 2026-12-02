import type { DockFrame } from '@/features/assistant/utils/get-dock-layout';
import * as React from 'react';
import Animated, { useAnimatedStyle, useReducedMotion, withSpring, withTiming } from 'react-native-reanimated';
import { fluidSpring } from '@/lib/theme/motion';

export type AiDockSlotProps = {
  frame: DockFrame;
  color: string;
  borderColor: string;
  children: React.ReactNode;
  testID?: string;
};

const colorTiming = { duration: 240 };

export function AiDockSlot({ frame, color, borderColor, children, testID }: AiDockSlotProps) {
  const reducedMotion = useReducedMotion();
  const { x, y, width, height } = frame;

  const style = useAnimatedStyle(() => {
    const move = (value: number) => (reducedMotion ? value : withSpring(value, fluidSpring));
    const fade = (value: string) => (reducedMotion ? value : withTiming(value, colorTiming));
    return {
      width: move(width),
      height: move(height),
      borderRadius: move(Math.min(width, height) / 2),
      backgroundColor: fade(color),
      borderColor: fade(borderColor),
      transform: [{ translateX: move(x) }, { translateY: move(y) }],
    };
  });

  return (
    <Animated.View testID={testID} className="absolute top-0 left-0 overflow-hidden border" style={style}>
      {children}
    </Animated.View>
  );
}
