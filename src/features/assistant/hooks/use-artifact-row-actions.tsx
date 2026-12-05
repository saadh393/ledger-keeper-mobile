import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { deleteArtifactTransaction } from '@/features/assistant/api/delete-artifact-transaction';
import { updateArtifactTransaction } from '@/features/assistant/api/update-artifact-transaction';
import { useArtifactTarget } from '@/features/assistant/hooks/use-artifact-target';
import { useActiveBook } from '@/features/books/hooks/use-active-book';
import { LedgerDeleteSheet } from '@/features/ledger/components/ledger-delete-sheet';
import { LedgerRowMenuSheet } from '@/features/ledger/components/ledger-row-menu-sheet';
import { TransactionFormSheet } from '@/features/ledger/components/transaction-form-sheet';
import { useCopyTransaction } from '@/features/ledger/hooks/use-copy-transaction';
import { useLedgerRowActions } from '@/features/ledger/hooks/use-ledger-row-actions';
import { resolveLanguage } from '@/lib/i18n/resolve-language';

/**
 * Long-press menu, edit and delete for a transaction shown in an artifact.
 * Returns the sheets to render next to the trigger. Edit and delete need the
 * artifact (they go through its conversation), so they are hidden without it.
 */
export function useArtifactRowActions(currency: string, artifactId: string | undefined) {
  const { i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const actions = useLedgerRowActions();
  const copy = useCopyTransaction(locale, currency);
  const bookId = useActiveBook().activeBookId;
  const target = useArtifactTarget(artifactId);
  const canEdit = Boolean(target && bookId);

  const sheets = (
    <>
      {actions.menuRow
        ? <LedgerRowMenuSheet row={actions.menuRow} onEdit={canEdit && actions.menuRow.id ? actions.openEdit : undefined} onCopy={copy} onDelete={canEdit && actions.menuRow.id ? actions.askDelete : undefined} onDismiss={actions.closeMenu} />
        : null}
      {actions.editRow && target && bookId
        ? <TransactionFormSheet bookId={bookId} currency={currency} row={actions.editRow} update={updateArtifactTransaction(target)} onDismiss={actions.closeEdit} />
        : null}
      {actions.deleteRow && target && bookId
        ? <LedgerDeleteSheet bookId={bookId} row={actions.deleteRow} locale={locale} currency={currency} remove={deleteArtifactTransaction(target)} onDismiss={actions.closeDelete} />
        : null}
    </>
  );

  return { locale, actions, copy, canEdit, sheets };
}
