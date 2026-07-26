// 5-minute search cache backed by localStorage.
// Cache key is the normalized query + data source. Entries expire after TTL.

import { readJSON, writeJSON } from './storage';

const CACHE_KEY = 'search_cache';
const TTL = 5 * 60 * 1000; // 5 minutes

function normalizeQuery(query) {
  return (query || '').trim().toLowerCase();
}

function loadCache() {
  return readJSON(CACHE_KEY, {});
}

function saveCache(cache) {
  writeJSON(CACHE_KEY, cache);
}

export function getCachedResults(query, source) {
  const key = `${source}:${normalizeQuery(query)}`;
  const cache = loadCache();
  const entry = cache[key];
  if (!entry) return null;
  if (Date.now() - entry.timestamp > TTL) {
    delete cache[key];
    saveCache(cache);
    return null;
  }
  return { results: entry.results, cachedAt: entry.timestamp };
}

export function setCachedResults(query, source, results) {
  const key = `${source}:${normalizeQuery(query)}`;
  const cache = loadCache();
  cache[key] = { results, timestamp: Date.now() };
  saveCache(cache);
}

export function clearCache() {
  saveCache({});
}
