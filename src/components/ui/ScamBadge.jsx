import { AlertTriangle, ShieldCheck } from 'lucide-react';

// Shows a "Potential Scam Warning" badge when flagged, or a "Verified" badge
// when explicitly safe. Renders nothing when neutral and `hideWhenNeutral`.
export default function ScamBadge({ isScam, reasons, safe, hideWhenNeutral = true }) {
  if (isScam) {
    return (
      <span
        className="badge bg-red-100 text-red-700 ring-1 ring-red-200"
        title={reasons?.join('\n')}
      >
        <AlertTriangle className="h-3.5 w-3.5" />
        Potential Scam Warning
      </span>
    );
  }
  if (safe) {
    return (
      <span className="badge bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200">
        <ShieldCheck className="h-3.5 w-3.5" />
        Looks Legit
      </span>
    );
  }
  if (hideWhenNeutral) return null;
  return (
    <span className="badge bg-slate-100 text-slate-600 ring-1 ring-slate-200">
      No scam signals
    </span>
  );
}
