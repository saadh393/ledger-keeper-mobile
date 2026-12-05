import * as Notifications from 'expo-notifications';

export const REMINDER_CHANNEL_ID = 'installment-reminders';

// True only when a reminder would really show. getPermissionsAsync covers the
// app-wide switch (areNotificationsEnabled) on every Android version and the
// POST_NOTIFICATIONS grant on 13+. The user can also block only our channel
// (Android 8+); the channel is null before the first sync and on Android 7.
export async function canShowReminders(channelId = REMINDER_CHANNEL_ID) {
  const permission = await Notifications.getPermissionsAsync();
  if (!permission.granted)
    return false;
  const channel = await Notifications.getNotificationChannelAsync(channelId);
  return channel?.importance !== Notifications.AndroidImportance.NONE;
}

// Shows the system prompt on Android 13+ when it can still be shown. On 12 and
// lower there is no prompt, so this only reads the current state.
// Returns false when reminders are blocked; the caller offers system settings.
export async function requestReminderPermission(channelId = REMINDER_CHANNEL_ID) {
  if (await canShowReminders(channelId))
    return true;
  const permission = await Notifications.requestPermissionsAsync();
  return permission.granted && canShowReminders(channelId);
}
