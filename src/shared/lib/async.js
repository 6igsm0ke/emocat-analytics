import { ApiError } from '@/shared/api';

/**
 * Lifecycle of every asynchronous operation kept in the store.
 *
 * @typedef {'idle' | 'loading' | 'succeeded' | 'failed'} AsyncStatus
 * @typedef {{ status: AsyncStatus, error: string | null }} AsyncState
 */

export const initialAsyncState = { status: 'idle', error: null };

/** Normalises anything thrown by a service into a user-facing message. */
export function toErrorMessage(error) {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return 'Something went wrong.';
}
