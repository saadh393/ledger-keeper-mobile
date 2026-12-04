import type { InstallmentStatusFilter as StatusFilter } from '@/features/installments/schemas/installment-schema';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { FilterPills } from '@/components/ui/filter-pills';

export type InstallmentStatusFilterProps = {
  value: StatusFilter;
  onChange: (value: StatusFilter) => void;
};

const statuses = ['active', 'completed', 'all'] as const;

export function InstallmentStatusFilter({ value, onChange }: InstallmentStatusFilterProps) {
  const { t } = useTranslation();

  return (
    <View testID="installments-status" accessibilityRole="tablist" className="px-4 pt-3 pb-1">
      <FilterPills
        options={statuses.map(status => ({ value: status, label: t(`installments.status.${status}`), testID: `installments-status-${status}` }))}
        value={value}
        onChange={onChange}
      />
    </View>
  );
}
