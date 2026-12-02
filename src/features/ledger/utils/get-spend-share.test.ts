import { getSpendShare } from '@/features/ledger/utils/get-spend-share';

function stats(income: number, expense: number) {
  return [
    { label: 'Income', kind: 'income' as const, value: income, delta: '' },
    { label: 'Expense', kind: 'expense' as const, value: expense, delta: '' },
  ];
}

describe('getSpendShare', () => {
  it('shares spending against income', () => {
    expect(getSpendShare(stats(73000, 33000))).toEqual({ percent: 45, left: 40000 });
  });

  it('never leaves a negative remainder', () => {
    expect(getSpendShare(stats(1000, 1500))).toEqual({ percent: 150, left: 0 });
  });

  it('has nothing to say without income', () => {
    expect(getSpendShare(stats(0, 500))).toBeNull();
  });
});
