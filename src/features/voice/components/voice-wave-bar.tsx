import * as React from 'react';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';

const timing = { duration: 140 };

export function VoiceWaveBar({ level }: { level: number }) {
  const style = useAnimatedStyle(() => ({ height: withTiming(4 + level * 22, timing) }));
  return <Animated.View className="w-[3px] rounded-full bg-ink-900" style={style} />;
}
