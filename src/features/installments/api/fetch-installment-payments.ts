import type { InstallmentPaymentPage } from '@/features/installments/schemas/installment-schema';
import { installmentPaymentPageSchema } from '@/features/installments/schemas/installment-schema';
import { apiClient, parse } from '@/lib/api';

const PAGE_SIZE = 25;

export async function fetchInstallmentPayments(bookId: string, installmentId: string, page: number): Promise<InstallmentPaymentPage> {
  const response = await apiClient.get(`/books/${bookId}/installments/${installmentId}/payments`, { params: { page, pageSize: PAGE_SIZE } });
  return parse(installmentPaymentPageSchema, response.data);
}
