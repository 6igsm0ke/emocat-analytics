import { combineSlices, configureStore, createListenerMiddleware } from '@reduxjs/toolkit';
import { adminSlice } from '@/features/admin';
import { authSlice, logout, sessionExpired } from '@/features/auth';
import { dashboardSlice } from '@/features/dashboard';
import { notificationsSlice } from '@/features/notifications';
import { itemBankSlice } from '@/features/item-bank';
import { responseLogSlice } from '@/features/response-log';
import { settingsSlice } from '@/features/settings';
import { studentsSlice } from '@/features/students';
import { registerListeners } from './listeners';

/** Each feature registers its own slice under its own key; the root knows nothing about their internals. */
const rootReducer = combineSlices(
  authSlice,
  itemBankSlice,
  dashboardSlice,
  notificationsSlice,
  settingsSlice,
  adminSlice,
  responseLogSlice,
  studentsSlice,
);

/** On sign-out, drop every user-specific slice but keep device settings. */
const appReducer = (state, action) => {
  if (state && (logout.fulfilled.match(action) || logout.rejected.match(action) || sessionExpired.match(action))) {
    const fresh = rootReducer(undefined, action);
    return state.settings ? { ...fresh, settings: state.settings } : fresh;
  }
  return rootReducer(state, action);
};

export function createAppStore({ services, preloadedSettings, ...listenerOptions }) {
  const listener = createListenerMiddleware({ extra: services });

  const store = configureStore({
    reducer: appReducer,
    preloadedState: preloadedSettings ? { settings: preloadedSettings } : undefined,
    middleware: (getDefaultMiddleware) =>
      // Dependency injection: every thunk receives `services` as its `extra` argument.
      getDefaultMiddleware({ thunk: { extraArgument: services } }).prepend(listener.middleware),
  });

  registerListeners(listener.startListening, listenerOptions);
  return store;
}
