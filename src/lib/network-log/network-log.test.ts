import type { NetworkLogEntry } from '@/lib/network-log/types';
import axios from 'axios';
import { appendEntry } from '@/lib/network-log/append-entry';
import { describeError } from '@/lib/network-log/describe-error';
import { installNetworkLog } from '@/lib/network-log/install-network-log';
import { toPath } from '@/lib/network-log/to-path';
import { useNetworkLogStore } from '@/lib/network-log/use-network-log-store';

const entry = (id: string): NetworkLogEntry => ({ id, at: 0, method: 'GET', path: '/', status: 200, durationMs: 1, error: null, requestId: null });

describe('appendEntry', () => {
  it('puts the newest first and keeps the limit', () => {
    expect(appendEntry([entry('a'), entry('b')], entry('c'), 2).map(item => item.id)).toEqual(['c', 'a']);
  });
});

describe('toPath', () => {
  it.each([
    ['/voice/session?x=1', '/voice/session'],
    ['https://api.example.com/api/books#top', '/api/books'],
    [undefined, '/'],
  ])('turns %s into %s', (url, path) => {
    expect(toPath(url)).toBe(path);
  });
});

describe('describeError', () => {
  it('adds the code before the message', () => {
    expect(describeError(Object.assign(new Error('No AI provider'), { code: 'live_voice_unavailable' }))).toBe('live_voice_unavailable: No AI provider');
  });

  it('uses the kind when there is no code', () => {
    expect(describeError(Object.assign(new Error('Server error (503)'), { kind: 'server' }))).toBe('server: Server error (503)');
  });

  it('keeps a plain message', () => {
    expect(describeError(new Error('soniox-timeout'))).toBe('soniox-timeout');
  });
});

describe('installNetworkLog', () => {
  beforeEach(() => useNetworkLogStore.getState().clear());

  it('records success and failure with a request id', async () => {
    const client = axios.create({ baseURL: 'https://api.example.com/api' });
    installNetworkLog(client);
    client.defaults.adapter = async config => config.url?.startsWith('/ok')
      ? { data: {}, status: 200, statusText: 'OK', headers: {}, config }
      : Promise.reject(new axios.AxiosError('Request failed', 'ERR_BAD_RESPONSE', config, null, { data: {}, status: 503, statusText: '', headers: {}, config }));

    await client.get('/ok?q=secret');
    await client.post('/voice/session').catch(() => undefined);

    const [failed, ok] = useNetworkLogStore.getState().entries;
    expect(ok).toMatchObject({ method: 'GET', path: '/ok', status: 200, error: null });
    expect(ok.requestId).toEqual(expect.any(String));
    expect(failed).toMatchObject({ method: 'POST', path: '/voice/session', status: 503 });
    expect(failed.error).toContain('Request failed');
  });
});
