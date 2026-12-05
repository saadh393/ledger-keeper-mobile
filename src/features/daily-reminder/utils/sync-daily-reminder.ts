import * as Notifications from 'expo-notifications';
import { parseClockTime } from '@/features/daily-reminder/utils/daily-reminder-time';
import { canShowReminders } from '@/features/installments/utils/request-reminder-permission';

export const DAILY_REMINDER_CHANNEL_ID = 'daily-record-reminder';
export const DAILY_REMINDER_KIND = 'daily-record-reminder';
// A fixed id: there is only one daily reminder, and a new schedule replaces it.
const IDENTIFIER = 'daily-record-reminder';

export type DailyReminderOptions = {
  enabled: boolean;
  time: string;
  channelName: string;
  title: string;
  body: string;
};

async function sync(options: DailyReminderOptions) {
  await Notifications.cancelScheduledNotificationAsync(IDENTIFIER);
  // A blocked app or channel drops notifications silently, so do not schedule.
  if (!options.enabled || !(await canShowReminders(DAILY_REMINDER_CHANNEL_ID)))
    return;
  await Notifications.setNotificationChannelAsync(DAILY_REMINDER_CHANNEL_ID, { name: options.channelName, importance: Notifications.AndroidImportance.DEFAULT });
  const { hour, minute } = parseClockTime(options.time);
  await Notifications.scheduleNotificationAsync({
    identifier: IDENTIFIER,
    content: { title: options.title, body: options.body, data: { kind: DAILY_REMINDER_KIND } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: DAILY_REMINDER_CHANNEL_ID },
  });
}

// One sync at a time: a toggle and an app resume at the same moment must not
// interleave cancel and schedule.
let queue: Promise<void> = Promise.resolve();

export function syncDailyReminder(options: DailyReminderOptions) {
  const run = queue.then(() => sync(options));
  queue = run.catch(() => {});
  return run;
}
