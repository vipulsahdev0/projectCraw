import { useCallback, useMemo } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { genId } from '../lib/storage';
import { logPriceUpdate } from '../lib/priceHistory';

// CRUD for seller listings stored in localStorage. Every price change is
// automatically appended to the product's price history.
export function useSellerListings() {
  const [listings, setListings] = useLocalStorage('seller_listings', []);

  const add = useCallback(
    (data) => {
      const id = genId('seller');
      const now = Date.now();
      const product = { id, createdAt: now, updatedAt: now, ...data };
      setListings((prev) => [product, ...prev]);
      logPriceUpdate(id, data.price);
      return product;
    },
    [setListings],
  );

  const update = useCallback(
    (id, data) => {
      setListings((prev) =>
        prev.map((p) => {
          if (p.id !== id) return p;
          const next = { ...p, ...data, updatedAt: Date.now() };
          // Auto-log price updates to history.
          if (data.price != null && data.price !== p.price) {
            logPriceUpdate(id, data.price);
          }
          return next;
        }),
      );
    },
    [setListings],
  );

  const remove = useCallback(
    (id) => setListings((prev) => prev.filter((p) => p.id !== id)),
    [setListings],
  );

  const getById = useCallback((id) => listings.find((p) => p.id === id), [listings]);

  const listingMap = useMemo(() => {
    const m = new Map();
    listings.forEach((p) => m.set(p.id, p));
    return m;
  }, [listings]);

  return { listings, listingMap, add, update, remove, getById };
}
