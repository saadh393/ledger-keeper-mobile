import type { ArtifactTransaction } from '@/features/assistant/schemas/transaction-artifact-schemas';
import { PencilLine } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { ArtifactCard } from '@/features/assistant/components/artifacts/artifact-card';
import { ArtifactTransactionRow } from '@/features/assistant/components/artifacts/artifact-transaction-row';

export type TransactionArtifactProps = {
  data: ArtifactTransaction;
  currency: string;
  artifactId?: string;
};

export function TransactionArtifact({ data, currency, artifactId }: TransactionArtifactProps) {
  const { t } = useTranslation();
  const isUpdated = data.updated && !data.deleted;

  return (
    <ArtifactCard
      testID="transaction-artifact"
      tone={data.deleted ? 'info' : data.kind}
      label={isUpdated ? t('assistant.artifacts.updated') : undefined}
      icon={isUpdated ? PencilLine : undefined}
    >
      <View className={`-mx-4 -mb-2 ${isUpdated ? '' : '-mt-2'}`}>
        <ArtifactTransactionRow row={data} currency={currency} artifactId={artifactId} initiallyExpanded={data.items.length > 0} />
      </View>
    </ArtifactCard>
  );
}
