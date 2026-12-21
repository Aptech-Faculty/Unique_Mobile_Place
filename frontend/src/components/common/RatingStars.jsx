import { Star } from 'lucide-react';

export default function RatingStars({ value = 0, count, size = 'h-4 w-4', showValue = false }) {
  const rounded = Math.round(Number(value) || 0);
  return (
    <span className="inline-flex items-center gap-1" aria-label={`Rated ${value || 0} out of 5`}>
      <span className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            className={`${size} ${n <= rounded ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200'}`}
          />
        ))}
      </span>
      {showValue && <span className="text-xs font-medium text-muted">{Number(value || 0).toFixed(1)}</span>}
      {typeof count === 'number' && count > 0 && <span className="text-xs text-muted">({count})</span>}
    </span>
  );
}
