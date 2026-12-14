import { createSlice } from '@reduxjs/toolkit';

export const settingsInitialState = {
  theme: 'light',
  notifyOnItemChanges: true,
  pollIntervalSec: 30,
  mockApi: { latencyMs: 450, failureRate: 0 },
};

export const settingsSlice = createSlice({
  name: 'settings',
  initialState: settingsInitialState,
  reducers: {
    themeChanged(state, action) {
      state.theme = action.payload;
    },
    itemNotificationsToggled(state, action) {
      state.notifyOnItemChanges = action.payload;
    },
    pollIntervalChanged(state, action) {
      state.pollIntervalSec = Math.max(0, action.payload);
    },
    mockApiChanged(state, action) {
      const next = { ...state.mockApi, ...action.payload };
      state.mockApi = {
        latencyMs: Math.min(5000, Math.max(0, next.latencyMs)),
        failureRate: Math.min(1, Math.max(0, next.failureRate)),
      };
    },
    settingsReset: () => settingsInitialState,
  },
  selectors: {
    selectSettings: (state) => state,
    selectTheme: (state) => state.theme,
    selectNotifyOnItemChanges: (state) => state.notifyOnItemChanges,
    selectPollIntervalMs: (state) => (state.pollIntervalSec > 0 ? state.pollIntervalSec * 1000 : null),
    selectMockApiSettings: (state) => state.mockApi,
  },
});

export const { themeChanged, itemNotificationsToggled, pollIntervalChanged, mockApiChanged, settingsReset } =
  settingsSlice.actions;
export const { selectSettings, selectTheme, selectNotifyOnItemChanges, selectPollIntervalMs, selectMockApiSettings } =
  settingsSlice.selectors;
