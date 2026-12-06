import type { BookChat } from '@/features/assistant/schemas/conversation-schema';

/** The backend names a new chat after the month in this time zone (conversations.service create). */
const CHAT_TIME_ZONE = 'Asia/Dhaka';

const monthName = new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: CHAT_TIME_ZONE });
const monthAndYear = new Intl.DateTimeFormat('en-US', { month: 'numeric', year: 'numeric', timeZone: CHAT_TIME_ZONE });

/** "12/2026": the month a date falls in, so December 2025 and December 2026 stay apart. */
export function monthKey(date: Date) {
  return monthAndYear.format(date);
}

/**
 * The chat for this month: named after the month (as the backend names it) and created in the same
 * month and year. The year comes from `createdAt`, because the title has only the month.
 */
export function isMonthChat(chat: Pick<BookChat, 'title' | 'createdAt'>, now: Date) {
  return chat.title === monthName.format(now) && monthKey(new Date(chat.createdAt)) === monthKey(now);
}
