import { formatWeekdayDate } from '@/lib/format/weekday-date';

describe('formatWeekdayDate', () => {
  it('puts the Dhaka weekday before the day and month', () => {
    expect(formatWeekdayDate('2026-11-13T10:00:00Z', 'en')).toBe('Fri 13 Nov');
    expect(formatWeekdayDate('2026-11-12T19:00:00Z', 'en')).toBe('Fri 13 Nov');
  });
});
