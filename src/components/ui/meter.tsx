import * as React from 'react';
import { View } from 'react-native';
import { twMerge } from '@/lib/tw-merge';

export type MeterProps = {
  percent: number;
  className?: string;
  fillClassName?: string;
  fillColor?: string;
  testID?: string;
};

export function Meter({ percent, className, fillClassName, fillColor, testID }: MeterProps) {
  const width = Math.min(100, Math.max(0, percent));

  return (
    <View aria-hidden className={twMerge('h-1.5 overflow-hidden rounded-full bg-paper-200', className)}>
      <View testID={testID} className={twMerge('h-full rounded-full bg-link', fillClassName)} style={{ width: `${width}%`, backgroundColor: fillColor }} />
    </View>
  );
}
