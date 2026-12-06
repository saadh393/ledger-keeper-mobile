import { dragPosition, nextPage } from '@/features/onboarding/utils/next-page';

const base = { index: 1, vx: 0, width: 360, count: 3 };

describe('nextPage', () => {
  it('moves on past 22 % of the width', () => {
    expect(nextPage({ ...base, dx: -80 })).toBe(2);
    expect(nextPage({ ...base, dx: 80 })).toBe(0);
  });

  it('snaps back on a short slow drag', () => {
    expect(nextPage({ ...base, dx: -70 })).toBe(1);
  });

  it('moves on a quick flick', () => {
    expect(nextPage({ ...base, dx: -20, vx: -600 })).toBe(2);
  });

  it('ignores a flick that barely moved', () => {
    expect(nextPage({ ...base, dx: -10, vx: -900 })).toBe(1);
  });

  it('stays inside the pages', () => {
    expect(nextPage({ ...base, index: 2, dx: -200 })).toBe(2);
    expect(nextPage({ ...base, index: 0, dx: 200 })).toBe(0);
  });
});

describe('dragPosition', () => {
  it('follows the finger 1:1 inside the pages', () => {
    expect(dragPosition({ index: 1, dx: -180, width: 360, count: 3 })).toBeCloseTo(1.5);
  });

  it('resists past the edges', () => {
    expect(dragPosition({ index: 0, dx: 100, width: 360, count: 3 })).toBeCloseTo(-30 / 360);
    expect(dragPosition({ index: 2, dx: -100, width: 360, count: 3 })).toBeCloseTo(2 + 30 / 360);
  });
});
