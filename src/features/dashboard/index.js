/** Public API of the dashboard (analytics) feature. */
export { createAnalyticsApi } from './api/analyticsApi';
export { analyticsInvalidated, dashboardSlice, fetchSummary } from './model/dashboardSlice';
export const DashboardPage = () => import('./ui/DashboardPage');

/** @typedef {import('./model/dashboardSlice').DashboardDeps} DashboardDeps */
/** @typedef {import('./api/analyticsApi').AnalyticsApi} AnalyticsApi */
