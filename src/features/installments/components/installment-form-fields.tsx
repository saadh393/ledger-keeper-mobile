import type { SheetFormScrollViewHandle } from '@/components/ui/sheet-form-scroll-view';
import type { useInstallmentForm } from '@/features/installments/hooks/use-installment-form';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { Input, Text } from '@/components/ui';
import { FormRow } from '@/components/ui/form-row';
import { SheetFormScrollView } from '@/components/ui/sheet-form-scroll-view';
import { InstallmentCategoryField } from '@/features/installments/components/installment-category-field';
import { InstallmentCountField } from '@/features/installments/components/installment-count-field';
import { InstallmentReminderField } from '@/features/installments/components/installment-reminder-field';
import { LoanFormError } from '@/features/loans/components/loan-form-error';
import { resolveLanguage } from '@/lib/i18n/resolve-language';
import { useFormMotion } from '@/lib/theme/use-form-motion';

export type InstallmentFormFieldsProps = {
  form: ReturnType<typeof useInstallmentForm>;
  currency: string;
};

export function InstallmentFormFields({ form, currency }: InstallmentFormFieldsProps) {
  const { t, i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const motion = useFormMotion();
  const { values, fieldErrors, isPending } = form;
  const scrollRef = React.useRef<SheetFormScrollViewHandle>(null);
  // The reminder picker opens at the end of the form; bring it fully into view.
  const revealEnd = React.useCallback(() => scrollRef.current?.revealEnd(), []);

  return (
    <SheetFormScrollView ref={scrollRef}>
      <View className="gap-6">
        <Animated.View layout={motion.layout} className="gap-4">
          <Input
            testID="installment-form-title"
            label={t('installments.form.title')}
            placeholder={t('installments.form.titlePlaceholder')}
            value={values.title}
            onChangeText={text => form.setField('title', text)}
            disabled={isPending}
            error={fieldErrors.title}
            maxLength={200}
            containerClassName="mb-0"
          />
          <InstallmentCategoryField value={values.category} error={fieldErrors.category} disabled={isPending} onChange={name => form.setField('category', name)} />
          <FormRow label={t('installments.form.amount')} fill>
            <Input
              testID="installment-form-amount"
              accessibilityLabel={t('installments.form.amount')}
              placeholder="0"
              value={values.amount}
              onChangeText={text => form.setField('amount', text)}
              keyboardType="decimal-pad"
              disabled={isPending}
              error={fieldErrors.amount}
              containerClassName="mb-0"
              className="text-right"
              style={{ fontVariant: ['tabular-nums'] }}
              rightAccessory={<Text className="text-body font-medium text-ink-500">{currency}</Text>}
            />
          </FormRow>
        </Animated.View>
        <InstallmentCountField form={form} locale={locale} />
        <InstallmentReminderField form={form} locale={locale} onOpen={revealEnd} />
        <LoanFormError testID="installment-form-error" message={form.formError} />
      </View>
    </SheetFormScrollView>
  );
}
