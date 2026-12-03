import type { Installment } from '@/features/installments/schemas/installment-schema';
import * as Notifications from 'expo-notifications';
import { getReminderDates } from '@/features/installments/utils/get-reminder-dates';

export const REMINDER_CHANNEL_ID = 'installment-reminders';
const REMINDER_KIND = 'installment-reminder';
const REMINDERS_PER_PLAN = 3;

export type ReminderContent = {
  channelName: string;
  message: (plan: Installment) => { title: string; body: string };
};

async function cancelBookReminders(bookId: string) {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const reminders = scheduled.filter(item => item.content.data?.kind === REMINDER_KIND && item.content.data?.bookId === bookId);
  await Promise.all(reminders.map(item => Notifications.cancelScheduledNotificationAsync(item.identifier)));
}

export async function syncInstallmentReminders(bookId: string, plans: Installment[], content: ReminderContent) {
  await cancelBookReminders(bookId);
  const permission = await Notifications.getPermissionsAsync();
  if (!permission.granted)
    return;
  await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL_ID, { name: content.channelName, importance: Notifications.AndroidImportance.DEFAULT });
  const now = new Date();
  await Promise.all(plans.flatMap(plan => getReminderDates(plan, now, REMINDERS_PER_PLAN).map(date => Notifications.scheduleNotificationAsync({
    content: { ...content.message(plan), data: { kind: REMINDER_KIND, bookId, installmentId: plan.id } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: REMINDER_CHANNEL_ID },
  }))));
}
