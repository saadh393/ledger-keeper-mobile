import type { TFunction } from 'i18next';
import type { Installment } from '@/features/installments/schemas/installment-schema';
import type { Language } from '@/lib/i18n/resources';
import { formatProgress } from '@/features/installments/utils/format-progress';
import { formatCurrency } from '@/lib/format/currency';

export function describeInstallment(installment: Installment, locale: Language, t: TFunction): string {
  const money = (value: number) => formatCurrency(value, locale, installment.currency);
  return [
    installment.title,
    installment.category,
    t('installments.card.each', { amount: money(installment.amount) }),
    formatProgress(installment, locale, t),
    installment.status === 'completed' ? t('installments.card.completed') : null,
    installment.remainingAmount !== null && installment.status === 'active' ? t('installments.card.remaining', { amount: money(installment.remainingAmount) }) : null,
  ].filter(Boolean).join(', ');
}
