import { useEffect } from 'react';

export function useDocumentTitle(title) {
  useEffect(() => {
    const previous = document.title;
    document.title = `${title} · EmoCAT`;
    return () => {
      document.title = previous;
    };
  }, [title]);
}
