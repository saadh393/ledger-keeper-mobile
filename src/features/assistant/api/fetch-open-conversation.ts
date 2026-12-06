import type { Conversation } from '@/features/assistant/schemas/conversation-schema';
import { fetchConversation } from '@/features/assistant/api/fetch-conversation';
import { findMonthChat } from '@/features/assistant/api/find-month-chat';

/** A chat picked in history opens as is. Otherwise the app opens this month's chat (null if none yet). */
export async function fetchOpenConversation(bookId: string, conversationId: string | null | undefined): Promise<Conversation | null> {
  const id = conversationId ?? await findMonthChat(bookId);
  return id ? fetchConversation(id) : null;
}
