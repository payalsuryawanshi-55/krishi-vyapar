import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, test } from 'vitest';
import authReducer, { clearAuthentication } from '../features/auth/authSlice';
import ProtectedRoute from './ProtectedRoute';

const authenticatedState = {
  user: { name: 'Test User' },
  token: 'saved-token',
  isAuthenticated: true,
  initializing: false,
  loading: false,
  error: null,
};

const unauthenticatedState = {
  user: null,
  token: null,
  isAuthenticated: false,
  initializing: false,
  loading: false,
  error: null,
};

const initializingState = {
  ...unauthenticatedState,
  initializing: true,
};

const roots = [];

const renderProtectedRoute = async (authState) => {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  roots.push(root);
  const store = configureStore({
    reducer: { auth: authReducer },
    preloadedState: { auth: authState },
  });

  await act(async () => {
    root.render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/protected']}>
          <Routes>
            <Route element={<ProtectedRoute />}>
              <Route
                path="/protected"
                element={<div>Protected content</div>}
              />
            </Route>
            <Route path="/login" element={<div>Login page</div>} />
          </Routes>
        </MemoryRouter>
      </Provider>
    );
  });

  return { container, store };
};

afterEach(async () => {
  await act(async () => {
    roots.splice(0).forEach((root) => root.unmount());
  });
  document.body.innerHTML = '';
});

describe('ProtectedRoute', () => {
  test('renders protected content for an authenticated user', async () => {
    const { container } = await renderProtectedRoute(authenticatedState);

    expect(container.textContent).toContain('Protected content');
  });

  test('redirects unauthenticated users to login', async () => {
    const { container } = await renderProtectedRoute(unauthenticatedState);

    expect(container.textContent).toContain('Login page');
  });

  test('renders a loading indicator while authentication initializes', async () => {
    const { container } = await renderProtectedRoute(initializingState);

    expect(container.querySelector('.animate-spin')).not.toBeNull();
  });

  test('redirects after Redux authentication is cleared', async () => {
    const { container, store } = await renderProtectedRoute(authenticatedState);
    expect(container.textContent).toContain('Protected content');

    await act(async () => {
      store.dispatch(clearAuthentication());
    });

    expect(container.textContent).toContain('Login page');
  });
});
