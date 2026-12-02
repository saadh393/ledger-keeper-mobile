import { getPageCount } from '@/lib/api/get-page-count';

describe('getPageCount', () => {
  it('rounds a partial last page up', () => {
    expect(getPageCount({ total: 51, pageSize: 25 })).toBe(3);
  });

  it('counts an exact fit without an extra page', () => {
    expect(getPageCount({ total: 50, pageSize: 25 })).toBe(2);
  });

  it('always has at least one page', () => {
    expect(getPageCount({ total: 0, pageSize: 25 })).toBe(1);
  });
});
