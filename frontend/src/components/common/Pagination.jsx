import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page = 1, pages = 1, onChange }) {
  if (pages <= 1) return null;
  const numbers = [];
  const start = Math.max(1, Math.min(page - 2, pages - 4));
  const end = Math.min(pages, start + 4);
  for (let i = start; i <= end; i += 1) numbers.push(i);

  return (
    <nav className="mt-10 flex items-center justify-center gap-1.5" aria-label="Pagination">
      <button
        type="button"
        className="grid h-9 w-9 place-items-center rounded-full border border-line text-ink transition-colors hover:border-ink disabled:opacity-40"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      {start > 1 && (
        <>
          <button type="button" className="h-9 w-9 rounded-full text-sm hover:bg-surface" onClick={() => onChange(1)}>
            1
          </button>
          {start > 2 && <span className="px-1 text-muted">…</span>}
        </>
      )}
      {numbers.map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          aria-current={n === page ? 'page' : undefined}
          className={`h-9 w-9 rounded-full text-sm font-medium transition-colors ${
            n === page ? 'bg-ink text-white' : 'text-ink hover:bg-surface'
          }`}
        >
          {n}
        </button>
      ))}
      {end < pages && (
        <>
          {end < pages - 1 && <span className="px-1 text-muted">…</span>}
          <button type="button" className="h-9 w-9 rounded-full text-sm hover:bg-surface" onClick={() => onChange(pages)}>
            {pages}
          </button>
        </>
      )}
      <button
        type="button"
        className="grid h-9 w-9 place-items-center rounded-full border border-line text-ink transition-colors hover:border-ink disabled:opacity-40"
        onClick={() => onChange(page + 1)}
        disabled={page >= pages}
        aria-label="Next page"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
