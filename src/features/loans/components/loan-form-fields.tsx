import type { SheetFormScrollViewHandle } from '@/components/ui/sheet-form-scroll-view';
import type { useLoanForm } from '@/features/loans/hooks/use-loan-form';
import type { DebtDirection } from '@/features/loans/schemas/debt-schema';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { Input, SegmentedControl, Text } from '@/components/ui';
import { FormRow } from '@/components/ui/form-row';
import { SheetFormScrollView } from '@/components/ui/sheet-form-scroll-view';
import { LoanDateRow } from '@/features/loans/components/loan-date-row';
import { LoanFormError } from '@/features/loans/components/loan-form-error';
import { resolveLanguage } from '@/lib/i18n/resolve-language';
import { useFormMotion } from '@/lib/theme/use-form-motion';

export type LoanFormFieldsProps = {
  form: ReturnType<typeof useLoanForm>;
  currency: string;
};

type DateField = 'date' | 'dueDate';

// Let the chosen day show as selected before the calendar closes.
const CLOSE_DELAY_MS = 160;

export function LoanFormFields({ form, currency }: LoanFormFieldsProps) {
  const { t, i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const motion = useFormMotion();
  const { values, fieldErrors, isPending } = form;
  const scrollRef = React.useRef<SheetFormScrollViewHandle>(null);
  const closeTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const [openDate, setOpenDate] = React.useState<DateField | null>(null);
  const directions = React.useMemo(() => [
    { value: 'lent' as const, label: t('loans.direction.lent'), testID: 'loan-form-direction-lent' },
    { value: 'borrowed' as const, label: t('loans.direction.borrowed'), testID: 'loan-form-direction-borrowed' },
  ], [t]);

  React.useEffect(() => () => clearTimeout(closeTimer.current), []);

  const toggleDate = (field: DateField) => {
    clearTimeout(closeTimer.current);
    // Dates are the last group, so an opening calendar is brought into view.
    if (openDate !== field)
      scrollRef.current?.revealEnd();
    setOpenDate(openDate === field ? null : field);
  };

  const pickDate = (field: DateField, iso: string) => {
    form.setField(field, iso);
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpenDate(null), CLOSE_DELAY_MS);
  };

  return (
    <SheetFormScrollView ref={scrollRef}>
      <View className="gap-6">
        <Animated.View layout={motion.layout} className="gap-4">
          {form.isEditing
            ? <Text testID="loan-form-direction-readonly" className="text-label text-ink-500">{t(values.direction === 'lent' ? 'loans.direction.lent' : 'loans.direction.borrowed')}</Text>
            : <SegmentedControl<DebtDirection> testID="loan-form-direction" options={directions} value={values.direction} onChange={value => form.setField('direction', value)} disabled={isPending} />}
          <Input
            testID="loan-form-person"
            label={t(values.direction === 'lent' ? 'loans.form.lentTo' : 'loans.form.borrowedFrom')}
            placeholder={t('loans.form.personPlaceholder')}
            value={values.counterparty}
            onChangeText={text => form.setField('counterparty', text)}
            disabled={isPending}
            error={fieldErrors.counterparty}
            maxLength={100}
            containerClassName="mb-0"
          />
          <FormRow label={t('loans.form.amount')} fill>
            <Input
              testID="loan-form-amount"
              accessibilityLabel={t('loans.form.amount')}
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
          <Input
            testID="loan-form-note"
            label={t('loans.form.note')}
            value={values.note}
            onChangeText={text => form.setField('note', text)}
            multiline
            numberOfLines={3}
            disabled={isPending}
            error={fieldErrors.note}
            maxLength={500}
            containerClassName="mb-0"
          />
        </Animated.View>
        <Animated.View layout={motion.layout} className="gap-4">
          <LoanDateRow
            testID="loan-form-date"
            label={t('loans.form.date')}
            value={values.date}
            locale={locale}
            error={fieldErrors.date}
            disabled={isPending}
            maxDate={new Date().toISOString()}
            open={openDate === 'date'}
            onToggle={() => toggleDate('date')}
            onChange={iso => pickDate('date', iso)}
          />
          <LoanDateRow
            testID="loan-form-due-date"
            label={t('loans.form.dueDate')}
            value={values.dueDate}
            placeholder={t('loans.form.setDueDate')}
            locale={locale}
            error={fieldErrors.dueDate}
            disabled={isPending}
            minDate={values.date}
            open={openDate === 'dueDate'}
            onToggle={() => toggleDate('dueDate')}
            onChange={iso => pickDate('dueDate', iso)}
            clearLabel={t('loans.form.clearDueDate')}
          />
        </Animated.View>
        <LoanFormError testID="loan-form-error" message={form.formError} />
      </View>
    </SheetFormScrollView>
  );
}
