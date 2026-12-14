import { Spinner } from './Spinner';
import { ErrorState } from './States';

/**
 * Renders the three visible states of an async operation in one consistent way:
 * loading → spinner, failed → error with retry, succeeded → children.
 */
export function AsyncView({ status, error, onRetry, loadingLabel, hasData = false, children }) {
  if (status === 'failed' && !hasData) return <ErrorState message={error ?? 'Unknown error'} onRetry={onRetry} />;
  if ((status === 'idle' || status === 'loading') && !hasData) return <Spinner label={loadingLabel} />;
  return (
    <>
      {status === 'failed' && hasData && <ErrorState message={error ?? 'Unknown error'} onRetry={onRetry} />}
      {children}
    </>
  );
}
