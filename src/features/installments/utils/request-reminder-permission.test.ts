import * as Notifications from 'expo-notifications';
import { canShowReminders, requestReminderPermission } from '@/features/installments/utils/request-reminder-permission';

jest.mock('expo-notifications', () => ({
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  getNotificationChannelAsync: jest.fn(),
  AndroidImportance: { NONE: 2, DEFAULT: 5 },
}));

const getPermissions = jest.mocked(Notifications.getPermissionsAsync);
const requestPermissions = jest.mocked(Notifications.requestPermissionsAsync);
const getChannel = jest.mocked(Notifications.getNotificationChannelAsync);

function permission(granted: boolean) {
  return { granted, status: granted ? 'granted' : 'denied', canAskAgain: true, expires: 'never' } as Notifications.NotificationPermissionsStatus;
}

function channel(importance: number) {
  return { id: 'installment-reminders', importance } as Notifications.NotificationChannel;
}

beforeEach(() => {
  jest.clearAllMocks();
  getChannel.mockResolvedValue(null);
});

describe('canShowReminders', () => {
  it('is true when notifications are on and the channel does not exist yet', async () => {
    getPermissions.mockResolvedValue(permission(true));
    await expect(canShowReminders()).resolves.toBe(true);
  });

  it('is false when app notifications are off', async () => {
    getPermissions.mockResolvedValue(permission(false));
    await expect(canShowReminders()).resolves.toBe(false);
    expect(getChannel).not.toHaveBeenCalled();
  });

  it('is false when the reminder channel is blocked', async () => {
    getPermissions.mockResolvedValue(permission(true));
    getChannel.mockResolvedValue(channel(Notifications.AndroidImportance.NONE));
    await expect(canShowReminders()).resolves.toBe(false);
  });

  it('is true when the reminder channel is on', async () => {
    getPermissions.mockResolvedValue(permission(true));
    getChannel.mockResolvedValue(channel(Notifications.AndroidImportance.DEFAULT));
    await expect(canShowReminders()).resolves.toBe(true);
  });
});

describe('requestReminderPermission', () => {
  it('does not prompt when reminders can already show', async () => {
    getPermissions.mockResolvedValue(permission(true));
    await expect(requestReminderPermission()).resolves.toBe(true);
    expect(requestPermissions).not.toHaveBeenCalled();
  });

  it('is true when the user allows the prompt', async () => {
    getPermissions.mockResolvedValueOnce(permission(false)).mockResolvedValue(permission(true));
    requestPermissions.mockResolvedValue(permission(true));
    await expect(requestReminderPermission()).resolves.toBe(true);
  });

  it('is false when the user denies the prompt or notifications stay off', async () => {
    getPermissions.mockResolvedValue(permission(false));
    requestPermissions.mockResolvedValue(permission(false));
    await expect(requestReminderPermission()).resolves.toBe(false);
  });

  it('is false when the app is allowed but the reminder channel is blocked', async () => {
    getPermissions.mockResolvedValue(permission(true));
    requestPermissions.mockResolvedValue(permission(true));
    getChannel.mockResolvedValue(channel(Notifications.AndroidImportance.NONE));
    await expect(requestReminderPermission()).resolves.toBe(false);
  });
});
