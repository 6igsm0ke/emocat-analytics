export function createItemBankApi(http) {
  /**
   * Data-access contract of the item bank feature.
   *
   * @typedef {object} ItemBankApi
   * @property {() => Promise<import('../model/types').Subject[]>} listSubjects
   * @property {(subjectId: string, signal?: AbortSignal) => Promise<import('../model/types').Item[]>} listItems
   * @property {(input: import('../model/types').NewItemInput) => Promise<import('../model/types').Item>} createItem
   * @property {(itemId: string, status: import('../model/types').ItemStatus) => Promise<import('../model/types').Item>} updateItemStatus
   * @property {(itemId: string) => Promise<void>} deleteItem
   */
  return {
    listSubjects: () => http.get('/subjects'),
    listItems: (subjectId, signal) => http.get(`/subjects/${encodeURIComponent(subjectId)}/items`, { signal }),
    createItem: (input) => http.post(`/subjects/${encodeURIComponent(input.subjectId)}/items`, input),
    updateItemStatus: (itemId, status) => http.patch(`/items/${encodeURIComponent(itemId)}`, { status }),
    deleteItem: (itemId) => http.delete(`/items/${encodeURIComponent(itemId)}`),
  };
}
