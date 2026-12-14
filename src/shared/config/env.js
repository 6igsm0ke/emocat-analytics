/**
 * Runtime configuration read once from Vite env variables.
 * When VITE_API_URL is empty the app talks to the in-browser mock API (MSW).
 */
const rawApiUrl = import.meta.env.VITE_API_URL ?? '';

export const env = {
  apiBaseUrl: `${rawApiUrl.replace(/\/$/, '')}/api`,
  useMocks: rawApiUrl.trim() === '',
};
