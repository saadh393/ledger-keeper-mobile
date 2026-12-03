import type { AmountErrorMessages } from '@/features/ledger/schemas/amount-schema';
import { z } from 'zod';
import { createAmountSchema, normalizeBanglaDigits } from '@/features/ledger/schemas/amount-schema';

export const MAX_INSTALLMENTS = 600;

export type InstallmentFormErrorMessages = AmountErrorMessages & {
  titleRequired: string;
  titleTooLong: string;
  categoryRequired: string;
  countInvalid: string;
  countBelowPaid: string;
  priorPaidInvalid: string;
  priorPaidAboveTotal: string;
  reminderDayInvalid: string;
};

export type InstallmentFormValues = {
  title: string;
  category: string;
  amount: string;
  totalCount: string;
  priorPaidCount: string;
  reminder: boolean;
  reminderDay: string;
  /** "HH:mm" Asia/Dhaka. Kept on this phone only, never sent to the backend. */
  reminderTime: string;
};

export function parseCount(input: string) {
  const normalized = normalizeBanglaDigits(input).trim();
  return /^\d+$/.test(normalized) ? Number(normalized) : Number.NaN;
}

function isBlank(input: string) {
  return !input.trim();
}

function isCountInRange(input: string, min: number, max: number) {
  const count = parseCount(input);
  return Number.isInteger(count) && count >= min && count <= max;
}

export function createInstallmentFormSchema(messages: InstallmentFormErrorMessages, recordedCount = 0) {
  return z.object({
    title: z.string().trim().min(1, messages.titleRequired).max(200, messages.titleTooLong),
    category: z.string().trim().min(1, messages.categoryRequired),
    amount: createAmountSchema(messages),
    totalCount: z
      .string()
      .refine(value => isBlank(value) || isCountInRange(value, 1, MAX_INSTALLMENTS), messages.countInvalid)
      .refine(value => isBlank(value) || !(parseCount(value) < recordedCount), messages.countBelowPaid),
    priorPaidCount: z.string().refine(value => isBlank(value) || isCountInRange(value, 0, MAX_INSTALLMENTS), messages.priorPaidInvalid),
    reminder: z.boolean(),
    reminderDay: z.string(),
    reminderTime: z.string(),
  }).superRefine((values, context) => {
    if (values.reminder && !isCountInRange(values.reminderDay, 1, 31))
      context.addIssue({ code: 'custom', path: ['reminderDay'], message: messages.reminderDayInvalid });
    if (isBlank(values.totalCount) || isBlank(values.priorPaidCount))
      return;
    if (parseCount(values.priorPaidCount) + recordedCount > parseCount(values.totalCount))
      context.addIssue({ code: 'custom', path: ['priorPaidCount'], message: messages.priorPaidAboveTotal });
  });
}
