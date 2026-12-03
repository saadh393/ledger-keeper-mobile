import type { useInstallmentForm } from '@/features/installments/hooks/use-installment-form';
import type { Language } from '@/lib/i18n/resources';
import { BellPlus, BellRing, X } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { AppState, Linking, Pressable, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { Button, Text } from '@/components/ui';
import { InstallmentFormRow } from '@/features/installments/components/installment-form-row';
import { InstallmentReminderPicker } from '@/features/installments/components/installment-reminder-picker';
import { useFormMotion } from '@/features/installments/components/use-form-motion';
import { parseCount } from '@/features/installments/schemas/installment-form-schema';
import { parseReminderTime } from '@/features/installments/store/use-reminder-times-store';
import { getReminderDates } from '@/features/installments/utils/get-reminder-dates';
import { canShowReminders, requestReminderPermission } from '@/features/installments/utils/request-reminder-permission';
import { formatTime } from '@/lib/format/date';
import { toDayKey } from '@/lib/format/day-key';
import { timeZone } from '@/lib/format/locale';
import { formatNumber } from '@/lib/format/number';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type InstallmentReminderFieldProps = {
  form: ReturnType<typeof useInstallmentForm>;
  locale: Language;
  /** Called when the picker opens, so the form can scroll it into view. */
  onOpen?: () => void;
};

const SHORT_MONTH_DAY = 29;
const dhakaClock = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone });
const shortDate = (date: Date, locale: Language) => new Intl.DateTimeFormat(locale === 'bn' ? 'bn' : 'en-GB', { day: 'numeric', month: 'short', timeZone }).format(date);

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

export function InstallmentReminderField({ form, locale, onOpen }: InstallmentReminderFieldProps) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const motion = useFormMotion();
  const [open, setOpen] = React.useState(false);
  const [blocked, setBlocked] = React.useState(false);
  const clearBlocked = React.useCallback(() => setBlocked(false), []);
  const { values, isPending } = form;
  const day = parseCount(values.reminderDay);
  const time = parseReminderTime(values.reminderTime);
  // Same rule the scheduler uses, so the label matches the real notification.
  const next = day >= 1 && day <= 31
    ? getReminderDates({ status: 'active', reminderDay: day, totalCount: null, paidCount: 0, lastPaidAt: form.lastPaidAt, reminderTime: time }, new Date(), 1)[0]
    : undefined;
  const label = values.reminder && next ? `${shortDate(next, locale)} · ${formatTime(next, locale)}` : t('installments.form.reminderSet');

  const done = async (date: Date) => {
    setOpen(false);
    form.setField('reminder', true);
    form.setField('reminderDay', String(Number(toDayKey(date).slice(8))));
    form.setField('reminderTime', dhakaClock.format(date));
    setBlocked(!(await requestReminderPermission()));
  };

  const clear = () => {
    setOpen(false);
    setBlocked(false);
    form.setField('reminder', false);
  };

  return (
    <Animated.View layout={motion.layout} className="gap-3">
      <InstallmentFormRow
        label={t('installments.form.reminder')}
        hint={values.reminder ? t('installments.form.reminderRepeats', { day: formatNumber(day, locale) }) : t('installments.form.reminderOff')}
      >
        <View className="flex-row items-center gap-1">
          <Pressable
            testID="installment-form-reminder"
            accessibilityRole="button"
            accessibilityLabel={`${t('installments.form.reminder')}, ${label}`}
            accessibilityState={{ expanded: open, disabled: isPending }}
            disabled={isPending}
            onPress={() => {
              if (!open)
                onOpen?.();
              setOpen(!open);
            }}
            className={`min-h-[40px] flex-row items-center gap-2 rounded-full px-3.5 ${values.reminder || open ? 'bg-selected' : 'bg-paper-200'} active:opacity-80`}
          >
            {values.reminder
              ? <BellRing size={16} strokeWidth={1.75} color={colors['on-selected']} />
              : <BellPlus size={16} strokeWidth={1.75} color={colors['ink-900']} />}
            <Text
              testID="installment-form-reminder-next"
              className={`text-label ${values.reminder || open ? 'text-on-selected' : 'text-ink-900'}`}
              style={{ fontVariant: ['tabular-nums'] }}
            >
              {label}
            </Text>
          </Pressable>
          {values.reminder
            ? (
                <Pressable
                  testID="installment-form-reminder-clear"
                  accessibilityRole="button"
                  accessibilityLabel={t('installments.form.reminderClear')}
                  disabled={isPending}
                  onPress={clear}
                  hitSlop={6}
                  className="size-8 items-center justify-center rounded-full active:bg-paper-200"
                >
                  <X size={16} strokeWidth={1.75} color={colors['ink-500']} />
                </Pressable>
              )
            : null}
        </View>
      </InstallmentFormRow>
      {open
        ? (
            <Animated.View entering={motion.entering} exiting={motion.exiting} layout={motion.layout}>
              <InstallmentReminderPicker initial={next ?? new Date()} locale={locale} onCancel={() => setOpen(false)} onDone={date => void done(date)} />
            </Animated.View>
          )
        : null}
      {blocked && values.reminder ? <ReminderBlockedNotice onFixed={clearBlocked} /> : null}
      {values.reminder && day >= SHORT_MONTH_DAY ? <Text testID="installment-form-reminder-short-month" className="text-meta text-ink-500">{t('installments.form.reminderShortMonth')}</Text> : null}
    </Animated.View>
  );
}
