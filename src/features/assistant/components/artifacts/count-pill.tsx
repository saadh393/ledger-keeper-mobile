import type { ViewStyle } from 'react-native';
import * as React from 'react';
import Animated from 'react-native-reanimated';
import { sentenceMotion } from '@/features/assistant/components/artifacts/artifact-motion';
import { SwapText } from '@/features/assistant/components/artifacts/swap-text';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type CountPillProps = {
  text: string;
  /** gaps = wheat ("3 left"), ready = forest ("Ready", "Sending"), bad = clay ("Too much"). */
  tone: 'gaps' | 'ready' | 'bad';
  testID: string;
};

const colorTransition = {
  transitionProperty: 'backgroundColor',
  transitionDuration: `${sentenceMotion.colorMs}ms`,
  transitionTimingFunction: 'cubic-bezier(0.2, 0, 0, 1)',
} as ViewStyle;

/** Header counter of a sentence card. Colours cross-fade in 160 ms, the text swaps. */
export function CountPill({ text, tone, testID }: CountPillProps) {
  const colors = useThemeColors();
  const [bg, ink] = {
    gaps: [colors['wheat-200'], colors['wheat-700']],
    ready: [colors['forest-100'], colors['forest-500']],
    bad: [colors['clay-100'], colors['clay-500']],
  }[tone];

  return (
    <Animated.View
      accessibilityLiveRegion="polite"
      className="h-6 shrink-0 flex-row items-center rounded-full px-2.5"
      style={[colorTransition, { backgroundColor: bg }]}
    >
      <SwapText testID={testID} text={text} className="text-meta font-semibold" style={{ color: ink }} />
    </Animated.View>
  );
}
