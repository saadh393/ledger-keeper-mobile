import * as React from 'react';
import { FadeOut, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import { messageMs, springs, standardEasing } from '@/lib/theme/motion';

/**
 * Motion tokens for assistant artifacts. Durations follow _docs/design.md
 * (state 120 ms, message 200 ms, standard easing). Stagger, shake and chart
 * values follow the transitions.dev scale, matched by usage.
 */
export const artifactMotion = {
  /** Text and number swaps, and the leaving half of a crossfade. */
  stateMs: 120,
  /** Donut sweep and trend bars rise. */
  chartMs: 300,
  /** Card fade-rise distance (design.md). */
  rise: 6,
  /** In-place text and number swap distance. */
  swapRise: 4,
  /** Per-row stagger, capped so the last row starts by 200 ms. */
  staggerMs: 40,
  staggerCap: 5,
  shake: { distance: 6, overshoot: 4, legMs: 80, settleMs: 60 },
} as const;

/** Enters with a fade and a short rise. Rows and swapped states use it. */
export function fadeRise(distance: number, duration: number = messageMs, delay = 0) {
  return () => {
    'worklet';
    const config = { duration, easing: standardEasing };
    return {
      initialValues: { opacity: 0, transform: [{ translateY: distance }] },
      animations: {
        opacity: withDelay(delay, withTiming(1, config)),
        transform: [{ translateY: withDelay(delay, withTiming(0, config)) }],
      },
    };
  };
}

/** The old state leaves faster than the new one arrives (open/close asymmetry). */
export const swapExit = FadeOut.duration(artifactMotion.stateMs).easing(standardEasing);

/**
 * Success check pop for an icon tile that arrives with a live state change
 * (saved, answered). It starts after the card fade, turns in and settles on
 * the morph spring. Never starts from scale 0.
 */
export function successPop() {
  'worklet';
  const delay = artifactMotion.stateMs;
  return {
    initialValues: { opacity: 0, transform: [{ scale: 0.6 }, { rotate: '-30deg' }] },
    animations: {
      opacity: withDelay(delay, withTiming(1, { duration: artifactMotion.stateMs })),
      transform: [
        { scale: withDelay(delay, withSpring(1, springs.morph)) },
        { rotate: withDelay(delay, withTiming('0deg', { duration: messageMs, easing: standardEasing })) },
      ],
    },
  };
}

/** True inside a state that arrived from a live change, not the first render. Set by ArtifactStatusFade. */
export const LiveSwap = React.createContext(false);

export function useLiveSwap() {
  return React.use(LiveSwap);
}
