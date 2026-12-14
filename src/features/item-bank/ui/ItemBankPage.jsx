import { useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Navigate, useParams } from 'react-router-dom';
import { useDocumentTitle } from '@/shared/hooks';
import { useAppDispatch } from '@/shared/lib';
import { AsyncView, EmptyState, PageHeader } from '@/shared/ui';
import { fetchSubjects, selectSubjects, selectSubjectsRequest } from '../model/itemBankSlice';
import { ItemBoardContainer } from './ItemBoardContainer';
import { SubjectList } from './SubjectList';
import styles from './itemBank.module.css';

/** Container: subject navigation plus the board of the selected subject. */
export default function ItemBankPage() {
  const dispatch = useAppDispatch();
  const { subjectId } = useParams();
  const subjects = useSelector(selectSubjects);
  const request = useSelector(selectSubjectsRequest);
  const active = subjects.find((s) => s.id === subjectId);
  useDocumentTitle(active ? `${active.name} items` : 'Item bank');

  const load = useCallback(() => dispatch(fetchSubjects()), [dispatch]);
  useEffect(() => {
    if (request.status === 'idle') load();
  }, [request.status, load]);

  if (request.status === 'succeeded' && subjects.length > 0 && !active) {
    return <Navigate to={`/items/${subjects[0].id}`} replace />;
  }

  return (
    <>
      <PageHeader
        eyebrow="Item bank"
        title={active ? active.name : 'Item bank'}
        subtitle={active?.description ?? 'Test items and their IRT parameters.'}
      />
      <AsyncView
        status={request.status}
        error={request.error}
        onRetry={load}
        loadingLabel="Loading subjects…"
        hasData={subjects.length > 0}
      >
        {subjects.length === 0 ? (
          <EmptyState title="No subjects yet" />
        ) : (
          <div className={styles.layout}>
            <aside className={styles.rail}>
              <h2 className={styles.railTitle}>Subjects</h2>
              <SubjectList subjects={subjects} />
            </aside>
            {active && <ItemBoardContainer key={active.id} subjectId={active.id} />}
          </div>
        )}
      </AsyncView>
    </>
  );
}
