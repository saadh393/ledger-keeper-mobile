import type { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import axios from 'axios';
import { describeError } from '@/lib/network-log/describe-error';
import { nextId } from '@/lib/network-log/next-id';
import { toPath } from '@/lib/network-log/to-path';
import { useNetworkLogStore } from '@/lib/network-log/use-network-log-store';

const REQUEST_ID_HEADER = 'x-request-id';

function configOf(error: unknown): InternalAxiosRequestConfig | undefined {
  if (axios.isAxiosError(error))
    return error.config;
  const cause = (error as { cause?: unknown } | null)?.cause;
  return axios.isAxiosError(cause) ? cause.config : undefined;
}

function statusOf(error: unknown): number | null {
  const status = (error as { status?: unknown } | null)?.status;
  return typeof status === 'number' ? status : null;
}

export function installNetworkLog(client: AxiosInstance) {
  const startedAt = new WeakMap<object, number>();

  const record = (config: InternalAxiosRequestConfig | undefined, status: number | null, error: unknown) => {
    if (!config)
      return;
    const started = startedAt.get(config);
    const requestId = config.headers.get(REQUEST_ID_HEADER);
    useNetworkLogStore.getState().add({
      id: nextId(),
      at: Date.now(),
      method: (config.method ?? 'get').toUpperCase(),
      path: toPath(config.url),
      status,
      durationMs: started === undefined ? null : Math.round(Date.now() - started),
      error: error === null ? null : describeError(error),
      requestId: typeof requestId === 'string' ? requestId : null,
    });
  };

  client.interceptors.request.use((config) => {
    if (!config.headers.has(REQUEST_ID_HEADER))
      config.headers.set(REQUEST_ID_HEADER, nextId());
    startedAt.set(config, Date.now());
    return config;
  });

  client.interceptors.response.use(
    (response) => {
      record(response.config, response.status, null);
      return response;
    },
    (error: unknown) => {
      record(configOf(error), statusOf(error), error);
      return Promise.reject(error);
    },
  );
}
