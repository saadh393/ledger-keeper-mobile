import type { LayoutChangeEvent } from 'react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { PixelRatio, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Defs, Line, LinearGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';
import { artifactMotion } from '@/features/assistant/components/artifacts/artifact-motion';
import { sampleIndices } from '@/features/assistant/utils/sample-indices';
import { fontFamily } from '@/lib/theme/font-family';
import { standardEasing } from '@/lib/theme/motion';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type TrendChartProps = {
  values: number[];
  labels: string[];
  peakLabel?: string;
};

const barsHeight = 124;
const maxLabels = 7;
const gap = 4;

function labelPosition(index: number, count: number, slot: number) {
  if (count > 1 && index === 0)
    return { x: 0, anchor: 'start' } as const;
  if (count > 1 && index === count - 1)
    return { x: count * slot, anchor: 'end' } as const;
  return { x: index * slot + slot / 2, anchor: 'middle' } as const;
}

/**
 * Bars rise out of the baseline: they sit in a layer clipped at the baseline
 * and slide up with one translateY on the UI thread. Rise starts once the
 * width is known, so the first frame is not a jump.
 */
function useRise(ready: boolean, distance: number) {
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(reducedMotion ? 1 : 0);
  React.useEffect(() => {
    if (ready && !reducedMotion)
      progress.set(withTiming(1, { duration: artifactMotion.chartMs, easing: standardEasing }));
  }, [ready, reducedMotion, progress]);
  return useAnimatedStyle(() => ({ transform: [{ translateY: (1 - progress.get()) * distance }] }));
}

export function TrendChart({ values, labels, peakLabel }: TrendChartProps) {
  const [width, setWidth] = React.useState(0);
  const colors = useThemeColors();
  const { i18n } = useTranslation();
  const fontSize = Math.round(12 * Math.min(PixelRatio.getFontScale(), 1.3));
  const peakHeight = fontSize + 10;
  const labelsHeight = fontSize + 10;
  const max = Math.max(0, ...values);
  const shown = sampleIndices(labels.length, maxLabels);
  const slot = values.length ? width / values.length : 0;
  const barWidth = Math.max(1, slot - gap);
  const baseline = peakHeight + barsHeight;
  const height = baseline + labelsHeight;
  const onLayout = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width);
  const rise = useRise(width > 0, baseline);

  return (
    <View testID="trend-chart" pointerEvents="none" onLayout={onLayout} style={{ height }}>
      {width > 0
        ? (
            <>
              <View style={[styles.bars, { height: baseline }]}>
                <Animated.View style={rise}>
                  <Svg width={width} height={baseline}>
                    <Defs>
                      {[['trend-bar', colors.link], ['trend-peak', colors['clay-500']]].map(([id, color]) => (
                        <LinearGradient key={id} id={id} x1="0" y1="1" x2="0" y2="0">
                          <Stop offset="0" stopColor={color} stopOpacity={0.35} />
                          <Stop offset="1" stopColor={color} stopOpacity={1} />
                        </LinearGradient>
                      ))}
                    </Defs>
                    {values.map((value, index) => {
                      const isPeak = Boolean(peakLabel) && value > 0 && value === max;
                      const barHeight = max > 0 && value > 0 ? Math.max(6, (value / max) * barsHeight) : 2;
                      const x = index * slot + gap / 2;
                      return (
                        <React.Fragment key={labels[index]}>
                          <Rect x={x} y={baseline - barHeight} width={barWidth} height={barHeight} rx={Math.min(barWidth / 2, barHeight / 2)} fill={isPeak ? 'url(#trend-peak)' : 'url(#trend-bar)'} />
                          {isPeak
                            ? <SvgText x={Math.min(Math.max(x + barWidth / 2, 30), width - 30)} y={baseline - barHeight - 6} fontSize={fontSize} fontFamily={fontFamily(600, i18n.language)} fill={colors['clay-500']} textAnchor="middle">{peakLabel}</SvgText>
                            : null}
                        </React.Fragment>
                      );
                    })}
                  </Svg>
                </Animated.View>
              </View>
              <Svg width={width} height={height}>
                <Line x1={0} x2={width} y1={baseline} y2={baseline} stroke={colors['border-strong']} strokeWidth={StyleSheet.hairlineWidth} />
                {[...shown].map((index) => {
                  const position = labelPosition(index, labels.length, slot);
                  return (
                    <SvgText key={labels[index]} x={position.x} y={height - 4} fontSize={fontSize} fontFamily={fontFamily(500, i18n.language)} fill={colors['ink-500']} textAnchor={position.anchor}>
                      {labels[index]}
                    </SvgText>
                  );
                })}
              </Svg>
            </>
          )
        : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bars: { position: 'absolute', top: 0, left: 0, right: 0, overflow: 'hidden' },
});
