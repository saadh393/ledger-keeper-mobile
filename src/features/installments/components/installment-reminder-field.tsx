import type { useInstallmentForm } from '@/features/installments/hooks/use-installment-form';
import type { Language } from '@/lib/i18n/resources';
import { BellRing } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { AppState, Linking, Pressable, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { Button, Switch, Text } from '@/components/ui';
import { useFormMotion } from '@/features/installments/components/use-form-motion';
import { parseCount } from '@/features/installments/schemas/installment-form-schema';
import { getReminderDates } from '@/features/installments/utils/get-reminder-dates';
import { canShowReminders, requestReminderPermission } from '@/features/installments/utils/request-reminder-permission';
import { formatTime } from '@/lib/format/date';
import { formatNumber } from '@/lib/format/number';
import { formatWeekdayDate } from '@/lib/format/weekday-date';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type InstallmentReminderFieldProps = {
  form: ReturnType<typeof useInstallmentForm>;
  locale: Language;
};

const DAYS = Array.from({ length: 31 }, (_, index) => index + 1);
// Seven equal columns; at 360dp each cell is ~47dp wide and 44dp tall.
const CELL_WIDTH = `${100 / 7}%` as const;
const SHORT_MONTH_DAY = 29;

// Shown when notifications are off. The user may fix it in system settings,
// so check again each time the app comes back to the foreground.
function ReminderBlockedNotice({ onFixed }: { onFixed: () => void }) {
  const { t } = useTranslation();
  React.useEffect(() => {
    const subscription = AppState.addEventListener('change', async (state) => {
      if (state === 'active' && await canShowReminders())
        onFixed();
    });
    return () => subscription.remove();
  }, [onFixed]);

  return (
    <View className="items-start gap-1">
      <Text testID="installment-form-reminder-blocked" accessibilityRole="alert" className="text-meta text-clay-500">{t('installments.form.reminderBlocked')}</Text>
      <Button
        testID="installment-form-reminder-open-settings"
        variant="text"
        size="sm"
        fullWidth={false}
        className="px-0"
        label={t('installments.form.reminderOpenSettings')}
        onPress={() => void Linking.openSettings()}
      />
    </View>
  );
}

export function InstallmentReminderField({ form, locale }: InstallmentReminderFieldProps) {
  const { t } = useTranslation();
  const themeColors = useThemeColors();
  const motion = useFormMotion();
  const [blocked, setBlocked] = React.useState(false);
  const { values, fieldErrors, isPending } = form;
  const day = parseCount(values.reminderDay);
  // Same rule the scheduler uses, so the preview matches the real notification.
  const next = values.reminder && day >= 1 && day <= 31
    ? getReminderDates({ status: 'active', reminderDay: day, totalCount: null, paidCount: 0, lastPaidAt: form.lastPaidAt }, new Date(), 1)[0]
    : undefined;

  const toggle = async (reminder: boolean) => {
    form.setField('reminder', reminder);
    setBlocked(reminder && !(await requestReminderPermission()));
  };

  return (
    <Animated.View layout={motion.layout} className="gap-4">
      <Switch.Root
        testID="installment-form-reminder"
        accessibilityLabel={t('installments.form.reminder')}
        checked={values.reminder}
        onChange={reminder => void toggle(reminder)}
        disabled={isPending}
        className="min-h-[44px] gap-4"
      >
        <View className="flex-1 gap-1">
          <Text className="text-row-title text-ink-900">{t('installments.form.reminder')}</Text>
          <Text className="text-meta text-ink-500">{t('installments.form.reminderHint')}</Text>
        </View>
        <Switch.Icon checked={values.reminder} />
      </Switch.Root>
      {blocked && values.reminder ? <ReminderBlockedNotice onFixed={() => setBlocked(false)} /> : null}
      {values.reminder
        ? (
            <Animated.View testID="installment-form-reminder-days" entering={motion.entering} exiting={motion.exiting} layout={motion.layout} className="gap-3">
              <Text className="text-label text-ink-900">{t('installments.form.reminderDay')}</Text>
              <View accessibilityRole="radiogroup" className="flex-row flex-wrap">
                {DAYS.map((option) => {
                  const selected = option === day;
                  return (
                    <Pressable
                      key={option}
                      testID={`installment-form-reminder-day-${option}`}
                      accessibilityRole="radio"
                      accessibilityLabel={t('installments.form.reminderDayOption', { day: formatNumber(option, locale) })}
                      accessibilityState={{ selected, disabled: isPending }}
                      disabled={isPending}
                      onPress={() => form.setField('reminderDay', String(option))}
                      style={{ width: CELL_WIDTH }}
                      className="h-11 items-center justify-center"
                    >
                      {({ pressed }) => (
                        <>
                          {selected
                            ? <Animated.View entering={motion.select} className="absolute size-10 rounded-full bg-accent" />
                            : pressed ? <View className="absolute size-10 rounded-full bg-paper-200" /> : null}
                          <Text
                            className={selected ? 'text-body font-semibold text-on-accent' : 'text-body text-ink-900'}
                            style={{ fontVariant: ['tabular-nums'] }}
                          >
                            {formatNumber(option, locale)}
                          </Text>
                        </>
                      )}
                    </Pressable>
                  );
                })}
              </View>
              {fieldErrors.reminderDay ? <Text testID="installment-form-reminder-day-error" accessibilityRole="alert" className="text-meta text-clay-500">{fieldErrors.reminderDay}</Text> : null}
              {next
                ? (
                    <View className="flex-row items-center gap-2">
                      <BellRing size={16} strokeWidth={1.75} color={themeColors.link} />
                      <Text testID="installment-form-reminder-next" className="flex-1 text-body text-ink-700" style={{ fontVariant: ['tabular-nums'] }}>
                        {t('installments.form.nextReminder', { date: formatWeekdayDate(next, locale), time: formatTime(next, locale) })}
                      </Text>
                    </View>
                  )
                : null}
              {day >= SHORT_MONTH_DAY ? <Text testID="installment-form-reminder-short-month" className="text-meta text-ink-500">{t('installments.form.reminderShortMonth')}</Text> : null}
            </Animated.View>
          )
        : null}
    </Animated.View>
  );
}
