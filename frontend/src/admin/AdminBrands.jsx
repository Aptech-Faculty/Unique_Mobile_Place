import { useEffect, useState } from 'react';
import { ImagePlus, Pencil, Plus, Trash2 } from 'lucide-react';
import AdminPageHeader from '../components/admin/AdminPageHeader';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import { SkeletonBlock } from '../components/common/Loaders';
import { useToast } from '../context/ToastContext';
import { adminService } from '../services/adminService';
import { resolveImage } from '../utils/images';

const EMPTY = { name: '', description: '', logo: '', isActive: true };

export default function AdminBrands() {
  const toast = useToast();
  const [brands, setBrands] = useState([]);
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
      .brands()
      .then(({ data }) => setBrands(data.data.brands))
      .catch((err) => toast.error(err.friendlyMessage || 'Could not load brands'))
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

  const openEdit = (brand) => {
    setEditing(brand._id);
    setForm({ name: brand.name, description: brand.description || '', logo: brand.logo || '', isActive: brand.isActive });
    setModalOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Brand name is required');
    setSaving(true);
    try {
      if (editing) await adminService.updateBrand(editing, form);
      else await adminService.createBrand(form);
      toast.success(editing ? 'Brand updated' : 'Brand created');
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not save the brand');
    } finally {
      setSaving(false);
    }
  };

  const uploadLogo = async (file) => {
    if (!file) return;
    try {
      const { data } = await adminService.uploadImage(file);
      setForm((f) => ({ ...f, logo: data.data.url }));
      toast.success('Logo uploaded');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Upload failed');
    }
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await adminService.deleteBrand(deleteTarget._id);
      toast.success('Brand deleted');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not delete the brand');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <AdminPageHeader title="Brands" description="Brands shown in the store and linked to products.">
        <button type="button" onClick={openAdd} className="btn-primary px-4 py-2 text-xs"><Plus className="h-4 w-4" /> Add brand</button>
      </AdminPageHeader>

      <div className="rounded-card border border-line bg-white p-4">
        {loading ? (
          <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <SkeletonBlock key={i} className="h-12" />)}</div>
        ) : brands.length === 0 ? (
          <EmptyState title="No brands yet" description="Add your first brand to start building the catalogue." actionLabel="Add brand" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-3 py-2.5 font-medium">Brand</th>
                  <th className="px-3 py-2.5 font-medium">Slug</th>
                  <th className="px-3 py-2.5 font-medium">Products</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                  <th className="px-3 py-2.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {brands.map((brand) => (
                  <tr key={brand._id} className="hover:bg-surface/50">
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2.5">
                        {brand.logo ? (
                          <img src={resolveImage(brand.logo)} alt="" className="h-8 w-8 rounded-lg border border-line object-contain" />
                        ) : (
                          <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary-light text-xs font-bold text-primary-dark">{brand.name.slice(0, 1)}</span>
                        )}
                        <span className="font-medium">{brand.name}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-xs text-muted">{brand.slug}</td>
                    <td className="px-3 py-3 text-xs">{brand.productCount}</td>
                    <td className="px-3 py-3"><span className={`chip ${brand.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{brand.isActive ? 'Active' : 'Inactive'}</span></td>
                    <td className="px-3 py-3">
                      <div className="flex justify-end gap-1">
                        <button type="button" onClick={() => openEdit(brand)} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-surface hover:text-ink" aria-label={`Edit ${brand.name}`}><Pencil className="h-4 w-4" /></button>
                        <button type="button" onClick={() => setDeleteTarget(brand)} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-red-50 hover:text-danger" aria-label={`Delete ${brand.name}`}><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit brand' : 'Add brand'} size="sm">
        <form onSubmit={save} className="space-y-4">
          <div>
            <label htmlFor="brand-name" className="label">Brand name *</label>
            <input id="brand-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" placeholder="e.g. Samsung" />
          </div>
          <div>
            <label htmlFor="brand-desc" className="label">Description</label>
            <textarea id="brand-desc" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} className="input resize-none" />
          </div>
          <div>
            <span className="label">Logo</span>
            <div className="flex items-center gap-3">
              {form.logo ? (
                <img src={resolveImage(form.logo)} alt="" className="h-12 w-12 rounded-lg border border-line object-contain" />
              ) : (
                <span className="grid h-12 w-12 place-items-center rounded-lg bg-surface text-muted"><ImagePlus className="h-5 w-5" /></span>
              )}
              <label className="cursor-pointer rounded-lg border border-line px-3 py-2 text-xs font-semibold hover:border-ink">
                Upload logo
                <input type="file" accept="image/*" className="hidden" onChange={(e) => uploadLogo(e.target.files?.[0])} />
              </label>
              {form.logo && <button type="button" onClick={() => setForm({ ...form, logo: '' })} className="text-xs font-medium text-danger hover:underline">Remove</button>}
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="h-4 w-4 accent-[#15D8B3]" /> Active
          </label>
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" className="btn-outline px-4 py-2" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary px-4 py-2">{saving ? 'Saving…' : 'Save brand'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={remove}
        loading={deleting}
        title="Delete this brand?"
        message={`"${deleteTarget?.name}" can only be deleted when no products use it.`}
        confirmLabel="Delete brand"
      />
    </div>
  );
}
