import type { useInstallmentForm } from '@/features/installments/hooks/use-installment-form';
import type { Language } from '@/lib/i18n/resources';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import Animated from 'react-native-reanimated';
import { Text } from '@/components/ui';
import { InstallmentCounter } from '@/features/installments/components/installment-counter';
import { InstallmentFormRow } from '@/features/installments/components/installment-form-row';
import { useFormMotion } from '@/features/installments/components/use-form-motion';
import { MAX_INSTALLMENTS, parseCount } from '@/features/installments/schemas/installment-form-schema';
import { formatNumber } from '@/lib/format/number';

export type InstallmentCountFieldProps = {
  form: ReturnType<typeof useInstallmentForm>;
  locale: Language;
};

export function InstallmentCountField({ form, locale }: InstallmentCountFieldProps) {
  const { t } = useTranslation();
  const motion = useFormMotion();
  const { values, fieldErrors, isPending, recordedCount } = form;
  const count = parseCount(values.totalCount);
  const hasCount = Number.isInteger(count);
  const priorPaid = parseCount(values.priorPaidCount) || 0;
  const maxPriorPaid = hasCount ? Math.max(0, count - recordedCount) : 0;

  const setCount = (next: number | null) => {
    form.setField('totalCount', next === null ? '' : String(next));
    // Keep "paid earlier" valid when the total shrinks below it.
    const room = next === null ? 0 : next - recordedCount;
    if (priorPaid > room)
      form.setField('priorPaidCount', room > 0 ? String(room) : '');
  };

  return (
    <Animated.View layout={motion.layout} className="gap-4">
      <InstallmentFormRow label={t('installments.form.count')} hint={t('installments.form.optional')}>
        <InstallmentCounter
          testID="installment-form-count"
          label={t('installments.form.count')}
          value={hasCount ? count : null}
          min={Math.max(1, recordedCount)}
          max={MAX_INSTALLMENTS}
          allowEmpty
          onChange={setCount}
          locale={locale}
          disabled={isPending}
        />
      </InstallmentFormRow>
      {fieldErrors.totalCount ? <Text testID="installment-form-count-error" accessibilityRole="alert" className="text-meta text-clay-500">{fieldErrors.totalCount}</Text> : null}
      {hasCount
        ? (
            <Animated.View entering={motion.entering} exiting={motion.exiting} layout={motion.layout} className="gap-2">
              <InstallmentFormRow label={t('installments.form.priorPaid')}>
                <InstallmentCounter
                  testID="installment-form-prior-paid"
                  label={t('installments.form.priorPaid')}
                  value={Math.min(priorPaid, maxPriorPaid)}
                  min={0}
                  max={maxPriorPaid}
                  onChange={next => form.setField('priorPaidCount', next ? String(next) : '')}
                  locale={locale}
                  disabled={isPending}
                />
              </InstallmentFormRow>
              {fieldErrors.priorPaidCount ? <Text testID="installment-form-prior-paid-error" accessibilityRole="alert" className="text-meta text-clay-500">{fieldErrors.priorPaidCount}</Text> : null}
            </Animated.View>
          )
        : null}
      {recordedCount > 0
        ? <Text testID="installment-form-paid" className="text-meta text-ink-500">{t('installments.form.alreadyRecorded', { count: recordedCount, paid: formatNumber(recordedCount, locale) })}</Text>
        : null}
    </Animated.View>
  );
}
