import type { DebtDraftArtifactData } from '@/features/assistant/schemas/debt-draft-artifact-schema';
import type { DebtDraftValues } from '@/features/assistant/utils/debt-draft-values';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Input, Select, Text } from '@/components/ui';
import { DraftDateField } from '@/features/assistant/components/artifacts/draft-date-field';
import { getRepayOverflow } from '@/features/assistant/utils/debt-draft-values';
import { formatCurrency } from '@/lib/format/currency';
import { resolveLanguage } from '@/lib/i18n/resolve-language';

export type DebtDraftRepayFieldsProps = {
  data: DebtDraftArtifactData;
  values: DebtDraftValues;
  onChange: (values: DebtDraftValues) => void;
  disabled: boolean;
};

export function DebtDraftRepayFields({ data, values, onChange, disabled }: DebtDraftRepayFieldsProps) {
  const { t, i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const set = <K extends keyof DebtDraftValues>(key: K) => (value: DebtDraftValues[K]) => onChange({ ...values, [key]: value });
  const overflow = getRepayOverflow(data, values);
  const loans = data.openLoans.map(loan => ({
    value: loan.id,
    label: t('loans.repay.outstanding', { name: loan.counterparty, amount: formatCurrency(loan.outstanding, locale, data.currency) }),
  }));

  return (
    <>
      {loans.length
        ? (
            <Select
              testID="debt-draft-loan"
              label={t('assistant.debtDraft.loan')}
              placeholder={t('assistant.debtDraft.chooseLoan')}
              value={values.debtId || undefined}
              options={loans}
              onSelect={value => set('debtId')(String(value))}
              disabled={disabled}
            />
          )
        : <Text testID="debt-draft-no-loans" className="mb-4 text-body text-ink-500">{t('loans.card.noOpenLoans')}</Text>}
      <Input
        testID="debt-draft-amount"
        label={t('loans.form.amount')}
        placeholder={t('assistant.debtDraft.fullAmount')}
        value={values.amount}
        onChangeText={set('amount')}
        keyboardType="decimal-pad"
        disabled={disabled}
        error={overflow === null ? undefined : t('loans.errors.repaymentExceeds', { amount: formatCurrency(overflow, locale, data.currency) })}
        className="bg-paper-100 tabular-nums"
        rightAccessory={<Text className="text-body font-medium text-ink-500">{data.currency}</Text>}
      />
      <DraftDateField value={values.dateIso} onChange={set('dateIso')} disabled={disabled} />
    </>
  );
}
