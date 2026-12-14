import { createContext, useContext } from 'react';

/**
 * Cross-cutting services that UI components may need, provided through React Context.
 *
 * @typedef {{ now: () => Date }} Clock Source of the current time; injected so date-dependent UI is deterministic in tests.
 * @typedef {{ info: (message: string, context?: unknown) => void, error: (message: string, context?: unknown) => void }} Logger
 * @typedef {{ clock: Clock, logger: Logger }} SharedServices
 */

export const systemClock = { now: () => new Date() };

export const consoleLogger = {
  info: (message, context) => console.info(`[EmoCAT] ${message}`, context ?? ''),
  error: (message, context) => console.error(`[EmoCAT] ${message}`, context ?? ''),
};

const SharedServicesContext = createContext(null);

export function SharedServicesProvider({ services, children }) {
  return <SharedServicesContext.Provider value={services}>{children}</SharedServicesContext.Provider>;
}

function useSharedServices() {
  const services = useContext(SharedServicesContext);
  if (!services) throw new Error('SharedServicesProvider is missing above this component.');
  return services;
}

export const useClock = () => useSharedServices().clock;
export const useLogger = () => useSharedServices().logger;
