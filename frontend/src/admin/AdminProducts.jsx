import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import AdminPageHeader from '../components/admin/AdminPageHeader';
import Pagination from '../components/common/Pagination';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import { SkeletonBlock } from '../components/common/Loaders';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from '../context/ToastContext';
import { useSettings } from '../context/SettingsContext';
import { adminService } from '../services/adminService';
import { formatPrice } from '../utils/format';
import { resolveImage } from '../utils/images';

export default function AdminProducts() {
  const toast = useToast();
  const { settings } = useSettings();
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ category: '', brand: '', isActive: '' });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const debouncedSearch = useDebounce(search, 350);

  useEffect(() => {
    Promise.all([adminService.brands(), adminService.categories()])
      .then(([b, c]) => {
        setBrands(b.data.data.brands);
        setCategories(c.data.data.categories);
      })
      .catch(() => {});
  }, []);

  const load = () => {
    setLoading(true);
    adminService
      .products({ page, limit: 10, search: debouncedSearch || undefined, ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)) })
      .then(({ data }) => {
        setProducts(data.data.products);
        setPagination(data.data.pagination);
      })
      .catch((err) => toast.error(err.friendlyMessage || 'Could not load products'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, debouncedSearch, filters]);

  const toggleActive = async (product) => {
    try {
      await adminService.updateProduct(product._id, { isActive: !product.isActive });
      setProducts((list) => list.map((p) => (p._id === product._id ? { ...p, isActive: !p.isActive } : p)));
      toast.success(product.isActive ? 'Product deactivated' : 'Product activated');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not update the product');
    }
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await adminService.deleteProduct(deleteTarget._id);
      toast.success('Product deleted');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not delete the product');
    } finally {
      setDeleting(false);
    }
  };

  const setFilter = (key, value) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  };

  return (
    <div>
      <AdminPageHeader title="Products" description={`${pagination.total} product${pagination.total === 1 ? '' : 's'} in the catalogue.`}>
        <Link to="/admin/products/new" className="btn-primary px-4 py-2 text-xs"><Plus className="h-4 w-4" /> Add product</Link>
      </AdminPageHeader>

      <div className="rounded-card border border-line bg-white">
        <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search products by name, brand, SKU…"
              aria-label="Search products"
              className="input py-2.5 pl-10"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select value={filters.category} onChange={(e) => setFilter('category', e.target.value)} className="rounded-lg border border-line px-3 py-2 text-xs" aria-label="Filter by category">
              <option value="">All categories</option>
              {categories.map((c) => <option key={c._id} value={c.slug}>{c.name}</option>)}
            </select>
            <select value={filters.brand} onChange={(e) => setFilter('brand', e.target.value)} className="rounded-lg border border-line px-3 py-2 text-xs" aria-label="Filter by brand">
              <option value="">All brands</option>
              {brands.map((b) => <option key={b._id} value={b.slug}>{b.name}</option>)}
            </select>
            <select value={filters.isActive} onChange={(e) => setFilter('isActive', e.target.value)} className="rounded-lg border border-line px-3 py-2 text-xs" aria-label="Filter by status">
              <option value="">All statuses</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="space-y-3 p-4">{Array.from({ length: 5 }).map((_, i) => <SkeletonBlock key={i} className="h-14" />)}</div>
        ) : products.length === 0 ? (
          <div className="p-6"><EmptyState title="No products found" description="Adjust the filters or add your first product." action="/admin/products/new" actionLabel="Add product" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Brand / Category</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Stock</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {products.map((p) => (
                  <tr key={p._id} className="hover:bg-surface/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="h-11 w-11 shrink-0 rounded-lg border border-line bg-surface p-1">
                          <img src={resolveImage(p.images?.[0])} alt="" className="h-full w-full object-contain" />
                        </span>
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 truncate font-medium">
                            {p.isFeatured && <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />}
                            <span className="truncate">{p.name}</span>
                          </p>
                          <p className="text-xs text-muted">{p.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-medium">{p.brand?.name || '—'}</p>
                      <p className="text-muted">{p.category?.name || '—'}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{formatPrice(p.finalPrice, settings.currency)}</p>
                      {p.discountPrice && <p className="text-xs text-muted line-through">{formatPrice(p.price, settings.currency)}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`chip ${p.stock === 0 ? 'bg-red-50 text-red-700' : p.stock <= 5 ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>
                        {p.stock} in stock
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`chip ${p.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{p.isActive ? 'Active' : 'Inactive'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <Link to={`/admin/products/${p._id}/edit`} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-surface hover:text-ink" aria-label={`Edit ${p.name}`}><Pencil className="h-4 w-4" /></Link>
                        <button type="button" onClick={() => toggleActive(p)} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-surface hover:text-ink" aria-label={p.isActive ? 'Deactivate' : 'Activate'}>
                          {p.isActive ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                        <button type="button" onClick={() => setDeleteTarget(p)} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-red-50 hover:text-danger" aria-label={`Delete ${p.name}`}><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-line p-3">
          <Pagination page={pagination.page} pages={pagination.pages} onChange={setPage} />
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={remove}
        loading={deleting}
        title="Delete this product?"
        message={`"${deleteTarget?.name}" will be removed from the store, carts and wishlists. Past orders keep their saved copy of the product details.`}
        confirmLabel="Delete product"
      />
    </div>
  );
}
