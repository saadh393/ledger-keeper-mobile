import * as React from 'react';
import { Pressable } from 'react-native';
import { Text } from '@/components/ui';
import { twMerge } from '@/lib/tw-merge';

export type LedgerMonthCellProps = {
  month: number;
  label: string;
  selected: boolean;
  disabled: boolean;
  onSelect: (month: number) => void;
};

export function LedgerMonthCell({ month, label, selected, disabled, onSelect }: LedgerMonthCellProps) {
  return (
    <Pressable
      testID={`ledger-month-cell-${month}`}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={() => onSelect(month)}
      className={twMerge('h-11 basis-[23%] items-center justify-center rounded-full', selected ? 'bg-selected' : 'bg-paper-200 active:opacity-80', disabled && 'opacity-35')}
    >
      <Text className={twMerge('text-row-title font-medium', selected ? 'text-on-selected' : 'text-ink-900')}>{label}</Text>
    </Pressable>
  );
}
