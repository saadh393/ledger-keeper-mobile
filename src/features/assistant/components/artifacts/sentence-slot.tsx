import type { ViewStyle } from 'react-native';
import * as React from 'react';
import { Pressable } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { Text } from '@/components/ui';
import { sentenceMotion, useShake } from '@/features/assistant/components/artifacts/artifact-motion';
import { SwapText } from '@/features/assistant/components/artifacts/swap-text';
import { motion } from '@/lib/theme/motion';
import { useThemeColors } from '@/lib/theme/use-theme-colors';
import { withAlpha } from '@/lib/theme/with-alpha';

export type SlotState = 'filled' | 'empty' | 'active' | 'bad';

export type SentenceSlotProps = {
  text: string;
  state: SlotState;
  /** Filled before the tray opened on it: keeps the filled weight while active. */
  wasEmpty?: boolean;
  /** Small text after the value ("in full"). */
  suffix?: string;
  /** The user is typing this value: no text swap. */
  live?: boolean;
  /** Goes up to shake the slot (Save with gaps). Only empty and bad slots shake. */
  shake?: number;
  numeric?: boolean;
  /** Max lines before the value truncates. */
  lines?: number;
  disabled?: boolean;
  onPress?: () => void;
  accessibilityLabel: string;
  accessibilityHint?: string;
  testID: string;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const colorTransition: ViewStyle = {
  transitionProperty: ['backgroundColor', 'borderColor'],
  transitionDuration: `${sentenceMotion.colorMs}ms`,
  transitionTimingFunction: 'cubic-bezier(0.2, 0, 0, 1)',
} as ViewStyle;
// 34 dp slot + 5 dp above and below = 44 dp touch target.
const hitSlop = { top: 5, bottom: 5, left: 2, right: 2 };

/**
 * One tappable value in a sentence card (`_ui/DESIGN_SYSTEM.md`). Filled =
 * paper-100, empty = dashed wheat with a short question, active = selected
 * with an accent border, bad = clay. Colours cross-fade in 160 ms; the value
 * swaps with a 4 dp rise, never while typing.
 */
export function SentenceSlot({ text, state, wasEmpty = false, suffix, live, shake = 0, numeric, lines = 1, disabled, onPress, accessibilityLabel, accessibilityHint, testID }: SentenceSlotProps) {
  const colors = useThemeColors();
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const shakeStyle = useShake(shake, state === 'empty' || state === 'bad');
  const pressStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  const tone = {
    filled: { bg: colors['paper-100'], border: 'transparent', ink: colors['ink-900'] },
    empty: { bg: colors['wheat-200'], border: withAlpha(colors['wheat-700'], 0.55), ink: colors['wheat-700'] },
    active: { bg: colors.selected, border: colors.accent, ink: colors['on-selected'] },
    bad: { bg: colors['clay-100'], border: withAlpha(colors['clay-500'], 0.6), ink: colors['clay-500'] },
  }[state];
  const light = state === 'empty' || (state === 'active' && wasEmpty);

  const press = (to: number) => {
    if (!reducedMotion)
      scale.set(withSpring(to, motion.press));
  };

  return (
    <Animated.View style={shakeStyle}>
      <AnimatedPressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ expanded: state === 'active', disabled }}
        disabled={disabled || !onPress}
        hitSlop={hitSlop}
        onPress={onPress}
        onPressIn={() => press(0.97)}
        onPressOut={() => press(1)}
        className="min-h-[34px] max-w-full flex-row items-center rounded-[12px] px-2.5"
        style={[
          pressStyle,
          colorTransition,
          { backgroundColor: tone.bg, borderColor: tone.border, borderWidth: 1.5, borderStyle: state === 'empty' ? 'dashed' : 'solid' },
        ]}
      >
        <SwapText
          text={text}
          live={live}
          numberOfLines={lines}
          containerStyle={{ flexShrink: 1 }}
          className={`text-hero/7 ${light ? 'font-medium' : 'font-semibold'} ${numeric ? 'tabular-nums' : ''}`}
          style={{ color: tone.ink, fontVariant: numeric ? ['tabular-nums'] : undefined }}
        />
        {suffix
          ? (
              <Text className="ml-1.5 text-[13px] font-medium" style={{ color: state === 'active' ? withAlpha(tone.ink, 0.7) : colors['ink-500'] }}>
                {suffix}
              </Text>
            )
          : null}
      </AnimatedPressable>
    </Animated.View>
  );
}
