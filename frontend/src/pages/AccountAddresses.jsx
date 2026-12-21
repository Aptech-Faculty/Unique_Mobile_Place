import { useState } from 'react';
import { MapPin, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authService } from '../services/authService';

const EMPTY = { label: 'Home', fullName: '', phone: '', address: '', city: '', postalCode: '', isDefault: false };

export default function AccountAddresses() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const addresses = user?.addresses || [];

  const openAdd = () => {
    setEditing(null);
    setForm({ ...EMPTY, fullName: user?.fullName || '', phone: user?.phone || '' });
    setModalOpen(true);
  };

  const openEdit = (addr) => {
    setEditing(addr._id);
    setForm({
      label: addr.label || 'Home', fullName: addr.fullName, phone: addr.phone,
      address: addr.address, city: addr.city, postalCode: addr.postalCode || '', isDefault: addr.isDefault,
    });
    setModalOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.phone.trim() || !form.address.trim() || !form.city.trim()) {
      return toast.error('Please fill name, phone, address and city');
    }
    setSaving(true);
    try {
      const { data } = editing ? await authService.updateAddress(editing, form) : await authService.addAddress(form);
      updateUser({ ...user, addresses: data.data.addresses });
      toast.success(editing ? 'Address updated' : 'Address added');
      setModalOpen(false);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not save the address');
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    try {
      const { data } = await authService.deleteAddress(deleteTarget);
      updateUser({ ...user, addresses: data.data.addresses });
      toast.success('Address removed');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not remove the address');
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold">Saved addresses</h2>
          <p className="mt-1 text-sm text-muted">Used to speed up checkout.</p>
        </div>
        <button type="button" onClick={openAdd} className="btn-primary px-4 py-2 text-xs"><Plus className="h-4 w-4" /> Add address</button>
      </div>

      {addresses.length === 0 ? (
        <EmptyState icon={MapPin} title="No saved addresses" description="Add an address to check out faster next time." actionLabel="Add your first address" action={undefined} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {addresses.map((addr) => (
            <div key={addr._id} className="rounded-card border border-line bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="chip bg-primary-light text-primary-dark">{addr.label || 'Address'}</span>
                {addr.isDefault && <span className="chip bg-ink text-white"><Star className="h-3 w-3" /> Default</span>}
              </div>
              <p className="mt-3 text-sm font-semibold">{addr.fullName}</p>
              <p className="text-sm text-muted">{addr.address}, {addr.city} {addr.postalCode}</p>
              <p className="text-sm text-muted">{addr.phone}</p>
              <div className="mt-3 flex gap-2 border-t border-line pt-3">
                <button type="button" onClick={() => openEdit(addr)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink hover:text-primary-dark"><Pencil className="h-3.5 w-3.5" /> Edit</button>
                <button type="button" onClick={() => setDeleteTarget(addr._id)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-danger hover:underline"><Trash2 className="h-3.5 w-3.5" /> Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit address' : 'Add new address'} size="md">
        <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="addr-label" className="label">Label</label>
            <input id="addr-label" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} className="input" placeholder="Home, Office…" />
          </div>
          <div>
            <label htmlFor="addr-name" className="label">Full name *</label>
            <input id="addr-name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="input" />
          </div>
          <div>
            <label htmlFor="addr-phone" className="label">Phone *</label>
            <input id="addr-phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="addr-street" className="label">Address *</label>
            <input id="addr-street" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="input" />
          </div>
          <div>
            <label htmlFor="addr-city" className="label">City *</label>
            <input id="addr-city" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="input" />
          </div>
          <div>
            <label htmlFor="addr-postal" className="label">Postal code</label>
            <input id="addr-postal" value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} className="input" />
          </div>
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input type="checkbox" checked={form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} className="h-4 w-4 accent-[#15D8B3]" />
            Set as default address
          </label>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline px-4 py-2">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary px-4 py-2">{saving ? 'Saving…' : 'Save address'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={remove}
        title="Delete this address?"
        message="You can add it again later if needed."
        confirmLabel="Delete address"
      />
    </div>
  );
}
