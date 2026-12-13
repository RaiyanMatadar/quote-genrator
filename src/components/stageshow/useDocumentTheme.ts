import { useEffect, useState } from 'react';
import type { Theme } from './kit';

/**
 * Tracks the document root `.dark` class so StageShow stages mirror
 * the host theme toggle without causing SSR/hydration mismatches.
 */
export function useDocumentTheme(): Theme {
  const [theme, setTheme] = useState<Theme>('light');

  useEffect(() => {
    const sync = () => {
      const isDark = document.documentElement.classList.contains('dark');
      setTheme(isDark ? 'dark' : 'light');
    };
    sync();

    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    window.addEventListener('theme-changed', sync);
    return () => {
      observer.disconnect();
      window.removeEventListener('theme-changed', sync);
    };
  }, []);

  return theme;
}
