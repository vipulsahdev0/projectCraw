import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, ExternalLink, Store, ShieldCheck, AlertTriangle } from 'lucide-react';
import { useBookmarks } from '../hooks/useBookmarks';
import { usePriceHistory } from '../hooks/usePriceHistory';
import { detectScam, isSuspiciousUrl } from '../lib/scam';
import { readJSON } from '../lib/storage';
import { mockProducts } from '../data/mockProducts';
import PriceChart from '../components/product/PriceChart';
import ScamBadge from '../components/ui/ScamBadge';
import Breadcrumbs from '../components/ui/Breadcrumbs';
import Rating from '../components/ui/Rating';
import { LoadingState, EmptyState } from '../components/ui/States';

// Find a product across all sources: seller listings, mock data, and the
// live API (fetched on demand). The details page works for any product id.
function findProductLocally(id) {
  const listings = readJSON('seller_listings', []);
  const fromListings = listings.find((p) => p.id === id);
  if (fromListings) return fromListings;
  const fromMock = mockProducts.find((p) => p.id === id);
  if (fromMock) return fromMock;
  return null;
}

export default function ProductDetailsPage() {
  const { id } = useParams();
  const decodedId = decodeURIComponent(id);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  const { history, average } = usePriceHistory(decodedId);
  const { isBookmarked, toggle } = useBookmarks();

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const local = findProductLocally(decodedId);
    if (local) {
      if (!cancelled) setProduct(local);
      setLoading(false);
      return;
    }
    // Live API ids are prefixed with "api-".
    if (decodedId.startsWith('api-')) {
      const numericId = decodedId.replace('api-', '');
      fetch(`https://dummyjson.com/products/${numericId}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (cancelled) return;
          if (data) {
            setProduct({
              id: decodedId,
              title: data.title,
              price: data.price,
              description: data.description,
              image: data.thumbnail || (data.images && data.images[0]) || '',
              seller: data.brand || 'Unknown Seller',
              sellerUrl: `https://dummyjson.com/products/${data.id}`,
              rating: data.rating ?? null,
              category: data.category || 'Other',
            });
          }
        })
        .catch(() => {})
        .finally(() => !cancelled && setLoading(false));
    } else {
      setLoading(false);
    }
    return () => {
      cancelled = true;
    };
  }, [decodedId]);

  const scam = useMemo(() => {
    if (!product) return null;
    return detectScam({
      price: product.price,
      average,
      sellerUrl: product.sellerUrl,
    });
  }, [product, average]);

  if (loading) return <LoadingState label="Loading product…" />;
  if (!product) {
    return (
      <EmptyState
        title="Product not found"
        message="This product may have been removed or is no longer available."
        action={
          <Link to="/" className="btn-secondary mt-2">
            <ArrowLeft className="h-4 w-4" /> Back to search
          </Link>
        }
      />
    );
  }

  const bookmarked = isBookmarked(decodedId);
  const urlSuspicious = isSuspiciousUrl(product.sellerUrl);

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Buyer', to: '/' },
          { label: product.title },
        ]}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Image */}
        <div className="card overflow-hidden">
          <div className="aspect-[4/3] w-full bg-slate-100">
            {product.image ? (
              <img src={product.image} alt={product.title} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-slate-400">No image</div>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{product.title}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Store className="h-4 w-4" /> {product.seller || 'Unknown seller'}
                </span>
                {product.rating != null && <Rating value={product.rating} />}
                {product.category && (
                  <span className="badge bg-slate-100 text-slate-600">{product.category}</span>
                )}
              </div>
            </div>
            <button
              onClick={() => toggle(decodedId)}
              className={`btn-secondary ${bookmarked ? 'text-brand-600 ring-brand-200' : ''}`}
            >
              <Bookmark className={`h-4 w-4 ${bookmarked ? 'fill-brand-500' : ''}`} />
              {bookmarked ? 'Saved' : 'Save'}
            </button>
          </div>

          <div className="flex items-end gap-3">
            <span className="text-3xl font-bold text-slate-900">${Number(product.price).toFixed(2)}</span>
            {average != null && (
              <span className="pb-1 text-sm text-slate-500">
                Historical average: <span className="font-medium text-slate-700">${average.toFixed(2)}</span>
              </span>
            )}
          </div>

          {scam?.isScam ? (
            <div className="rounded-lg bg-red-50 p-4 ring-1 ring-red-200">
              <div className="flex items-center gap-2 text-red-700">
                <AlertTriangle className="h-5 w-5" />
                <span className="font-semibold">Potential Scam Warning</span>
              </div>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-red-700">
                {scam.reasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-emerald-700 ring-1 ring-emerald-200">
              <ShieldCheck className="h-5 w-5" />
              <span className="text-sm font-medium">
                No scam signals detected for this listing.
              </span>
            </div>
          )}

          {product.description && (
            <div>
              <h3 className="mb-1 text-sm font-semibold text-slate-700">Description</h3>
              <p className="text-sm leading-relaxed text-slate-600">{product.description}</p>
            </div>
          )}

          {product.sellerUrl && (
            <a
              href={product.sellerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary inline-flex"
            >
              <ExternalLink className="h-4 w-4" /> Visit seller
            </a>
          )}
        </div>
      </div>

      {/* Price history + chart */}
      <div className="card p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-800">Price History</h2>
          <span className="text-sm text-slate-500">
            {history.length} recorded update{history.length !== 1 && 's'}
          </span>
        </div>
        <PriceChart history={history} currentPrice={product.price} />

        {history.length > 0 && (
          <div className="mt-5">
            <h3 className="mb-2 text-sm font-semibold text-slate-700">Timeline</h3>
            <ol className="space-y-2">
              {history
                .slice()
                .reverse()
                .map((h, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm"
                  >
                    <span className="text-slate-600">{new Date(h.timestamp).toLocaleString()}</span>
                    <span className="font-medium text-slate-800">${Number(h.price).toFixed(2)}</span>
                  </li>
                ))}
            </ol>
          </div>
        )}
      </div>

      {/* Scam analysis breakdown */}
      <div className="card p-5">
        <h2 className="mb-3 text-lg font-semibold text-slate-800">Scam Analysis</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Price vs. average
            </p>
            <p className="mt-1 text-sm text-slate-700">
              {average != null
                ? `Current price is ${((product.price / average) * 100).toFixed(0)}% of the historical average.`
                : 'No historical average available yet.'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Flagged when below 70% of the average.
            </p>
          </div>
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Seller URL
            </p>
            <p className="mt-1 break-all text-sm text-slate-700">{product.sellerUrl || '—'}</p>
            <p className="mt-1 text-xs">
              {urlSuspicious ? (
                <span className="text-red-600">Suspicious (high-risk TLD or phishing pattern).</span>
              ) : (
                <span className="text-emerald-600">No suspicious patterns detected.</span>
              )}
            </p>
          </div>
        </div>
        <div className="mt-3">
          <ScamBadge isScam={scam?.isScam} reasons={scam?.reasons} safe={!scam?.isScam} hideWhenNeutral={false} />
        </div>
      </div>
    </div>
  );
}
