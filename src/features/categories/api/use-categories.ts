import type { CategoryItem } from '@/features/categories/schemas/category-schema';
import { useQuery } from '@tanstack/react-query';
import * as React from 'react';
import { fetchCategories } from '@/features/categories/api/fetch-categories';
import { useHiddenCategoriesStore } from '@/features/categories/store/use-hidden-categories-store';

export const categoriesQueryKey = ['categories'] as const;

/** The user's categories without the built-ins they deleted on this phone. */
export function useCategories() {
  const hiddenIds = useHiddenCategoriesStore(state => state.hiddenIds);
  const select = React.useCallback(
    (categories: CategoryItem[]) => (hiddenIds.length ? categories.filter(category => !hiddenIds.includes(category.id)) : categories),
    [hiddenIds],
  );
  return useQuery({
    queryKey: categoriesQueryKey,
    queryFn: fetchCategories,
    select,
  });
}
