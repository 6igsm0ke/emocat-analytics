import { createContext, useCallback, useContext } from 'react';

const AccessContext = createContext([]);

/** The app layer puts the signed-in user's permissions here, so features need not know the auth feature. */
export function AccessProvider({ permissions, children }) {
  return <AccessContext.Provider value={permissions}>{children}</AccessContext.Provider>;
}

/** `const can = useCan(); can('items:manage')`. Outside a provider nothing is allowed. */
export function useCan() {
  const permissions = useContext(AccessContext);
  return useCallback((permission) => permissions.includes(permission), [permissions]);
}
