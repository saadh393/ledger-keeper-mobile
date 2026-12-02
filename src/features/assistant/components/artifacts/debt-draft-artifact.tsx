import type { ArtifactComponentProps } from '@/features/assistant/components/artifacts/artifact-registry';
import type { DebtDraftArtifactData } from '@/features/assistant/schemas/debt-draft-artifact-schema';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { useDraftAction } from '@/features/assistant/api/use-draft-action';
import { ArtifactStatusFade } from '@/features/assistant/components/artifacts/artifact-status-fade';
import { DebtArtifact } from '@/features/assistant/components/artifacts/debt-artifact';
import { DebtDraftEditor } from '@/features/assistant/components/artifacts/debt-draft-editor';
import { DraftDiscardedCard } from '@/features/assistant/components/artifacts/draft-discarded-card';
import { StatusArtifact } from '@/features/assistant/components/artifacts/status-artifact';
import { debtDraftArtifactSchema } from '@/features/assistant/schemas/debt-draft-artifact-schema';
import { toDebtDraftValues } from '@/features/assistant/utils/debt-draft-values';

export function DebtDraftArtifact({ data, artifactId }: ArtifactComponentProps<DebtDraftArtifactData>) {
  const { t } = useTranslation();
  const [values, setValues] = React.useState(() => toDebtDraftValues(data));
  const action = useDraftAction(artifactId, data, debtDraftArtifactSchema);

  return (
    <ArtifactStatusFade status={data.status === 'saving' ? 'draft' : data.status}>
      {data.status === 'saved'
        ? data.debt
          ? <DebtArtifact data={data.debt} />
          : <StatusArtifact data={{ tone: 'positive', title: t('assistant.draft.saved'), body: '' }} />
        : data.status === 'dismissed'
          ? <DraftDiscardedCard title={values.counterparty || t('loans.card.title')} action={action} />
          : <DebtDraftEditor data={data} values={values} onChange={setValues} action={action} />}
    </ArtifactStatusFade>
  );
}
