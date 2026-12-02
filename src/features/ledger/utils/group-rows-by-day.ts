import type { TransactionRow } from '@/features/ledger/schemas/book-table-schema';
import { toDayKey } from '@/lib/format/day-key';

export type LedgerDayItem = { type: 'day'; key: string; day: string; net: number };

export type LedgerListItem
  = | LedgerDayItem
    | { type: 'row'; key: string; row: TransactionRow };

export function groupRowsByDay(rows: TransactionRow[]): LedgerListItem[] {
  const items: LedgerListItem[] = [];
  let header: LedgerDayItem | undefined;
  for (const row of rows) {
    const day = toDayKey(row.dateIso);
    if (!header || header.day !== day) {
      header = { type: 'day', key: `day-${day}`, day, net: 0 };
      items.push(header);
    }
    header.net += row.kind === 'income' ? row.amount : -row.amount;
    items.push({ type: 'row', key: row.id, row });
  }
  return items;
}
