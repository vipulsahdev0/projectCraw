import { useCallback, useMemo } from 'react';
import { useLocalStorage } from './useLocalStorage';

// Bookmark (favorite) management backed by localStorage. Bookmarks are stored
// as an array of product ids.
export function useBookmarks() {
  const [ids, setIds] = useLocalStorage('bookmarks', []);

  const isBookmarked = useCallback((id) => ids.includes(id), [ids]);

  const toggle = useCallback(
    (id) => {
      setIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    },
    [setIds],
  );

  const bookmarkedIds = useMemo(() => new Set(ids), [ids]);

  return { ids, bookmarkedIds, isBookmarked, toggle };
}
