import { isFutureMonth } from '@/features/ledger/utils/is-future-month';

const now = new Date('2026-11-15T06:00:00Z');

describe('isFutureMonth', () => {
  it('treats this and past months as reachable', () => {
    expect(isFutureMonth({ year: 2026, month: 11 }, now)).toBe(false);
    expect(isFutureMonth({ year: 2025, month: 12 }, now)).toBe(false);
  });

  it('flags later months', () => {
    expect(isFutureMonth({ year: 2026, month: 12 }, now)).toBe(true);
    expect(isFutureMonth({ year: 2027, month: 1 }, now)).toBe(true);
  });
});
