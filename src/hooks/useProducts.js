import { useCallback, useState } from 'react';
import { fetchProducts } from '../lib/products';
import { getCachedResults, setCachedResults } from '../lib/cache';

// Searches products with a 5-minute cache. Returns cached results instantly
// along with a "cachedAt" timestamp so the UI can show a "Cached Result" badge.
export function useProducts() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fromCache, setFromCache] = useState(false);
  const [cachedAt, setCachedAt] = useState(null);

  const search = useCallback(async (query, source) => {
    setLoading(true);
    setError(null);

    const cached = getCachedResults(query, source);
    if (cached) {
      setResults(cached.results);
      setFromCache(true);
      setCachedAt(cached.cachedAt);
      setLoading(false);
      return;
    }

    setFromCache(false);
    setCachedAt(null);

    try {
      const data = await fetchProducts(query, source);
      setResults(data);
      setCachedResults(query, source, data);
    } catch (err) {
      setError(err.message || 'Something went wrong while fetching products.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Clear cache indicator when source changes without a search.
  const clear = useCallback(() => {
    setResults([]);
    setError(null);
    setFromCache(false);
    setCachedAt(null);
  }, []);

  return { results, loading, error, fromCache, cachedAt, search, clear };
}
