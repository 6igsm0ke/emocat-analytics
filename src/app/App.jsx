import { Provider } from 'react-redux';
import { RouterProvider } from 'react-router-dom';
import { SharedServicesProvider } from '@/shared/lib';
import { ThemeSync } from './layout/ThemeSync';

/** Providers in one place: Redux store (global state) and Context-based shared services (DI). */
export function App({ store, services, router }) {
  return (
    <Provider store={store}>
      <SharedServicesProvider services={services}>
        <ThemeSync />
        <RouterProvider router={router} />
      </SharedServicesProvider>
    </Provider>
  );
}
