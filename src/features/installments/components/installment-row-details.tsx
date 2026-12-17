import type { Installment } from '@/features/installments/schemas/installment-schema';
import type { InstallmentActions } from '@/features/installments/types';
import type { Language } from '@/lib/i18n/resources';
import { BellRing, History, Pencil, Tag, Trash2 } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, Text } from '@/components/ui';
import { DetailIconAction, DetailInfoRow, DetailStat } from '@/components/ui/detail-parts';
import { ExpandItem } from '@/components/ui/expandable';
import { InstallmentPaymentHistory } from '@/features/installments/components/installment-payment-history';
import { parseReminderTime, useReminderTimesStore } from '@/features/installments/store/use-reminder-times-store';
import { formatCurrency } from '@/lib/format/currency';
import { dateTimeFormat } from '@/lib/format/intl-cache';
import { formatNumber } from '@/lib/format/number';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type InstallmentRowDetailsProps = InstallmentActions & {
  bookId: string;
  installment: Installment;
  locale: Language;
};

export function InstallmentRowDetails({ bookId, installment, locale, onEdit, onPay, onDelete, onUndo }: InstallmentRowDetailsProps) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const time = useReminderTimesStore(state => state.times[installment.id]);
  const money = (value: number) => formatCurrency(value, locale, installment.currency);
  // The backend's paidAmount counts payments recorded in the app only; add the
  // installments paid before the plan was added, so Paid matches the 4/28 count.
  const paidAmount = installment.paidAmount === undefined
    ? installment.paidCount * installment.amount
    : installment.paidAmount + installment.priorPaidCount * installment.amount;
  const left = installment.totalCount === null ? null : Math.max(0, installment.totalCount - installment.paidCount);
  const active = installment.status === 'active';
  const reminder = installment.reminderDay && active
    ? (() => {
        const { hour, minute } = parseReminderTime(time);
        const clock = dateTimeFormat(locale === 'bn' ? 'bn' : 'en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).format(new Date(Date.UTC(2000, 0, 1, hour, minute)));
        return t('installments.details.reminderAt', { day: formatNumber(installment.reminderDay, locale), time: clock });
      })()
    : null;

  return (
    <View testID="installment-row-details" className="gap-4 pb-4">
      <ExpandItem index={0}>
        <View className="flex-row flex-wrap gap-2">
          <DetailStat label={t('installments.details.paid')} value={money(paidAmount)} tone="forest" />
          {installment.remainingAmount === null ? null : <DetailStat label={t('installments.details.remaining')} value={money(installment.remainingAmount)} tone="clay" />}
          {left === null ? null : <DetailStat label={t('installments.details.left')} value={formatNumber(left, locale)} />}
        </View>
      </ExpandItem>
      <ExpandItem index={1}>
        <View testID="installment-row-notes" className="gap-1">
          {installment.category ? <DetailInfoRow icon={Tag} label={t('installments.form.category')} value={installment.category} /> : null}
          {reminder ? <DetailInfoRow icon={BellRing} label={t('installments.details.reminderLabel')} value={reminder} /> : null}
          {installment.priorPaidCount > 0 ? <DetailInfoRow icon={History} label={t('installments.form.priorPaid')} value={formatNumber(installment.priorPaidCount, locale)} /> : null}
        </View>
      </ExpandItem>
      <ExpandItem index={2}>
        <View className="gap-1">
          <Text className="text-label text-ink-500">{t('installments.details.payments')}</Text>
          <InstallmentPaymentHistory bookId={bookId} installment={installment} locale={locale} onUndo={onUndo} />
        </View>
      </ExpandItem>
      <ExpandItem index={3}>
        <View className="flex-row items-center gap-2">
          {active
            ? <Button testID="installment-row-pay" size="compact" className="flex-1" label={t('installments.actions.pay')} onPress={() => onPay(installment)} />
            : <View className="flex-1" />}
          <DetailIconAction testID="installment-row-edit" icon={Pencil} label={t('installments.actions.edit')} color={colors['ink-900']} onPress={() => onEdit(installment)} />
          <DetailIconAction testID="installment-row-delete" icon={Trash2} label={t('installments.actions.delete')} color={colors['clay-500']} onPress={() => onDelete(installment)} />
        </View>
      </ExpandItem>
    </View>
  );
}
