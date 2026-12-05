import * as Notifications from 'expo-notifications';
import { formatClockTime, parseClockTime, toClockString } from '@/features/daily-reminder/utils/daily-reminder-time';
import { syncDailyReminder } from '@/features/daily-reminder/utils/sync-daily-reminder';
import { canShowReminders } from '@/features/installments/utils/request-reminder-permission';

jest.mock('expo-notifications', () => ({
  cancelScheduledNotificationAsync: jest.fn(),
  setNotificationChannelAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
  AndroidImportance: { DEFAULT: 5 },
  SchedulableTriggerInputTypes: { DAILY: 'daily' },
}));
jest.mock('@/features/installments/utils/request-reminder-permission', () => ({ canShowReminders: jest.fn() }));

const canShow = jest.mocked(canShowReminders);
const schedule = jest.mocked(Notifications.scheduleNotificationAsync);
const cancel = jest.mocked(Notifications.cancelScheduledNotificationAsync);
const options = { enabled: true, time: '21:30', channelName: 'Daily reminder', title: 'Record', body: 'Add today' };

beforeEach(() => {
  jest.clearAllMocks();
  canShow.mockResolvedValue(true);
});

describe('syncDailyReminder', () => {
  it('schedules one daily notification at the set time', async () => {
    await syncDailyReminder(options);
    expect(cancel).toHaveBeenCalledWith('daily-record-reminder');
    expect(schedule).toHaveBeenCalledWith(expect.objectContaining({
      identifier: 'daily-record-reminder',
      trigger: { type: 'daily', hour: 21, minute: 30, channelId: 'daily-record-reminder' },
    }));
  });

  it('only cancels when the reminder is off', async () => {
    await syncDailyReminder({ ...options, enabled: false });
    expect(cancel).toHaveBeenCalled();
    expect(schedule).not.toHaveBeenCalled();
  });

  it('does not schedule when notifications are blocked', async () => {
    canShow.mockResolvedValue(false);
    await syncDailyReminder(options);
    expect(schedule).not.toHaveBeenCalled();
  });
});

describe('daily reminder time', () => {
  it('falls back to 21:00 for a bad value', () => {
    expect(parseClockTime('25:99')).toEqual({ hour: 21, minute: 0 });
    expect(parseClockTime('07:05')).toEqual({ hour: 7, minute: 5 });
  });

  it('writes HH:mm', () => {
    expect(toClockString(new Date(2026, 0, 1, 7, 5))).toBe('07:05');
  });

  it('formats in 12-hour time with Bengali digits for bn', () => {
    expect(formatClockTime('21:00', 'en')).toMatch(/9:00\s?PM/i);
    expect(formatClockTime('21:00', 'bn')).toContain('৯:০০');
  });
});
