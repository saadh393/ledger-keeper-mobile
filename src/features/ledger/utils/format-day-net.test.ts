import { formatDayNet } from '@/features/ledger/utils/format-day-net';

describe('formatDayNet', () => {
  it('signs the day total', () => {
    expect(formatDayNet(7800, 'en', 'BDT')).toBe('+ ৳7,800');
    expect(formatDayNet(-250, 'en', 'BDT')).toBe('− ৳250');
    expect(formatDayNet(0, 'en', 'BDT')).toBe('৳0');
  });
});
