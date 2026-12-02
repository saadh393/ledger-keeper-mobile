import { useLedgerMonthStore } from '@/features/ledger/store/use-ledger-month-store';
import { getMonthRange, isCurrentMonth } from '@/features/ledger/utils/month';

export function useLedgerMonth() {
  const { now, month, goToPreviousMonth, goToNextMonth, goToCurrentMonth, setMonth } = useLedgerMonthStore();

  return {
    month,
    ...getMonthRange(month),
    isCurrentMonth: isCurrentMonth(month, now),
    goToPreviousMonth,
    goToNextMonth,
    goToCurrentMonth,
    setMonth,
    now,
  };
}
