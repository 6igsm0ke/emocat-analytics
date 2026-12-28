import { createAdminApi } from '@/features/admin';
import { createAuthApi } from '@/features/auth';
import { createAnalyticsApi } from '@/features/dashboard';
import { createItemBankApi } from '@/features/item-bank';
import { createNotificationsApi } from '@/features/notifications';
import { createResponseLogApi } from '@/features/response-log';
import { createStudentsApi } from '@/features/students';
import { createHttpClient } from '@/shared/api';
import { consoleLogger, systemClock } from '@/shared/lib';

/**
 * The DI container: one object that satisfies every feature's declared dependencies.
 * Features only know their own `*Deps` typedef; only this file knows the concrete implementations.
 *
 * @typedef {import('@/features/auth').AuthDeps
 *   & import('@/features/item-bank').ItemBankDeps
 *   & import('@/features/dashboard').DashboardDeps
 *   & import('@/features/notifications').NotificationsDeps
 *   & import('@/features/admin').AdminDeps
 *   & import('@/features/response-log').ResponseLogDeps
 *   & import('@/features/students').StudentsDeps
 *   & import('@/shared/lib/di/SharedServices').SharedServices} AppServices
 */

export function createAppServices(config) {
  const { tokenStorage } = config;
  const http = createHttpClient({
    baseUrl: config.apiBaseUrl,
    getToken: () => tokenStorage.get(),
    onUnauthorized: config.onUnauthorized,
    fetchFn: config.fetchFn,
  });

  return {
    tokenStorage,
    authApi: createAuthApi(http),
    itemBankApi: createItemBankApi(http),
    analyticsApi: createAnalyticsApi(http),
    notificationsApi: createNotificationsApi(http),
    responseLogApi: createResponseLogApi(http),
    studentsApi: createStudentsApi(http),
    adminApi: createAdminApi(http),
    clock: config.clock ?? systemClock,
    logger: config.logger ?? consoleLogger,
  };
}
