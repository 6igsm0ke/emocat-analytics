import { Card, Chevron } from '@/shared/ui';
import { SettingRow } from './SettingRow';
import styles from './settings.module.css';

export function AppearanceSection({ theme, onThemeChange }) {
  return (
    <Card title="Appearance">
      <SettingRow label="Theme" hint="Applies immediately and is remembered on this device.">
        <div className={styles.segmented} role="radiogroup" aria-label="Theme">
          {['light', 'dark'].map((option) => (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={theme === option}
              className={`${styles.segment} ${theme === option ? styles.segmentActive : ''}`}
              onClick={() => onThemeChange(option)}
            >
              {option === 'light' ? 'Light' : 'Dark'}
            </button>
          ))}
        </div>
      </SettingRow>
    </Card>
  );
}

export function NotificationSection({ notifyOnItemChanges, pollIntervalSec, onNotifyChange, onPollIntervalChange }) {
  return (
    <Card title="Notifications">
      <SettingRow label="Item bank updates" hint="Show a notification when an item is created or changes status.">
        <input
          type="checkbox"
          role="switch"
          className={styles.switch}
          aria-label="Item bank updates"
          checked={notifyOnItemChanges}
          onChange={(e) => onNotifyChange(e.target.checked)}
        />
      </SettingRow>
      <SettingRow label="Check for new notifications" hint="How often the bell asks the server for updates.">
        <span className={styles.selectWrap}>
          <select
            aria-label="Polling interval"
            className={styles.control}
            value={pollIntervalSec}
            onChange={(e) => onPollIntervalChange(Number(e.target.value))}
          >
            <option value={0}>Never</option>
            <option value={15}>Every 15 seconds</option>
            <option value={30}>Every 30 seconds</option>
            <option value={60}>Every minute</option>
          </select>
          <Chevron className={styles.chevron} />
        </span>
      </SettingRow>
    </Card>
  );
}

export function MockApiSection({ value, onChange }) {
  return (
    <Card title="Mock API" aside="demo controls">
      <SettingRow label="Response delay" hint="Makes loading states visible.">
        <div className={styles.range}>
          <input
            type="range"
            aria-label="Response delay"
            min={0}
            max={3000}
            step={50}
            value={value.latencyMs}
            onChange={(e) => onChange({ latencyMs: Number(e.target.value) })}
          />
          <span className={styles.value}>{value.latencyMs} ms</span>
        </div>
      </SettingRow>
      <SettingRow label="Failure rate" hint="Share of requests that fail with HTTP 500, to demonstrate error states.">
        <div className={styles.range}>
          <input
            type="range"
            aria-label="Failure rate"
            min={0}
            max={1}
            step={0.05}
            value={value.failureRate}
            onChange={(e) => onChange({ failureRate: Number(e.target.value) })}
          />
          <span className={styles.value}>{Math.round(value.failureRate * 100)}%</span>
        </div>
      </SettingRow>
    </Card>
  );
}
