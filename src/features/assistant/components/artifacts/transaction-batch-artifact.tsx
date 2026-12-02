import type { TransactionBatchArtifactData } from '@/features/assistant/schemas/transaction-artifact-schemas';
import { Check } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Text } from '@/components/ui';
import { ArtifactCard } from '@/features/assistant/components/artifacts/artifact-card';
import { ArtifactNet } from '@/features/assistant/components/artifacts/artifact-net';
import { ArtifactTransactionRow } from '@/features/assistant/components/artifacts/artifact-transaction-row';
import { describeTransaction } from '@/features/assistant/utils/describe-transaction';
import { getFlow } from '@/features/assistant/utils/get-flow';
import { formatCurrency } from '@/lib/format/currency';
import { formatNumber } from '@/lib/format/number';
import { resolveLanguage } from '@/lib/i18n/resolve-language';

export type TransactionBatchArtifactProps = {
  data: TransactionBatchArtifactData;
  currency: string;
};

export function TransactionBatchArtifact({ data, currency }: TransactionBatchArtifactProps) {
  const { t, i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const { income, expense } = getFlow(data.rows);
  const flow = income + expense;
  const label = t('assistant.artifacts.saved', { count: data.rows.length, total: formatNumber(data.rows.length, locale) });
  const summary = [label, ...data.rows.map(row => describeTransaction(row, { locale, currency }, t))].join('. ');

  return (
    <ArtifactCard
      testID="transaction-batch-artifact"
      label={label}
      icon={Check}
      tone={data.net >= 0 ? 'income' : 'expense'}
      meta={<ArtifactNet value={data.net} currency={currency} />}
      summary={summary}
    >
      {flow > 0
        ? (
            <View testID="transaction-batch-artifact-flow" className="pt-3">
              <View aria-hidden className="h-1.5 flex-row gap-0.5 overflow-hidden rounded-full">
                {income > 0 ? <View className="rounded-full bg-forest-500" style={{ width: `${(income / flow) * 100}%` }} /> : null}
                {expense > 0 ? <View className="flex-1 rounded-full bg-clay-500" /> : null}
              </View>
              <View className="mt-1.5 flex-row justify-between">
                <Text className="text-meta text-ink-500" style={{ fontVariant: ['tabular-nums'] }}>{t('assistant.artifacts.in', { amount: formatCurrency(income, locale, currency) })}</Text>
                <Text className="text-meta text-ink-500" style={{ fontVariant: ['tabular-nums'] }}>{t('assistant.artifacts.out', { amount: formatCurrency(expense, locale, currency) })}</Text>
              </View>
            </View>
          )
        : null}
      <View className="-mx-4 pt-1">
        {data.rows.map(row => (
          <View key={row.id} testID="transaction-batch-artifact-row" className="border-b border-border last:border-b-0">
            <ArtifactTransactionRow row={row} currency={currency} />
          </View>
        ))}
      </View>
    </ArtifactCard>
  );
}
