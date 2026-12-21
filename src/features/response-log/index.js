/** Public API of the response log feature. */
export { createResponseLogApi } from './api/responseLogApi';
export { responseLogSlice } from './model/responseLogSlice';
export const ResponseLogPage = () => import('./ui/ResponseLogPage');

/** @typedef {import('./model/responseLogSlice').ResponseLogDeps} ResponseLogDeps */
/** @typedef {import('./api/responseLogApi').ResponseLogApi} ResponseLogApi */
