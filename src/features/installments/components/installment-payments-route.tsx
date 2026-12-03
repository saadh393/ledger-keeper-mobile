import { useLocalSearchParams } from 'expo-router';
import * as React from 'react';
import { useActiveBook } from '@/features/books/hooks/use-active-book';
import { InstallmentPaymentsScreen } from '@/features/installments/components/installment-payments-screen';

export function InstallmentPaymentsRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const bookId = useActiveBook().activeBookId;

  if (!bookId || !id)
    return null;
  return <InstallmentPaymentsScreen key={`${bookId}-${id}`} bookId={bookId} installmentId={id} />;
}
