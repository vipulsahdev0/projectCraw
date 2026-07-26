import { Search, Database, Wifi } from 'lucide-react';

// Search bar + Live/Mock data toggle + sort selector. Controlled component.
export default function SearchBar({ query, setQuery, source, setSource, sort, setSort, onSearch, onClear }) {
  return (
    <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
      <form
        className="flex flex-1 items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          onSearch();
        }}
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-9"
            placeholder="Search products…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <button type="submit" className="btn-primary shrink-0">
          Search
        </button>
        {onClear && (
          <button type="button" className="btn-secondary shrink-0" onClick={onClear}>
            Clear
          </button>
        )}
      </form>

      <div className="flex items-center gap-3">
        {/* Live / Mock data toggle */}
        <div className="inline-flex rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setSource('live')}
            className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-medium transition ${
              source === 'live' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Wifi className="h-3.5 w-3.5" />
            Live API
          </button>
          <button
            type="button"
            onClick={() => setSource('mock')}
            className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-medium transition ${
              source === 'mock' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            Mock Data
          </button>
        </div>

        <select
          className="input w-auto"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          aria-label="Sort products"
        >
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
          <option value="title">Name (A–Z)</option>
        </select>
      </div>
    </div>
  );
}
