import type { SharedValue } from 'react-native-reanimated';
import type { Debt } from '@/features/loans/schemas/debt-schema';
import type { Language } from '@/lib/i18n/resources';
import { HandCoins } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Meter, Text, ToneTile } from '@/components/ui';
import { ExpandChevron } from '@/components/ui/expandable';
import { isDebtOverdue } from '@/features/loans/utils/is-debt-overdue';
import { formatCurrency } from '@/lib/format/currency';
import { dateTimeFormat } from '@/lib/format/intl-cache';
import { timeZone } from '@/lib/format/locale';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type LoanRowHeaderProps = {
  debt: Debt;
  locale: Language;
  /** Expand spring, 0 closed → 1 open. */
  progress: SharedValue<number>;
};

/** Collapsed row: who, which way, what is still owed. Everything else lives in the expanded details. */
export function LoanRowHeader({ debt, locale, progress }: LoanRowHeaderProps) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const lent = debt.direction === 'lent';
  const settled = debt.status === 'settled';
  const overdue = isDebtOverdue(debt);
  const money = (value: number) => formatCurrency(value, locale, debt.currency);
  const status = settled
    ? { text: t('loans.row.settled'), color: colors['ink-500'] }
    : overdue
      ? { text: t('loans.row.overdue'), color: colors['clay-500'] }
      : debt.dueDateIso
        ? { text: t('loans.row.due', { date: dateTimeFormat(locale === 'bn' ? 'bn' : 'en-GB', { day: 'numeric', month: 'short', timeZone }).format(new Date(debt.dueDateIso)) }), color: colors['ink-500'] }
        : null;

  return (
    <View className="gap-3 py-3">
      <View className="flex-row items-center gap-3">
        <ToneTile tone={lent ? 'income' : 'expense'} icon={HandCoins} iconSize={18} />
        <View className="min-w-0 flex-1 gap-0.5">
          <Text testID="loan-summary-person" numberOfLines={1} className="text-row-title text-ink-900">{debt.counterparty}</Text>
          <View className="flex-row items-center gap-1.5">
            <Text className="text-meta text-ink-700">{t(lent ? 'loans.direction.lent' : 'loans.direction.borrowed')}</Text>
            {status
              ? (
                  <>
                    <Text className="text-meta text-ink-500">·</Text>
                    <Text testID="loan-row-status" numberOfLines={1} className="shrink text-meta" style={{ color: status.color }}>{status.text}</Text>
                  </>
                )
              : null}
          </View>
        </View>
        <View className="shrink-0 items-end">
          <Text testID="loan-summary-outstanding" className={`text-amount ${settled ? 'text-ink-500' : lent ? 'text-forest-500' : 'text-ink-900'}`} style={{ fontVariant: ['tabular-nums'] }}>
            {money(settled ? debt.amount : debt.outstanding)}
          </Text>
          {settled ? null : <Text testID="loan-summary-original" className="text-meta text-ink-500" style={{ fontVariant: ['tabular-nums'] }}>{t('loans.row.of', { amount: money(debt.amount) })}</Text>}
        </View>
        <ExpandChevron progress={progress} />
      </View>
      <Meter testID="loan-summary-progress" percent={debt.amount > 0 ? (debt.repaid / debt.amount) * 100 : 0} className="h-1" color={colors[lent ? 'forest-500' : 'clay-500']} />
    </View>
  );
}
