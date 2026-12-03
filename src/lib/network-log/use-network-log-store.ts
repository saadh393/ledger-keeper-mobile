import type { NetworkLogEntry } from '@/lib/network-log/types';
import { create } from 'zustand';
import { appendEntry } from '@/lib/network-log/append-entry';

type NetworkLogState = {
  entries: NetworkLogEntry[];
  add: (entry: NetworkLogEntry) => void;
  clear: () => void;
};

export const useNetworkLogStore = create<NetworkLogState>(set => ({
  entries: [],
  add: entry => set(state => ({ entries: appendEntry(state.entries, entry) })),
  clear: () => set({ entries: [] }),
}));
