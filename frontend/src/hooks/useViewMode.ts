import { useCallback, useEffect, useState } from 'react';

export type ViewMode = 'grid' | 'list';
const KEY = 'ewh_view_mode';

/** Grid/List preference, remembered across visits. */
export function useViewMode(): [ViewMode, (m: ViewMode) => void] {
  const [mode, setMode] = useState<ViewMode>(() => {
    const saved = localStorage.getItem(KEY);
    return saved === 'list' ? 'list' : 'grid';
  });

  useEffect(() => {
    localStorage.setItem(KEY, mode);
  }, [mode]);

  const set = useCallback((m: ViewMode) => setMode(m), []);
  return [mode, set];
}
