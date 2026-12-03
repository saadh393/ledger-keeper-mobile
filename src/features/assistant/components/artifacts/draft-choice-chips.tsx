import * as React from 'react';
import { Pressable, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { Text } from '@/components/ui';
import { artifactMotion } from '@/features/assistant/components/artifacts/artifact-motion';
import { springs } from '@/lib/theme/motion';

export type DraftChoiceChipsProps<T extends string> = {
  options: { value: T; label: string }[];
  value: T | null;
  onChange: (value: T) => void;
  disabled: boolean;
  testID: string;
};

const pad = 4;

/**
 * Pill track with equal segments. One selected pill slides between options.
 * With no value the pill is hidden; the first choice fades it in place
 * instead of sliding from nowhere.
 */
export function DraftChoiceChips<T extends string>({ options, value, onChange, disabled, testID }: DraftChoiceChipsProps<T>) {
  const reducedMotion = useReducedMotion();
  const index = options.findIndex(option => option.value === value);
  const trackWidth = useSharedValue(0);
  const position = useSharedValue(Math.max(0, index));
  const visible = useSharedValue(index >= 0 ? 1 : 0);
  const count = options.length;

  React.useEffect(() => {
    if (index < 0) {
      visible.set(0);
      return;
    }
    if (reducedMotion || visible.get() === 0)
      position.set(index);
    else
      position.set(withSpring(index, springs.fast));
    visible.set(reducedMotion ? 1 : withTiming(1, { duration: artifactMotion.stateMs }));
  }, [index, reducedMotion, position, visible]);

  const pill = useAnimatedStyle(() => {
    const segment = Math.max(0, trackWidth.get() - pad * 2) / count;
    return { width: segment, opacity: visible.get(), transform: [{ translateX: position.get() * segment }] };
  });

  return (
    <View
      accessibilityRole="radiogroup"
      onLayout={event => trackWidth.set(event.nativeEvent.layout.width)}
      className={`flex-row rounded-full bg-paper-200 p-1 ${disabled ? 'opacity-50' : ''}`}
    >
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: pad, bottom: pad, left: pad }, pill]} className="rounded-full bg-selected" />
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            testID={`${testID}-${option.value}`}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected, disabled }}
            accessibilityLabel={option.label}
            disabled={disabled}
            onPress={() => onChange(option.value)}
            className="min-h-11 flex-1 items-center justify-center rounded-full px-3 active:opacity-70"
          >
            <Text className={`text-center text-label ${selected ? 'text-on-selected' : 'text-ink-700'}`}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
