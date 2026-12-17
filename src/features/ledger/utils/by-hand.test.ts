import { applyPadKey, fitByHand, visibleQuick } from '@/features/ledger/utils/by-hand';

function type(keys: string) {
  return [...keys].reduce((amount, key) => applyPadKey(amount, (key === '<' ? 'back' : key) as never), '');
}

describe('applyPadKey', () => {
  it('builds an amount', () => {
    expect(type('250')).toBe('250');
    expect(type('0250')).toBe('250');
    expect(type('.5')).toBe('0.5');
  });

  it('keeps one dot and two decimals', () => {
    expect(type('12.3.45')).toBe('12.34');
  });

  it('stops at nine digits and deletes the last key', () => {
    expect(type('12345678901')).toBe('123456789');
    expect(type('250<')).toBe('25');
  });
});

describe('fitByHand', () => {
  it('uses 2 rows and full keys on a normal phone', () => {
    expect(fitByHand(800, 420)).toEqual({ rows: 2, zoneHeight: 232, keyHeight: 52, fits: true });
  });
  it('uses 3 rows only when full keys still fit', () => {
    expect(fitByHand(900, 420).rows).toBe(3);
    expect(fitByHand(860, 420).rows).toBe(2);
  });
  it('shrinks the keys on a short screen, then reports it cannot fit', () => {
    expect(fitByHand(760, 420)).toEqual({ rows: 2, zoneHeight: 192, keyHeight: 42, fits: true });
    expect(fitByHand(700, 420)).toMatchObject({ keyHeight: 40, fits: false });
  });
});

describe('visibleQuick', () => {
  const quick = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];
  it('keeps one slot for All', () => {
    expect(visibleQuick(quick, 2, null)).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'G']);
  });
  it('puts a category picked from All in the last slot', () => {
    expect(visibleQuick(quick, 2, 'Z')).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'Z']);
    expect(visibleQuick(quick, 2, 'B')).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'G']);
  });
});
