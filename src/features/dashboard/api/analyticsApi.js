export function createAnalyticsApi(http) {
  /**
   * @typedef {object} AnalyticsApi
   * @property {(signal?: AbortSignal) => Promise<import('../model/types').AnalyticsSummary>} getSummary
   */
  return {
    getSummary: (signal) => http.get('/analytics/summary', { signal }),
  };
}
