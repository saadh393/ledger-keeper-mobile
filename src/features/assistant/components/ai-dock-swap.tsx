import * as React from 'react';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

const entering = FadeIn.duration(200).delay(70);
const exiting = FadeOut.duration(110);

export function AiDockSwap({ children }: { children: React.ReactNode }) {
  return (
    <Animated.View entering={entering} exiting={exiting} className="absolute inset-0 items-center justify-center">
      {children}
    </Animated.View>
  );
}
