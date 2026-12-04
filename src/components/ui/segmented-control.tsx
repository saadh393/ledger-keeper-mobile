import type { LayoutChangeEvent, ViewStyle } from 'react-native';
import * as React from 'react';
import {
  AccessibilityInfo,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useUniwind } from 'uniwind';

import { Text } from '@/components/ui/text';
import { motion } from '@/lib/theme/motion';
import { useThemeColors } from '@/lib/theme/use-theme-colors';
import { withAlpha } from '@/lib/theme/with-alpha';
import { twMerge } from '@/lib/tw-merge';

export type SegmentOption<T extends string = string> = {
  label: string;
  value: T;
  testID?: string;
  accessibilityLabel?: string;
};

export type SegmentedControlProps<T extends string = string> = {
  options: (SegmentOption<T> | string)[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
  testID?: string;
  disabled?: boolean;
};

function useIsReduceMotionEnabled(): boolean {
  const [reduceMotion, setReduceMotion] = React.useState(false);

  React.useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted && enabled) {
          setReduceMotion(true);
        }
      })
      .catch(() => {});

    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      (enabled) => {
        if (mounted) {
          setReduceMotion(Boolean(enabled));
        }
      },
    );

    return () => {
      mounted = false;
      subscription?.remove();
    };
  }, []);

  return reduceMotion;
}

type SegmentItemProps<T extends string> = {
  option: SegmentOption<T>;
  isSelected: boolean;
  disabled: boolean;
  testID?: string;
  onPress: () => void;
  containerWidth: number;
  thumbStyle: ViewStyle;
};

function SegmentItem<T extends string>({
  option,
  isSelected,
  disabled,
  testID,
  onPress,
  containerWidth,
  thumbStyle,
}: SegmentItemProps<T>) {
  const segmentTestId
    = option.testID
      ?? (testID ? `${testID}-segment-${option.value}` : undefined);

  return (
    <Pressable
      testID={segmentTestId}
      accessibilityRole="tab"
      accessibilityState={{ selected: isSelected, disabled }}
      accessibilityLabel={option.accessibilityLabel ?? option.label}
      disabled={disabled}
      onPress={onPress}
      className={twMerge(
        'min-h-[44px] min-w-[44px] flex-1 items-center justify-center rounded-full px-3 py-2',
        containerWidth === 0 && isSelected ? 'bg-surface' : 'bg-transparent',
      )}
      style={containerWidth === 0 && isSelected ? thumbStyle : undefined}
    >
      <Text
        className={twMerge(
          'text-center text-label font-medium',
          // Once the thumb is measured, its clipped copy shows the selected colour.
          containerWidth === 0 && isSelected ? 'text-ink-900' : 'text-ink-500',
        )}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {option.label}
      </Text>
    </Pressable>
  );
}

function useIndicatorAnimation(
  segmentWidth: number,
  activeIndex: number,
  shouldReduceMotion: boolean,
) {
  const translateX = useSharedValue(0);
  const placed = React.useRef(false);

  React.useEffect(() => {
    if (segmentWidth > 0 && activeIndex >= 0) {
      const targetX = activeIndex * segmentWidth;
      // First placement and width changes jump; a new selection slides on the indicator spring.
      translateX.value = placed.current && !shouldReduceMotion ? withSpring(targetX, motion.indicator) : targetX;
      placed.current = true;
    }
  }, [activeIndex, segmentWidth, shouldReduceMotion, translateX]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    width: segmentWidth,
  }));
  // The selected-colour labels counter-move inside the clipped thumb, so each label lights up as the thumb passes.
  const labelsStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: -translateX.value }],
  }));
  return { indicatorStyle, labelsStyle };
}

/**
 * The thumb must read as raised above the track. Light: white thumb with
 * elevation on a paper-200 track. Dark: elevation shadows don't show, so the
 * track is a translucent groove and the thumb is a lighter fill with a hairline edge.
 */
