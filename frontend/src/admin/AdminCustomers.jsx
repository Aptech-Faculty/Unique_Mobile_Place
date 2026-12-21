import { useEffect, useState } from 'react';
import { Search, UserRound } from 'lucide-react';
import AdminPageHeader from '../components/admin/AdminPageHeader';
import Modal from '../components/common/Modal';
import Pagination from '../components/common/Pagination';
import StatusBadge from '../components/common/StatusBadge';
import EmptyState from '../components/common/EmptyState';
import { SkeletonBlock } from '../components/common/Loaders';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from '../context/ToastContext';
import { useSettings } from '../context/SettingsContext';
import { adminService } from '../services/adminService';
import { formatDate, formatPrice, initials } from '../utils/format';

export default function AdminCustomers() {
  const toast = useToast();
  const { settings } = useSettings();
  const [customers, setCustomers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const debounced = useDebounce(search, 350);

  const load = () => {
    setLoading(true);
    adminService
      .customers({ page, limit: 10, search: debounced || undefined })
      .then(({ data }) => {
        setCustomers(data.data.customers);
        setPagination(data.data.pagination);
      })
      .catch((err) => toast.error(err.friendlyMessage || 'Could not load customers'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, debounced]);

  const openCustomer = async (customer) => {
    setSelected(customer);
    setDetail(null);
    setDetailLoading(true);
    try {
      const { data } = await adminService.customer(customer._id);
      setDetail(data.data);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not load the customer');
    } finally {
      setDetailLoading(false);
    }
  };

  const toggleActive = async (customer) => {
    try {
      const { data } = await adminService.setCustomerActive(customer._id, !customer.isActive);
      toast.success(data.message);
      setCustomers((list) => list.map((c) => (c._id === customer._id ? { ...c, isActive: !c.isActive } : c)));
      if (detail) setDetail((d) => ({ ...d, customer: { ...d.customer, isActive: !customer.isActive } }));
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not update the customer');
    }
  };

  return (
    <div>
      <AdminPageHeader title="Customers" description={`${pagination.total} registered customer${pagination.total === 1 ? '' : 's'}.`} />

      <div className="rounded-card border border-line bg-white">
        <div className="border-b border-line p-4">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search by name, email or phone…"
              aria-label="Search customers"
              className="input py-2.5 pl-10"
            />
          </div>
        </div>

        {loading ? (
          <div className="space-y-3 p-4">{Array.from({ length: 5 }).map((_, i) => <SkeletonBlock key={i} className="h-12" />)}</div>
        ) : customers.length === 0 ? (
          <div className="p-6"><EmptyState title="No customers found" description="Customers appear here after they register." /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Contact</th>
                  <th className="px-4 py-3 font-medium">Orders</th>
                  <th className="px-4 py-3 font-medium">Spent</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Joined</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {customers.map((c) => (
                  <tr key={c._id} className="hover:bg-surface/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="grid h-8 w-8 place-items-center rounded-full bg-primary-light text-[11px] font-bold text-primary-dark">{initials(c.fullName)}</span>
                        <span className="font-medium">{c.fullName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p>{c.email}</p>
                      <p className="text-muted">{c.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">{c.orderCount}</td>
                    <td className="px-4 py-3 text-xs font-semibold">{formatPrice(c.totalSpent, settings.currency)}</td>
                    <td className="px-4 py-3"><span className={`chip ${c.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{c.isActive ? 'Active' : 'Disabled'}</span></td>
                    <td className="px-4 py-3 text-xs text-muted">{formatDate(c.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <button type="button" onClick={() => openCustomer(c)} className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold hover:border-ink">View</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="border-t border-line p-3"><Pagination page={pagination.page} pages={pagination.pages} onChange={setPage} /></div>
      </div>

      <Modal open={Boolean(selected)} onClose={() => { setSelected(null); setDetail(null); }} title="Customer details" size="lg">
        {detailLoading || !detail ? (
          <div className="space-y-3"><SkeletonBlock className="h-20" /><SkeletonBlock className="h-32" /></div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-primary-light font-bold text-primary-dark">{initials(detail.customer.fullName)}</span>
                <div>
                  <p className="font-semibold">{detail.customer.fullName}</p>
                  <p className="text-xs text-muted">{detail.customer.email} · {detail.customer.phone}</p>
                  <p className="text-[11px] text-muted">Joined {formatDate(detail.customer.createdAt)}</p>
                </div>
              </div>
              <button type="button" onClick={() => toggleActive(detail.customer)} className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${detail.customer.isActive ? 'border border-red-200 text-danger hover:bg-red-50' : 'bg-primary text-ink hover:bg-primary-dark'}`}>
                {detail.customer.isActive ? 'Deactivate account' : 'Activate account'}
              </button>
            </div>

            {detail.customer.addresses?.length > 0 && (
              <div className="rounded-xl border border-line p-3 text-xs">
                <p className="font-semibold">Saved addresses</p>
                <ul className="mt-1 space-y-1 text-muted">
                  {detail.customer.addresses.map((a) => <li key={a._id}>{a.label}: {a.address}, {a.city}</li>)}
                </ul>
              </div>
            )}

            <div>
              <p className="mb-2 text-sm font-semibold">Orders ({detail.orders.length})</p>
              {detail.orders.length === 0 ? (
                <p className="rounded-xl border border-dashed border-line p-4 text-xs text-muted">No orders yet.</p>
              ) : (
                <ul className="max-h-64 divide-y divide-line overflow-y-auto rounded-xl border border-line">
                  {detail.orders.map((o) => (
                    <li key={o._id} className="flex items-center justify-between gap-2 px-3 py-2.5 text-xs">
                      <div>
                        <p className="font-medium">{o.orderNumber}</p>
                        <p className="text-muted">{formatDate(o.createdAt)}</p>
                      </div>
                      <StatusBadge status={o.orderStatus} />
                      <span className="font-semibold">{formatPrice(o.totalAmount, settings.currency)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
