import { Database, Clock } from 'lucide-react';

// Displays a "Cached Result" indicator with the time the cache entry was
// created. Renders nothing when the result is not from cache.
export default function CacheIndicator({ fromCache, cachedAt }) {
  if (!fromCache) return null;
  const time = cachedAt ? new Date(cachedAt).toLocaleTimeString() : '';
  return (
    <span
      className="badge bg-amber-100 text-amber-700 ring-1 ring-amber-200"
      title={`Served from 5-minute cache (stored at ${time})`}
    >
      <Database className="h-3.5 w-3.5" />
      Cached Result
      {time && (
        <span className="ml-1 inline-flex items-center gap-0.5 text-amber-600">
          <Clock className="h-3 w-3" />
          {time}
        </span>
      )}
    </span>
  );
}
