import type { useInstallmentForm } from '@/features/installments/hooks/use-installment-form';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Input, Text } from '@/components/ui';
import KeyboardAwareSheetScrollView from '@/components/ui/modal-keyboard-aware-scroll-view';
import { InstallmentCategoryField } from '@/features/installments/components/installment-category-field';
import { InstallmentReminderField } from '@/features/installments/components/installment-reminder-field';
import { InstallmentTotalPreview } from '@/features/installments/components/installment-total-preview';
import { LoanFormError } from '@/features/loans/components/loan-form-error';
import { formatNumber } from '@/lib/format/number';
import { resolveLanguage } from '@/lib/i18n/resolve-language';

export type InstallmentFormFieldsProps = {
  form: ReturnType<typeof useInstallmentForm>;
  currency: string;
  onPickCategory: () => void;
};

export function InstallmentFormFields({ form, currency, onPickCategory }: InstallmentFormFieldsProps) {
  const { t, i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const { values, fieldErrors, isPending } = form;

  return (
    <KeyboardAwareSheetScrollView className="flex-1" keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} bottomOffset={96} enableFooterMarginAdjustment>
      <Input
        testID="installment-form-title"
        label={t('installments.form.title')}
        placeholder={t('installments.form.titlePlaceholder')}
        value={values.title}
        onChangeText={text => form.setField('title', text)}
        disabled={isPending}
        error={fieldErrors.title}
        maxLength={200}
      />
      <InstallmentCategoryField value={values.category} error={fieldErrors.category} disabled={isPending} onPress={onPickCategory} />
      <Input
        testID="installment-form-amount"
        label={t('installments.form.amount')}
        value={values.amount}
        onChangeText={text => form.setField('amount', text)}
        keyboardType="decimal-pad"
        disabled={isPending}
        error={fieldErrors.amount}
        rightAccessory={<Text className="text-body font-medium text-ink-500">{currency}</Text>}
      />
      <Input
        testID="installment-form-count"
        label={t('installments.form.count')}
        value={values.totalCount}
        placeholder={t('installments.form.countPlaceholder')}
        onChangeText={text => form.setField('totalCount', text)}
        keyboardType="number-pad"
        maxLength={3}
        disabled={isPending}
        error={fieldErrors.totalCount}
      />
      {values.totalCount.trim()
        ? (
            <Input
              testID="installment-form-prior-paid"
              label={t('installments.form.priorPaid')}
              placeholder="0"
              value={values.priorPaidCount}
              onChangeText={text => form.setField('priorPaidCount', text)}
              keyboardType="number-pad"
              maxLength={3}
              disabled={isPending}
              error={fieldErrors.priorPaidCount}
            />
          )
        : <Text testID="installment-form-open-ended" className="-mt-2 mb-4 text-meta text-ink-500">{t('installments.form.openEnded')}</Text>}
      {form.recordedCount > 0 ? <Text testID="installment-form-paid" className="-mt-2 mb-4 text-meta text-ink-500">{t('installments.form.alreadyRecorded', { paid: formatNumber(form.recordedCount, locale) })}</Text> : null}
      <InstallmentTotalPreview amount={values.amount} totalCount={values.totalCount} currency={currency} locale={locale} />
      <InstallmentReminderField form={form} />
      <LoanFormError testID="installment-form-error" message={form.formError} />
    </KeyboardAwareSheetScrollView>
  );
}
