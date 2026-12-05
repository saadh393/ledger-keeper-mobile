import type { TransactionDraftArtifactData } from '@/features/assistant/schemas/draft-artifact-schemas';
import { categoryChoices, missingTransactionSlots, withKind } from '@/features/assistant/utils/transaction-draft-slots';

const data: TransactionDraftArtifactData = {
  draftId: 'd1',
  kind: null,
  title: 'Lunch',
  category: null,
  amount: null,
  dateIso: '2026-12-05T06:00:00.000Z',
  note: null,
  original: null,
  categories: ['Food', 'Salary'],
  categoriesByKind: { expense: ['Food'], income: ['Salary'] },
  missing: [],
  status: 'draft',
  deleted: false,
};
const values = { kind: null, title: 'Lunch', category: '', amount: '', dateIso: data.dateIso };

describe('transaction draft slots', () => {
  it('lists gaps in tray order', () => {
    expect(missingTransactionSlots(values)).toEqual(['kind', 'amount', 'category']);
    expect(missingTransactionSlots({ ...values, kind: 'expense', amount: '320', title: ' ', category: 'Food' })).toEqual(['title']);
  });

  it('offers all categories while the kind is unknown, plus the current one', () => {
    expect(categoryChoices(data, null, '')).toEqual(['Food', 'Salary']);
    expect(categoryChoices(data, 'expense', 'Snacks')).toEqual(['Food', 'Snacks']);
  });

  it('clears a category the new kind does not have', () => {
    expect(withKind(data, { ...values, category: 'Food' }, 'income').category).toBe('');
    expect(withKind(data, { ...values, category: 'Food' }, 'expense').category).toBe('Food');
  });
});
