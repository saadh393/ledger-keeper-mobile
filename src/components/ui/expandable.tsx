import type { SharedValue } from 'react-native-reanimated';
import { ChevronDown } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { Extrapolation, interpolate, runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { springs } from '@/lib/theme/motion';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

/**
 * One spring (0 = closed, 1 = open) drives everything in an expanding row:
 * the height, the card surface, the chevron and the staggered sections.
 * Children read it from context, so their motion is tied to the parent
 * (follow-through) instead of running on separate timers.
 */
const ExpandProgress = React.createContext<SharedValue<number> | null>(null);

export function useExpandProgress(expanded: boolean) {
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(Number(expanded));
  // Details stay mounted until the closing spring has finished.
  const [previous, setPrevious] = React.useState(expanded);
  const [closing, setClosing] = React.useState(false);
  if (previous !== expanded) {
    setPrevious(expanded);
    setClosing(!expanded && !reducedMotion);
  }

  React.useEffect(() => {
    if (reducedMotion) {
      progress.set(Number(expanded));
      return;
    }
    progress.set(withSpring(Number(expanded), expanded ? springs.morph : springs.settle, (finished) => {
      if (finished && !expanded)
        runOnJS(setClosing)(false);
    }));
  }, [expanded, reducedMotion, progress]);

  const mounted = expanded || closing;
  return { progress, mounted };
}

/** Grows from 0 to the measured height of its children as progress goes 0 → 1. */
export function ExpandBody({ progress, children }: { progress: SharedValue<number>; children: React.ReactNode }) {
  const height = useSharedValue(0);
  const style = useAnimatedStyle(() => ({ height: Math.max(0, height.get() * progress.get()) }));
  return (
    <ExpandProgress value={progress}>
      <Animated.View style={[styles.clip, style]}>
        <View style={styles.measure} onLayout={event => height.set(event.nativeEvent.layout.height)}>
          {children}
        </View>
      </Animated.View>
    </ExpandProgress>
  );
}

const STAGGER = 0.1;
const SPAN = 0.5;
const RISE = 8;

/**
 * A section that rises out of the header as the row opens. Each index starts a
 * little later on the same spring (about 50 ms apart), and closes in reverse.
 */
export function ExpandItem({ index, children }: { index: number; children: React.ReactNode }) {
  const progress = React.use(ExpandProgress);
  const style = useAnimatedStyle(() => {
    if (!progress)
      return {};
    const start = 0.12 + index * STAGGER;
    const t = interpolate(progress.get(), [start, start + SPAN], [0, 1], Extrapolation.CLAMP);
    return { opacity: t, transform: [{ translateY: (1 - t) * -RISE }] };
  });
  return <Animated.View style={style}>{children}</Animated.View>;
}

/** Chevron that turns with the row's spring, so it lands with the card. */
export function ExpandChevron({ progress }: { progress: SharedValue<number> }) {
  const colors = useThemeColors();
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${progress.get() * 180}deg` }] }));
  return (
    <Animated.View style={style}>
      <ChevronDown size={18} strokeWidth={1.75} color={colors['ink-500']} />
    </Animated.View>
  );
}

export type ExpandableCardProps = {
  expanded: boolean;
  onPress: () => void;
  testID: string;
  accessibilityLabel: string;
  accessibilityHint: string;
  /** Always-visible part; gets the spring for its chevron. */
  header: (progress: SharedValue<number>) => React.ReactNode;
  /** Rendered only while open or closing. Wrap sections in ExpandItem. */
  children: React.ReactNode;
};

/**
 * A list row that opens into a card. The card surface grows out of the flat row
 * on the same spring as the height, so the whole open reads as one motion.
 */
export function ExpandableCard({ expanded, onPress, testID, accessibilityLabel, accessibilityHint, header, children }: ExpandableCardProps) {
  const { progress, mounted } = useExpandProgress(expanded);
  const surface = useAnimatedStyle(() => ({
    opacity: Math.min(1, Math.max(0, progress.get())),
    transform: [{ scale: interpolate(progress.get(), [0, 1], [0.98, 1]) }],
  }));

  return (
    <View className="mx-4 mb-2">
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, surface]} className="rounded-[16px] bg-surface-container" />
      <Pressable
        testID={testID}
        className="rounded-[16px] active:bg-paper-200"
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ expanded }}
        onPress={onPress}
      >
        {header(progress)}
      </Pressable>
      {mounted ? <ExpandBody progress={progress}>{children}</ExpandBody> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
  measure: { position: 'absolute', top: 0, left: 0, right: 0 },
});
