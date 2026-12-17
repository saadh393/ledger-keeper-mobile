import type { CategoryKind } from '@/features/categories/schemas/category-schema';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { zustandStorage } from '@/lib/storage';

type QuickCategoriesState = {
  /** The user's own quick categories and their order, per kind. Kept on this phone only, never sent to the server. */
  quick: Record<CategoryKind, string[] | null>;
  setQuick: (kind: CategoryKind, names: string[]) => void;
  resetQuick: (kind: CategoryKind) => void;
};

export const useQuickCategoriesStore = create<QuickCategoriesState>()(
  persist(
    set => ({
      quick: { expense: null, income: null },
      setQuick: (kind, names) => set(state => ({ quick: { ...state.quick, [kind]: names } })),
      resetQuick: kind => set(state => ({ quick: { ...state.quick, [kind]: null } })),
    }),
    {
      name: 'quick_categories',
      storage: createJSONStorage(() => zustandStorage),
      partialize: state => ({ quick: state.quick }),
    },
  ),
);
