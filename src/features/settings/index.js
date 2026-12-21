/** Public API of the settings feature. */
export {
  selectMockApiSettings,
  selectNotifyOnItemChanges,
  selectPollIntervalMs,
  selectTheme,
  settingsInitialState,
  settingsSlice,
} from './model/settingsSlice';
export const SettingsPage = () => import('./ui/SettingsPage');
