import type { LucideIcon } from 'lucide-react-native';
import type { Installment } from '@/features/installments/schemas/installment-schema';
import type { InstallmentActions } from '@/features/installments/types';
import type { Language } from '@/lib/i18n/resources';
import { BellRing, History, Pencil, Tag, Trash2 } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Button, Text } from '@/components/ui';
import { ExpandItem } from '@/features/installments/components/installment-expand';
import { InstallmentPaymentHistory } from '@/features/installments/components/installment-payment-history';
import { parseReminderTime, useReminderTimesStore } from '@/features/installments/store/use-reminder-times-store';
import { formatCurrency } from '@/lib/format/currency';
import { formatNumber } from '@/lib/format/number';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type InstallmentRowDetailsProps = InstallmentActions & {
  bookId: string;
  installment: Installment;
  locale: Language;
};

function Stat({ label, value, tone }: { label: string; value: string; tone?: 'forest' | 'clay' }) {
  const color = tone === 'forest' ? 'text-forest-500' : tone === 'clay' ? 'text-clay-500' : 'text-ink-900';
  return (
    <View className="min-w-[88px] flex-1 gap-0.5 rounded-[12px] bg-paper-200 px-3 py-2">
      <Text className="text-meta text-ink-500">{label}</Text>
      <Text numberOfLines={1} adjustsFontSizeToFit className={`text-row-title font-semibold ${color}`} style={{ fontVariant: ['tabular-nums'] }}>{value}</Text>
    </View>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  const colors = useThemeColors();
  return (
    <View className="min-h-[32px] flex-row items-center gap-3">
      <Icon size={16} strokeWidth={1.75} color={colors['ink-500']} />
      <Text className="flex-1 text-body text-ink-700">{label}</Text>
      <Text numberOfLines={1} className="shrink text-body text-ink-900" style={{ fontVariant: ['tabular-nums'] }}>{value}</Text>
    </View>
  );
}

function IconAction({ icon: Icon, label, testID, color, onPress }: { icon: LucideIcon; label: string; testID: string; color: string; onPress: () => void }) {
  return (
    <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={label} onPress={onPress} className="size-11 items-center justify-center rounded-full bg-paper-200 active:opacity-70">
      <Icon size={18} strokeWidth={1.75} color={color} />
    </Pressable>
  );
}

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
        const clock = new Intl.DateTimeFormat(locale === 'bn' ? 'bn' : 'en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).format(new Date(Date.UTC(2000, 0, 1, hour, minute)));
        return t('installments.details.reminderAt', { day: formatNumber(installment.reminderDay, locale), time: clock });
      })()
    : null;

  return (
    <View testID="installment-row-details" className="gap-4 px-4 pb-4">
      <ExpandItem index={0}>
        <View className="flex-row flex-wrap gap-2">
          <Stat label={t('installments.details.paid')} value={money(paidAmount)} tone="forest" />
          {installment.remainingAmount === null ? null : <Stat label={t('installments.details.remaining')} value={money(installment.remainingAmount)} tone="clay" />}
          {left === null ? null : <Stat label={t('installments.details.left')} value={formatNumber(left, locale)} />}
        </View>
      </ExpandItem>
      <ExpandItem index={1}>
        <View testID="installment-row-notes" className="gap-1">
          {installment.category ? <InfoRow icon={Tag} label={t('installments.form.category')} value={installment.category} /> : null}
          {reminder ? <InfoRow icon={BellRing} label={t('installments.details.reminderLabel')} value={reminder} /> : null}
          {installment.priorPaidCount > 0 ? <InfoRow icon={History} label={t('installments.form.priorPaid')} value={formatNumber(installment.priorPaidCount, locale)} /> : null}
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
          <IconAction testID="installment-row-edit" icon={Pencil} label={t('installments.actions.edit')} color={colors['ink-900']} onPress={() => onEdit(installment)} />
          <IconAction testID="installment-row-delete" icon={Trash2} label={t('installments.actions.delete')} color={colors['clay-500']} onPress={() => onDelete(installment)} />
        </View>
      </ExpandItem>
    </View>
  );
}
