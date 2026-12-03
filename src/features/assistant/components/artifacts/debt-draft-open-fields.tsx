import type { DebtDraftArtifactData } from '@/features/assistant/schemas/debt-draft-artifact-schema';
import type { DebtDraftValues } from '@/features/assistant/utils/debt-draft-values';
import type { DebtDirection } from '@/features/loans/schemas/debt-schema';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { Input, Text } from '@/components/ui';
import { ClarificationChips } from '@/features/assistant/components/artifacts/clarification-chips';
import { DraftChoiceChips } from '@/features/assistant/components/artifacts/draft-choice-chips';
import { DraftDateField } from '@/features/assistant/components/artifacts/draft-date-field';
import { suggestCounterparties } from '@/features/assistant/utils/suggest-counterparties';
import { useFormMotion } from '@/lib/theme/use-form-motion';

export type DebtDraftOpenFieldsProps = {
  data: DebtDraftArtifactData;
  values: DebtDraftValues;
  onChange: (values: DebtDraftValues) => void;
  disabled: boolean;
};

export function DebtDraftOpenFields({ data, values, onChange, disabled }: DebtDraftOpenFieldsProps) {
  const { t } = useTranslation();
  const motion = useFormMotion();
  const set = <K extends keyof DebtDraftValues>(key: K) => (value: DebtDraftValues[K]) => onChange({ ...values, [key]: value });
  const isMissing = (field: DebtDraftArtifactData['missing'][number], empty: boolean) => empty && data.missing.includes(field);
  const suggestions = suggestCounterparties(data.openLoans, values.direction, values.counterparty).map(name => ({ label: name, value: name }));
  const directions: { value: DebtDirection; label: string }[] = [
    { value: 'lent', label: t('assistant.debtDraft.lent') },
    { value: 'borrowed', label: t('assistant.debtDraft.borrowed') },
  ];

  return (
    <>
      <View className="mb-4">
        <DraftChoiceChips testID="debt-draft-direction" options={directions} value={values.direction} onChange={set('direction')} disabled={disabled} />
        {isMissing('direction', !values.direction)
          ? (
              <Animated.View entering={motion.entering}>
                <Text testID="debt-draft-direction-missing" className="mt-1.5 text-meta text-wheat-700">{t('assistant.debtDraft.chooseDirection')}</Text>
              </Animated.View>
            )
          : null}
      </View>
      <Input
        testID="debt-draft-person"
        label={t(values.direction === 'borrowed' ? 'loans.form.borrowedFrom' : 'loans.form.lentTo')}
        placeholder={t('loans.form.personPlaceholder')}
        value={values.counterparty}
        onChangeText={set('counterparty')}
        disabled={disabled}
        maxLength={100}
        className={`bg-paper-100 ${isMissing('counterparty', !values.counterparty.trim()) ? 'border-wheat-700' : ''}`}
        containerClassName={suggestions.length ? 'mb-2' : undefined}
      />
      {suggestions.length
        ? (
            <Animated.View entering={motion.entering} testID="debt-draft-person-suggestions" className="mb-4">
              <ClarificationChips options={suggestions} onSubmit={set('counterparty')} disabled={disabled} />
            </Animated.View>
          )
        : null}
      <Input
        testID="debt-draft-amount"
        label={t('loans.form.amount')}
        placeholder="0"
        value={values.amount}
        onChangeText={set('amount')}
        keyboardType="decimal-pad"
        disabled={disabled}
        className={`bg-paper-100 tabular-nums ${isMissing('amount', !values.amount.trim()) ? 'border-wheat-700' : ''}`}
        rightAccessory={<Text className="text-body font-medium text-ink-500">{data.currency}</Text>}
      />
      <DraftDateField value={values.dateIso} onChange={set('dateIso')} disabled={disabled} />
      <DraftDateField
        testID="debt-draft-due-date"
        label={t('loans.form.dueDate')}
        placeholder={t('loans.form.noDueDate')}
        value={values.dueDateIso}
        onChange={set('dueDateIso')}
        onClear={() => set('dueDateIso')(null)}
        allowFuture
        disabled={disabled}
      />
      <Input
        testID="debt-draft-note"
        label={t('loans.form.note')}
        value={values.note}
        onChangeText={set('note')}
        multiline
        disabled={disabled}
        maxLength={500}
        className="bg-paper-100"
      />
    </>
  );
}
