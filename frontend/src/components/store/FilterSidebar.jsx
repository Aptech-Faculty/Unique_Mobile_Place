import { useState } from 'react';
import { ChevronDown, SlidersHorizontal, X } from 'lucide-react';

function Section({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-line py-4 last:border-0">
      <button type="button" onClick={() => setOpen((v) => !v)} className="flex w-full items-center justify-between text-sm font-semibold">
        {title}
        <ChevronDown className={`h-4 w-4 text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  );
}

function Radio({ checked, onChange, label, count }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 py-1 text-sm text-ink/80 hover:text-ink">
      <input type="radio" checked={checked} onChange={onChange} className="h-4 w-4 accent-[#15D8B3]" />
      <span className="flex-1">{label}</span>
      {count !== undefined && <span className="text-xs text-muted">{count}</span>}
    </label>
  );
}

export default function FilterSidebar({ brands = [], categories = [], values, onChange, onClear }) {
  const [minPrice, setMinPrice] = useState(values.minPrice || '');
  const [maxPrice, setMaxPrice] = useState(values.maxPrice || '');
  const activeCount = ['brand', 'category', 'minPrice', 'maxPrice', 'availability', 'discount'].filter((k) => values[k]).length;

  const applyPrice = (e) => {
    e.preventDefault();
    onChange('minPrice', minPrice);
    onChange('maxPrice', maxPrice);
  };

  const content = (
    <div>
      <div className="flex items-center justify-between pb-2">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <SlidersHorizontal className="h-4 w-4" /> Filters
          {activeCount > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[11px] font-bold text-ink">{activeCount}</span>}
        </p>
        {activeCount > 0 && (
          <button type="button" onClick={onClear} className="text-xs font-medium text-muted hover:text-danger">
            Clear all
          </button>
        )}
      </div>

      <Section title="Category">
        <Radio checked={!values.category} onChange={() => onChange('category', '')} label="All categories" />
        {categories.map((c) => (
          <Radio key={c._id} checked={values.category === c.slug} onChange={() => onChange('category', c.slug)} label={c.name} count={c.productCount} />
        ))}
      </Section>

      <Section title="Brand">
        <Radio checked={!values.brand} onChange={() => onChange('brand', '')} label="All brands" />
        {brands.map((b) => (
          <Radio key={b._id} checked={values.brand === b.slug} onChange={() => onChange('brand', b.slug)} label={b.name} count={b.productCount} />
        ))}
      </Section>

      <Section title="Price range">
        <form onSubmit={applyPrice} className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="input px-3 py-2 text-xs"
            aria-label="Minimum price"
          />
          <span className="text-muted">–</span>
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="input px-3 py-2 text-xs"
            aria-label="Maximum price"
          />
          <button type="submit" className="rounded-lg bg-ink px-3 py-2 text-xs font-semibold text-white hover:bg-black">
            Go
          </button>
        </form>
      </Section>

      <Section title="Availability">
        <Radio checked={!values.availability} onChange={() => onChange('availability', '')} label="All products" />
        <Radio checked={values.availability === 'in_stock'} onChange={() => onChange('availability', 'in_stock')} label="In stock" />
        <Radio checked={values.availability === 'out_of_stock'} onChange={() => onChange('availability', 'out_of_stock')} label="Out of stock" />
      </Section>

      <Section title="Offers">
        <label className="flex cursor-pointer items-center gap-2.5 py-1 text-sm text-ink/80">
          <input type="checkbox" checked={values.discount === 'true'} onChange={(e) => onChange('discount', e.target.checked ? 'true' : '')} className="h-4 w-4 accent-[#15D8B3]" />
          On sale only
        </label>
      </Section>
    </div>
  );

  return content;
}

export function MobileFilterDrawer({ open, onClose, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] lg:hidden">
      <button type="button" aria-label="Close filters" className="absolute inset-0 bg-ink/40" onClick={onClose} />
      <aside className="absolute bottom-0 left-0 right-0 max-h-[85vh] overflow-y-auto rounded-t-2xl bg-white p-4">
        <div className="mb-2 flex justify-end">
          <button type="button" onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full bg-surface" aria-label="Close filters">
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
        <button type="button" onClick={onClose} className="btn-primary mt-4 w-full">
          Show results
        </button>
      </aside>
    </div>
  );
}
