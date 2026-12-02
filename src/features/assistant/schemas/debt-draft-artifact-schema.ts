import { z } from 'zod';
import { debtDirectionSchema, debtSchema } from '@/features/loans/schemas/debt-schema';

export const debtDraftLoanSchema = z.object({
  id: z.string(),
  direction: debtDirectionSchema,
  counterparty: z.string(),
  outstanding: z.number(),
});

export const debtDraftArtifactSchema = z.object({
  draftId: z.string(),
  operation: z.enum(['open', 'repay']),
  direction: debtDirectionSchema.nullable(),
  counterparty: z.string().nullable(),
  amount: z.number().nullable(),
  currency: z.string(),
  dateIso: z.string(),
  dueDateIso: z.string().nullable().default(null),
  note: z.string().nullable().default(null),
  missing: z.array(z.enum(['direction', 'counterparty', 'amount'])).default([]),
  openLoans: z.array(debtDraftLoanSchema).default([]),
  status: z.enum(['draft', 'saving', 'saved', 'dismissed']),
  debt: debtSchema.optional(),
});

export type DebtDraftLoan = z.infer<typeof debtDraftLoanSchema>;
export type DebtDraftArtifactData = z.infer<typeof debtDraftArtifactSchema>;
