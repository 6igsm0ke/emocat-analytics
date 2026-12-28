import { LEVELS, PAGE_SIZE, SORTS } from './types';

/**
 * The filters of the list live in the address: `?q=aida&class=c-8a&level=low&sort=theta-asc&page=2`.
 *
 * @typedef {{ q: string, class: string, level: string, sort: string, page: number }} StudentsQuery
 */
const DEFAULTS = { q: '', class: '', level: '', sort: 'name', page: 1 };

const oneOf = (options, value, fallback) => (options.some((o) => o.value === value) ? value : fallback);

/** Anyone can type an address by hand, so a value that makes no sense falls back to its default. */
export function parseQuery(params) {
  const page = Number(params.get('page'));
  return {
    q: (params.get('q') ?? '').trim(),
    class: params.get('class') ?? '',
    level: oneOf(LEVELS, params.get('level'), DEFAULTS.level),
    sort: oneOf(SORTS, params.get('sort'), DEFAULTS.sort),
    page: Number.isInteger(page) && page > 0 ? page : DEFAULTS.page,
  };
}

/** Defaults are left out, so one state has one address, and equal queries are equal strings. */
export function formatQuery(query) {
  const params = new URLSearchParams();
  for (const key of Object.keys(DEFAULTS)) if (query[key] !== DEFAULTS[key]) params.set(key, query[key]);
  return params.toString();
}

/** Another filter means another list, so it starts from page 1 again. */
export const changeQuery = (query, patch) => ({ ...query, page: DEFAULTS.page, ...patch });

export const toApiQuery = (query) => {
  const params = new URLSearchParams(formatQuery(query));
  params.set('pageSize', PAGE_SIZE);
  return params.toString();
};
