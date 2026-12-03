import { useInfiniteQuery } from '@tanstack/react-query';
import { fetchInstallmentPayments } from '@/features/installments/api/fetch-installment-payments';
import { installmentsKeys } from '@/features/installments/utils/installments-keys';
import { getNextDebtsPage } from '@/features/loans/utils/get-next-debts-page';

export function useInstallmentPayments(bookId: string, installmentId: string) {
  return useInfiniteQuery({
    queryKey: installmentsKeys.payments(bookId, installmentId),
    queryFn: ({ pageParam }) => fetchInstallmentPayments(bookId, installmentId, pageParam),
    initialPageParam: 1,
    getNextPageParam: getNextDebtsPage,
  });
}