function useSegmentColors() {
  const { theme } = useUniwind();
  const colors = useThemeColors();
  return React.useMemo(() => {
    if (theme === 'dark') {
      return {
        // A dark groove one step below whatever it sits on (screen, card or sheet).
        track: withAlpha('#000000', 0.28),
        thumb: { backgroundColor: colors['paper-200'], borderWidth: StyleSheet.hairlineWidth, borderColor: colors['border-strong'] } as ViewStyle,
      };
    }
    return {
      track: colors['paper-200'],
      thumb: { backgroundColor: colors.surface, elevation: 1 } as ViewStyle,
    };
  }, [theme, colors]);
}

export function SegmentedControl<T extends string = string>({
  options,
  value,
  onChange,
  className = '',
  testID,
  disabled = false,
}: SegmentedControlProps<T>) {
  const systemReducedMotion = useIsReduceMotionEnabled();
  const reanimatedReducedMotion = useReducedMotion();
  const shouldReduceMotion
    = systemReducedMotion || Boolean(reanimatedReducedMotion);

  const normalizedOptions: SegmentOption<T>[] = React.useMemo(
    () => options.map(option => (typeof option === 'string' ? { label: option, value: option as T } : option)),
    [options],
  );
  const activeIndex = normalizedOptions.findIndex(opt => opt.value === value);

  const [containerWidth, setContainerWidth] = React.useState(0);
  const padding = 4;
  const availableWidth = Math.max(0, containerWidth - padding * 2);
  const segmentWidth
    = normalizedOptions.length > 0
      ? availableWidth / normalizedOptions.length
      : 0;

  const { indicatorStyle, labelsStyle } = useIndicatorAnimation(
    segmentWidth,
    activeIndex,
    shouldReduceMotion,
  );
  const segmentColors = useSegmentColors();

  const onLayout = React.useCallback((event: LayoutChangeEvent) => {
    setContainerWidth(event.nativeEvent.layout.width);
  }, []);

  return (
    <View
      onLayout={onLayout}
      className={twMerge(
        'relative flex-row items-center rounded-full p-1',
        className,
      )}
      style={{ backgroundColor: segmentColors.track }}
      testID={testID ? `${testID}-track` : testID}
      accessibilityRole="tablist"
    >
      {containerWidth > 0 && segmentWidth > 0 && (
        <View
          pointerEvents="none"
          testID={testID ? `${testID}-indicator-layer` : 'segmented-control-indicator-layer'}
          style={StyleSheet.absoluteFill}
        >
          <Animated.View
            testID={testID ? `${testID}-active-indicator` : 'segmented-control-active-indicator'}
            style={[{ position: 'absolute', top: padding, bottom: padding, left: padding }, indicatorStyle, segmentColors.thumb]}
            className="rounded-full"
          />
        </View>
      )}

      {normalizedOptions.map(option => (
        <SegmentItem
          key={option.value}
          option={option}
          isSelected={option.value === value}
          disabled={disabled}
          testID={testID}
          containerWidth={containerWidth}
          thumbStyle={segmentColors.thumb}
          onPress={() => {
            if (disabled || option.value === value)
              return;
            onChange(option.value);
          }}
        />
      ))}

      {/* Selected-colour labels, clipped to the thumb and drawn above the grey labels, so each label lights up as the thumb passes. */}
      {containerWidth > 0 && segmentWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          aria-hidden
          importantForAccessibility="no-hide-descendants"
          style={[{ position: 'absolute', top: padding, bottom: padding, left: padding, overflow: 'hidden' }, indicatorStyle]}
        >
          <Animated.View style={[{ position: 'absolute', top: 0, bottom: 0, left: 0, width: availableWidth }, labelsStyle]} className="flex-row">
            {normalizedOptions.map(option => (
              <View key={option.value} className="flex-1 items-center justify-center px-3">
                <Text className="text-center text-label font-medium text-ink-900" numberOfLines={1} ellipsizeMode="tail">{option.label}</Text>
              </View>
            ))}
          </Animated.View>
        </Animated.View>
      )}
    </View>
  );
}
