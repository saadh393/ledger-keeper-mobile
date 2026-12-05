import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { AppState, Linking, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { Button, Text } from '@/components/ui';
import { Switch } from '@/components/ui/checkbox';
import { DailyReminderTimeSheet } from '@/features/daily-reminder/components/daily-reminder-time-sheet';
import { useDailyReminderStore } from '@/features/daily-reminder/store/use-daily-reminder-store';
import { formatClockTime } from '@/features/daily-reminder/utils/daily-reminder-time';
import { DAILY_REMINDER_CHANNEL_ID } from '@/features/daily-reminder/utils/sync-daily-reminder';
import { canShowReminders, requestReminderPermission } from '@/features/installments/utils/request-reminder-permission';
import { SettingsRow } from '@/features/settings/components/settings-row';
import { SettingsSection } from '@/features/settings/components/settings-section';
import { resolveLanguage } from '@/lib/i18n/resolve-language';

// The time row dims when the reminder is off (design.md: state change 120 ms).
const dimTransition = { transitionProperty: 'opacity', transitionDuration: '120ms' } as const;

/** Settings → Reminders: daily nudge on/off and its time. */
export function SettingsDailyReminderSection() {
  const { t, i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const { enabled, time, setEnabled, setTime } = useDailyReminderStore();
  const [choosing, setChoosing] = React.useState(false);
  // The user can block notifications in system settings, so check on open and on each return.
  const [blocked, setBlocked] = React.useState(false);

  React.useEffect(() => {
    const check = () => canShowReminders(DAILY_REMINDER_CHANNEL_ID).then(ok => setBlocked(!ok)).catch(() => {});
    void check();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active')
        void check();
    });
    return () => subscription.remove();
  }, []);

  const toggle = async (next: boolean) => {
    setEnabled(next);
    if (next)
      setBlocked(!(await requestReminderPermission(DAILY_REMINDER_CHANNEL_ID)));
  };

  return (
    <SettingsSection title={t('settings.sections.reminders')} testID="settings-reminders">
      <Switch.Root
        testID="settings-daily-reminder"
        checked={enabled}
        onChange={next => void toggle(next)}
        accessibilityLabel={t('dailyReminder.label')}
        accessibilityHint={t('dailyReminder.help')}
        className="min-h-[52px] gap-3 px-4 py-3"
      >
        <View className="flex-1 gap-0.5">
          <Text className="text-row-title text-ink-900">{t('dailyReminder.label')}</Text>
          <Text className="text-meta text-ink-500">{t('dailyReminder.help')}</Text>
        </View>
        <Switch.Icon checked={enabled} />
      </Switch.Root>
      <Animated.View style={[dimTransition, { opacity: enabled ? 1 : 0.4 }]}>
        <SettingsRow testID="settings-daily-reminder-time" label={t('dailyReminder.time')} value={formatClockTime(time, locale)} disabled={!enabled} onPress={() => setChoosing(true)} />
      </Animated.View>
      {enabled && blocked
        ? (
            <View className="items-start gap-1 px-4 pb-3">
              <Text testID="settings-daily-reminder-blocked" accessibilityRole="alert" className="text-meta text-clay-500">{t('dailyReminder.blocked')}</Text>
              <Button testID="settings-daily-reminder-open-settings" variant="text" size="sm" fullWidth={false} className="px-0" label={t('dailyReminder.openSettings')} onPress={() => void Linking.openSettings()} />
            </View>
          )
        : null}
      {choosing ? <DailyReminderTimeSheet time={time} onSave={setTime} onDismiss={() => setChoosing(false)} /> : null}
    </SettingsSection>
  );
}
