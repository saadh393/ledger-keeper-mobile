import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { zustandStorage } from '@/lib/storage';

type HiddenCategoriesState = {
  /** Ids of built-in categories the user deleted. Built-ins are shared on the server, so this stays on this phone only. */
  hiddenIds: string[];
  hide: (id: string) => void;
};

export const useHiddenCategoriesStore = create<HiddenCategoriesState>()(
  persist(
    set => ({
      hiddenIds: [],
      hide: id => set(state => (state.hiddenIds.includes(id) ? state : { hiddenIds: [...state.hiddenIds, id] })),
    }),
    {
      name: 'hidden_categories',
      storage: createJSONStorage(() => zustandStorage),
      partialize: state => ({ hiddenIds: state.hiddenIds }),
    },
  ),
);
