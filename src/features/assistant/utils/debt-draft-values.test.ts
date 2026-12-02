import type { DebtDraftArtifactData } from '@/features/assistant/schemas/debt-draft-artifact-schema';
import { getRepayOverflow, toDebtDraftConfirmInput, toDebtDraftValues } from '@/features/assistant/utils/debt-draft-values';
import { suggestCounterparties } from '@/features/assistant/utils/suggest-counterparties';

const loans = [
  { id: 'd1', direction: 'lent' as const, counterparty: 'Rahim', outstanding: 500 },
  { id: 'd2', direction: 'borrowed' as const, counterparty: 'Karim', outstanding: 300 },
];

function draft(patch: Partial<DebtDraftArtifactData>): DebtDraftArtifactData {
  return {
    draftId: 'x',
    operation: 'open',
    direction: null,
    counterparty: null,
    amount: null,
    currency: 'BDT',
    dateIso: '2026-12-01T00:00:00.000Z',
    dueDateIso: null,
    note: null,
    missing: [],
    openLoans: loans,
    status: 'draft',
    ...patch,
  };
}

describe('debt draft values', () => {
  it('needs direction, person and amount to open a loan', () => {
    const data = draft({ direction: 'lent', counterparty: ' Rahim ', amount: null });
    expect(toDebtDraftConfirmInput(data, toDebtDraftValues(data))).toBeNull();
    const values = { ...toDebtDraftValues(data), amount: '250', note: ' ' };
    expect(toDebtDraftConfirmInput(data, values)).toEqual({ operation: 'open', direction: 'lent', counterparty: 'Rahim', amount: 250, dateIso: '2026-12-01T00:00:00.000Z' });
  });

  it('picks the loan by name and sends an empty amount as full repayment', () => {
    const data = draft({ operation: 'repay', counterparty: 'karim' });
    const values = toDebtDraftValues(data);
    expect(values.debtId).toBe('d2');
    expect(toDebtDraftConfirmInput(data, values)).toEqual({ operation: 'repay', debtId: 'd2', amount: null, dateIso: '2026-12-01T00:00:00.000Z' });
  });

  it('blocks a repayment above the outstanding amount', () => {
    const data = draft({ operation: 'repay', counterparty: 'Rahim' });
    const values = { ...toDebtDraftValues(data), amount: '600' };
    expect(getRepayOverflow(data, values)).toBe(500);
    expect(toDebtDraftConfirmInput(data, values)).toBeNull();
  });

  it('suggests matching names for the chosen direction', () => {
    expect(suggestCounterparties(loans, 'lent', 'ra')).toEqual(['Rahim']);
    expect(suggestCounterparties(loans, null, '')).toEqual(['Rahim', 'Karim']);
    expect(suggestCounterparties(loans, null, 'Rahim')).toEqual([]);
  });
});
