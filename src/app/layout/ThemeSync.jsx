import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { selectTheme } from '@/features/settings';

/** Applies the theme from the settings feature to the document root. Renders nothing. */
export function ThemeSync() {
  const theme = useSelector(selectTheme);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  return null;
}
