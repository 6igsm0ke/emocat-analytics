import { analyticsInvalidated, dashboardSlice, fetchSummary } from './dashboardSlice';

const reduce = (state, action) => dashboardSlice.reducer(state, action);

describe('dashboardSlice', () => {
  it('marks the numbers stale and clears the flag after a successful load', () => {
    let state = reduce(undefined, analyticsInvalidated());
    expect(state.stale).toBe(true);
    state = reduce(state, fetchSummary.fulfilled({ totals: {} }, 'req-1'));
    expect(state.stale).toBe(false);
  });

  it('does not stay stale after a failed refresh, so the page does not retry in a loop', () => {
    let state = reduce(undefined, analyticsInvalidated());
    state = reduce(state, fetchSummary.pending('req-1'));
    state = reduce(state, fetchSummary.rejected(null, 'req-1', undefined, 'Server error'));
    expect(state.request).toEqual({ status: 'failed', error: 'Server error' });
    expect(state.stale).toBe(false);
  });

  it('keeps the numbers stale when the request is cancelled by leaving the page', () => {
    let state = reduce(undefined, analyticsInvalidated());
    state = reduce(state, fetchSummary.pending('req-1'));
    const aborted = fetchSummary.rejected(new DOMException('Aborted', 'AbortError'), 'req-1');
    state = reduce(state, { ...aborted, meta: { ...aborted.meta, aborted: true } });
    expect(state.stale).toBe(true);
  });
});
