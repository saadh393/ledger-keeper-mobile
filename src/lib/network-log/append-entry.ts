import type { NetworkLogEntry } from '@/lib/network-log/types';

export const MAX_ENTRIES = 200;

export function appendEntry(entries: NetworkLogEntry[], entry: NetworkLogEntry, max = MAX_ENTRIES): NetworkLogEntry[] {
  return [entry, ...entries].slice(0, max);
}
