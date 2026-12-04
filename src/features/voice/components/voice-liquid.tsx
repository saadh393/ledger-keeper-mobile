import * as React from 'react';
import { StyleSheet } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useDerivedValue, useReducedMotion, useSharedValue, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

const amplitude = 3.5;
/** Slow, fully damped spring: the level glides between 100 ms updates and never sloshes past. */
const levelSpring = { stiffness: 16, damping: 8, mass: 1 };

/** A sine-like wave two orbs wide, so sliding it by one orb width loops without a seam. */
function wavePath(size: number) {
  const half = size / 2;
  let path = `M0 ${amplitude}`;
  for (let x = 0; x < size * 2; x += half) {
    const crest = (x / half) % 2 === 0 ? 0 : amplitude * 2;
    path += ` Q${x + half / 2} ${crest} ${x + half} ${amplitude}`;
  }
  return `${path} L${size * 2} ${size + amplitude * 2} L0 ${size + amplitude * 2} Z`;
}

function useDrift({ size, durationMs, direction, reducedMotion }: { size: number; durationMs: number; direction: 1 | -1; reducedMotion: boolean }) {
  const drift = useSharedValue(0);
  React.useEffect(() => {
    if (!reducedMotion)
      drift.set(withRepeat(withTiming(1, { duration: durationMs, easing: Easing.linear }), -1, false));
  }, [drift, durationMs, reducedMotion]);
  // Forward wave slides left, back wave slides right. Both loop on a full wavelength.
  return useDerivedValue(() => (direction === 1 ? -drift.get() * size : (drift.get() - 1) * size));
}

export type VoiceLiquidProps = {
  /** 0 → 1: how full the orb is. */
  progress: number;
  size: number;
  color: string;
};

/** Liquid that rises inside the mic orb as the silence timer runs, and drains when the user speaks. */
export function VoiceLiquid({ progress, size, color }: VoiceLiquidProps) {
  const reducedMotion = useReducedMotion();
  const front = useDrift({ size, durationMs: 2200, direction: 1, reducedMotion });
  const back = useDrift({ size, durationMs: 3400, direction: -1, reducedMotion });
  const path = React.useMemo(() => wavePath(size), [size]);
  // Hidden fully below the orb at 0, so an empty orb shows no wave line.
  const top = useDerivedValue(() => {
    const target = size - progress * (size + amplitude * 2);
    return reducedMotion ? target : withSpring(target, levelSpring);
  });

  const frontStyle = useAnimatedStyle(() => ({ transform: [{ translateY: top.get() }, { translateX: front.get() }] }));
  const backStyle = useAnimatedStyle(() => ({ transform: [{ translateY: top.get() - 1.5 }, { translateX: back.get() }] }));

  const wave = (
    <Svg width={size * 2} height={size + amplitude * 2}>
      <Path d={path} fill={color} />
    </Svg>
  );

  return (
    <Animated.View testID="voice-liquid" pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden', borderRadius: size / 2 }]}>
      <Animated.View style={[styles.wave, { opacity: 0.22 }, backStyle]}>{wave}</Animated.View>
      <Animated.View style={[styles.wave, { opacity: 0.38 }, frontStyle]}>{wave}</Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wave: { position: 'absolute', left: 0, top: 0 },
});
