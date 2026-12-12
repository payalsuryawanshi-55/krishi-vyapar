import { configureStore } from '@reduxjs/toolkit';
import authReducer, { clearAuthentication } from '../features/auth/authSlice';
import { setUnauthorizedHandler } from '../services/api';
import uiReducer from './uiSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    ui: uiReducer,
  },
});

setUnauthorizedHandler(() => {
  store.dispatch(clearAuthentication());
});
