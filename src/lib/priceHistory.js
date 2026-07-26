// Price history helpers.
// Every price update is stored as { productId, price, timestamp } in localStorage.
// The product details page reads this to render the historical chart and average.

import { readJSON, writeJSON } from './storage';

const HISTORY_KEY = 'price_history';

const DEFAULT_MOCK_HISTORY = [
  // mock-4: Historical avg ~$180, current price $119.99 (< 70% of avg) + .top TLD -> Scam Warning
  { productId: 'mock-4', price: 185.0, timestamp: Date.now() - 30 * 24 * 60 * 60 * 1000 },
  { productId: 'mock-4', price: 180.0, timestamp: Date.now() - 15 * 24 * 60 * 60 * 1000 },
  { productId: 'mock-4', price: 175.0, timestamp: Date.now() - 5 * 24 * 60 * 60 * 1000 },

  // mock-5: Historical avg ~$52.5, current price $29.99 (< 70% of avg) + .xyz TLD -> Scam Warning
  { productId: 'mock-5', price: 55.0, timestamp: Date.now() - 20 * 24 * 60 * 60 * 1000 },
  { productId: 'mock-5', price: 50.0, timestamp: Date.now() - 10 * 24 * 60 * 60 * 1000 },

  // mock-6: Historical avg ~$92, current price $54.0 (< 70% of avg) + .click TLD -> Scam Warning
  { productId: 'mock-6', price: 95.0, timestamp: Date.now() - 25 * 24 * 60 * 60 * 1000 },
  { productId: 'mock-6', price: 89.0, timestamp: Date.now() - 12 * 24 * 60 * 60 * 1000 },

  // mock-1: Normal history
  { productId: 'mock-1', price: 210.0, timestamp: Date.now() - 20 * 24 * 60 * 60 * 1000 },
  { productId: 'mock-1', price: 199.99, timestamp: Date.now() - 5 * 24 * 60 * 60 * 1000 },
];

function loadHistory() {
  const existing = readJSON(HISTORY_KEY, null);
  if (!existing) {
    writeJSON(HISTORY_KEY, DEFAULT_MOCK_HISTORY);
    return DEFAULT_MOCK_HISTORY;
  }
  return existing;
}

export function getHistoryForProduct(productId) {
  return loadHistory()
    .filter((h) => h.productId === productId)
    .sort((a, b) => a.timestamp - b.timestamp);
}

export function getAveragePrice(productId) {
  const history = getHistoryForProduct(productId);
  if (!history.length) return null;
  const sum = history.reduce((acc, h) => acc + h.price, 0);
  return sum / history.length;
}

export function logPriceUpdate(productId, price) {
  const history = loadHistory();
  history.push({ productId, price, timestamp: Date.now() });
  writeJSON(HISTORY_KEY, history);
}

