import type { DebtDraftArtifactData } from '@/features/assistant/schemas/debt-draft-artifact-schema';
import type { DebtDraftValues } from '@/features/assistant/utils/debt-draft-values';
import type { DebtDirection } from '@/features/loans/schemas/debt-schema';
import { parseAmount } from '@/features/ledger/schemas/transaction-form-schema';

/**
 * "Record as settled" (repay with no open loan) needs the backend `settle`
 * confirm operation (`_ui/debt-draft-repayment.md` §9). Until it ships, a
 * repay draft with no open loans stays in repay mode and asks for a loan.
 */
export const settleModeEnabled = false;

export type OpenSlot = 'dir' | 'amount' | 'person';
export const openSlotOrder: readonly DebtSlot[] = ['dir', 'amount', 'person', 'note'];

export function missingOpenSlots(values: DebtDraftValues): OpenSlot[] {
  return [
    !values.direction && 'dir' as const,
    !(parseAmount(values.amount) > 0) && 'amount' as const,
    !values.counterparty.trim() && 'person' as const,
  ].filter(slot => slot !== false);
}

export type RepaySlot = 'loan' | 'person' | 'amount';

/** Every editor a loan card can open. */
export type DebtSlot = OpenSlot | RepaySlot | 'note';

export type RepayState = {
  mode: 'repay' | 'settle';
  /** The loan being repaid. In settle mode, the loan that will be added (outstanding = amount). */
  loan: { name: string; direction: DebtDirection; outstanding: number } | null;
  /** The amount as typed (trimmed). Empty in repay mode = the full outstanding. */
  typed: string;
  /** Typed but not a number above 0. */
  bad: boolean;
  /** More than the outstanding. */
  over: boolean;
  /** What will be paid. */
  paid: number;
  /** Outstanding after this repayment. */
  left: number;
  /** Slots that block saving, in tray order. */
  issues: RepaySlot[];
};

export function isSettleMode(data: DebtDraftArtifactData) {
  return settleModeEnabled && data.openLoans.length === 0;
}

/**
 * Two modes, one card:
 * - repay: empty amount = the full outstanding; amount must be > 0 and ≤ outstanding.
 * - settle: the loan is added and repaid in one step, so name and amount are required.
 */
export function toRepayState(data: DebtDraftArtifactData, values: DebtDraftValues): RepayState {
  const typed = values.amount.trim();
  const amount = parseAmount(typed);
  const bad = Boolean(typed) && !(amount > 0);
  if (isSettleMode(data)) {
    const name = values.counterparty.trim();
    const paid = !bad && typed ? amount : 0;
    const issues = [!name && 'person' as const, (!typed || bad) && 'amount' as const].filter(slot => slot !== false);
    return { mode: 'settle', loan: { name, direction: data.direction ?? 'lent', outstanding: paid }, typed, bad, over: false, paid, left: 0, issues };
  }
  const match = data.openLoans.find(item => item.id === values.debtId);
  const loan = match ? { name: match.counterparty, direction: match.direction, outstanding: match.outstanding } : null;
  const over = Boolean(loan && typed && !bad && amount > loan.outstanding);
  const paid = loan ? (typed ? (bad ? 0 : Math.min(amount, loan.outstanding)) : loan.outstanding) : 0;
  const issues = [!loan && 'loan' as const, (bad || over) && 'amount' as const].filter(slot => slot !== false);
  return { mode: 'repay', loan, typed, bad, over, paid, left: loan ? loan.outstanding - paid : 0, issues };
}

/** Half of the outstanding, kept to 2 decimals (৳1,201 → ৳600.50). */
export function halfOf(outstanding: number) {
  return Math.round((outstanding / 2) * 100) / 100;
}
