export function createStudentsApi(http) {
  const path = (id) => `/students/${encodeURIComponent(id)}`;
  /**
   * @typedef {object} StudentsApi
   * @property {(query: string, signal?: AbortSignal) => Promise<import('../model/types').StudentsPageData>} search
   * @property {(id: string, signal?: AbortSignal) => Promise<import('../model/types').StudentProfile>} get
   * @property {(id: string, signal?: AbortSignal) => Promise<import('../model/types').WellbeingRecord[]>} wellbeing
   */
  return {
    search: (query, signal) => http.get(`/students${query && `?${query}`}`, { signal }),
    get: (id, signal) => http.get(path(id), { signal }),
    wellbeing: (id, signal) => http.get(`${path(id)}/wellbeing`, { signal }),
  };
}
