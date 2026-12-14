import { isAnyOf } from '@reduxjs/toolkit';
import { inviteUser, roleLabel } from '@/features/admin';
import { login, restoreSession, selectCurrentUser, sessionExpired } from '@/features/auth';
import { analyticsInvalidated } from '@/features/dashboard';
import { createItem, deleteItem, statusLabel, updateItemStatus } from '@/features/item-bank';
import { fetchNotifications, notificationPushed } from '@/features/notifications';
import { selectNotifyOnItemChanges } from '@/features/settings';

/**
 * Cross-feature wiring lives here, in the composition root, so that features never import each other.
 * Each rule reads: "when feature A does X, feature B should do Y".
 */
export function registerListeners(startListening, options = {}) {
  // Item bank → Dashboard: any change to the bank makes the analytics summary stale.
  startListening({
    matcher: isAnyOf(createItem.fulfilled, updateItemStatus.fulfilled, deleteItem.fulfilled),
    effect: (_action, api) => {
      api.dispatch(analyticsInvalidated());
    },
  });

  // Item bank → Notifications: tell the user about item changes, if they asked for it in Settings.
  startListening({
    actionCreator: updateItemStatus.fulfilled,
    effect: (action, api) => {
      if (!selectNotifyOnItemChanges(api.getState())) return;
      const { item, from } = action.payload;
      const activated = item.status === 'active';
      api.dispatch(
        notificationPushed({
          title: activated ? 'Item activated' : 'Item moved',
          message: `“${item.stem}” moved ${from ? `from ${statusLabel(from)} ` : ''}to ${statusLabel(item.status)}.`,
          kind: activated ? 'success' : 'info',
          now: api.extra.clock.now(),
        }),
      );
    },
  });

  startListening({
    actionCreator: createItem.fulfilled,
    effect: (action, api) => {
      if (!selectNotifyOnItemChanges(api.getState())) return;
      api.dispatch(
        notificationPushed({
          title: 'Draft item added',
          message: `“${action.payload.stem}” was added to Drafts.`,
          now: api.extra.clock.now(),
        }),
      );
    },
  });

  // Admin → Notifications: confirm that the invited colleague can now sign in.
  startListening({
    actionCreator: inviteUser.fulfilled,
    effect: (action, api) => {
      const user = action.payload;
      api.dispatch(
        notificationPushed({
          title: 'User invited',
          message: `${user.name} (${roleLabel(user.role)}) can now sign in.`,
          kind: 'success',
          now: api.extra.clock.now(),
        }),
      );
    },
  });

  // Auth → Notifications: load the inbox as soon as we know who the user is.
  startListening({
    matcher: isAnyOf(login.fulfilled, restoreSession.fulfilled),
    effect: (_action, api) => {
      if (selectCurrentUser(api.getState())) api.dispatch(fetchNotifications());
    },
  });

  // HTTP 401 anywhere → forget the stored token.
  startListening({
    actionCreator: sessionExpired,
    effect: (_action, api) => {
      api.extra.tokenStorage.clear();
      api.extra.logger.info('Session expired; token cleared.');
    },
  });

  // Settings → device storage and the mock backend.
  startListening({
    predicate: (_action, current, previous) => current.settings !== previous.settings,
    effect: (_action, api) => {
      const { settings } = api.getState();
      options.persistSettings?.(settings);
      options.onMockApiChange?.(settings.mockApi);
    },
  });
}
