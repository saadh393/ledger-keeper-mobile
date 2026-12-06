import { fetchBookChats } from '@/features/assistant/api/fetch-book-chats';
import { isMonthChat, monthKey } from '@/features/assistant/utils/month-chat';

/** Chats are listed most recent first, so this month's chat is near the top. */
const SEARCH_LIMIT = 20;

type Cached = { bookId: string; month: string; id: string };
let cached: Cached | null = null;

/** Id of this month's chat for the book, or null if the book has none yet. Cached per book and month. */
export async function findMonthChat(bookId: string, now = new Date()): Promise<string | null> {
  const month = monthKey(now);
  if (cached?.bookId === bookId && cached.month === month)
    return cached.id;
  const chat = (await fetchBookChats(bookId, undefined, SEARCH_LIMIT)).items.find(item => isMonthChat(item, now));
  if (chat)
    rememberMonthChat(bookId, chat.id, now);
  return chat?.id ?? null;
}

export function rememberMonthChat(bookId: string, id: string, now = new Date()) {
  cached = { bookId, month: monthKey(now), id };
}

/** After a delete, so the next input finds (or makes) the month chat again. */
export function forgetMonthChat(id?: string) {
  if (!id || cached?.id === id)
    cached = null;
}
