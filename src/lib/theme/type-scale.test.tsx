import { renderHook } from '@testing-library/react-native';
import { useResolveClassNames } from 'uniwind';

import { loadUniwindStyles } from '@/lib/test-uniwind';

const typeScale = [
  ['text-display', 32, 40, 600],
  ['text-headline', 24, 32, 500],
  ['text-title', 18, 24, 600],
  ['text-stat', 18, 24, 600],
  ['text-hero', 20, 28, 600],
  ['text-body-l', 16, 24, 400],
  ['text-body', 14, 20, 400],
  ['text-row-title', 15, 20, 500],
  ['text-amount', 15, 20, 600],
  ['text-label', 13, 18, 500],
  ['text-meta', 12, 16, 400],
  ['text-caption', 11, 14, 500],
] as const;

beforeAll(async () => {
  await loadUniwindStyles([...typeScale.map(([name]) => name), 'tabular-nums']);
});

describe('type scale', () => {
  it.each(typeScale)('%s resolves to size %i, line height %i and weight %i', (...[name, fontSize, lineHeight, fontWeight]) => {
    const { result } = renderHook(() => useResolveClassNames(name));
    expect(result.current).toEqual({ fontSize, lineHeight, fontWeight });
  });

  it('tabular-nums sets tabular figures', () => {
    const { result } = renderHook(() => useResolveClassNames('tabular-nums'));
    expect(result.current).toEqual({ fontVariant: ['tabular-nums'] });
  });
});
