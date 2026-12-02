import type { TransactionListArtifactData } from '@/features/assistant/schemas/transaction-artifact-schemas';
import { Table } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Text } from '@/components/ui';
import { ArtifactCard } from '@/features/assistant/components/artifacts/artifact-card';
import { ArtifactNet } from '@/features/assistant/components/artifacts/artifact-net';
import { ArtifactRows } from '@/features/assistant/components/artifacts/artifact-rows';
import { ArtifactTransactionRow } from '@/features/assistant/components/artifacts/artifact-transaction-row';
import { ShowAllButton } from '@/features/assistant/components/artifacts/show-all-button';
import { getNet } from '@/features/assistant/utils/get-net';
import { getVisibleRows } from '@/features/assistant/utils/get-visible-rows';
import { formatNumber } from '@/lib/format/number';
import { resolveLanguage } from '@/lib/i18n/resolve-language';

export type TransactionListArtifactProps = {
  data: TransactionListArtifactData;
  currency: string;
  artifactId?: string;
};

export function TransactionListArtifact({ data, currency, artifactId }: TransactionListArtifactProps) {
  const { t, i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const [showAll, setShowAll] = React.useState(false);
  const label = t('assistant.artifacts.transactions', { count: data.rows.length, total: formatNumber(data.rows.length, locale) });

  return (
    <ArtifactCard
      testID="transaction-list-artifact"
      label={label}
      icon={Table}
      meta={data.rows.length ? <ArtifactNet value={getNet(data.rows)} currency={currency} /> : null}
      footer={<ShowAllButton testID="transaction-list-artifact-show-all" count={data.rows.length} showAll={showAll} onPress={() => setShowAll(true)} />}
    >
      {data.rows.length
        ? (
            <View className="-mx-4 -mb-2">
              <ArtifactRows inset={68}>
                {getVisibleRows(data.rows, showAll).map((row, index) => (
                  <View key={row.id || index} testID="transaction-list-artifact-row">
                    <ArtifactTransactionRow row={row} currency={currency} artifactId={artifactId} />
                  </View>
                ))}
              </ArtifactRows>
            </View>
          )
        : <Text testID="transaction-list-artifact-empty" className="py-2 text-meta text-ink-500">{t('assistant.artifacts.noTransactions')}</Text>}
    </ArtifactCard>
  );
}
