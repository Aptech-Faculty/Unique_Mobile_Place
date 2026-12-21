import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import Breadcrumbs from '../components/common/Breadcrumbs';
import Pagination from '../components/common/Pagination';
import ProductGrid from '../components/store/ProductGrid';
import FilterSidebar, { MobileFilterDrawer } from '../components/store/FilterSidebar';
import { brandService, productService } from '../services/catalogService';
import { useSettings } from '../context/SettingsContext';
import { SORT_OPTIONS } from '../utils/constants';
import { useToast } from '../context/ToastContext';

const FILTER_KEYS = ['brand', 'category', 'minPrice', 'maxPrice', 'availability', 'discount'];

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories } = useSettings();
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const values = useMemo(() => Object.fromEntries(searchParams.entries()), [searchParams]);
  const activeFilters = FILTER_KEYS.filter((k) => values[k]);

  useEffect(() => {
    brandService.list().then(({ data }) => setBrands(data.data.brands)).catch(() => {});
  }, []);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    const params = { ...values, limit: values.limit || 12 };
    productService
      .list(params)
      .then(({ data }) => {
        if (ignore) return;
        setProducts(data.data.products);
        setPagination(data.data.pagination);
      })
      .catch((err) => {
        if (!ignore) toast.error(err.friendlyMessage || 'Could not load products');
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const setParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value) next.delete(key);
    else next.set(key, value);
    next.delete('page');
    setSearchParams(next);
  };

  const clearFilters = () => {
    const next = new URLSearchParams();
    if (values.search) next.set('search', values.search);
    if (values.sort) next.set('sort', values.sort);
    setSearchParams(next);
  };

  const setPage = (page) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(page));
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeCategory = categories.find((c) => c.slug === values.category);
  const title = activeCategory ? activeCategory.name : values.search ? `Results for “${values.search}”` : 'Shop all products';

  const chips = [
    values.category && { key: 'category', label: activeCategory?.name || values.category },
    values.brand && { key: 'brand', label: brands.find((b) => b.slug === values.brand)?.name || values.brand },
    values.minPrice && { key: 'minPrice', label: `Min Rs ${Number(values.minPrice).toLocaleString()}` },
    values.maxPrice && { key: 'maxPrice', label: `Max Rs ${Number(values.maxPrice).toLocaleString()}` },
    values.availability && { key: 'availability', label: values.availability === 'in_stock' ? 'In stock' : 'Out of stock' },
    values.discount && { key: 'discount', label: 'On sale' },
    values.search && { key: 'search', label: `“${values.search}”` },
  ].filter(Boolean);

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: 'Shop', to: activeCategory ? '/shop' : undefined }, ...(activeCategory ? [{ label: activeCategory.name }] : [])]} />

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
          <p className="mt-1 text-sm text-muted">
            {loading ? 'Loading products…' : `${pagination.total} product${pagination.total === 1 ? '' : 's'} found`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2.5 text-sm font-medium lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters {activeFilters.length > 0 && `(${activeFilters.length})`}
          </button>
          <label className="sr-only" htmlFor="sort">Sort products</label>
          <select
            id="sort"
            value={values.sort || 'featured'}
            onChange={(e) => setParam('sort', e.target.value === 'featured' ? '' : e.target.value)}
            className="rounded-full border border-line bg-white px-4 py-2.5 text-sm font-medium focus:border-primary focus:outline-none"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      {chips.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => setParam(chip.key, '')}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary-light px-3 py-1.5 text-xs font-medium text-ink hover:bg-primary/30"
            >
              {chip.label} <X className="h-3 w-3" />
            </button>
          ))}
          <button type="button" onClick={clearFilters} className="text-xs font-medium text-muted underline-offset-2 hover:text-danger hover:underline">
            Clear all
          </button>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-card border border-line bg-white p-4">
            <FilterSidebar brands={brands} categories={categories} values={values} onChange={setParam} onClear={clearFilters} />
          </div>
        </aside>

        <div className="min-w-0">
          <ProductGrid products={products} loading={loading} skeletonCount={8} />
          <Pagination page={pagination.page} pages={pagination.pages} onChange={setPage} />
        </div>
      </div>

      <MobileFilterDrawer open={filtersOpen} onClose={() => setFiltersOpen(false)}>
        <FilterSidebar brands={brands} categories={categories} values={values} onChange={setParam} onClear={clearFilters} />
      </MobileFilterDrawer>
    </div>
  );
}
