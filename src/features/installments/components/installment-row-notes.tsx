import type { Installment } from '@/features/installments/schemas/installment-schema';
import type { Language } from '@/lib/i18n/resources';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Text } from '@/components/ui';
import { formatNumber } from '@/lib/format/number';

export type InstallmentRowNotesProps = {
  installment: Installment;
  locale: Language;
};

export function InstallmentRowNotes({ installment, locale }: InstallmentRowNotesProps) {
  const { t } = useTranslation();
  const notes = [
    installment.priorPaidCount > 0 ? t('installments.payments.prior', { count: installment.priorPaidCount, paid: formatNumber(installment.priorPaidCount, locale) }) : null,
    installment.reminderDay && installment.status === 'active' ? t('installments.details.reminder', { day: formatNumber(installment.reminderDay, locale) }) : null,
  ].filter(Boolean);

  if (!notes.length)
    return null;
  return (
    <View testID="installment-row-notes" className="gap-1">
      {notes.map(note => <Text key={note} className="text-meta text-ink-500">{note}</Text>)}
    </View>
  );
}
