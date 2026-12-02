import type { DraftTarget } from '@/features/assistant/api/run-draft-action';
import type { deleteTransaction } from '@/features/ledger/api/delete-transaction';
import { apiClient } from '@/lib/api';

export function deleteArtifactTransaction({ conversationId, artifactId }: DraftTarget): typeof deleteTransaction {
  return async (_bookId, transactionId) => {
    await apiClient.delete(`/conversations/${conversationId}/transactions/${transactionId}`, { params: { artifactId } });
  };
}
