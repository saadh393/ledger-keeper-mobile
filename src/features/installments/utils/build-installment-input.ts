import type { InstallmentFormValues } from '@/features/installments/schemas/installment-form-schema';
import { parseCount } from '@/features/installments/schemas/installment-form-schema';
import { parseAmount } from '@/features/ledger/schemas/amount-schema';

export type InstallmentInput = {
  title: string;
  category: string;
  amount: number;
  totalCount: number | null;
  priorPaidCount: number;
  reminderDay: number | null;
};

export function buildInstallmentInput(values: InstallmentFormValues): InstallmentInput {
  const totalCount = values.totalCount.trim() ? parseCount(values.totalCount) : null;
  return {
    title: values.title.trim(),
    category: values.category.trim(),
    amount: parseAmount(values.amount),
    totalCount,
    priorPaidCount: totalCount !== null && values.priorPaidCount.trim() ? parseCount(values.priorPaidCount) : 0,
    reminderDay: values.reminder ? parseCount(values.reminderDay) : null,
  };
}
