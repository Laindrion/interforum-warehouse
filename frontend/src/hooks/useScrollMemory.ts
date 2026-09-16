import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Remembers the window scroll position per history entry and restores it when
 * the user returns (e.g. Back from a category). Works with BrowserRouter by
 * keying on location.key, which is stable across back/forward navigation.
 */
export function useScrollMemory(ready = true): void {
  const location = useLocation();
  const storageKey = `ewh_scroll:${location.key}`;

  useEffect(() => {
    if (!ready) return;
    const saved = sessionStorage.getItem(storageKey);
    if (saved) {
      const y = parseInt(saved, 10);
      // Restore after the content has painted so the page is tall enough.
      requestAnimationFrame(() => window.scrollTo(0, y));
    }
    const onScroll = () => sessionStorage.setItem(storageKey, String(window.scrollY));
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [storageKey, ready]);
}
