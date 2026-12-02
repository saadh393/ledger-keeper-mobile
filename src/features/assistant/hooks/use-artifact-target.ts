import type { DraftTarget } from '@/features/assistant/api/run-draft-action';
import type { Conversation } from '@/features/assistant/schemas/conversation-schema';
import { useQueryClient } from '@tanstack/react-query';
import { openConversationQueryKey } from '@/features/assistant/api/use-open-conversation';
import { useActiveBook } from '@/features/books/hooks/use-active-book';

export function useArtifactTarget(artifactId: string | undefined): DraftTarget | null {
  const queryClient = useQueryClient();
  const bookId = useActiveBook().activeBookId ?? '';
  const conversationId = queryClient.getQueryData<Conversation | null>(openConversationQueryKey(bookId))?.id;
  return artifactId && conversationId ? { conversationId, artifactId } : null;
}
