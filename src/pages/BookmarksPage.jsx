import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, ArrowLeft } from 'lucide-react';
import { useBookmarks } from '../hooks/useBookmarks';
import { usePriceHistory } from '../hooks/usePriceHistory';
import { detectScam } from '../lib/scam';
import { readJSON } from '../lib/storage';
import { mockProducts } from '../data/mockProducts';
import ProductCard from '../components/product/ProductCard';
import { EmptyState } from '../components/ui/States';

// Resolves bookmarked product ids across seller listings, mock data, and the
// live API (best-effort fetch). Mock/listing results appear instantly; API
// products are fetched on demand.
function useResolvedBookmarks(ids) {
  const [resolved, setResolved] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    (async () => {
      const listings = readJSON('seller_listings', []);
      const out = [];
      const apiIds = [];
      ids.forEach((id) => {
        const fromListings = listings.find((p) => p.id === id);
        if (fromListings) return out.push(fromListings);
        const fromMock = mockProducts.find((p) => p.id === id);
        if (fromMock) return out.push(fromMock);
        if (id.startsWith('api-')) apiIds.push(id);
      });

      // Fetch API products in parallel.
      const fetched = await Promise.all(
        apiIds.map(async (id) => {
          const numericId = id.replace('api-', '');
          try {
            const r = await fetch(`https://dummyjson.com/products/${numericId}`);
            if (!r.ok) return null;
            const d = await r.json();
            return {
              id,
              title: d.title,
              price: d.price,
              description: d.description,
              image: d.thumbnail || '',
              seller: d.brand || 'Unknown Seller',
              sellerUrl: `https://dummyjson.com/products/${d.id}`,
              rating: d.rating ?? null,
              category: d.category || 'Other',
            };
          } catch {
            return null;
          }
        }),
      );
      if (cancelled) return;
      setResolved([...out, ...fetched.filter(Boolean)]);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [ids]);

  return { resolved, loading };
}

export default function BookmarksPage() {
  const { ids, bookmarkedIds, toggle } = useBookmarks();
  const { resolved, loading } = useResolvedBookmarks(ids);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Your Bookmarks</h1>
        <p className="mt-1 text-sm text-slate-500">
          Products you've saved for later, stored locally in your browser.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading bookmarks…</p>
      ) : resolved.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No bookmarks yet"
          message="Tap the bookmark icon on any product to save it here."
          action={
            <Link to="/" className="btn-secondary mt-2">
              <ArrowLeft className="h-4 w-4" /> Browse products
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {resolved.map((p) => (
            <ProductCardWithScam
              key={p.id}
              product={p}
              bookmarked={bookmarkedIds.has(p.id)}
              onToggleBookmark={toggle}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ProductCardWithScam({ product, bookmarked, onToggleBookmark }) {
  const { average } = usePriceHistory(product.id);
  const scam = detectScam({ price: product.price, average, sellerUrl: product.sellerUrl });
  return (
    <ProductCard product={product} scam={scam} bookmarked={bookmarked} onToggleBookmark={onToggleBookmark} />
  );
}
