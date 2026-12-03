import type { BottomSheetFooterProps } from '@gorhom/bottom-sheet';
import type { Debt } from '@/features/loans/schemas/debt-schema';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { BottomSheet, Button, useBottomSheetModalRef } from '@/components/ui';
import { SheetFooter } from '@/components/ui/sheet-footer';
import { LoanFormFields } from '@/features/loans/components/loan-form-fields';
import { useLoanForm } from '@/features/loans/hooks/use-loan-form';

export type LoanFormSheetProps = {
  bookId: string;
  currency: string;
  debt?: Debt;
  onDismiss: () => void;
};

export function LoanFormSheet({ bookId, currency, debt, onDismiss }: LoanFormSheetProps) {
  const { t } = useTranslation();
  const modal = useBottomSheetModalRef();
  const form = useLoanForm({ bookId, currency: debt?.currency ?? currency, debt, onClose: modal.dismiss });

  React.useEffect(() => {
    modal.present();
  }, [modal]);

  const renderFooter = (props: BottomSheetFooterProps) => (
    <SheetFooter {...props} variant="floating">
      <Button
        testID="loan-form-submit"
        label={t(form.isPending ? 'loans.form.saving' : form.isEditing ? 'loans.form.save' : 'loans.actions.add')}
        pending={form.isPending}
        disabled={form.isSaveDisabled}
        onPress={form.submit}
      />
    </SheetFooter>
  );

  return (
    <BottomSheet
      ref={modal.ref}
      title={t(debt ? 'loans.form.editTitle' : 'loans.form.addTitle')}
      dismissible={!form.isPending}
      showCloseButton
      onRequestClose={form.requestClose}
      onDismiss={onDismiss}
      testID="loan-form-sheet"
      snapPoints={['90%']}
      // Same as the installment form: content panning would lock the scroll view
      // while the keyboard is open. Drag-to-close still works from the handle.
      enableContentPanningGesture={false}
      footerComponent={renderFooter}
    >
      <LoanFormFields form={form} currency={debt?.currency ?? currency} />
    </BottomSheet>
  );
}
