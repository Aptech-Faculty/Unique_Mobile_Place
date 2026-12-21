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

const EMPTY = { name: '', description: '', image: '', isActive: true };

export default function AdminCategories() {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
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
      .categories()
      .then(({ data }) => setCategories(data.data.categories))
      .catch((err) => toast.error(err.friendlyMessage || 'Could not load categories'))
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

  const openEdit = (category) => {
    setEditing(category._id);
    setForm({ name: category.name, description: category.description || '', image: category.image || '', isActive: category.isActive });
    setModalOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Category name is required');
    setSaving(true);
    try {
      if (editing) await adminService.updateCategory(editing, form);
      else await adminService.createCategory(form);
      toast.success(editing ? 'Category updated' : 'Category created');
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not save the category');
    } finally {
      setSaving(false);
    }
  };

  const uploadImage = async (file) => {
    if (!file) return;
    try {
      const { data } = await adminService.uploadImage(file);
      setForm((f) => ({ ...f, image: data.data.url }));
      toast.success('Image uploaded');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Upload failed');
    }
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await adminService.deleteCategory(deleteTarget._id);
      toast.success('Category deleted');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not delete the category');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <AdminPageHeader title="Categories" description="Organise products into shoppable categories.">
        <button type="button" onClick={openAdd} className="btn-primary px-4 py-2 text-xs"><Plus className="h-4 w-4" /> Add category</button>
      </AdminPageHeader>

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 4 }).map((_, i) => <SkeletonBlock key={i} className="h-28" />)}</div>
      ) : categories.length === 0 ? (
        <EmptyState title="No categories yet" description="Create categories so customers can browse your catalogue." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <div key={category._id} className="rounded-card border border-line bg-white p-4">
              <div className="flex items-start gap-3">
                {category.image ? (
                  <img src={resolveImage(category.image)} alt="" className="h-14 w-14 shrink-0 rounded-xl border border-line bg-surface object-contain p-1" />
                ) : (
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-primary-light text-lg font-bold text-primary-dark">{category.name.slice(0, 1)}</span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold">{category.name}</p>
                    <span className={`chip shrink-0 ${category.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{category.isActive ? 'Active' : 'Inactive'}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted">{category.productCount} product{category.productCount === 1 ? '' : 's'}</p>
                  {category.description && <p className="mt-1 line-clamp-2 text-xs text-muted">{category.description}</p>}
                </div>
              </div>
              <div className="mt-3 flex justify-end gap-1 border-t border-line pt-3">
                <button type="button" onClick={() => openEdit(category)} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-surface"><Pencil className="h-3.5 w-3.5" /> Edit</button>
                <button type="button" onClick={() => setDeleteTarget(category)} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-danger hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" /> Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit category' : 'Add category'} size="sm">
        <form onSubmit={save} className="space-y-4">
          <div>
            <label htmlFor="cat-name" className="label">Category name *</label>
            <input id="cat-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" placeholder="e.g. Smartphones" />
          </div>
          <div>
            <label htmlFor="cat-desc" className="label">Description</label>
            <textarea id="cat-desc" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} className="input resize-none" />
          </div>
          <div>
            <span className="label">Image</span>
            <div className="flex items-center gap-3">
              {form.image ? (
                <img src={resolveImage(form.image)} alt="" className="h-12 w-12 rounded-lg border border-line bg-surface object-contain p-1" />
              ) : (
                <span className="grid h-12 w-12 place-items-center rounded-lg bg-surface text-muted"><ImagePlus className="h-5 w-5" /></span>
              )}
              <label className="cursor-pointer rounded-lg border border-line px-3 py-2 text-xs font-semibold hover:border-ink">
                Upload image
                <input type="file" accept="image/*" className="hidden" onChange={(e) => uploadImage(e.target.files?.[0])} />
              </label>
              {form.image && <button type="button" onClick={() => setForm({ ...form, image: '' })} className="text-xs font-medium text-danger hover:underline">Remove</button>}
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="h-4 w-4 accent-[#15D8B3]" /> Active
          </label>
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" className="btn-outline px-4 py-2" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary px-4 py-2">{saving ? 'Saving…' : 'Save category'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={remove}
        loading={deleting}
        title="Delete this category?"
        message={`"${deleteTarget?.name}" can only be deleted when no products use it.`}
        confirmLabel="Delete category"
      />
    </div>
  );
}
