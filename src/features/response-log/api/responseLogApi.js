export function createResponseLogApi(http) {
  /**
   * Data-access contract of the response log.
   *
   * @typedef {object} ResponseLogApi
   * @property {(signal?: AbortSignal) => Promise<import('../model/types').ResponseRecord[]>} listResponses
   */
  return {
    listResponses: (signal) => http.get('/responses', { signal }),
  };
}
