import * as React from 'react';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { twMerge } from '@/lib/tw-merge';

export type StatTileProps = {
  label: string;
  value: string | null;
  valueClassName?: string;
  /** Full-width row with the label left and the value right, for when side-by-side tiles can't fit the value. */
  stacked?: boolean;
  accessibilityLabel?: string;
  onLongPress?: () => void;
  testID?: string;
};

export function StatTile({ label, value, valueClassName, stacked = false, accessibilityLabel, onLongPress, testID }: StatTileProps) {
  return (
    <Pressable
      testID={testID}
      accessible
      accessibilityLabel={accessibilityLabel ?? (value ? `${label}, ${value}` : label)}
      aria-busy={value === null}
      onLongPress={onLongPress}
      delayLongPress={450}
      className={twMerge(
        'min-w-0 rounded-2xl bg-surface-container px-3 py-2.5',
        stacked ? 'min-h-12 flex-row items-center gap-3' : 'min-h-16 flex-1 basis-0 justify-center',
      )}
    >
      <Text numberOfLines={1} className={twMerge('text-meta text-ink-500', stacked && 'flex-1')}>{label}</Text>
      {value === null
        ? <View testID="stat-tile-placeholder" className={twMerge('h-6 rounded-md bg-border', stacked ? 'w-1/3' : 'w-2/3')} />
        : (
            <Text
              testID="stat-tile-value"
              numberOfLines={1}
              adjustsFontSizeToFit
              // `stat` is 18; a long value may shrink to 14 to stay on one line.
              minimumFontScale={14 / 18}
              className={twMerge('text-stat text-ink-900', valueClassName)}
              style={{ fontVariant: ['tabular-nums'] }}
            >
              {value}
            </Text>
          )}
    </Pressable>
  );
}
