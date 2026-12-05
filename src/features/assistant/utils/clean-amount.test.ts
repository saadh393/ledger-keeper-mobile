import { cleanAmount } from '@/features/assistant/utils/clean-amount';

describe('cleanAmount', () => {
  it('keeps digits and the first dot', () => {
    expect(cleanAmount('1,250.5.0')).toBe('1250.50');
    expect(cleanAmount('abc')).toBe('');
    expect(cleanAmount('1234567890123')).toBe('123456789012');
  });
});
