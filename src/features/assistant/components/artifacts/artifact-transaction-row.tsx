import type { ArtifactTransaction } from '@/features/assistant/schemas/transaction-artifact-schemas';
import * as React from 'react';
import { ArtifactDeletedRow } from '@/features/assistant/components/artifacts/artifact-deleted-row';
import { useArtifactRowActions } from '@/features/assistant/hooks/use-artifact-row-actions';
import { LedgerRow } from '@/features/ledger/components/ledger-row';

export type ArtifactTransactionRowProps = {
  row: ArtifactTransaction;
  currency: string;
  artifactId?: string;
  initiallyExpanded?: boolean;
};

// Memoized: list artifacts re-render on Show all; rows keep stable props from the artifact data.
export const ArtifactTransactionRow = React.memo(({ row, currency, artifactId, initiallyExpanded = false }: ArtifactTransactionRowProps) => {
  const [expanded, setExpanded] = React.useState(initiallyExpanded);
  const { locale, actions, copy, canEdit, sheets } = useArtifactRowActions(currency, artifactId);
  const editable = Boolean(row.id && canEdit);

  if (row.deleted)
    return <ArtifactDeletedRow row={row} locale={locale} currency={currency} />;

  return (
    <>
      <LedgerRow
        row={row}
        locale={locale}
        currency={currency}
        showDate
        expanded={expanded}
        onToggle={() => setExpanded(value => !value)}
        onOpenMenu={actions.openMenu}
        onCopy={copy}
        onDelete={editable ? actions.askDelete : undefined}
      />
      {sheets}
    </>
  );
});
