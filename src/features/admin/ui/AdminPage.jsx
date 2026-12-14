import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useDebouncedValue, useDocumentTitle } from '@/shared/hooks';
import { useAppDispatch, useClock } from '@/shared/lib';
import { AsyncView, Badge, Button, Card, EmptyState, PageHeader, SelectField, TextField } from '@/shared/ui';
import {
  adminErrorDismissed,
  assignTeacher,
  fetchClasses,
  fetchUsers,
  inviteReset,
  inviteUser,
  selectAdminMutationError,
  selectClasses,
  selectClassesRequest,
  selectInviteState,
  selectPendingClassIdSet,
  selectPendingUserIdSet,
  selectTeacherOptions,
  selectUnassignedClassCount,
  selectUsersPage,
  selectUsersRange,
  selectUsersRequest,
  updateUser,
  usersQueryChanged,
} from '../model/adminSlice';
import { ROLES } from '../model/types';
import { ClassesTable } from './ClassesTable';
import { InviteUserForm } from './InviteUserForm';
import { Pagination } from './Pagination';
import { UsersTable } from './UsersTable';
import styles from './admin.module.css';

const ROLE_FILTERS = [{ value: 'all', label: 'All roles' }, ...ROLES];

/** Container: the only connected component of the admin feature. */
export default function AdminPage() {
  useDocumentTitle('Admin');
  const dispatch = useAppDispatch();
  const clock = useClock();
  const usersPage = useSelector(selectUsersPage);
  const usersRequest = useSelector(selectUsersRequest);
  const range = useSelector(selectUsersRange);
  const pendingUserIds = useSelector(selectPendingUserIdSet);
  const classes = useSelector(selectClasses);
  const classesRequest = useSelector(selectClassesRequest);
  const teacherOptions = useSelector(selectTeacherOptions);
  const pendingClassIds = useSelector(selectPendingClassIdSet);
  const unassigned = useSelector(selectUnassignedClassCount);
  const mutationError = useSelector(selectAdminMutationError);
  const invite = useSelector(selectInviteState);
  const [inviteOpen, setInviteOpen] = useState(false);
  const { items: users, query, role, page } = usersPage;

  // The field updates on every keystroke; the server is asked only once typing pauses.
  const [searchInput, setSearchInput] = useState(query);
  const debouncedSearch = useDebouncedValue(searchInput, 300);
  useEffect(() => {
    dispatch(usersQueryChanged({ query: debouncedSearch }));
  }, [dispatch, debouncedSearch]);

  const loadUsers = useCallback(() => dispatch(fetchUsers()), [dispatch]);
  // One request per query. A new query, or leaving the page, cancels the request in flight.
  useEffect(() => {
    const request = loadUsers();
    return () => request.abort();
  }, [loadUsers, query, role, page]);

  const loadClasses = useCallback(() => dispatch(fetchClasses()), [dispatch]);
  useEffect(() => {
    loadClasses();
  }, [loadClasses]);

  const handleRoleChange = useCallback((id, nextRole) => dispatch(updateUser({ id, patch: { role: nextRole } })), [dispatch]);
  const handleActiveChange = useCallback((id, active) => dispatch(updateUser({ id, patch: { active } })), [dispatch]);
  const handleAssign = useCallback((classId, teacherId) => dispatch(assignTeacher({ classId, teacherId })), [dispatch]);

  const toggleInvite = () => {
    dispatch(inviteReset());
    setInviteOpen((open) => !open);
  };
  const handleInvite = async (input) => {
    const result = await dispatch(inviteUser(input));
    if (!inviteUser.fulfilled.match(result)) return;
    setInviteOpen(false);
    dispatch(inviteReset());
    loadUsers(); // the new user may belong on this page
  };

  const refreshing = usersRequest.status === 'loading' && users.length > 0;

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Users and classes"
        subtitle="Invite colleagues, decide what each of them can do, and choose who leads every class."
        actions={
          <Button variant={inviteOpen ? 'secondary' : 'primary'} aria-expanded={inviteOpen} onClick={toggleInvite}>
            Invite user
          </Button>
        }
      />
      <div className={styles.stack}>
        {inviteOpen && (
          <Card variant="sunken" title="Invite a user">
            <InviteUserForm
              onInvite={handleInvite}
              onCancel={toggleInvite}
              isSubmitting={invite.status === 'loading'}
              error={invite.status === 'failed' ? invite.error : null}
            />
          </Card>
        )}
        {mutationError && (
          <div className={styles.banner} role="alert">
            <span className={styles.bannerIcon} aria-hidden="true">
              !
            </span>
            <span className={styles.bannerText}>{mutationError}</span>
            <Button variant="secondary" size="small" onClick={() => dispatch(adminErrorDismissed())}>
              Dismiss
            </Button>
          </div>
        )}

        <Card title="Users" aside="Changes are saved at once" className={styles.lead}>
          <div className={styles.toolbar}>
            <TextField
              label="Search users"
              type="search"
              placeholder="Name or email"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            <SelectField
              label="Role"
              value={role}
              onChange={(e) => dispatch(usersQueryChanged({ role: e.target.value }))}
              options={ROLE_FILTERS}
            />
          </div>
          <AsyncView
            status={usersRequest.status}
            error={usersRequest.error}
            onRetry={loadUsers}
            loadingLabel="Loading users…"
            hasData={users.length > 0}
          >
            {users.length === 0 ? (
              <EmptyState title="No users found">Try another name or email, or a different role.</EmptyState>
            ) : (
              <div className={refreshing ? styles.refreshing : undefined} aria-busy={refreshing || undefined}>
                <UsersTable
                  users={users}
                  pendingIds={pendingUserIds}
                  now={clock.now()}
                  onRoleChange={handleRoleChange}
                  onActiveChange={handleActiveChange}
                />
                <Pagination
                  label="Pages of users"
                  {...range}
                  onPrevious={() => dispatch(usersQueryChanged({ page: page - 1 }))}
                  onNext={() => dispatch(usersQueryChanged({ page: page + 1 }))}
                />
              </div>
            )}
          </AsyncView>
        </Card>

        <Card
          title="Classes"
          aside={
            unassigned > 0 ? (
              <Badge tone="warning">
                {unassigned} {unassigned === 1 ? 'class' : 'classes'} without a teacher
              </Badge>
            ) : (
              `${classes.length} classes`
            )
          }
        >
          <AsyncView
            status={classesRequest.status}
            error={classesRequest.error}
            onRetry={loadClasses}
            loadingLabel="Loading classes…"
            hasData={classes.length > 0}
          >
            {classes.length === 0 ? (
              <EmptyState title="No classes yet" />
            ) : (
              <ClassesTable
                classes={classes}
                teacherOptions={teacherOptions}
                pendingIds={pendingClassIds}
                onAssign={handleAssign}
              />
            )}
          </AsyncView>
          <p className={styles.caption}>
            Only an active teacher can lead a class. Deactivating a teacher, or giving them another role, leaves their classes
            unassigned.
          </p>
        </Card>
      </div>
    </>
  );
}
