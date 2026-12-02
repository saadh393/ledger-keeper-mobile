import type { z } from 'zod';
import type { DraftAction } from '@/features/assistant/api/run-draft-action';
import type { Conversation } from '@/features/assistant/schemas/conversation-schema';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import * as React from 'react';
import { runDraftAction } from '@/features/assistant/api/run-draft-action';
import { openConversationQueryKey } from '@/features/assistant/api/use-open-conversation';
import { replaceArtifactData } from '@/features/assistant/utils/replace-artifact-data';
import { resolveDraftConflict } from '@/features/assistant/utils/resolve-draft-conflict';
import { useActiveBook } from '@/features/books/hooks/use-active-book';
import { booksKeys } from '@/features/books/utils/query-keys';
import { toApiError } from '@/lib/api';

const serverMessageKinds = new Set(['validation', 'not_found', 'conflict']);

export function useDraftAction<T extends { status: string }>(artifactId: string, data: T, schema: z.ZodType<T>) {
  const queryClient = useQueryClient();
  const bookId = useActiveBook().activeBookId ?? '';
  const queryKey = openConversationQueryKey(bookId);
  const busy = React.useRef(false);

  const mutation = useMutation({
    mutationFn: async (action: DraftAction) => {
      const conversationId = queryClient.getQueryData<Conversation | null>(queryKey)?.id;
      if (!conversationId)
        throw new Error('Conversation not loaded');
      try {
        return await runDraftAction({ conversationId, artifactId }, action, schema);
      }
      catch (error) {
        const resolved = resolveDraftConflict(toApiError(error), data);
        if (resolved)
          return resolved;
        throw error;
      }
    },
    onSuccess: (next) => {
      if (next.status === 'saved')
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      queryClient.setQueryData<Conversation | null>(queryKey, current => current && replaceArtifactData(current, artifactId, next));
      if (next.status === 'saved')
        void queryClient.invalidateQueries({ queryKey: booksKeys.book(bookId) });
    },
    onError: () => {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
    onSettled: () => {
      busy.current = false;
    },
  });

  const run = (action: DraftAction) => {
    if (busy.current)
      return;
    busy.current = true;
    mutation.mutate(action);
  };

  const retry = () => {
    if (mutation.variables)
      run(mutation.variables);
  };

  const error = mutation.error ? toApiError(mutation.error) : null;

  return {
    run,
    retry,
    message: error && serverMessageKinds.has(error.kind) ? error.message : null,
    pending: mutation.isPending ? mutation.variables?.type ?? null : null,
    failed: mutation.isError ? mutation.variables?.type ?? null : null,
  };
}
