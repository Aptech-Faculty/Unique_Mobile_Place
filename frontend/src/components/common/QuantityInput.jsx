import { Minus, Plus } from 'lucide-react';

export default function QuantityInput({ value = 1, onChange, max = 99, min = 1, disabled = false, size = 'md' }) {
  const clamp = (n) => Math.min(Math.max(n, min), Math.max(min, max));
  const h = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';
  return (
    <div className="inline-flex items-center rounded-full border border-line bg-white">
      <button
        type="button"
        className={`grid ${h} place-items-center rounded-full text-ink hover:bg-surface disabled:opacity-40`}
        onClick={() => onChange(clamp(value - 1))}
        disabled={disabled || value <= min}
        aria-label="Decrease quantity"
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="min-w-8 text-center text-sm font-semibold" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className={`grid ${h} place-items-center rounded-full text-ink hover:bg-surface disabled:opacity-40`}
        onClick={() => onChange(clamp(value + 1))}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
