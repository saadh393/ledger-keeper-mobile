import * as React from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedProps, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { useCSSVariable } from 'uniwind';
import { Text } from '@/components/ui';
import { artifactMotion } from '@/features/assistant/components/artifacts/artifact-motion';
import { donutSegments } from '@/features/assistant/utils/donut-segments';
import { standardEasing } from '@/lib/theme/motion';

export type CategoryDonutProps = {
  items: { name: string; value: number; color: string }[];
  totalLabel: string;
  totalValue: string;
};

const size = 148;
const stroke = 14;
const radius = (size - stroke) / 2;
const circumference = 2 * Math.PI * radius;
const center = size / 2;
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/**
 * Draw-in: a track-colored cover ring sits on top of the segments. Sliding
 * its dash offset uncovers them clockwise. Only one number animates, on the
 * UI thread.
 */
function useDrawIn() {
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(reducedMotion ? 1 : 0);
  React.useEffect(() => {
    if (!reducedMotion)
      progress.set(withTiming(1, { duration: artifactMotion.chartMs, easing: standardEasing }));
  }, [reducedMotion, progress]);
  return useAnimatedProps(() => ({ strokeDashoffset: -progress.get() * circumference }));
}

export function CategoryDonut({ items, totalLabel, totalValue }: CategoryDonutProps) {
  const track = useCSSVariable('--color-paper-100');
  const segments = donutSegments(items.map(item => item.value), circumference);
  const coverProps = useDrawIn();

  return (
    <View testID="category-donut" pointerEvents="none" className="items-center justify-center self-center" style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle cx={center} cy={center} r={radius} stroke={String(track)} strokeWidth={stroke} fill="none" />
        {segments.map((segment, index) => (
          <Circle
            key={items[index].name}
            cx={center}
            cy={center}
            r={radius}
            stroke={items[index].color}
            strokeWidth={stroke}
            fill="none"
            strokeDasharray={`${segment.length} ${circumference}`}
            strokeDashoffset={-segment.offset}
            rotation={-90}
            origin={`${center}, ${center}`}
          />
        ))}
        <AnimatedCircle
          cx={center}
          cy={center}
          r={radius}
          stroke={String(track)}
          strokeWidth={stroke + 1}
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          animatedProps={coverProps}
          rotation={-90}
          origin={`${center}, ${center}`}
        />
      </Svg>
      <Text className="text-meta text-ink-500">{totalLabel}</Text>
      <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} className="px-5 text-title font-semibold text-ink-900" style={{ fontVariant: ['tabular-nums'] }}>{totalValue}</Text>
    </View>
  );
}
