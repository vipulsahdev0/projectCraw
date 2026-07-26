import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PackageSearch } from 'lucide-react';
import { useProducts } from '../hooks/useProducts';
import { useBookmarks } from '../hooks/useBookmarks';
import { detectScam } from '../lib/scam';
import { usePriceHistory } from '../hooks/usePriceHistory';
import ProductCard from '../components/product/ProductCard';
import SearchBar from '../components/product/SearchBar';
import CacheIndicator from '../components/ui/CacheIndicator';
import { LoadingState, EmptyState, ErrorState } from '../components/ui/States';

const SORTS = {
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  rating: (a, b) => (b.rating || 0) - (a.rating || 0),
  title: (a, b) => a.title.localeCompare(b.title),
};

export default function BuyerPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [source, setSource] = useState(searchParams.get('src') === 'mock' ? 'mock' : 'live');
  const [sort, setSort] = useState('price-asc');
  const [category, setCategory] = useState('all');

  const { results, loading, error, fromCache, cachedAt, search } = useProducts();
  const { bookmarkedIds, toggle } = useBookmarks();

  // Run an initial search on mount and whenever the source changes.
  useEffect(() => {
    search(initialQuery, source);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source]);

  const handleSearch = () => {
    setSearchParams({ q: query, src: source }, { replace: true });
    search(query, source);
  };

  const handleClear = () => {
    setQuery('');
    setSearchParams({}, { replace: true });
    search('', source);
  };

  const categories = useMemo(() => {
    const set = new Set(results.map((p) => p.category).filter(Boolean));
    return ['all', ...Array.from(set).sort()];
  }, [results]);

  const visible = useMemo(() => {
    let list = [...results];
    if (category !== 'all') list = list.filter((p) => p.category === category);
    list.sort(SORTS[sort] || SORTS['price-asc']);
    return list;
  }, [results, sort, category]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Buyer Portal</h1>
        <p className="mt-1 text-sm text-slate-500">
          Search aggregated products, compare prices, and spot suspicious deals before you buy.
        </p>
      </div>

      <SearchBar
        query={query}
        setQuery={setQuery}
        source={source}
        setSource={setSource}
        sort={sort}
        setSort={setSort}
        onSearch={handleSearch}
        onClear={handleClear}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                category === c
                  ? 'bg-brand-600 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
              }`}
            >
              {c === 'all' ? 'All' : c}
            </button>
          ))}
        </div>
        <CacheIndicator fromCache={fromCache} cachedAt={cachedAt} />
      </div>

      {loading && <LoadingState label="Searching products…" />}
      {!loading && error && <ErrorState message={error} onRetry={() => search(query, source)} />}
      {!loading && !error && visible.length === 0 && (
        <EmptyState
          icon={PackageSearch}
          title="No products found"
          message="Try a different search term or switch between Live API and Mock Data."
        />
      )}
      {!loading && !error && visible.length > 0 && (
        <>
          <p className="text-xs text-slate-500">
            Showing {visible.length} result{visible.length !== 1 && 's'} · sorted by price (low to high by default)
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((p) => (
              <ProductCardWithScam
                key={p.id}
                product={p}
                bookmarked={bookmarkedIds.has(p.id)}
                onToggleBookmark={toggle}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// Wrap each card so we can compute scam status using the price-history hook.
function ProductCardWithScam({ product, bookmarked, onToggleBookmark }) {
  const { average } = usePriceHistory(product.id);
  const scam = detectScam({
    price: product.price,
    average,
    sellerUrl: product.sellerUrl,
  });
  return (
    <ProductCard
      product={product}
      scam={scam}
      bookmarked={bookmarked}
      onToggleBookmark={onToggleBookmark}
    />
  );
}
