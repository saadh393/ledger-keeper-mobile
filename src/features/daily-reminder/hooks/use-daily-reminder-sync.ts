import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { AppState } from 'react-native';
import { useDailyReminderStore } from '@/features/daily-reminder/store/use-daily-reminder-store';
import { DAILY_REMINDER_CHANNEL_ID, DAILY_REMINDER_KIND, syncDailyReminder } from '@/features/daily-reminder/utils/sync-daily-reminder';
import { requestReminderPermission } from '@/features/installments/utils/request-reminder-permission';

/**
 * Keeps the daily "record your transactions" notification in step with the
 * setting. Asks for notification permission once, on the first signed-in start.
 * A tap on the notification opens the ledger. `signedIn` false: nothing is
 * scheduled, because a signed-out user cannot record anything.
 */
export function useDailyReminderSync(signedIn: boolean) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { enabled, time, asked, markAsked } = useDailyReminderStore();
  const response = Notifications.useLastNotificationResponse();
  // Sync again on return from system settings, so turning notifications back on schedules the reminder.
  const [resumes, setResumes] = React.useState(0);

  React.useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active')
        setResumes(count => count + 1);
    });
    return () => subscription.remove();
  }, []);

  React.useEffect(() => {
    if (!signedIn || !enabled || asked)
      return;
    markAsked();
    requestReminderPermission(DAILY_REMINDER_CHANNEL_ID).then(() => setResumes(count => count + 1)).catch(() => {});
  }, [signedIn, enabled, asked, markAsked]);

  React.useEffect(() => {
    syncDailyReminder({
      enabled: enabled && signedIn,
      time,
      channelName: t('dailyReminder.channel'),
      title: t('dailyReminder.title'),
      body: t('dailyReminder.body'),
    }).catch(() => {});
  }, [signedIn, enabled, time, t, i18n.language, resumes]);

  React.useEffect(() => {
    if (response?.notification.request.content.data?.kind === DAILY_REMINDER_KIND)
      router.navigate('/');
  }, [response, router]);
}
