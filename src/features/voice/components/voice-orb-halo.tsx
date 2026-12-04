import type { DockFrame } from '@/features/assistant/utils/get-dock-layout';
import * as React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeOut, useAnimatedProps, useAnimatedStyle, useDerivedValue, useReducedMotion, useSharedValue, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { motion } from '@/lib/theme/motion';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** Room around the orb for the rings to grow into. */
const pad = 22;
const arcGap = 5;
const arcWidth = 2.5;
const pingMs = 1800;

export type VoiceOrbHaloProps = {
  frame: DockFrame;
  level: number;
  /** 0 → 1 while the end-of-speech timer runs. */
  silence: number;
  color: string;
};

export function VoiceOrbHalo({ frame, level, silence, color }: VoiceOrbHaloProps) {
  const reducedMotion = useReducedMotion();
  const ping = useSharedValue(0);
  const size = frame.width + pad * 2;
  const radius = frame.width / 2 + arcGap;
  const circumference = 2 * Math.PI * radius;

  React.useEffect(() => {
    if (!reducedMotion)
      ping.set(withRepeat(withTiming(1, { duration: pingMs, easing: Easing.out(Easing.quad) }), -1, false));
  }, [reducedMotion, ping]);

  const voiceStyle = useAnimatedStyle(() => ({
    opacity: reducedMotion ? 0.16 : withSpring(0.12 + level * 0.22, motion.indicator),
    transform: [{ scale: reducedMotion ? 1 : withSpring(1 + level * 0.32, motion.indicator) }],
  }));

  // The ping fades as speech gets loud, so the halo never looks busy.
  const pingStyle = useAnimatedStyle(() => ({
    opacity: (1 - ping.get()) * 0.28 * (1 - Math.min(level * 1.5, 1)),
    transform: [{ scale: 1 + ping.get() * 0.5 }],
  }));

  const arc = useDerivedValue(() => (reducedMotion ? silence : withTiming(silence, { duration: 120 })));
  const arcProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - arc.get()),
    strokeOpacity: arc.get() > 0.01 ? 1 : 0,
  }));

  const ring = { position: 'absolute', left: pad, top: pad, width: frame.width, height: frame.height, borderRadius: frame.width / 2, backgroundColor: color } as const;

  return (
    <Animated.View
      testID="voice-orb-halo"
      pointerEvents="none"
      entering={FadeIn.duration(320)}
      exiting={FadeOut.duration(160)}
      className="absolute items-center justify-center"
      style={{ left: frame.x - pad, top: frame.y - pad, width: size, height: size }}
    >
      {reducedMotion ? null : <Animated.View style={[ring, pingStyle]} />}
      <Animated.View style={[ring, voiceStyle]} />
      <View style={StyleSheet.absoluteFill}>
        <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
          <AnimatedCircle
            testID="voice-silence-arc"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth={arcWidth}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={`${circumference} ${circumference}`}
            animatedProps={arcProps}
          />
        </Svg>
      </View>
    </Animated.View>
  );
}
