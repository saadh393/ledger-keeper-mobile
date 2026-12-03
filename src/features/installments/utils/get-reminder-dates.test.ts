import type { ReminderPlan } from '@/features/installments/utils/get-reminder-dates';
import { getReminderDates } from '@/features/installments/utils/get-reminder-dates';

const plan: ReminderPlan = { status: 'active', reminderDay: 10, totalCount: 12, paidCount: 3, lastPaidAt: null };
const now = new Date('2026-12-03T06:00:00.000Z');
const iso = (dates: Date[]) => dates.map(date => date.toISOString());

describe('getReminderDates', () => {
  it('reminds at 10 AM Dhaka from this month when it is unpaid', () => {
    expect(iso(getReminderDates(plan, now, 3))).toEqual(['2026-12-10T04:00:00.000Z', '2027-01-10T04:00:00.000Z', '2027-02-10T04:00:00.000Z']);
  });

  it('skips this month once a payment is recorded in it', () => {
    expect(iso(getReminderDates({ ...plan, lastPaidAt: '2026-12-01T18:30:00.000Z' }, now, 1))).toEqual(['2027-01-10T04:00:00.000Z']);
  });

  it('skips a day that has already passed', () => {
    expect(iso(getReminderDates({ ...plan, reminderDay: 2 }, now, 1))).toEqual(['2027-01-02T04:00:00.000Z']);
  });

  it('moves the day to the end of short months', () => {
    expect(iso(getReminderDates({ ...plan, reminderDay: 31 }, now, 3))).toEqual(['2026-12-31T04:00:00.000Z', '2027-01-31T04:00:00.000Z', '2027-02-28T04:00:00.000Z']);
  });

  it('stops at the installments left and for plans without reminders', () => {
    expect(getReminderDates({ ...plan, paidCount: 11 }, now, 3)).toHaveLength(1);
    expect(getReminderDates({ ...plan, totalCount: null, paidCount: 40 }, now, 3)).toHaveLength(3);
    expect(getReminderDates({ ...plan, reminderDay: null }, now, 3)).toEqual([]);
    expect(getReminderDates({ ...plan, status: 'completed' }, now, 3)).toEqual([]);
  });

  it('uses the chosen Dhaka time, also before 6 AM', () => {
    expect(iso(getReminderDates({ ...plan, reminderTime: { hour: 21, minute: 30 } }, now, 1))).toEqual(['2026-12-10T15:30:00.000Z']);
    expect(iso(getReminderDates({ ...plan, reminderTime: { hour: 5, minute: 0 } }, now, 1))).toEqual(['2026-12-09T23:00:00.000Z']);
  });
});
