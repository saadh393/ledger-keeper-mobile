import type { DraftTarget } from '@/features/assistant/api/run-draft-action';
import type { updateTransaction } from '@/features/ledger/api/update-transaction';
import { transactionRowSchema } from '@/features/ledger/schemas/book-table-schema';
import { apiClient, parse } from '@/lib/api';

export function updateArtifactTransaction({ conversationId, artifactId }: DraftTarget): typeof updateTransaction {
  return async (_bookId, transactionId, patch) => {
    const response = await apiClient.patch(`/conversations/${conversationId}/transactions/${transactionId}`, patch, { params: { artifactId } });
    return parse(transactionRowSchema, response.data);
  };
}
