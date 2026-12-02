import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { showConfirm } from '@/components/ui/use-confirm-dialog-store';

export function useConfirmDiscard(isDirty: boolean, isPending: boolean, onClose: () => void) {
  const { t } = useTranslation();
  return React.useCallback(() => {
    if (isPending)
      return;
    if (!isDirty) {
      onClose();
      return;
    }
    showConfirm({
      title: t('ledger.form.discardTitle'),
      message: t('ledger.form.discardMessage'),
      cancelLabel: t('ledger.form.keepEditing'),
      confirmLabel: t('ledger.form.discard'),
      destructive: true,
      onConfirm: onClose,
    });
  }, [isDirty, isPending, onClose, t]);
}
