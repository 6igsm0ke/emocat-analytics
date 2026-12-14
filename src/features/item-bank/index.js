/** Public API of the item bank feature. */
export { createItemBankApi } from './api/itemBankApi';
export { createItem, deleteItem, itemBankSlice, updateItemStatus } from './model/itemBankSlice';
export { statusLabel } from './model/types';
export const ItemBankPage = () => import('./ui/ItemBankPage');

/** @typedef {import('./model/itemBankSlice').ItemBankDeps} ItemBankDeps */
/** @typedef {import('./api/itemBankApi').ItemBankApi} ItemBankApi */
