import { statTilesFit } from '@/features/ledger/utils/stat-tiles-fit';

describe('statTilesFit', () => {
  it('fits short compact values side by side', () => {
    expect(statTilesFit(328, ['৳80K', '৳20K', '+৳60K'], 1)).toBe(true);
  });

  it('still fits when the longest value needs the smallest stat size', () => {
    expect(statTilesFit(328, ['৳19,860', '৳80,000', '+৳123,456'], 1)).toBe(true);
  });

  it('stacks when the longest value cannot fit at a larger system font size', () => {
    expect(statTilesFit(328, ['৳19,860', '৳80,000', '+৳123,456'], 1.3)).toBe(false);
  });

  it('caps the font scale at 1.3 like the stat text', () => {
    expect(statTilesFit(328, ['৳1', '৳1', '৳1'], 2)).toBe(statTilesFit(328, ['৳1', '৳1', '৳1'], 1.3));
  });
});
