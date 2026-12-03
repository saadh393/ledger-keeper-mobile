import type { Installment } from '@/features/installments/schemas/installment-schema';
import type { ReminderTime } from '@/features/installments/store/use-reminder-times-store';
import { getReminderDates } from '@/features/installments/utils/get-reminder-dates';
import { toDayKey } from '@/lib/format/day-key';

export type InstallmentSchedule = {
  /** A payment is already recorded in this calendar month (Asia/Dhaka). */
  paidThisMonth: boolean;
  /** Next reminder day, or null without a reminder or for a finished plan. */
  nextDue: Date | null;
};

type SchedulePlan = Pick<Installment, 'status' | 'reminderDay' | 'totalCount' | 'paidCount' | 'lastPaidAt'>;

export function isSameMonth(a: Date | string, b: Date | string) {
  return toDayKey(a).slice(0, 7) === toDayKey(b).slice(0, 7);
}

export function getInstallmentSchedule(plan: SchedulePlan, now: Date, reminderTime?: ReminderTime): InstallmentSchedule {
  return {
    paidThisMonth: Boolean(plan.lastPaidAt && isSameMonth(plan.lastPaidAt, now)),
    nextDue: getReminderDates({ ...plan, reminderTime }, now, 1)[0] ?? null,
  };
}
