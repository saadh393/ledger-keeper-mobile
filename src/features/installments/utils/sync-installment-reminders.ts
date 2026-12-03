import type { Installment } from '@/features/installments/schemas/installment-schema';
import type { ReminderTime } from '@/features/installments/store/use-reminder-times-store';
import * as Notifications from 'expo-notifications';
import { getReminderDates } from '@/features/installments/utils/get-reminder-dates';
import { canShowReminders, REMINDER_CHANNEL_ID } from '@/features/installments/utils/request-reminder-permission';

const REMINDER_KIND = 'installment-reminder';
const REMINDERS_PER_PLAN = 3;

export type ReminderContent = {
  channelName: string;
  message: (plan: Installment) => { title: string; body: string };
  /** Time of day picked on this phone (Asia/Dhaka). */
  time: (plan: Installment) => ReminderTime;
};

async function cancelBookReminders(bookId: string) {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const reminders = scheduled.filter(item => item.content.data?.kind === REMINDER_KIND && item.content.data?.bookId === bookId);
  await Promise.all(reminders.map(item => Notifications.cancelScheduledNotificationAsync(item.identifier)));
}

async function sync(bookId: string, plans: Installment[], content: ReminderContent) {
  await cancelBookReminders(bookId);
  // A blocked app or channel drops notifications silently, so do not schedule them.
  if (!(await canShowReminders()))
    return;
  await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL_ID, { name: content.channelName, importance: Notifications.AndroidImportance.DEFAULT });
  const now = new Date();
  await Promise.all(plans.flatMap(plan => getReminderDates({ ...plan, reminderTime: content.time(plan) }, now, REMINDERS_PER_PLAN).map(date => Notifications.scheduleNotificationAsync({
    content: { ...content.message(plan), data: { kind: REMINDER_KIND, bookId, installmentId: plan.id } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: REMINDER_CHANNEL_ID },
  }))));
}

// Runs one sync at a time. Two overlapping runs (plans refetch + app resume)
// would both cancel first and then both schedule, which doubles every reminder.
let queue: Promise<void> = Promise.resolve();

export function syncInstallmentReminders(bookId: string, plans: Installment[], content: ReminderContent) {
  const run = queue.then(() => sync(bookId, plans, content));
  queue = run.catch(() => {});
  return run;
}
