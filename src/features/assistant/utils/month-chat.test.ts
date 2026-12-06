import { isMonthChat, monthKey } from '@/features/assistant/utils/month-chat';

const now = new Date('2026-12-06T10:00:00.000Z');

describe('isMonthChat', () => {
  it('finds the chat named after this month and created this month', () => {
    expect(isMonthChat({ title: 'December', createdAt: '2026-12-01T03:00:00.000Z' }, now)).toBe(true);
  });

  it('skips the same month of another year', () => {
    expect(isMonthChat({ title: 'December', createdAt: '2025-12-04T03:00:00.000Z' }, now)).toBe(false);
  });

  it('skips last month and renamed chats', () => {
    expect(isMonthChat({ title: 'November', createdAt: '2026-11-20T03:00:00.000Z' }, now)).toBe(false);
    expect(isMonthChat({ title: 'Trip to Cox', createdAt: '2026-12-02T03:00:00.000Z' }, now)).toBe(false);
  });

  it('uses the backend time zone at the month edge', () => {
    // 30 Nov 20:00 UTC is already 1 Dec in Dhaka, where the backend names the chat.
    expect(isMonthChat({ title: 'December', createdAt: '2026-11-30T20:00:00.000Z' }, now)).toBe(true);
    expect(monthKey(new Date('2026-11-30T20:00:00.000Z'))).toBe(monthKey(now));
  });
});
