import type { SharedValue } from 'react-native-reanimated';
import * as React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeOut, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useUniwind } from 'uniwind';
import { motion } from '@/lib/theme/motion';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

/**
 * Each beam drifts and breathes on its own whole-number cycle of one shared clock,
 * so the colours keep mixing and the loop never shows a seam.
 */
const beams = [
  { id: 'blue', color: '#4285f4', left: -8, width: 62, cycles: 2, phase: 0 },
  { id: 'green', color: '#34a853', left: 18, width: 46, cycles: 3, phase: 0.25 },
  { id: 'yellow', color: '#fbbc04', left: 36, width: 30, cycles: 4, phase: 0.6 },
  { id: 'red', color: '#ea4335', left: 46, width: 46, cycles: 3, phase: 0.45 },
  { id: 'purple', color: '#a142f4', left: 62, width: 48, cycles: 2, phase: 0.8 },
];

const loopMs = 14000;
const driftPct = 9;

type BeamProps = (typeof beams)[number] & { clock: SharedValue<number>; energy: SharedValue<number>; strength: number };

function Beam({ id, color, left, width, cycles, phase, clock, energy, strength }: BeamProps) {
  const style = useAnimatedStyle(() => {
    const wave = Math.sin(2 * Math.PI * (clock.get() * cycles + phase));
    const breath = Math.cos(2 * Math.PI * (clock.get() * cycles + phase));
    return {
      opacity: (0.75 + breath * 0.25) * energy.get(),
      // Breathe by sliding up and down, not by scaling: Android scales around the centre, which would lift the bottom edge.
      transform: [{ translateX: `${wave * driftPct}%` as `${number}%` }, { translateY: `${(1 - breath) * 3 - energy.get() * 7}%` as `${number}%` }],
    };
  });

  return (
    <Animated.View style={[styles.beam, { left: `${left}%`, width: `${width}%` }, style]}>
      {/* A fixed 100×100 box stretched to the view: percentage rects go stale when the view resizes. */}
      <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        <Defs>
          <RadialGradient id={`beam-${id}`} cx="50%" cy="77%" rx="50%" ry="77%" fx="50%" fy="77%">
            <Stop offset="0" stopColor={color} stopOpacity={strength} />
            <Stop offset="0.35" stopColor={color} stopOpacity={strength * 0.45} />
            <Stop offset="0.7" stopColor={color} stopOpacity={strength * 0.12} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width={100} height={100} fill={`url(#beam-${id})`} />
      </Svg>
    </Animated.View>
  );
}

export type VoiceGlowProps = {
  /** Listening: colours move and follow the voice. Reviewing: they settle and dim. */
  active: boolean;
  level: number;
  /** Height of the clear-to-solid band at the top, in dp. */
  fadeHeight: number;
};

/**
 * Background of the voice area: clear at the top so it melts into the screen behind,
 * near-solid behind the text, and moving colour rising from the bottom edge.
 */
export function VoiceGlow({ active, level, fadeHeight }: VoiceGlowProps) {
  const themeColors = useThemeColors();
  const { theme } = useUniwind();
  const reducedMotion = useReducedMotion();
  const clock = useSharedValue(0);
  const energy = useSharedValue(1);
  const strength = theme === 'dark' ? 0.55 : 0.36;
  const paper = themeColors['paper-100'];

  React.useEffect(() => {
    if (!reducedMotion)
      clock.set(withRepeat(withTiming(1, { duration: loopMs, easing: Easing.linear }), -1, false));
  }, [reducedMotion, clock]);

  React.useEffect(() => {
    const target = active ? 0.85 + level * 0.5 : 0.4;
    energy.set(reducedMotion ? target : withSpring(target, motion.morph));
  }, [active, level, reducedMotion, energy]);

  return (
    <Animated.View testID="voice-glow" pointerEvents="none" entering={FadeIn.duration(420)} exiting={FadeOut.duration(260)} style={StyleSheet.absoluteFill}>
      {/*
        Fade band of a fixed height above the text, then solid. Fixed in dp, not in percent,
        so the text always sits on a calm background however tall the panel grows.
      */}
      <View style={StyleSheet.absoluteFill}>
        <Svg width="100%" height={fadeHeight} viewBox="0 0 100 100" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id="voice-scrim" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={paper} stopOpacity={0} />
              <Stop offset="0.35" stopColor={paper} stopOpacity={0.55} />
              <Stop offset="0.7" stopColor={paper} stopOpacity={0.86} />
              <Stop offset="1" stopColor={paper} stopOpacity={1} />
            </LinearGradient>
          </Defs>
          <Rect width={100} height={100} fill="url(#voice-scrim)" />
        </Svg>
        <View style={{ flex: 1, backgroundColor: paper }} />
      </View>
      <Animated.View style={styles.beams}>
        {beams.map(beam => <Beam key={beam.id} {...beam} clock={clock} energy={energy} strength={strength} />)}
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  beams: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '90%', overflow: 'hidden' },
  // Each beam reaches 30% below the edge and is clipped there, so colour always starts at the very bottom.
  beam: { position: 'absolute', bottom: '-30%', height: '130%' },
});
