import { useSelector } from 'react-redux';
import { env } from '@/shared/config/env';
import { useDocumentTitle } from '@/shared/hooks';
import { useAppDispatch } from '@/shared/lib';
import { Button, PageHeader } from '@/shared/ui';
import {
  mockApiChanged,
  pollIntervalChanged,
  selectSettings,
  settingsReset,
  itemNotificationsToggled,
  themeChanged,
} from '../model/settingsSlice';
import { AppearanceSection, MockApiSection, NotificationSection } from './SettingsSections';
import styles from './settings.module.css';

export default function SettingsPage() {
  useDocumentTitle('Settings');
  const dispatch = useAppDispatch();
  const settings = useSelector(selectSettings);

  return (
    <>
      <PageHeader
        eyebrow="Preferences"
        title="Settings"
        subtitle="Preferences are stored on this device."
        actions={
          <Button variant="secondary" onClick={() => dispatch(settingsReset())}>
            Reset to defaults
          </Button>
        }
      />
      <div className={styles.stack}>
        <AppearanceSection theme={settings.theme} onThemeChange={(theme) => dispatch(themeChanged(theme))} />
        <NotificationSection
          notifyOnItemChanges={settings.notifyOnItemChanges}
          pollIntervalSec={settings.pollIntervalSec}
          onNotifyChange={(value) => dispatch(itemNotificationsToggled(value))}
          onPollIntervalChange={(value) => dispatch(pollIntervalChanged(value))}
        />
        {env.useMocks && <MockApiSection value={settings.mockApi} onChange={(value) => dispatch(mockApiChanged(value))} />}
      </div>
    </>
  );
}
