import type { SummaryArtifactData } from '@/features/assistant/schemas/transaction-artifact-schemas';
import { ChartColumn } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Meter, Text } from '@/components/ui';
import { ArtifactCard } from '@/features/assistant/components/artifacts/artifact-card';
import { SummaryArtifactStat } from '@/features/assistant/components/artifacts/summary-artifact-stat';
import { formatDelta } from '@/features/assistant/utils/format-delta';
import { formatSummaryPeriod } from '@/features/assistant/utils/format-summary-period';
import { sharePercent } from '@/features/assistant/utils/share-percent';
import { formatStat } from '@/features/ledger/utils/format-stat';
import { netPositionLabel } from '@/features/ledger/utils/stat-labels';
import { formatCurrency } from '@/lib/format/currency';
import { formatNumber } from '@/lib/format/number';
import { resolveLanguage } from '@/lib/i18n/resolve-language';
import { useThemeColors } from '@/lib/theme/use-theme-colors';
import { withAlpha } from '@/lib/theme/with-alpha';

export type SummaryArtifactProps = {
  data: SummaryArtifactData;
  currency: string;
};

export function SummaryArtifact({ data, currency }: SummaryArtifactProps) {
  const { t, i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const themeColors = useThemeColors();
  const scope = data.categories?.length ? t('assistant.artifacts.forCategories', { names: data.categories.join(', ') }) : null;
  const period = [formatSummaryPeriod(data, locale) ?? t('assistant.artifacts.allTime'), scope].filter(Boolean).join(' ');
  const income = formatCurrency(data.income, locale, currency);
  const expense = formatCurrency(data.expense, locale, currency);

  if (data.kind) {
    const isIncome = data.kind === 'income';
    const label = `${t(isIncome ? 'ledger.types.income' : 'ledger.types.expense')} · ${period}`;
    const totalLabel = t(isIncome ? 'assistant.artifacts.totalIncome' : 'assistant.artifacts.totalExpense');
    const total = isIncome ? income : expense;
    return (
      <ArtifactCard testID="summary-artifact" label={label} icon={ChartColumn} tone={data.kind} summary={[label, `${totalLabel} ${total}`].join(', ')}>
        <View testID={`summary-artifact-${data.kind}`} className="pt-2">
          <Text className="text-meta text-ink-500">{totalLabel}</Text>
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} className={`mt-0.5 text-headline tabular-nums ${isIncome ? 'text-forest-500' : 'text-clay-500'}`}>{total}</Text>
        </View>
      </ArtifactCard>
    );
  }

  const net = formatStat({ label: netPositionLabel, value: data.net, delta: '' }, locale, currency);
  const spentShare = data.income > 0 ? sharePercent(data.expense, data.income) : data.expense > 0 ? 100 : 0;
  const spentLabel = data.income > 0
    ? t('ledger.stats.spentShare', { percent: formatNumber(spentShare, locale) })
    : t('assistant.artifacts.noIncome');
  const label = `${t('assistant.artifacts.summary')} · ${period}`;
  const incomeDelta = formatDelta(data.incomeDelta, locale);
  const expenseDelta = formatDelta(data.expenseDelta, locale);
  const summary = [
    label,
    `${t('ledger.stats.netPosition')} ${net.value}`,
    [t('ledger.stats.income'), income, incomeDelta].filter(Boolean).join(' '),
    [t('ledger.stats.expense'), expense, expenseDelta].filter(Boolean).join(' '),
    spentLabel,
  ].join(', ');

  return (
    <ArtifactCard testID="summary-artifact" label={label} icon={ChartColumn} tone={data.net >= 0 ? 'income' : 'expense'} summary={summary}>
      <View className="gap-4 pt-2">
        <View testID="summary-artifact-net">
          <Text className="text-meta text-ink-500">{t('ledger.stats.netPosition')}</Text>
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} className={`mt-0.5 text-headline tabular-nums ${net.valueClassName ?? 'text-ink-900'}`}>{net.value}</Text>
        </View>
        <View className="flex-row gap-3">
          <SummaryArtifactStat testID="summary-artifact-income" label={t('ledger.stats.income')} value={income} dotClassName="bg-forest-500" delta={incomeDelta} />
          <SummaryArtifactStat testID="summary-artifact-expense" label={t('ledger.stats.expense')} value={expense} dotClassName="bg-clay-500" delta={expenseDelta} />
        </View>
        <View className="gap-1.5">
          <Meter testID="summary-artifact-spent" percent={spentShare} className="h-2" color={themeColors['clay-500']} trackColor={withAlpha(themeColors['forest-500'], 0.28)} />
          <Text className="text-meta text-ink-500">{spentLabel}</Text>
        </View>
      </View>
    </ArtifactCard>
  );
}
