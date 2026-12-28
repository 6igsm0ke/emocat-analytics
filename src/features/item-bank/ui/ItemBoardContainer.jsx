import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useDebouncedValue } from '@/shared/hooks';
import { useAppDispatch, useCan } from '@/shared/lib';
import { AsyncView, Button, Card } from '@/shared/ui';
import {
  createItem,
  deleteItem,
  fetchItems,
  filtersChanged,
  itemSelected,
  mutationErrorDismissed,
  selectAllItems,
  selectBoardColumns,
  selectItemFilters,
  selectItemsRequest,
  selectMutationError,
  selectPendingMoves,
  selectSelectedItem,
  updateItemStatus,
} from '../model/itemBankSlice';
import { ItemBoard } from './ItemBoard';
import { ItemDetail } from './ItemDetail';
import { ItemFilters } from './ItemFilters';
import { NewItemForm } from './NewItemForm';
import styles from './itemBank.module.css';

/** Container: owns loading, filtering and mutations for one subject's items. */
export function ItemBoardContainer({ subjectId }) {
  const dispatch = useAppDispatch();
  const can = useCan();
  const canManage = can('items:manage');
  const request = useSelector(selectItemsRequest);
  const columns = useSelector(selectBoardColumns);
  const hasItems = useSelector(selectAllItems).length > 0;
  const filters = useSelector(selectItemFilters);
  const pendingMoves = useSelector(selectPendingMoves);
  const mutationError = useSelector(selectMutationError);
  const selected = useSelector(selectSelectedItem);
  const pendingIds = useMemo(() => new Set(Object.keys(pendingMoves)), [pendingMoves]);

  // The input updates on every keystroke; the store (and the filtering) only after typing pauses.
  const [searchInput, setSearchInput] = useState(filters.search);
  const debouncedSearch = useDebouncedValue(searchInput, 250);
  useEffect(() => {
    dispatch(filtersChanged({ search: debouncedSearch }));
  }, [dispatch, debouncedSearch]);

  const load = useCallback(() => dispatch(fetchItems(subjectId)), [dispatch, subjectId]);
  useEffect(() => {
    const pending = load();
    return () => pending.abort(); // cancel the request when the user leaves this subject
  }, [load]);

  const handleMove = useCallback((itemId, status) => dispatch(updateItemStatus({ itemId, status })), [dispatch]);
  const handleDelete = useCallback((itemId) => dispatch(deleteItem(itemId)), [dispatch]);
  const handleSelect = useCallback((itemId) => dispatch(itemSelected(itemId)), [dispatch]);
  const handleCreate = useCallback(async (input) => createItem.fulfilled.match(await dispatch(createItem(input))), [dispatch]);

  return (
    <div className={styles.stack}>
      {can('items:draft') && (
        <Card variant="sunken" title="Add an item">
          <NewItemForm subjectId={subjectId} onCreate={handleCreate} />
        </Card>
      )}
      {mutationError && (
        <div className={styles.banner} role="alert">
          <span className={styles.bannerIcon} aria-hidden="true">
            !
          </span>
          <span className={styles.bannerText}>{mutationError}</span>
          <Button variant="secondary" size="small" onClick={() => dispatch(mutationErrorDismissed())}>
            Dismiss
          </Button>
        </div>
      )}
      {selected && <ItemDetail item={selected} onClose={() => dispatch(itemSelected(null))} />}
      <div>
        <ItemFilters
          search={searchInput}
          difficulty={filters.difficulty}
          onSearchChange={setSearchInput}
          onDifficultyChange={(difficulty) => dispatch(filtersChanged({ difficulty }))}
        />
        <AsyncView status={request.status} error={request.error} onRetry={load} loadingLabel="Loading items…" hasData={hasItems}>
          <ItemBoard
            columns={columns}
            pendingIds={pendingIds}
            selectedId={selected?.id ?? null}
            onMove={canManage ? handleMove : undefined}
            onDelete={canManage ? handleDelete : undefined}
            onSelect={handleSelect}
          />
        </AsyncView>
      </div>
    </div>
  );
}
