import { lazy, useState } from 'react';

/**
 * React.lazy for a page, plus `preload()`. A page whose code has already arrived renders at once. React.lazy alone
 * would suspend even then, and React keeps a spinner it has shown for about 300 ms to avoid flicker.
 *
 * @param {() => Promise<{ default: import('react').ComponentType }>} load
 */
export function lazyPage(load) {
  let loaded = null;
  const loadOnce = () =>
    load().then((module) => {
      loaded = module.default;
      return module;
    });
  const LazyComponent = lazy(loadOnce);

  function Page() {
    // Chosen once per mount: switching from one to the other later would remount the page and lose its state.
    const [Component] = useState(() => loaded ?? LazyComponent);
    return <Component />;
  }
  /** A failure is harmless here: React.lazy asks again and reports it. */
  Page.preload = () => loadOnce().catch(() => {});
  return Page;
}
