import { withAlpha } from '@/lib/theme/with-alpha';

describe('withAlpha', () => {
  it('appends the alpha channel to a hex color', () => {
    expect(withAlpha('#81c995', 0.16)).toBe('#81c99529');
  });

  it('clamps alpha and replaces an existing alpha channel', () => {
    expect(withAlpha('#81c99529', 2)).toBe('#81c995ff');
    expect(withAlpha('#81c995', -1)).toBe('#81c99500');
  });
});
