import type { TransactionRow } from '@/features/ledger/schemas/book-table-schema';
import { groupRowsByDay } from '@/features/ledger/utils/group-rows-by-day';

function row(id: string, dateIso: string): TransactionRow {
  return {
    id,
    kind: 'expense',
    name: id,
    subtitle: 'Food',
    category: 'Food',
    dateIso,
    amount: 100,
    note: null,
    original: null,
    merchant: null,
    items: [],
  };
}

function shape(rows: TransactionRow[]) {
  return groupRowsByDay(rows).map(item => (item.type === 'day' ? item.day : item.row.id));
}

describe('groupRowsByDay', () => {
  it('returns nothing for no rows', () => {
    expect(groupRowsByDay([])).toEqual([]);
  });

  it('puts a header before each run of rows on the same day, keeping the given order', () => {
    expect(shape([
      row('d', '2026-11-03T09:00:00.000Z'),
      row('b', '2026-11-03T03:00:00.000Z'),
      row('e', '2026-11-02T08:00:00.000Z'),
      row('c', '2026-11-01T10:00:00.000Z'),
      row('a', '2026-11-01T04:00:00.000Z'),
    ])).toEqual(['2026-11-03', 'd', 'b', '2026-11-02', 'e', '2026-11-01', 'c', 'a']);
  });

  it('groups oldest first when given rows oldest first', () => {
    expect(shape([
      row('a', '2026-11-01T04:00:00.000Z'),
      row('c', '2026-11-01T10:00:00.000Z'),
      row('b', '2026-11-03T03:00:00.000Z'),
    ])).toEqual(['2026-11-01', 'a', 'c', '2026-11-03', 'b']);
  });

  it('puts a transaction at 23:30 UTC on the next Asia/Dhaka day', () => {
    expect(shape([
      row('late', '2026-11-02T23:30:00.000Z'),
      row('morning', '2026-11-02T03:00:00.000Z'),
    ])).toEqual(['2026-11-03', 'late', '2026-11-02', 'morning']);
  });

  it('splits rows either side of Dhaka midnight (18:00 UTC)', () => {
    expect(shape([
      row('after', '2026-11-02T18:00:00.000Z'),
      row('before', '2026-11-02T17:59:59.000Z'),
    ])).toEqual(['2026-11-03', 'after', '2026-11-02', 'before']);
  });

  it('gives each item a unique key', () => {
    const items = groupRowsByDay([
      row('first', '2026-11-02T08:00:00.000Z'),
      row('second', '2026-11-02T08:00:00.000Z'),
    ]);
    expect(items.map(item => item.key)).toEqual(['day-2026-11-02', 'first', 'second']);
  });
});

describe('groupRowsByDay day net', () => {
  it('sums income minus expense for each day', () => {
    const income = { ...row('i', '2026-11-03T09:00:00.000Z'), kind: 'income' as const, amount: 500 };
    const nets = groupRowsByDay([income, row('x', '2026-11-03T03:00:00.000Z'), row('y', '2026-11-02T03:00:00.000Z')])
      .flatMap(item => (item.type === 'day' ? [item.net] : []));
    expect(nets).toEqual([400, -100]);
  });
});
