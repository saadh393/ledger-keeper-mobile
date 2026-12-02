import * as React from 'react';
import { View } from 'react-native';
import { useThemeColors } from '@/lib/theme/use-theme-colors';
import { withAlpha } from '@/lib/theme/with-alpha';
import { twMerge } from '@/lib/tw-merge';

export type MeterProps = {
  percent: number;
  color?: string;
  trackColor?: string;
  className?: string;
  testID?: string;
};

const trackAlpha = 0.2;

export function Meter({ percent, color, trackColor, className, testID }: MeterProps) {
  const themeColors = useThemeColors();
  const fill = color ?? themeColors.link;
  const width = Math.min(100, Math.max(0, percent));

  return (
    <View aria-hidden className={twMerge('h-1.5 overflow-hidden rounded-full', className)} style={{ backgroundColor: trackColor ?? withAlpha(fill, trackAlpha) }}>
      <View testID={testID} className="h-full rounded-full" style={{ width: `${width}%`, backgroundColor: fill }} />
    </View>
  );
}
