import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { fetchCreditLedger } from '@/features/credits/api/fetch-credit-ledger';

export const creditLedgerQueryKey = ['credits', 'ledger'] as const;

export function useCreditLedger(page: number) {
  return useQuery({
    queryKey: [...creditLedgerQueryKey, page],
    queryFn: () => fetchCreditLedger(page),
    placeholderData: keepPreviousData,
  });
}
