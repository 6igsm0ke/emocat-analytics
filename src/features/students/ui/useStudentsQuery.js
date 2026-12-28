import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { changeQuery, formatQuery, parseQuery } from '../model/studentsQuery';

/** The list's filters, read from and written to the address. The open student stays open when they change. */
export function useStudentsQuery() {
  const [params, setParams] = useSearchParams();
  const query = useMemo(() => parseQuery(params), [params]);
  /** `replace` keeps typing out of the browser history: Back should undo a decision, not a letter. */
  const change = useCallback((patch, options) => setParams(formatQuery(changeQuery(query, patch)), options), [query, setParams]);
  return [query, change];
}
