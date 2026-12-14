import { settingsInitialState } from '@/features/settings';

const KEY = 'emocat:settings';

export function loadSettings(storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem(KEY);
    if (!raw) return settingsInitialState;
    const parsed = JSON.parse(raw);
    return {
      ...settingsInitialState,
      ...parsed,
      // The failure-rate demo knob is deliberately not restored: a reload must always start from a working API.
      mockApi: { ...settingsInitialState.mockApi, ...parsed.mockApi, failureRate: 0 },
    };
  } catch {
    return settingsInitialState;
  }
}

export function saveSettings(settings, storage = globalThis.localStorage) {
  try {
    storage?.setItem(KEY, JSON.stringify(settings));
  } catch {
    // Storage can be full or blocked (private mode); settings then live for this session only.
  }
}
