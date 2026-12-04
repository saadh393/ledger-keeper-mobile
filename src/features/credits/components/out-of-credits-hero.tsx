import { Mic } from 'lucide-react-native';
import * as React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { useUniwind } from 'uniwind';
import { motion } from '@/lib/theme/motion';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

const orbSize = 104;
const glowSize = 300;
const pingMs = 2400;
const turnMs = 24000;

/** The same colours as the dock's voice glow, so the paywall reads as the feature, not a bill. */
const blobs = [
  { id: 'blue', color: '#4285f4', cx: 36, cy: 42, r: 34 },
  { id: 'green', color: '#34a853', cx: 64, cy: 34, r: 28 },
  { id: 'yellow', color: '#fbbc04', cx: 66, cy: 64, r: 26 },
  { id: 'red', color: '#ea4335', cx: 40, cy: 66, r: 26 },
  { id: 'purple', color: '#a142f4', cx: 50, cy: 50, r: 30 },
];

/** Mic orb on a slowly turning bloom of brand colour, with one quiet ring that keeps calling out. */
export function OutOfCreditsHero() {
  const themeColors = useThemeColors();
  const { theme } = useUniwind();
  const reducedMotion = useReducedMotion();
  const bloom = useSharedValue(reducedMotion ? 1 : 0);
  const turn = useSharedValue(0);
  const ping = useSharedValue(0);
  const strength = theme === 'dark' ? 0.5 : 0.34;

  React.useEffect(() => {
    if (reducedMotion)
      return;
    bloom.set(withSpring(1, motion.morph));
    turn.set(withRepeat(withTiming(1, { duration: turnMs, easing: Easing.linear }), -1, false));
    // The ring waits for the entrance to settle, so the first seconds stay calm.
    ping.set(withDelay(900, withRepeat(withTiming(1, { duration: pingMs, easing: Easing.out(Easing.quad) }), -1, false)));
  }, [reducedMotion, bloom, turn, ping]);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: bloom.get(),
    transform: [{ scale: 0.7 + bloom.get() * 0.3 }, { rotate: `${turn.get() * 360}deg` }],
  }));
  const orbStyle = useAnimatedStyle(() => ({
    opacity: Math.min(bloom.get() * 2, 1),
    transform: [{ scale: 0.6 + bloom.get() * 0.4 }],
  }));
  const ringStyle = useAnimatedStyle(() => ({
    opacity: (1 - ping.get()) * 0.3,
    transform: [{ scale: 1 + ping.get() * 0.6 }],
  }));

  const disc = { width: orbSize, height: orbSize, borderRadius: orbSize / 2, backgroundColor: themeColors.accent } as const;

  return (
    <View testID="out-of-credits-hero" importantForAccessibility="no-hide-descendants" className="items-center justify-center" style={{ width: glowSize, height: glowSize * 0.8 }}>
      <Animated.View pointerEvents="none" style={[styles.glow, glowStyle]}>
        <Svg width="100%" height="100%" viewBox="0 0 100 100">
          <Defs>
            {blobs.map(({ id, color }) => (
              <RadialGradient key={id} id={`hero-${id}`} cx="50%" cy="50%" r="50%">
                <Stop offset="0" stopColor={color} stopOpacity={strength} />
                <Stop offset="0.5" stopColor={color} stopOpacity={strength * 0.35} />
                <Stop offset="1" stopColor={color} stopOpacity={0} />
              </RadialGradient>
            ))}
          </Defs>
          {blobs.map(({ id, cx, cy, r }) => <Circle key={id} cx={cx} cy={cy} r={r} fill={`url(#hero-${id})`} />)}
        </Svg>
      </Animated.View>
      {reducedMotion ? null : <Animated.View pointerEvents="none" style={[disc, styles.ring, ringStyle]} />}
      <Animated.View style={[disc, styles.orb, orbStyle]}>
        {/* Soft light from above gives the orb some depth without a shadow. */}
        <Svg style={StyleSheet.absoluteFill} viewBox="0 0 100 100">
          <Defs>
            <RadialGradient id="hero-shine" cx="40%" cy="22%" r="70%">
              <Stop offset="0" stopColor="#ffffff" stopOpacity={0.32} />
              <Stop offset="1" stopColor="#ffffff" stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={50} cy={50} r={50} fill="url(#hero-shine)" />
        </Svg>
        <Mic size={44} strokeWidth={1.75} color={themeColors['on-accent']} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  glow: { position: 'absolute', width: glowSize, height: glowSize },
  ring: { position: 'absolute' },
  orb: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
});
