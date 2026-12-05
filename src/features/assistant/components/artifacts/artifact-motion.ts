import type { ViewStyle } from 'react-native';
import type { CSSTransitionProperties } from 'react-native-reanimated';
import * as React from 'react';
import { cubicBezier, FadeOut, LinearTransition, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { messageMs, motion, springs, standardEasing } from '@/lib/theme/motion';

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

/** Sentence cards (`_ui/DESIGN_SYSTEM.md`): tray, slots, swaps and one-tap answers. */
export const sentenceMotion = {
  /** Wait after the card arrives before the tray opens on the first gap. */
  autoOpenMs: 450,
  /** Pause after a one-tap choice so the user sees it before the tray moves on. */
  advanceMs: 220,
  categoryAdvanceMs: 240,
  answerHoldMs: 260,
  /** Focus a tray input after the tray starts to open. */
  focusMs: 120,
  /** Editor page travel when the tray moves between slots. */
  pageShift: 24,
  /** Editor page drop when the tray opens from closed. */
  pageDrop: 6,
  /** Colour changes (slot, counter, preview tile). */
  colorMs: 160,
  /** Opacity part of an enter. */
  fadeInMs: 240,
} as const;

/**
 * Color change of a slot, tile or pill. Runs on the UI thread as a CSS
 * transition. The curve must be `cubicBezier()`: Reanimated rejects a
 * "cubic-bezier(...)" string at runtime.
 */
export const colorTransition = {
  transitionProperty: ['backgroundColor', 'borderColor'],
  transitionDuration: `${sentenceMotion.colorMs}ms`,
  transitionTimingFunction: cubicBezier(0.2, 0, 0, 1),
} satisfies Partial<CSSTransitionProperties> as unknown as ViewStyle; // ViewStyle types the curve as a string only.

/**
 * Card height morph (tray open / close, editor swap, saved swap) on
 * `motion.morph`. A layout transition: React Native lays out the final size
 * once and Reanimated springs the native frame, so no frame runs a layout
 * pass. Animating `height` per frame re-laid out the whole list and dropped
 * the frame rate to ~20 fps on a Snapdragon 855. Use it on the card and on
 * the list cells around it, so the cells move with the card edge.
 */
export const morphLayout = LinearTransition.springify()
  .stiffness(motion.morph.stiffness)
  .damping(motion.morph.damping)
  .mass(motion.morph.mass);

/** Exit: fast, no travel (open/close asymmetry). */
export const pageExit = FadeOut.duration(artifactMotion.stateMs).easing(standardEasing);

/**
 * Enter on the morph spring from an offset, with a short fade. Never starts
 * from scale 0. Reduced motion passes 0 offsets and scale 1.
 */
export function enterFrom({ dx = 0, dy = 0, scale = 0.98, spring = motion.morph }: { dx?: number; dy?: number; scale?: number; spring?: typeof motion.morph }) {
  return () => {
    'worklet';
    return {
      initialValues: { opacity: 0, transform: [{ translateX: dx }, { translateY: dy }, { scale }] },
      animations: {
        opacity: withTiming(1, { duration: sentenceMotion.fadeInMs, easing: standardEasing }),
        transform: [
          { translateX: withSpring(0, spring) },
          { translateY: withSpring(0, spring) },
          { scale: withSpring(1, spring) },
        ],
      },
    };
  };
}

const shakeLeg = { duration: 76, easing: standardEasing };

/**
 * Invalid action: 0, −6, 5, −4, 2, 0 dp in 380 ms. Runs each time `trigger`
 * goes up while `enabled` (a slot shakes only if it is a gap at that moment).
 */
export function useShake(trigger: number, enabled = true) {
  const reducedMotion = useReducedMotion();
  const x = useSharedValue(0);
  const enabledRef = React.useRef(enabled);
  React.useEffect(() => {
    enabledRef.current = enabled;
  });
  React.useEffect(() => {
    if (!trigger || reducedMotion || !enabledRef.current)
      return;
    x.set(withSequence(
      withTiming(-6, shakeLeg),
      withTiming(5, shakeLeg),
      withTiming(-4, shakeLeg),
      withTiming(2, shakeLeg),
      withTiming(0, shakeLeg),
    ));
  }, [trigger, reducedMotion, x]);
  return useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));
}

/** One-off emphasis: scale 0.94 → 1 on the pop spring when `active` turns true after mount. */
export function usePop(active: boolean) {
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const previous = React.useRef(active);
  React.useEffect(() => {
    const turnedOn = active && !previous.current;
    previous.current = active;
    if (turnedOn && !reducedMotion)
      scale.set(withSequence(withTiming(0.94, { duration: 0 }), withSpring(1, motion.pop)));
  }, [active, reducedMotion, scale]);
  return useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
}

const autoOpened = new Set<string>();
let newestCard = 0;

/**
 * Opens the tray once per artifact, 450 ms after the card arrives, and only on
 * the newest draft card (two drafts in a row: only the last one opens).
 */
export function useAutoOpen(artifactId: string, enabled: boolean, open: () => void) {
  const openRef = React.useRef(open);
  React.useEffect(() => {
    openRef.current = open;
  });
  React.useEffect(() => {
    if (!enabled || autoOpened.has(artifactId))
      return;
    const id = ++newestCard;
    const timer = setTimeout(() => {
      if (id !== newestCard)
        return;
      autoOpened.add(artifactId);
      openRef.current();
    }, sentenceMotion.autoOpenMs);
    return () => clearTimeout(timer);
  }, [artifactId, enabled]);
}
