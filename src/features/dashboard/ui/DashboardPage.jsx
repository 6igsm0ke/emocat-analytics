import { useCallback, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { useDocumentTitle } from '@/shared/hooks';
import { formatRelativeTime, useAppDispatch, useClock } from '@/shared/lib';
import { AsyncView, Badge, Button, PageHeader } from '@/shared/ui';
import { fetchSummary, selectDashboardRequest, selectIsStale, selectSummary } from '../model/dashboardSlice';
import { AbilityDistributionChart } from './AbilityDistributionChart';
import { ClassTable } from './ClassTable';
import { EmotionShiftChart } from './EmotionShiftChart';
import { KpiCards } from './KpiCards';
import { WeeklySessionsChart } from './WeeklySessionsChart';
import styles from './dashboard.module.css';

/** Container: decides when to (re)load analytics and hands plain data to the chart presenters. */
export default function DashboardPage() {
  useDocumentTitle('Dashboard');
  const dispatch = useAppDispatch();
  const clock = useClock();
  const summary = useSelector(selectSummary);
  const request = useSelector(selectDashboardRequest);
  const stale = useSelector(selectIsStale);

  const inFlight = useRef(null);
  const load = useCallback(() => {
    inFlight.current = dispatch(fetchSummary());
  }, [dispatch]);

  // Load on first visit, and again whenever another feature has marked the numbers stale.
  useEffect(() => {
    if (request.status === 'idle' || stale) load();
  }, [request.status, stale, load]);

  // Cancel only when the page is left. Cancelling on every status change would restart the request forever.
  useEffect(() => () => inFlight.current?.abort(), []);

  return (
    <>
      <PageHeader
        eyebrow="Assessment analytics"
        title="Dashboard"
        mascot={{ pose: 'sit' }}
        subtitle="Adaptive assessment results and students’ emotional state across classes."
        actions={
          <>
            {request.status === 'loading' && summary && <Badge tone="info">Refreshing…</Badge>}
            {summary && <span className={styles.updated}>Updated {formatRelativeTime(summary.generatedAt, clock.now())}</span>}
            <Button variant="secondary" size="small" onClick={load} disabled={request.status === 'loading'}>
              Refresh
            </Button>
          </>
        }
      />
      <AsyncView
        status={request.status}
        error={request.error}
        onRetry={load}
        loadingLabel="Loading analytics…"
        hasData={summary !== null}
      >
        {summary && (
          <>
            <KpiCards summary={summary} />
            <div className={styles.charts}>
              <AbilityDistributionChart data={summary.abilityDistribution} />
              <EmotionShiftChart data={summary.emotionBeforeAfter} />
              <ClassTable data={summary.byClass} />
              <WeeklySessionsChart data={summary.weeklySessions} />
            </div>
            {summary.synthetic && (
              <p className={styles.demoNote}>
                <span className={styles.demoDot} aria-hidden="true" />
                Demo mode: these figures come from generated (synthetic) data, not from real students.
              </p>
            )}
          </>
        )}
      </AsyncView>
    </>
  );
}
