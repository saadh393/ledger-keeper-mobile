import type { DebtStatusFilter } from '@/features/loans/schemas/debt-schema';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { FilterPills } from '@/components/ui/filter-pills';

export type LoanStatusFilterProps = {
  value: DebtStatusFilter;
  onChange: (value: DebtStatusFilter) => void;
};

const statuses = ['open', 'settled', 'all'] as const;

export function LoanStatusFilter({ value, onChange }: LoanStatusFilterProps) {
  const { t } = useTranslation();

  return (
    <View testID="loans-status" accessibilityRole="tablist" className="px-4 pt-3 pb-1">
      <FilterPills
        options={statuses.map(status => ({ value: status, label: t(`loans.status.${status}`), testID: `loans-status-${status}` }))}
        value={value}
        onChange={onChange}
      />
    </View>
  );
}
