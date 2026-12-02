import { formatMonthShort } from '@/features/ledger/utils/format-month-short';

describe('formatMonthShort', () => {
  it('names the month briefly', () => {
    expect(formatMonthShort(1, 'en')).toBe('Jan');
    expect(formatMonthShort(11, 'en')).toBe('Nov');
  });
});
