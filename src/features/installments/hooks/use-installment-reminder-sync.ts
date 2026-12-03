import type { Installment } from '@/features/installments/schemas/installment-schema';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { AppState } from 'react-native';
import { registerSignOutHook } from '@/features/auth';
import { useActiveBook } from '@/features/books/hooks/use-active-book';
import { useInstallments } from '@/features/installments/api/use-installments';
import { parseReminderTime, useReminderTimesStore } from '@/features/installments/store/use-reminder-times-store';
import { syncInstallmentReminders } from '@/features/installments/utils/sync-installment-reminders';
import { formatCurrency } from '@/lib/format/currency';
import { resolveLanguage } from '@/lib/i18n/resolve-language';

registerSignOutHook(() => Notifications.cancelAllScheduledNotificationsAsync());

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

export function useInstallmentReminderSync() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const bookId = useActiveBook().activeBookId;
  const plans = useInstallments(bookId, 'active').data;
  const times = useReminderTimesStore(state => state.times);
  const response = Notifications.useLastNotificationResponse();
  // Sync again on return from system settings, so turning notifications back on schedules the reminders.
  const [resumes, setResumes] = React.useState(0);

  React.useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active')
        setResumes(count => count + 1);
    });
    return () => subscription.remove();
  }, []);

  React.useEffect(() => {
    if (!bookId || !plans)
      return;
    const locale = resolveLanguage(i18n.language);
    const message = (plan: Installment) => ({
      title: t('installments.reminder.title', { title: plan.title }),
      body: t('installments.reminder.body', { amount: formatCurrency(plan.amount, locale, plan.currency) }),
    });
    syncInstallmentReminders(bookId, plans, { channelName: t('installments.reminder.channel'), message, time: plan => parseReminderTime(times[plan.id]) }).catch(() => {});
  }, [bookId, plans, times, t, i18n.language, resumes]);

  React.useEffect(() => {
    if (response?.notification.request.content.data?.kind === 'installment-reminder')
      router.navigate('/installments');
  }, [response, router]);
}
