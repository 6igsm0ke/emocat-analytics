import { AsyncView, EmptyState } from '@/shared/ui';

/** Loading, data and errors of one student. "Forbidden" and "not found" get no retry: the answer would be the same. */
export function RequestView({ request, onRetry, loadingLabel, children }) {
  if (request.status === 'failed' && (request.code === 403 || request.code === 404)) {
    return (
      <div role="alert">
        <EmptyState title={request.code === 403 ? 'No access' : 'Student not found'} mascot="think">
          {request.error}
        </EmptyState>
      </div>
    );
  }
  return (
    <AsyncView
      status={request.status}
      error={request.error}
      onRetry={onRetry}
      loadingLabel={loadingLabel}
      hasData={request.data !== null}
    >
      {request.data !== null && children(request.data)}
    </AsyncView>
  );
}
