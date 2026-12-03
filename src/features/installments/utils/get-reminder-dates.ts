import type { Installment } from '@/features/installments/schemas/installment-schema';
import { toDayKey } from '@/lib/format/day-key';

const REMINDER_UTC_HOUR = 4;

export type ReminderPlan = Pick<Installment, 'status' | 'reminderDay' | 'totalCount' | 'paidCount' | 'lastPaidAt'>;

function getReminderDate(year: number, monthIndex: number, day: number) {
  const lastDay = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, monthIndex, Math.min(day, lastDay), REMINDER_UTC_HOUR));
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
    const date = getReminderDate(year, month - 1 + offset, plan.reminderDay);
    if (date > now)
      dates.push(date);
  }
  return dates;
}
