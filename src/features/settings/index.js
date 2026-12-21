/** Public API of the settings feature. */
export {
  selectMockApiSettings,
  selectNotifyOnItemChanges,
  selectPollIntervalMs,
  selectTheme,
  settingsInitialState,
  settingsSlice,
} from './model/settingsSlice';
export { default as SettingsPage } from './ui/SettingsPage';
