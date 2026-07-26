import { Star } from 'lucide-react';

// Star rating display. Renders nothing when rating is null/undefined.
export default function Rating({ value }) {
  if (value == null) return null;
  return (
    <span className="inline-flex items-center gap-1 text-sm text-amber-600">
      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
      <span className="font-medium text-slate-700">{value.toFixed(1)}</span>
    </span>
  );
}
