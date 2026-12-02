import type { TableStat } from '@/features/ledger/schemas/book-table-schema';

export function getSpendShare(stats: TableStat[]) {
  const total = (kind: TableStat['kind']) => stats.find(stat => stat.kind === kind)?.value ?? 0;
  const income = total('income');
  const expense = total('expense');
  if (income <= 0)
    return null;
  return { percent: Math.round((expense / income) * 100), left: Math.max(income - expense, 0) };
}
