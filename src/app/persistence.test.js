import { settingsInitialState } from '@/features/settings';
import { loadSettings, saveSettings } from './persistence';

describe('settings persistence', () => {
  it('round-trips settings but never restores a failing mock API', () => {
    saveSettings({ ...settingsInitialState, theme: 'dark', mockApi: { latencyMs: 900, failureRate: 1 } }, localStorage);
    expect(loadSettings(localStorage)).toEqual({
      ...settingsInitialState,
      theme: 'dark',
      mockApi: { latencyMs: 900, failureRate: 0 },
    });
  });

  it('falls back to defaults when storage holds invalid JSON', () => {
    localStorage.setItem('emocat:settings', '{not json');
    expect(loadSettings(localStorage)).toEqual(settingsInitialState);
  });
});
