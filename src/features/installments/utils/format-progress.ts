import type { TFunction } from 'i18next';
import type { Installment } from '@/features/installments/schemas/installment-schema';
import type { Language } from '@/lib/i18n/resources';
import { formatNumber } from '@/lib/format/number';

export function formatProgress(installment: Pick<Installment, 'paidCount' | 'totalCount'>, locale: Language, t: TFunction): string {
  const paid = formatNumber(installment.paidCount, locale);
  if (installment.totalCount === null)
    return t('installments.card.paidOnly', { paid });
  return t('installments.card.progress', { paid, total: formatNumber(installment.totalCount, locale) });
}
