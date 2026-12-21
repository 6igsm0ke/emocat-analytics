const DAY_MS = 24 * 60 * 60 * 1000;

export function toIsoDate(date) {
  return date.toISOString().slice(0, 10);
}

/** Creating a formatter is the expensive part of `toLocaleDateString`, so one per locale is kept. */
const formatters = new Map();

export function formatDate(iso, locale = 'en-GB') {
  let formatter = formatters.get(locale);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
    formatters.set(locale, formatter);
  }
  return formatter.format(new Date(`${iso.slice(0, 10)}T00:00:00Z`));
}

/** Whole days from `now` until `iso` (negative when the date has passed). */
export function daysUntil(iso, now) {
  const target = Date.parse(`${iso.slice(0, 10)}T00:00:00Z`);
  const today = Date.parse(`${toIsoDate(now)}T00:00:00Z`);
  return Math.round((target - today) / DAY_MS);
}

export function formatRelativeTime(iso, now) {
  const minutes = Math.round((now.getTime() - Date.parse(iso)) / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return `${Math.round(hours / 24)} d ago`;
}
