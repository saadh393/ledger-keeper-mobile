import type { useInstallmentForm } from '@/features/installments/hooks/use-installment-form';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Input, Switch, Text } from '@/components/ui';
import { requestReminderPermission } from '@/features/installments/utils/request-reminder-permission';

export type InstallmentReminderFieldProps = {
  form: ReturnType<typeof useInstallmentForm>;
};

export function InstallmentReminderField({ form }: InstallmentReminderFieldProps) {
  const { t } = useTranslation();
  const [blocked, setBlocked] = React.useState(false);
  const { values, fieldErrors, isPending } = form;

  const toggle = async (reminder: boolean) => {
    form.setField('reminder', reminder);
    setBlocked(reminder && !(await requestReminderPermission()));
  };

  return (
    <View className="mb-4">
      <Switch
        testID="installment-form-reminder"
        label={t('installments.form.reminder')}
        accessibilityLabel={t('installments.form.reminder')}
        checked={values.reminder}
        onChange={reminder => void toggle(reminder)}
        disabled={isPending}
        className="min-h-[44px]"
      />
      <Text className="mb-2 text-meta text-ink-500">{t('installments.form.reminderHint')}</Text>
      {values.reminder
        ? (
            <Input
              testID="installment-form-reminder-day"
              label={t('installments.form.reminderDay')}
              value={values.reminderDay}
              onChangeText={text => form.setField('reminderDay', text)}
              keyboardType="number-pad"
              maxLength={2}
              disabled={isPending}
              error={fieldErrors.reminderDay}
            />
          )
        : null}
      {blocked ? <Text testID="installment-form-reminder-blocked" className="text-meta text-clay-500">{t('installments.form.reminderBlocked')}</Text> : null}
    </View>
  );
}
