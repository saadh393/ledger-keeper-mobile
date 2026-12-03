import { useLocalSearchParams } from 'expo-router';
import * as React from 'react';
import { useBackTo } from '@/features/auto-capture/hooks/use-back-to';
import { useActiveBook } from '@/features/books/hooks/use-active-book';
import { InstallmentPaymentsScreen } from '@/features/installments/components/installment-payments-screen';

export function InstallmentPaymentsRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const bookId = useActiveBook().activeBookId;
  useBackTo('/installments');

  if (!bookId || !id)
    return null;
  return <InstallmentPaymentsScreen key={`${bookId}-${id}`} bookId={bookId} installmentId={id} />;
}
