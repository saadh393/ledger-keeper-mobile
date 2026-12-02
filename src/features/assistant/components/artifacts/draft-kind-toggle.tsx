import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { DraftChoiceChips } from '@/features/assistant/components/artifacts/draft-choice-chips';

export type DraftKindToggleProps = {
  value: 'income' | 'expense' | null;
  onChange: (kind: 'income' | 'expense') => void;
  disabled: boolean;
};

export function DraftKindToggle({ value, onChange, disabled }: DraftKindToggleProps) {
  const { t } = useTranslation();
  const options = [
    { value: 'expense' as const, label: t('ledger.types.expense') },
    { value: 'income' as const, label: t('ledger.types.income') },
  ];

  return (
    <View className="mb-4">
      <DraftChoiceChips testID="draft-kind" options={options} value={value} onChange={onChange} disabled={disabled} />
    </View>
  );
}
