import { applyPadKey } from '@/features/ledger/utils/by-hand';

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
