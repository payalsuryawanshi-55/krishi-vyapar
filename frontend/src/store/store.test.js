import { AxiosError } from 'axios';
import { beforeEach, describe, expect, test, vi } from 'vitest';

describe('store unauthorized-handler registration', () => {
  beforeEach(() => {
    vi.resetModules();
    localStorage.clear();
  });

  test('HTTP 401 clears the localStorage token and Redux authentication state', async () => {
    localStorage.setItem('kv_token', 'saved-token');

    const { store } = await import('./store');
    const { default: api } = await import('../services/api');
    const originalError = new AxiosError(
      'Unauthorized',
      'ERR_BAD_REQUEST',
      undefined,
      null,
      {
        data: {},
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config: {},
      }
    );
    api.defaults.adapter = vi.fn(() => Promise.reject(originalError));

    await expect(api.get('/protected')).rejects.toBe(originalError);

    expect(localStorage.getItem('kv_token')).toBeNull();
    expect(store.getState().auth).toMatchObject({
      user: null,
      token: null,
      isAuthenticated: false,
      initializing: false,
      error: null,
    });
  });
});
