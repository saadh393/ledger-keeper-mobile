import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { zustandStorage } from '@/lib/storage';

type StartersState = {
  /** Starter ideas (Spent, Got paid, Lent…) over the text field. On by default; × or Settings turns them off. */
  showStarters: boolean;
  setShowStarters: (showStarters: boolean) => void;
};

export const useStartersStore = create<StartersState>()(
  persist(
    set => ({
      showStarters: true,
      setShowStarters: showStarters => set({ showStarters }),
    }),
    {
      name: 'assistant_starters',
      storage: createJSONStorage(() => zustandStorage),
      partialize: state => ({ showStarters: state.showStarters }),
    },
  ),
);
