import type { LayoutChangeEvent } from 'react-native';
import * as React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { Chip } from '@/components/ui/chip';
import { Text } from '@/components/ui/text';
import { motion } from '@/lib/theme/motion';

export type FilterPillOption<T extends string> = {
  value: T;
  label: string;
  testID?: string;
};

export type FilterPillsProps<T extends string> = {
  options: FilterPillOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

type Slot = { x: number; width: number };

/**
 * A row of filter chips where one selected pill slides between them on the
 * `indicator` spring. The pill holds a clipped copy of the labels in the
 * selected colour, so each label "lights up" as the pill passes over it.
 */
export function FilterPills<T extends string>({ options, value, onChange }: FilterPillsProps<T>) {
  const reducedMotion = useReducedMotion();
  const [slots, setSlots] = React.useState<Record<string, Slot>>({});
  const x = useSharedValue(0);
  const width = useSharedValue(0);
  const placed = React.useRef(false);
  const target = slots[value];

  React.useEffect(() => {
    if (!target)
      return;
    // First placement (and reduced motion) jumps; later changes slide.
    const animate = placed.current && !reducedMotion;
    x.set(animate ? withSpring(target.x, motion.indicator) : target.x);
    width.set(animate ? withSpring(target.width, motion.indicator) : target.width);
    placed.current = true;
  }, [target, reducedMotion, x, width]);

  const pillStyle = useAnimatedStyle(() => ({ width: width.get(), transform: [{ translateX: x.get() }] }));
  const labelsStyle = useAnimatedStyle(() => ({ transform: [{ translateX: -x.get() }] }));

  const measure = (key: string) => (event: LayoutChangeEvent) => {
    const { x: left, width: size } = event.nativeEvent.layout;
    setSlots(current => (current[key]?.x === left && current[key]?.width === size ? current : { ...current, [key]: { x: left, width: size } }));
  };

  return (
    <View className="flex-row gap-2">
      {options.map(option => (
        <Chip
          key={option.value}
          testID={option.testID}
          accessibilityRole="tab"
          accessibilityState={{ selected: option.value === value }}
          label={option.label}
          // Until the pill is measured the chip shows its own selected fill.
          selected={!target && option.value === value}
          onLayout={measure(option.value)}
          onPress={() => option.value !== value && onChange(option.value)}
        />
      ))}
      {target
        ? (
            <Animated.View pointerEvents="none" aria-hidden importantForAccessibility="no-hide-descendants" style={[styles.pill, pillStyle]} className="bg-selected">
              <Animated.View style={[styles.labels, labelsStyle]} className="flex-row gap-2">
                {options.map(option => (
                  <View key={option.value} className="min-h-8 items-center justify-center px-3.5">
                    <Text className="text-label text-on-selected">{option.label}</Text>
                  </View>
                ))}
              </Animated.View>
            </Animated.View>
          )
        : null}
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { position: 'absolute', top: 0, bottom: 0, left: 0, overflow: 'hidden', borderRadius: 999 },
  labels: { position: 'absolute', top: 0, bottom: 0, left: 0 },
});
