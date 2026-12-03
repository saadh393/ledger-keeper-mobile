import type { NetworkLogEntry } from '@/lib/network-log/types';

const pad = (value: number, size = 2) => String(value).padStart(size, '0');

export function formatLogTime(at: number): string {
  const date = new Date(at);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}.${pad(date.getMilliseconds(), 3)}`;
}

export function formatLogStatus(entry: NetworkLogEntry): string {
  if (entry.status !== null)
    return String(entry.status);
  return entry.error ? 'ERR' : 'OK';
}

export function formatLogMeta(entry: NetworkLogEntry): string {
  return [
    formatLogTime(entry.at),
    entry.durationMs === null ? null : `${entry.durationMs} ms`,
    entry.requestId,
  ].filter(Boolean).join(' · ');
}

export function formatLogCopy(entry: NetworkLogEntry): string {
  return [
    `${entry.method} ${entry.path}`,
    `status: ${formatLogStatus(entry)}`,
    `time: ${new Date(entry.at).toISOString()}`,
    entry.durationMs === null ? null : `duration: ${entry.durationMs} ms`,
    entry.requestId ? `x-request-id: ${entry.requestId}` : null,
    entry.error ? `error: ${entry.error}` : null,
  ].filter(Boolean).join('\n');
}
