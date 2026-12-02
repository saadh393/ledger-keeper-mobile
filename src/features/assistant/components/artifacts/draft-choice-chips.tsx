import * as React from 'react';
import { View } from 'react-native';
import { Chip } from '@/components/ui';

export type DraftChoiceChipsProps<T extends string> = {
  options: { value: T; label: string }[];
  value: T | null;
  onChange: (value: T) => void;
  disabled: boolean;
  testID: string;
};

export function DraftChoiceChips<T extends string>({ options, value, onChange, disabled, testID }: DraftChoiceChipsProps<T>) {
  return (
    <View accessibilityRole="radiogroup" className="flex-row flex-wrap gap-2">
      {options.map(option => (
        <Chip
          key={option.value}
          testID={`${testID}-${option.value}`}
          accessibilityRole="radio"
          accessibilityState={{ checked: value === option.value, disabled }}
          label={option.label}
          selected={value === option.value}
          disabled={disabled}
          onPress={() => onChange(option.value)}
        />
      ))}
    </View>
  );
}
