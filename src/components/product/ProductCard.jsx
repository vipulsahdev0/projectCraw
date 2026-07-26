import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import Rating from '../ui/Rating';
import ScamBadge from '../ui/ScamBadge';

// Product card used in grids. Shows image, title, price, seller, rating,
// scam badge, and a bookmark toggle.
export default function ProductCard({ product, scam, bookmarked, onToggleBookmark }) {
  const { id, title, price, image, seller, rating } = product;
  return (
    <div className="card group flex flex-col overflow-hidden transition hover:shadow-md">
      <Link to={`/product/${encodeURIComponent(id)}`} className="relative block aspect-[4/3] overflow-hidden bg-slate-100">
        {image ? (
          <img
            src={image}
            alt={title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-400">No image</div>
        )}
        {scam?.isScam && (
          <div className="absolute left-2 top-2">
            <ScamBadge isScam={scam.isScam} reasons={scam.reasons} />
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/product/${encodeURIComponent(id)}`} className="line-clamp-2 text-sm font-semibold text-slate-800 hover:text-brand-600">
            {title}
          </Link>
          <button
            onClick={() => onToggleBookmark?.(id)}
            className={`shrink-0 rounded-md p-1 transition ${
              bookmarked ? 'text-brand-600 hover:bg-brand-50' : 'text-slate-300 hover:bg-slate-100 hover:text-slate-500'
            }`}
            aria-label={bookmarked ? 'Remove bookmark' : 'Add bookmark'}
            title={bookmarked ? 'Remove bookmark' : 'Add bookmark'}
          >
            <Bookmark className={`h-4 w-4 ${bookmarked ? 'fill-brand-500' : ''}`} />
          </button>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-lg font-bold text-slate-900">
            ${Number(price).toFixed(2)}
          </span>
          {rating != null && <Rating value={rating} />}
        </div>

        <div className="mt-auto flex items-center justify-between text-xs text-slate-500">
          <span className="truncate">{seller || 'Unknown seller'}</span>
        </div>
      </div>
    </div>
  );
}
