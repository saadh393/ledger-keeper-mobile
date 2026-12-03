import * as Notifications from 'expo-notifications';

export async function requestReminderPermission() {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted)
    return true;
  const next = await Notifications.requestPermissionsAsync();
  return next.granted;
}
