import type { DebtDraftArtifactData } from '@/features/assistant/schemas/debt-draft-artifact-schema';
import type { DebtDirection } from '@/features/loans/schemas/debt-schema';
import { isSettleMode } from '@/features/assistant/utils/debt-draft-slots';
import { parseAmount } from '@/features/ledger/schemas/transaction-form-schema';

export type DebtDraftValues = {
  direction: DebtDirection | null;
  counterparty: string;
  amount: string;
  dateIso: string;
  dueDateIso: string | null;
  note: string;
  debtId: string;
};

export type DebtDraftConfirmInput
  = | { operation: 'open'; direction: DebtDirection; counterparty: string; amount: number; dateIso: string; dueDateIso?: string; note?: string }
    | { operation: 'repay'; debtId: string; amount: number | null; dateIso: string }
    | { operation: 'settle'; direction: DebtDirection; counterparty: string; amount: number; dateIso: string };

function findLoanId({ openLoans, counterparty }: DebtDraftArtifactData) {
  const name = counterparty?.trim().toLowerCase();
  const match = name ? openLoans.find(loan => loan.counterparty.trim().toLowerCase() === name) : undefined;
  return match?.id ?? (openLoans.length === 1 ? openLoans[0].id : '');
}

export function toDebtDraftValues(data: DebtDraftArtifactData): DebtDraftValues {
  return {
    direction: data.direction,
    counterparty: data.counterparty ?? '',
    amount: data.amount === null ? '' : String(data.amount),
    dateIso: data.dateIso,
    dueDateIso: data.dueDateIso,
    note: data.note ?? '',
    debtId: data.operation === 'repay' ? findLoanId(data) : '',
  };
}

export function getRepayOverflow(data: DebtDraftArtifactData, values: DebtDraftValues) {
  const loan = data.openLoans.find(item => item.id === values.debtId);
  const amount = parseAmount(values.amount);
  return loan && amount > loan.outstanding ? loan.outstanding : null;
}

export function toDebtDraftConfirmInput(data: DebtDraftArtifactData, values: DebtDraftValues): DebtDraftConfirmInput | null {
  const dateIso = new Date(values.dateIso).toISOString();
  const amount = parseAmount(values.amount);
  if (data.operation === 'repay' && isSettleMode(data)) {
    const counterparty = values.counterparty.trim();
    if (!counterparty || !(amount > 0))
      return null;
    return { operation: 'settle', direction: data.direction ?? 'lent', counterparty, amount, dateIso };
  }
  if (data.operation === 'repay') {
    if (!values.debtId || (values.amount.trim() && !(amount > 0)) || getRepayOverflow(data, values) !== null)
      return null;
    return { operation: 'repay', debtId: values.debtId, amount: values.amount.trim() ? amount : null, dateIso };
  }
  const counterparty = values.counterparty.trim();
  const note = values.note.trim();
  if (!values.direction || !counterparty || !(amount > 0))
    return null;
  return {
    operation: 'open',
    direction: values.direction,
    counterparty,
    amount,
    dateIso,
    ...(values.dueDateIso ? { dueDateIso: new Date(values.dueDateIso).toISOString() } : {}),
    ...(note ? { note } : {}),
  };
}
