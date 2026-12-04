import * as React from 'react';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { motion } from '@/lib/theme/motion';

const minHeight = 4;
const range = 22;

export function VoiceWaveBar({ level, color }: { level: number; color: string }) {
  const style = useAnimatedStyle(() => ({ height: withSpring(minHeight + level * range, motion.indicator) }));
  return <Animated.View className="w-[3px] rounded-full" style={[{ backgroundColor: color }, style]} />;
}
