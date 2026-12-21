import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useDocumentTitle } from '@/shared/hooks';
import { useAppDispatch } from '@/shared/lib';
import { AsyncView, Button, PageHeader, Spinner } from '@/shared/ui';
import { fetchResponses, selectResponses, selectResponsesRequest } from '../model/responseLogSlice';
import { filterRows, itemFit, sortRows, summarise, toRows } from '../model/responseStats';
import { LogFilters } from './LogFilters';
import { LogSummary } from './LogSummary';
import { ResponseTable } from './ResponseTable';

// The chart library is 127 kB gzipped and most visits never open this panel, so it is a chunk of its own.
const loadItemFit = () => import('./ItemFitPanel');
const ItemFitPanel = lazy(() => loadItemFit().then((module) => ({ default: module.ItemFitPanel })));

/** Container: loads the log and owns the filters, the sorting and the flagged rows. */
export default function ResponseLogPage() {
  useDocumentTitle('Response log');
  const dispatch = useAppDispatch();
  const responses = useSelector(selectResponses);
  const request = useSelector(selectResponsesRequest);
  const [filters, setFilters] = useState({ search: '', subject: 'all', outcome: 'all' });
  const [sort, setSort] = useState({ column: 'answeredAt', direction: 'desc' });
  const [flagged, setFlagged] = useState(() => new Set());
  const [showFit, setShowFit] = useState(false);

  useEffect(() => {
    const pending = dispatch(fetchResponses());
    return () => pending.abort();
  }, [dispatch]);

  // Each step depends only on what it reads. Sorting comes before filtering, so typing never sorts again.
  const rows = useMemo(() => toRows(responses), [responses]);
  const subjects = useMemo(() => [...new Set(responses.map((r) => r.subject))].sort(), [responses]);
  const sorted = useMemo(() => sortRows(rows, sort), [rows, sort]);
  const visible = useMemo(() => filterRows(sorted, filters), [sorted, filters]);
  const summary = useMemo(() => summarise(visible), [visible]);
  const fit = useMemo(() => (showFit ? itemFit(visible) : null), [showFit, visible]);

  // Stable callbacks: without them every render would hand the memoised children a new function and re-render them.
  const toggleFlag = useCallback((id) => {
    setFlagged((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }, []);
  const changeSort = useCallback((column) => {
    setSort((current) => ({ column, direction: current.column === column && current.direction === 'asc' ? 'desc' : 'asc' }));
  }, []);
  const changeFilters = useCallback((patch) => setFilters((current) => ({ ...current, ...patch })), []);

  return (
    <>
      <PageHeader
        eyebrow="Calibration data"
        title="Response log"
        subtitle="Every answer given in the adaptive tests, next to what the 3PL model expected."
        actions={
          <Button
            variant="secondary"
            size="small"
            aria-expanded={showFit}
            onPointerEnter={loadItemFit}
            onClick={() => setShowFit(!showFit)}
          >
            {showFit ? 'Hide item fit' : 'Show item fit'}
          </Button>
        }
      />
      <AsyncView
        status={request.status}
        error={request.error}
        onRetry={() => dispatch(fetchResponses())}
        loadingLabel="Loading responses…"
        hasData={responses.length > 0}
      >
        <LogSummary summary={summary} flagged={flagged.size} />
        {fit && (
          <Suspense fallback={<Spinner label="Loading the chart…" />}>
            <ItemFitPanel fit={fit} />
          </Suspense>
        )}
        <LogFilters filters={filters} subjects={subjects} onChange={changeFilters} />
        <ResponseTable responses={visible} sort={sort} flagged={flagged} onSort={changeSort} onToggleFlag={toggleFlag} />
      </AsyncView>
    </>
  );
}
