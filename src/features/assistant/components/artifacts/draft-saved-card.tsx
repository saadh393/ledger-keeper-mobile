import type { TransactionDraftArtifactData } from '@/features/assistant/schemas/draft-artifact-schemas';
import { Check } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { ArtifactCard } from '@/features/assistant/components/artifacts/artifact-card';
import { ArtifactTransactionRow } from '@/features/assistant/components/artifacts/artifact-transaction-row';
import { toDraftTransaction } from '@/features/assistant/utils/to-draft-transaction';

export type DraftSavedCardProps = {
  data: TransactionDraftArtifactData;
  currency: string;
  artifactId: string;
};

export function DraftSavedCard({ data, currency, artifactId }: DraftSavedCardProps) {
  const { t } = useTranslation();
  const row = toDraftTransaction(data);

  return (
    <ArtifactCard
      testID="draft-saved"
      celebrate
      label={t('assistant.draft.saved')}
      icon={Check}
      tone={row.deleted ? 'info' : row.kind}
    >
      <View className="-mx-4 -mb-2">
        <ArtifactTransactionRow row={row} currency={currency} artifactId={artifactId} />
      </View>
    </ArtifactCard>
  );
}
