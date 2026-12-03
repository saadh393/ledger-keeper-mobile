import type { Installment } from '@/features/installments/schemas/installment-schema';
import type { ReminderTime } from '@/features/installments/store/use-reminder-times-store';
import { toDayKey } from '@/lib/format/day-key';

// Reminder times are Asia/Dhaka (UTC+6, no daylight saving), the app's time zone.
const DHAKA_UTC_OFFSET_HOURS = 6;
const DEFAULT_TIME: ReminderTime = { hour: 10, minute: 0 };

export type ReminderPlan = Pick<Installment, 'status' | 'reminderDay' | 'totalCount' | 'paidCount' | 'lastPaidAt'> & {
  /** Time of day picked on this phone; 10:00 when not set. */
  reminderTime?: ReminderTime;
};

function getReminderDate(year: number, monthIndex: number, { day, time }: { day: number; time: ReminderTime }) {
  const lastDay = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, monthIndex, Math.min(day, lastDay), time.hour - DHAKA_UTC_OFFSET_HOURS, time.minute));
}

export function getReminderDates(plan: ReminderPlan, now: Date, limit: number): Date[] {
  if (plan.status !== 'active' || !plan.reminderDay)
    return [];
  const monthKey = toDayKey(now).slice(0, 7);
  const [year, month] = monthKey.split('-').map(Number) as [number, number];
  const paidThisMonth = Boolean(plan.lastPaidAt && toDayKey(plan.lastPaidAt).slice(0, 7) >= monthKey);
  const remaining = plan.totalCount === null ? limit : plan.totalCount - plan.paidCount;
  const count = Math.min(limit, remaining);
  const dates: Date[] = [];
  for (let offset = paidThisMonth ? 1 : 0; dates.length < count; offset++) {
    const date = getReminderDate(year, month - 1 + offset, { day: plan.reminderDay, time: plan.reminderTime ?? DEFAULT_TIME });
    if (date > now)
      dates.push(date);
  }
  return dates;
}
