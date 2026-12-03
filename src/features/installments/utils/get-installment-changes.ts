import type { InstallmentFormValues } from '@/features/installments/schemas/installment-form-schema';
import type { Installment } from '@/features/installments/schemas/installment-schema';
import type { InstallmentInput } from '@/features/installments/utils/build-installment-input';
import { buildInstallmentInput } from '@/features/installments/utils/build-installment-input';

export function getInstallmentChanges(installment: Installment, values: InstallmentFormValues): Partial<InstallmentInput> {
  const next = buildInstallmentInput(values);
  const current: InstallmentInput = {
    title: installment.title,
    category: installment.category ?? '',
    amount: installment.amount,
    totalCount: installment.totalCount,
    priorPaidCount: installment.priorPaidCount,
    reminderDay: installment.reminderDay ?? null,
  };
  const keys = Object.keys(next) as (keyof InstallmentInput)[];
  return Object.fromEntries(keys.filter(key => next[key] !== current[key]).map(key => [key, next[key]]));
}
