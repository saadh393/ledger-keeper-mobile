import type { Installment } from '@/features/installments/schemas/installment-schema';
import type { Language } from '@/lib/i18n/resources';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Text } from '@/components/ui';
import { InstallmentSummary } from '@/features/installments/components/installment-summary';
import { formatCurrency } from '@/lib/format/currency';
import { formatNumber } from '@/lib/format/number';

export type InstallmentPaymentsHeaderProps = {
  installment: Installment;
  locale: Language;
};

export function InstallmentPaymentsHeader({ installment, locale }: InstallmentPaymentsHeaderProps) {
  const { t } = useTranslation();

  return (
    <View testID="installment-payments-header" className="mb-2 gap-1 border-b border-border px-4 pb-3">
      <InstallmentSummary installment={installment} locale={locale} />
      {installment.paidAmount === undefined
        ? null
        : (
            <Text testID="installment-payments-paid-amount" className="text-meta text-ink-700" style={{ fontVariant: ['tabular-nums'] }}>
              {t('installments.payments.paidAmount', { amount: formatCurrency(installment.paidAmount, locale, installment.currency) })}
            </Text>
          )}
      {installment.priorPaidCount > 0
        ? (
            <Text testID="installment-payments-prior" className="text-meta text-ink-500">
              {t('installments.payments.prior', { count: installment.priorPaidCount, paid: formatNumber(installment.priorPaidCount, locale) })}
            </Text>
          )
        : null}
    </View>
  );
}
