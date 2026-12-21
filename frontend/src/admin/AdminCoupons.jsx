import { useEffect, useState } from 'react';
import { BadgePercent, Pencil, Plus, Trash2 } from 'lucide-react';
import AdminPageHeader from '../components/admin/AdminPageHeader';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import { SkeletonBlock } from '../components/common/Loaders';
import { useToast } from '../context/ToastContext';
import { useSettings } from '../context/SettingsContext';
import { adminService } from '../services/adminService';
import { formatDate, formatPrice } from '../utils/format';

const EMPTY = {
  code: '', description: '', discountType: 'percentage', discountValue: 10, minOrderAmount: 0,
  maxDiscount: '', expiresAt: '', usageLimit: '', isActive: true,
};

export default function AdminCoupons() {
  const toast = useToast();
  const { settings } = useSettings();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    adminService
      .coupons()
      .then(({ data }) => setCoupons(data.data.coupons))
      .catch((err) => toast.error(err.friendlyMessage || 'Could not load coupons'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY);
    setModalOpen(true);
  };

  const openEdit = (coupon) => {
    setEditing(coupon._id);
    setForm({
      code: coupon.code,
      description: coupon.description || '',
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      minOrderAmount: coupon.minOrderAmount ?? 0,
      maxDiscount: coupon.maxDiscount ?? '',
      expiresAt: coupon.expiresAt ? coupon.expiresAt.slice(0, 10) : '',
      usageLimit: coupon.usageLimit ?? '',
      isActive: coupon.isActive,
    });
    setModalOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    if (!form.code.trim()) return toast.error('Coupon code is required');
    if (Number(form.discountValue) <= 0) return toast.error('Discount value must be greater than 0');
    setSaving(true);
    try {
      const payload = {
        ...form,
        code: form.code.toUpperCase(),
        discountValue: Number(form.discountValue),
        minOrderAmount: Number(form.minOrderAmount) || 0,
        maxDiscount: form.maxDiscount === '' ? null : Number(form.maxDiscount),
        usageLimit: form.usageLimit === '' ? null : Number(form.usageLimit),
        expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : null,
      };
      if (editing) await adminService.updateCoupon(editing, payload);
      else await adminService.createCoupon(payload);
      toast.success(editing ? 'Coupon updated' : 'Coupon created');
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not save the coupon');
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await adminService.deleteCoupon(deleteTarget._id);
      toast.success('Coupon deleted');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not delete the coupon');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <AdminPageHeader title="Coupons" description="Create discount codes validated by the server at checkout.">
        <button type="button" onClick={openAdd} className="btn-primary px-4 py-2 text-xs"><Plus className="h-4 w-4" /> New coupon</button>
      </AdminPageHeader>

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <SkeletonBlock key={i} className="h-16" />)}</div>
      ) : coupons.length === 0 ? (
        <EmptyState icon={BadgePercent} title="No coupons yet" description="Create a coupon to run a promotion." />
      ) : (
        <div className="overflow-hidden rounded-card border border-line bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Code</th>
                  <th className="px-4 py-3 font-medium">Discount</th>
                  <th className="px-4 py-3 font-medium">Conditions</th>
                  <th className="px-4 py-3 font-medium">Expiry</th>
                  <th className="px-4 py-3 font-medium">Usage</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {coupons.map((coupon) => (
                  <tr key={coupon._id} className="hover:bg-surface/50">
                    <td className="px-4 py-3">
                      <p className="font-mono text-sm font-semibold">{coupon.code}</p>
                      {coupon.description && <p className="text-xs text-muted">{coupon.description}</p>}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {coupon.discountType === 'percentage' ? `${coupon.discountValue}%` : formatPrice(coupon.discountValue, settings.currency)}
                      {coupon.maxDiscount ? <p className="text-xs text-muted">max {formatPrice(coupon.maxDiscount, settings.currency)}</p> : null}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted">
                      Min order {formatPrice(coupon.minOrderAmount, settings.currency)}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted">{coupon.expiresAt ? formatDate(coupon.expiresAt) : 'No expiry'}</td>
                    <td className="px-4 py-3 text-xs">{coupon.usedCount}{coupon.usageLimit ? ` / ${coupon.usageLimit}` : ''}</td>
                    <td className="px-4 py-3">
                      <span className={`chip ${coupon.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{coupon.isActive ? 'Active' : 'Inactive'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button type="button" onClick={() => openEdit(coupon)} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-surface hover:text-ink" aria-label={`Edit ${coupon.code}`}><Pencil className="h-4 w-4" /></button>
                        <button type="button" onClick={() => setDeleteTarget(coupon)} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-red-50 hover:text-danger" aria-label={`Delete ${coupon.code}`}><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit coupon' : 'New coupon'} size="md">
        <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="c-code" className="label">Coupon code *</label>
            <input id="c-code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="input font-mono uppercase" placeholder="WELCOME10" />
          </div>
          <div>
            <label htmlFor="c-type" className="label">Discount type</label>
            <select id="c-type" value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })} className="input">
              <option value="percentage">Percentage</option>
              <option value="fixed">Fixed amount</option>
            </select>
          </div>
          <div>
            <label htmlFor="c-value" className="label">Discount value *</label>
            <input id="c-value" type="number" min="0" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} className="input" />
          </div>
          <div>
            <label htmlFor="c-max" className="label">Maximum discount</label>
            <input id="c-max" type="number" min="0" value={form.maxDiscount} onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })} className="input" placeholder="Optional" />
          </div>
          <div>
            <label htmlFor="c-min" className="label">Minimum order amount</label>
            <input id="c-min" type="number" min="0" value={form.minOrderAmount} onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })} className="input" />
          </div>
          <div>
            <label htmlFor="c-usage" className="label">Usage limit</label>
            <input id="c-usage" type="number" min="1" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} className="input" placeholder="Unlimited" />
          </div>
          <div>
            <label htmlFor="c-expiry" className="label">Expiry date</label>
            <input id="c-expiry" type="date" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} className="input" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="c-desc" className="label">Description</label>
            <input id="c-desc" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input" placeholder="e.g. 10% off your first order" />
          </div>
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="h-4 w-4 accent-[#15D8B3]" /> Active
          </label>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button type="button" className="btn-outline px-4 py-2" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary px-4 py-2">{saving ? 'Saving…' : 'Save coupon'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={remove}
        loading={deleting}
        title="Delete this coupon?"
        message={`"${deleteTarget?.code}" will stop working immediately for customers.`}
        confirmLabel="Delete coupon"
      />
    </div>
  );
}
