import { formatLedgerDay } from '@/features/ledger/utils/format-ledger-day';

const now = '2026-11-13T06:00:00Z';

describe('formatLedgerDay', () => {
  it('names today and yesterday next to the date', () => {
    expect(formatLedgerDay('2026-11-13', 'en', now)).toBe('Today · Fri 13 Nov');
    expect(formatLedgerDay('2026-11-12', 'en', now)).toBe('Yesterday · Thu 12 Nov');
  });

  it('shows only the date for older days', () => {
    expect(formatLedgerDay('2026-11-11', 'en', now)).toBe('Wed 11 Nov');
  });
});
