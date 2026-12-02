import * as React from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui';

export type LedgerDayHeaderProps = {
  label: string;
  total: string;
};

export function LedgerDayHeader({ label, total }: LedgerDayHeaderProps) {
  return (
    <View testID="ledger-day-header" accessibilityRole="header" accessibilityLabel={`${label}, ${total}`} className="flex-row items-baseline justify-between px-4 pt-4 pb-1">
      <Text testID="ledger-day-label" className="text-label text-ink-500 tabular-nums">{label}</Text>
      <Text testID="ledger-day-total" className="text-label text-ink-700 tabular-nums">{total}</Text>
    </View>
  );
}
