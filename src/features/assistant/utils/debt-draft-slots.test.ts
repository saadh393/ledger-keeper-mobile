import type { DebtDraftArtifactData } from '@/features/assistant/schemas/debt-draft-artifact-schema';
import { halfOf, missingOpenSlots, toRepayState } from '@/features/assistant/utils/debt-draft-slots';
import { toDebtDraftValues } from '@/features/assistant/utils/debt-draft-values';

const loans = [
  { id: 'd1', direction: 'lent' as const, counterparty: 'Rahim', outstanding: 3000 },
  { id: 'd2', direction: 'borrowed' as const, counterparty: 'Nadia', outstanding: 800 },
];

function draft(patch: Partial<DebtDraftArtifactData>): DebtDraftArtifactData {
  return {
    draftId: 'x',
    operation: 'repay',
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

describe('debt draft slots', () => {
  it('lists open-loan gaps in tray order', () => {
    const values = toDebtDraftValues(draft({ operation: 'open' }));
    expect(missingOpenSlots(values)).toEqual(['dir', 'amount', 'person']);
    expect(missingOpenSlots({ ...values, direction: 'lent', amount: '0', counterparty: ' ' })).toEqual(['amount', 'person']);
    expect(missingOpenSlots({ ...values, direction: 'lent', amount: '50', counterparty: 'Rahim' })).toEqual([]);
  });

  it('treats an empty repay amount as the full outstanding', () => {
    const data = draft({ counterparty: 'Rahim' });
    const state = toRepayState(data, toDebtDraftValues(data));
    expect(state).toMatchObject({ mode: 'repay', paid: 3000, left: 0, issues: [] });
  });

  it('flags a missing loan, a bad amount and too much', () => {
    const data = draft({});
    const values = toDebtDraftValues(data);
    expect(toRepayState(data, values).issues).toEqual(['loan']);
    expect(toRepayState(data, { ...values, debtId: 'd1', amount: '1000' })).toMatchObject({ paid: 1000, left: 2000, issues: [] });
    expect(toRepayState(data, { ...values, debtId: 'd1', amount: '5000' })).toMatchObject({ over: true, issues: ['amount'] });
    expect(toRepayState(data, { ...values, debtId: 'd1', amount: '0' })).toMatchObject({ bad: true, issues: ['amount'] });
  });

  it('stays in repay mode without open loans while settle mode is off', () => {
    const data = draft({ openLoans: [], counterparty: 'Rahim', amount: 500 });
    expect(toRepayState(data, toDebtDraftValues(data))).toMatchObject({ mode: 'repay', loan: null, issues: ['loan'] });
  });

  it('halves to 2 decimals', () => {
    expect(halfOf(3000)).toBe(1500);
    expect(halfOf(1201)).toBe(600.5);
  });
});
