import type { Month } from '@/features/ledger/utils/month';
import type { DateInput } from '@/lib/format/date';
import { getCurrentMonth } from '@/features/ledger/utils/month';

export function isFutureMonth({ year, month }: Month, now: DateInput) {
  const current = getCurrentMonth(now);
  return year * 12 + month > current.year * 12 + current.month;
}
