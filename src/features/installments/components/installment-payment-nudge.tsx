import type { Installment } from '@/features/installments/schemas/installment-schema';
import type { Language } from '@/lib/i18n/resources';
import { CalendarCheck2 } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { Text } from '@/components/ui';
import { useInstallment } from '@/features/installments/api/use-installment';
import { isSameMonth } from '@/features/installments/utils/get-installment-schedule';
import { formatCurrency } from '@/lib/format/currency';
import { dateTimeFormat } from '@/lib/format/intl-cache';
import { timeZone } from '@/lib/format/locale';
import { useFormMotion } from '@/lib/theme/use-form-motion';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type InstallmentPaymentNudgeProps = {
  bookId: string;
  installment: Installment;
  /** ISO date of the payment being recorded. */
  date: string;
  locale: Language;
};

/**
 * A friendly heads-up, not a block: some plans are paid twice in a month on purpose.
 * Shown when a payment already exists in the same month as the chosen date.
 */
export function InstallmentPaymentNudge({ bookId, installment, date, locale }: InstallmentPaymentNudgeProps) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const motion = useFormMotion();
  const payments = useInstallment(bookId, installment.id).data?.payments;
  const earlier = payments
    ? payments.find(payment => isSameMonth(payment.dateIso, date))
    : installment.lastPaidAt && isSameMonth(installment.lastPaidAt, date)
      ? { dateIso: installment.lastPaidAt, amount: installment.amount }
      : undefined;

  if (!earlier)
    return null;
  const intl = locale === 'bn' ? 'bn' : 'en-GB';
  const month = dateTimeFormat(intl, { month: 'long', timeZone }).format(new Date(date));
  const paidOn = dateTimeFormat(intl, { day: 'numeric', month: 'short', timeZone }).format(new Date(earlier.dateIso));

  return (
    <Animated.View testID="installment-payment-nudge" entering={motion.entering} accessibilityRole="alert" className="mb-4 flex-row gap-3 rounded-[16px] bg-wheat-200 p-3">
      <CalendarCheck2 size={20} strokeWidth={1.75} color={colors['wheat-500']} />
      <View className="flex-1 gap-0.5">
        <Text className="text-row-title text-ink-900">{t('installments.pay.alreadyTitle', { month })}</Text>
        <Text className="text-meta text-ink-700" style={{ fontVariant: ['tabular-nums'] }}>
          {t('installments.pay.alreadyBody', { amount: formatCurrency(earlier.amount, locale, installment.currency), date: paidOn })}
        </Text>
      </View>
    </Animated.View>
  );
}
