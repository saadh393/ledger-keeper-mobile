import type { Debt } from '@/features/loans/schemas/debt-schema';
import type { LoanActions } from '@/features/loans/types';
import type { Language } from '@/lib/i18n/resources';
import { CalendarClock, CalendarDays, Pencil, StickyNote, Trash2 } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, Text } from '@/components/ui';
import { DetailIconAction, DetailInfoRow, DetailStat } from '@/components/ui/detail-parts';
import { ExpandItem } from '@/components/ui/expandable';
import { LoanRepaymentHistory } from '@/features/loans/components/loan-repayment-history';
import { formatCurrency } from '@/lib/format/currency';
import { formatDate } from '@/lib/format/date';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type LoanRowDetailsProps = LoanActions & {
  bookId: string;
  debt: Debt;
  locale: Language;
};

export function LoanRowDetails({ bookId, debt, locale, onEdit, onRepay, onDelete, onUndo }: LoanRowDetailsProps) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const money = (value: number) => formatCurrency(value, locale, debt.currency);
  const lent = debt.direction === 'lent';

  return (
    <View testID="loan-row-details" className="gap-4 px-4 pb-4">
      <ExpandItem index={0}>
        <View className="flex-row flex-wrap gap-2">
          <DetailStat label={t('loans.details.amount')} value={money(debt.amount)} />
          <DetailStat label={t('loans.details.repaid')} value={money(debt.repaid)} tone="forest" />
          <DetailStat label={t('loans.details.outstanding')} value={money(debt.outstanding)} tone={lent ? 'forest' : 'clay'} />
        </View>
      </ExpandItem>
      <ExpandItem index={1}>
        <View className="gap-1">
          <DetailInfoRow icon={CalendarDays} label={t('loans.details.date')} value={formatDate(debt.dateIso, locale)} />
          {debt.dueDateIso ? <DetailInfoRow icon={CalendarClock} label={t('loans.details.due')} value={formatDate(debt.dueDateIso, locale)} /> : null}
          {debt.note ? <DetailInfoRow testID="loan-row-note" icon={StickyNote} label={t('loans.details.note')} value={debt.note} /> : null}
        </View>
      </ExpandItem>
      <ExpandItem index={2}>
        <View className="gap-1">
          <Text className="text-label text-ink-500">{t('loans.details.repayments')}</Text>
          <LoanRepaymentHistory bookId={bookId} debt={debt} locale={locale} onUndo={onUndo} />
        </View>
      </ExpandItem>
      <ExpandItem index={3}>
        <View className="flex-row items-center gap-2">
          {debt.status === 'open'
            ? <Button testID="loan-row-repay" size="compact" className="flex-1" label={t('loans.actions.repay')} onPress={() => onRepay(debt)} />
            : <View className="flex-1" />}
          <DetailIconAction testID="loan-row-edit" icon={Pencil} label={t('loans.actions.edit')} color={colors['ink-900']} onPress={() => onEdit(debt)} />
          <DetailIconAction testID="loan-row-delete" icon={Trash2} label={t('loans.actions.delete')} color={colors['clay-500']} onPress={() => onDelete(debt)} />
        </View>
      </ExpandItem>
    </View>
  );
}
