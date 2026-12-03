import { describeError } from '@/lib/network-log/describe-error';
import { nextId } from '@/lib/network-log/next-id';
import { useNetworkLogStore } from '@/lib/network-log/use-network-log-store';

export function logNetworkEvent(method: string, path: string, error?: unknown) {
  useNetworkLogStore.getState().add({
    id: nextId(),
    at: Date.now(),
    method,
    path,
    status: null,
    durationMs: null,
    error: error === undefined ? null : describeError(error),
    requestId: null,
  });
}
