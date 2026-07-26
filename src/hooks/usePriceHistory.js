import { useCallback, useMemo } from 'react';
import {
  getAveragePrice,
  getHistoryForProduct,
  logPriceUpdate,
} from '../lib/priceHistory';
import { useLocalStorage } from './useLocalStorage';

// Tracks price history per product in localStorage and exposes the history,
// average price, and a logger that appends a new price entry.
export function usePriceHistory(productId) {
  const [tick, setTick] = useLocalStorage('price_history_tick', 0);

  const history = useMemo(() => {
    // recompute when tick changes
    void tick;
    return getHistoryForProduct(productId);
  }, [productId, tick]);

  const average = useMemo(() => {
    void tick;
    return getAveragePrice(productId);
  }, [productId, tick]);

  const log = useCallback(
    (price) => {
      logPriceUpdate(productId, price);
      setTick((t) => t + 1);
    },
    [productId, setTick],
  );

  return { history, average, log };
}
