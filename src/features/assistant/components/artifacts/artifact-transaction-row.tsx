import type { ArtifactTransaction } from '@/features/assistant/schemas/transaction-artifact-schemas';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { deleteArtifactTransaction } from '@/features/assistant/api/delete-artifact-transaction';
import { updateArtifactTransaction } from '@/features/assistant/api/update-artifact-transaction';
import { ArtifactDeletedRow } from '@/features/assistant/components/artifacts/artifact-deleted-row';
import { useArtifactTarget } from '@/features/assistant/hooks/use-artifact-target';
import { useActiveBook } from '@/features/books/hooks/use-active-book';
import { LedgerDeleteSheet } from '@/features/ledger/components/ledger-delete-sheet';
import { LedgerRow } from '@/features/ledger/components/ledger-row';
import { LedgerRowMenuSheet } from '@/features/ledger/components/ledger-row-menu-sheet';
import { TransactionFormSheet } from '@/features/ledger/components/transaction-form-sheet';
import { useCopyTransaction } from '@/features/ledger/hooks/use-copy-transaction';
import { useLedgerRowActions } from '@/features/ledger/hooks/use-ledger-row-actions';
import { resolveLanguage } from '@/lib/i18n/resolve-language';

export type ArtifactTransactionRowProps = {
  row: ArtifactTransaction;
  currency: string;
  artifactId?: string;
  initiallyExpanded?: boolean;
};

// Memoized: list artifacts re-render on Show all; rows keep stable props from the artifact data.
export const ArtifactTransactionRow = React.memo(({ row, currency, artifactId, initiallyExpanded = false }: ArtifactTransactionRowProps) => {
  const { i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const [expanded, setExpanded] = React.useState(initiallyExpanded);
  const actions = useLedgerRowActions();
  const copy = useCopyTransaction(locale, currency);
  const bookId = useActiveBook().activeBookId;
  const target = useArtifactTarget(artifactId);
  const editable = Boolean(row.id && target && bookId);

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
      {actions.menuRow
        ? <LedgerRowMenuSheet row={actions.menuRow} onEdit={editable ? actions.openEdit : undefined} onCopy={copy} onDelete={editable ? actions.askDelete : undefined} onDismiss={actions.closeMenu} />
        : null}
      {actions.editRow && target && bookId
        ? <TransactionFormSheet bookId={bookId} currency={currency} row={actions.editRow} update={updateArtifactTransaction(target)} onDismiss={actions.closeEdit} />
        : null}
      {actions.deleteRow && target && bookId
        ? <LedgerDeleteSheet bookId={bookId} row={actions.deleteRow} locale={locale} currency={currency} remove={deleteArtifactTransaction(target)} onDismiss={actions.closeDelete} />
        : null}
    </>
  );
});
