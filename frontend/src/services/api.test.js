import { AxiosError } from 'axios';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  test,
  vi,
} from 'vitest';
import api, { setUnauthorizedHandler } from './api';

const defaultAdapter = api.defaults.adapter;

const createResponseError = (status) =>
  new AxiosError(
    `Request failed with status ${status}`,
    'ERR_BAD_REQUEST',
    undefined,
    null,
    {
      data: {},
      status,
      statusText: String(status),
      headers: {},
      config: {},
    }
  );

describe('API interceptors', () => {
  beforeEach(() => {
    localStorage.clear();
    setUnauthorizedHandler(null);
  });

  afterEach(() => {
    api.defaults.adapter = defaultAdapter;
    setUnauthorizedHandler(null);
    vi.restoreAllMocks();
  });

  test('attaches the saved bearer token', async () => {
    localStorage.setItem('kv_token', 'saved-token');
    const adapter = vi.fn(async (config) => ({
      data: { ok: true },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    }));
    api.defaults.adapter = adapter;

    await api.get('/test');

    expect(adapter.mock.calls[0][0].headers.Authorization).toBe(
      'Bearer saved-token'
    );
  });

  test('omits authorization when no token exists', async () => {
    const adapter = vi.fn(async (config) => ({
      data: { ok: true },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    }));
    api.defaults.adapter = adapter;

    await api.get('/test');

    expect(adapter.mock.calls[0][0].headers.Authorization).toBeUndefined();
  });

  test('HTTP 401 removes the token, invokes the handler, and rejects the original error', async () => {
    localStorage.setItem('kv_token', 'saved-token');
    const originalError = createResponseError(401);
    const handler = vi.fn();
    setUnauthorizedHandler(handler);
    api.defaults.adapter = vi.fn(() => Promise.reject(originalError));

    await expect(api.get('/protected')).rejects.toBe(originalError);

    expect(localStorage.getItem('kv_token')).toBeNull();
    expect(handler).toHaveBeenCalledTimes(1);
  });

  test('an unauthorized-handler exception does not replace the original Axios error', async () => {
    localStorage.setItem('kv_token', 'saved-token');
    const originalError = createResponseError(401);
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    setUnauthorizedHandler(() => {
      throw new Error('Handler failed');
    });
    api.defaults.adapter = vi.fn(() => Promise.reject(originalError));

    await expect(api.get('/protected')).rejects.toBe(originalError);

    expect(localStorage.getItem('kv_token')).toBeNull();
    expect(consoleError).toHaveBeenCalledTimes(1);
  });

  test.each([
    ['HTTP 400', createResponseError(400)],
    ['HTTP 500', createResponseError(500)],
    ['network failure', new AxiosError('Network Error', 'ERR_NETWORK')],
  ])('%s does not clear authentication', async (_label, originalError) => {
    localStorage.setItem('kv_token', 'saved-token');
    const handler = vi.fn();
    setUnauthorizedHandler(handler);
    api.defaults.adapter = vi.fn(() => Promise.reject(originalError));

    await expect(api.get('/test')).rejects.toBe(originalError);

    expect(localStorage.getItem('kv_token')).toBe('saved-token');
    expect(handler).not.toHaveBeenCalled();
  });
});
