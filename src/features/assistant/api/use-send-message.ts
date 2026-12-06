import type { Conversation } from '@/features/assistant/schemas/conversation-schema';
import type { ReceiptImage } from '@/features/receipts/types';
import type { VoiceRecording } from '@/features/voice/utils/voice-recorder-reducer';
import type { ApiError } from '@/lib/api';
import { useQueryClient } from '@tanstack/react-query';
import { randomUUID } from 'expo-crypto';
import { createConversation } from '@/features/assistant/api/create-conversation';
import { fetchConversation } from '@/features/assistant/api/fetch-conversation';
import { findMonthChat, rememberMonthChat } from '@/features/assistant/api/find-month-chat';
import { AI_TIMEOUT_MS, sendMessage } from '@/features/assistant/api/send-message';
import { openConversationQueryKey } from '@/features/assistant/api/use-open-conversation';
import { useOpenAssistant } from '@/features/assistant/hooks/use-open-assistant';
import { useAssistantStore } from '@/features/assistant/store/use-assistant-store';
import { releasePending } from '@/features/assistant/utils/release-pending';
import { classifySendError, getReplyFailure, getRetryInput, getRetryKey, hasServerReply, isOperationInProgress } from '@/features/assistant/utils/send-retry';
import { useActiveBook } from '@/features/books/hooks/use-active-book';
import { booksKeys } from '@/features/books/utils/query-keys';
import { creditBalanceQueryKey } from '@/features/credits/api/credit-balance-query-key';
import { sendReceipt } from '@/features/receipts/api/send-receipt';
import { sendLiveVoice } from '@/features/voice/api/send-live-voice';
import { sendVoice } from '@/features/voice/api/send-voice';
import { deleteRecordingFile } from '@/features/voice/utils/delete-recording-file';
import { toApiError } from '@/lib/api';

const POLL_INTERVAL_MS = 3000;

type Attempt = {
  bookId: string;
  text: string;
  key: string;
  voice?: VoiceRecording;
  receipt?: ReceiptImage;
};

type Anchor = {
  conversationId: string;
  sinceId: string | null;
};

type Recovery = Attempt & {
  anchor?: Anchor;
  error: ApiError;
};

function wait(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function getFileUri({ voice, receipt }: Attempt) {
  return voice?.uri ?? receipt?.uri ?? null;
}

function deliver(conversationId: string, { text, key, voice, receipt }: Attempt) {
  if (voice?.live)
    return sendLiveVoice(conversationId, voice.live);
  if (voice)
    return sendVoice(conversationId, voice, key);
  if (receipt)
    return sendReceipt(conversationId, receipt, key);
  return sendMessage(conversationId, text, key);
}

/**
 * Every input goes to this month's chat, even when an older chat is open from history.
 * The first input of a month makes the chat; the backend names it after the month.
 */
async function resolveMonthConversation(bookId: string, open: Conversation | null | undefined): Promise<Conversation> {
  const monthId = await findMonthChat(bookId);
  if (monthId)
    return open?.id === monthId ? open : fetchConversation(monthId);
  const created = await createConversation(bookId);
  rememberMonthChat(bookId, created.id);
  return created;
}

export function useSendMessage() {
  const queryClient = useQueryClient();
  const bookId = useActiveBook().activeBookId;
  const setPending = useAssistantStore(state => state.setPending);
  const setDraft = useAssistantStore(state => state.setDraft);
  const open = useOpenAssistant();
  const select = useAssistantStore(state => state.select);

  const refreshBook = (id: string) => queryClient.invalidateQueries({ queryKey: booksKeys.book(id) });

  const reloadHasReply = async ({ bookId: id, anchor: { conversationId, sinceId }, text, key, receipt }: Attempt & { anchor: Anchor }) => {
    try {
      const fresh = await queryClient.fetchQuery({ queryKey: openConversationQueryKey(id), queryFn: () => fetchConversation(conversationId), staleTime: 0 });
      return Boolean(fresh && hasServerReply(fresh.messages, sinceId, { text, key, isReceipt: Boolean(receipt) }));
    }
    catch {
      return false;
    }
  };

  const settleFromServer = async (recovery: Recovery & { anchor: Anchor }) => {
    if (!isOperationInProgress(recovery.error))
      return reloadHasReply(recovery);
    const deadline = Date.now() + AI_TIMEOUT_MS;
    while (Date.now() < deadline) {
      await wait(POLL_INTERVAL_MS);
      if (await reloadHasReply(recovery))
        return true;
    }
    return false;
  };

  const recover = async (recovery: Recovery) => {
    const { text, key, voice, receipt, error, anchor } = recovery;
    const failure = classifySendError(error, Boolean(receipt));
    if (failure.reason === 'uncertain' && anchor && await settleFromServer({ ...recovery, anchor })) {
      deleteRecordingFile(getFileUri(recovery));
      setPending(null);
      void queryClient.invalidateQueries({ queryKey: creditBalanceQueryKey });
      void refreshBook(recovery.bookId);
      return;
    }
    if (failure.reason === 'too_long' && !voice)
      setDraft(text);
    setPending({ text, key, voice, receipt, failure });
  };

  const attempt = async (current: Attempt) => {
    const { bookId: id, text, key, voice, receipt } = current;
    setPending({ text, key, voice, receipt, failure: null });
    const queryKey = openConversationQueryKey(id);
    let anchor: Anchor | undefined;
    try {
      const conversation = await resolveMonthConversation(id, queryClient.getQueryData<Conversation | null>(queryKey));
      if (useAssistantStore.getState().selection?.conversationId !== conversation.id)
        select({ bookId: id, conversationId: conversation.id });
      queryClient.setQueryData(queryKey, conversation);
      anchor = { conversationId: conversation.id, sinceId: conversation.messages.at(-1)?.id ?? null };
      const result = await deliver(conversation.id, current);
      queryClient.setQueryData<Conversation | null>(queryKey, current => current && { ...current, messages: [...current.messages, result.userMessage, result.aiMessage] });
      queryClient.setQueryData<{ balance: number }>(creditBalanceQueryKey, current => current && { ...current, balance: result.credits.balance });
      void refreshBook(id);
      const failure = getReplyFailure(result);
      if (!failure)
        deleteRecordingFile(getFileUri(current));
      setPending(failure && { text, key, voice, receipt, failure });
    }
    catch (error) {
      await recover({ ...current, anchor, error: toApiError(error) });
    }
  };

  const start = (input: Pick<Attempt, 'text' | 'voice' | 'receipt'>) => {
    const pending = useAssistantStore.getState().pending;
    if (!bookId || pending?.failure === null)
      return false;
    if (pending?.voice || pending?.receipt)
      releasePending();
    open();
    void attempt({ ...input, bookId, key: input.voice?.live?.clientAudioId ?? randomUUID() });
    return true;
  };

  const send = (text: string) => {
    start({ text });
  };

  const sendRecording = (voice: VoiceRecording) => start({ text: '', voice });

  const sendReceiptImage = (receipt: ReceiptImage) => {
    if (!start({ text: '', receipt }))
      deleteRecordingFile(receipt.uri);
  };

  const retry = () => {
    const pending = useAssistantStore.getState().pending;
    if (!bookId || !pending?.failure)
      return;
    const key = getRetryKey(pending.failure, pending.key, randomUUID);
    const input = getRetryInput(pending, key);
    if (pending.voice && !input.voice)
      deleteRecordingFile(pending.voice.uri);
    void attempt({ bookId, ...input, key });
  };

  return { send, sendRecording, sendReceipt: sendReceiptImage, retry, dismiss: releasePending };
}
