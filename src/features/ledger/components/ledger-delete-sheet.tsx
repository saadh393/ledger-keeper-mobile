import type { deleteTransaction } from '@/features/ledger/api/delete-transaction';
import type { TransactionRow } from '@/features/ledger/schemas/book-table-schema';
import type { Language } from '@/lib/i18n/resources';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomSheet, BottomSheetView, Button, Text, useBottomSheetModalRef } from '@/components/ui';
import { useDeleteTransaction } from '@/features/ledger/api/use-delete-transaction';
import { formatRowAmount } from '@/features/ledger/utils/format-row-amount';
import { toApiError } from '@/lib/api/errors';

const serverMessageKinds = new Set(['validation', 'not_found', 'conflict']);

export type LedgerDeleteSheetProps = {
  bookId: string;
  row: TransactionRow;
  locale: Language;
  currency: string;
  remove?: typeof deleteTransaction;
  onDismiss: () => void;
};

export function LedgerDeleteSheet({ bookId, row, locale, currency, remove, onDismiss }: LedgerDeleteSheetProps) {
  const { t } = useTranslation();
  const modal = useBottomSheetModalRef();
  const insets = useSafeAreaInsets();
  const mutation = useDeleteTransaction(bookId, remove);
  const submitting = React.useRef(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    modal.present();
  }, [modal]);

  const confirm = () => {
    if (submitting.current)
      return;
    submitting.current = true;
    setErrorMessage(null);
    mutation.mutate(row.id, {
      onSuccess: modal.dismiss,
      onError: (error) => {
        const apiError = toApiError(error);
        if (apiError.kind === 'offline')
          setErrorMessage(t('ledger.delete.offline'));
        else
          setErrorMessage(remove && serverMessageKinds.has(apiError.kind) ? apiError.message : t('ledger.delete.error'));
      },
      onSettled: () => {
        submitting.current = false;
      },
    });
  };

  return (
    <BottomSheet ref={modal.ref} title={t('ledger.delete.title')} dismissible={!mutation.isPending} onDismiss={onDismiss} testID="ledger-delete-sheet">
      <BottomSheetView className="px-4" style={{ paddingBottom: insets.bottom + 16 }}>
        <Text testID="ledger-delete-sheet-summary" className="text-row-title text-ink-900">
          {t('ledger.delete.summary', { title: row.name, amount: formatRowAmount(row, locale, currency) })}
        </Text>
        <Text testID="ledger-delete-sheet-body" className="mt-1 text-body text-ink-700">
          {row.items.length ? `${t('ledger.delete.irreversible')} ${t('ledger.delete.items')}` : t('ledger.delete.irreversible')}
        </Text>
        {errorMessage
          ? <Text testID="ledger-delete-sheet-error" accessibilityRole="alert" className="mt-3 text-meta text-clay-500">{errorMessage}</Text>
          : null}
        <View className="mt-4 gap-2">
          <Button
            testID="ledger-delete-sheet-confirm"
            variant="destructive"
            label={t(mutation.isPending ? 'ledger.delete.deleting' : 'ledger.delete.confirm')}
            pending={mutation.isPending}
            onPress={confirm}
          />
          <Button
            testID="ledger-delete-sheet-cancel"
            variant="secondary"
            label={t('ledger.delete.cancel')}
            disabled={mutation.isPending}
            onPress={modal.dismiss}
          />
        </View>
      </BottomSheetView>
    </BottomSheet>
  );
}
