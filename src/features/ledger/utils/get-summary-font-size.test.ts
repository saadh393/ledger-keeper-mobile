import { getSummaryFontSize } from '@/features/ledger/utils/get-summary-font-size';

describe('getSummaryFontSize', () => {
  it('uses the full size when every value fits', () => {
    expect(getSummaryFontSize(328, ['৳80K', '৳20K', '+৳60K'], 1)).toBe(20);
  });

  it('shrinks every value to the same size, driven by the longest one', () => {
    expect(getSummaryFontSize(328, ['৳19,860', '৳80,000', '+৳123,456'], 1)).toBe(14);
  });

  it('shrinks further at a larger system font size', () => {
    expect(getSummaryFontSize(328, ['৳19,860', '৳80,000', '+৳123,456'], 1.3)).toBe(12);
  });

  it('never goes below the minimum size', () => {
    expect(getSummaryFontSize(328, ['৳999,999,999,999.99', '৳1', '৳1'], 1)).toBe(12);
  });
});
