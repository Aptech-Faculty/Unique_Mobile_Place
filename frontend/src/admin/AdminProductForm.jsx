import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ImagePlus, Loader2, Plus, Save, Trash2, X } from 'lucide-react';
import AdminPageHeader from '../components/admin/AdminPageHeader';
import { PageLoader } from '../components/common/Loaders';
import { useToast } from '../context/ToastContext';
import { adminService } from '../services/adminService';
import { resolveImage } from '../utils/images';

const EMPTY = {
  name: '', brand: '', category: '', model: '', sku: '', description: '', images: [],
  price: '', discountPrice: '', stock: 0, lowStockThreshold: 5, isFeatured: false,
  isTrending: false, isActive: true, dataNote: '', specifications: [],
};

export default function AdminProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState(EMPTY);
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [imageUrl, setImageUrl] = useState('');

  useEffect(() => {
    Promise.all([adminService.brands(), adminService.categories()])
      .then(([b, c]) => {
        setBrands(b.data.data.brands);
        setCategories(c.data.data.categories);
      })
      .catch(() => toast.error('Could not load brands or categories'));
    if (isEdit) {
      adminService
        .product(id)
        .then(({ data }) => {
          const p = data.data.product;
          setForm({
            ...EMPTY, ...p,
            brand: p.brand?._id || p.brand || '',
            category: p.category?._id || p.category || '',
            discountPrice: p.discountPrice ?? '',
            specifications: p.specifications || [],
          });
        })
        .catch((err) => toast.error(err.friendlyMessage || 'Could not load the product'))
        .finally(() => setLoading(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const set = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [field]: value }));
  };

  const uploadFile = async (file) => {
    if (!file) return;
    setUploading(true);
    setUploadProgress(0);
    try {
      const { data } = await adminService.uploadImage(file, setUploadProgress);
      setForm((f) => ({ ...f, images: [...f.images, data.data.url] }));
      toast.success('Image uploaded');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Upload failed');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const addImageUrl = () => {
    const url = imageUrl.trim();
    if (!url) return;
    setForm((f) => ({ ...f, images: [...f.images, url] }));
    setImageUrl('');
  };

  const removeImage = (idx) => setForm((f) => ({ ...f, images: f.images.filter((_, i) => i !== idx) }));
  const makeMain = (idx) => setForm((f) => {
    const images = [...f.images];
    const [img] = images.splice(idx, 1);
    return { ...f, images: [img, ...images] };
  });

  const addSpec = () => setForm((f) => ({ ...f, specifications: [...f.specifications, { label: '', value: '' }] }));
  const updateSpec = (idx, key, value) => setForm((f) => ({
    ...f,
    specifications: f.specifications.map((s, i) => (i === idx ? { ...s, [key]: value } : s)),
  }));
  const removeSpec = (idx) => setForm((f) => ({ ...f, specifications: f.specifications.filter((_, i) => i !== idx) }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.brand || !form.category || !form.description.trim()) {
      return toast.error('Name, brand, category and description are required');
    }
    if (form.price === '' || Number(form.price) < 0) return toast.error('A valid price is required');
    if (form.discountPrice !== '' && Number(form.discountPrice) >= Number(form.price)) {
      return toast.error('Discount price must be lower than the regular price');
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        brand: form.brand,
        category: form.category,
        model: form.model,
        sku: form.sku || undefined,
        description: form.description,
        images: form.images,
        price: Number(form.price),
        discountPrice: form.discountPrice === '' ? null : Number(form.discountPrice),
        stock: Number(form.stock) || 0,
        lowStockThreshold: Number(form.lowStockThreshold) || 0,
        isFeatured: form.isFeatured,
        isTrending: form.isTrending,
        isActive: form.isActive,
        dataNote: form.dataNote,
        specifications: form.specifications.filter((s) => s.label.trim() && s.value.trim()),
      };
      if (isEdit) {
        await adminService.updateProduct(id, payload);
        toast.success('Product updated');
      } else {
        await adminService.createProduct(payload);
        toast.success('Product created');
      }
      navigate('/admin/products');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not save the product');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader label="Loading product…" />;

  return (
    <div>
      <AdminPageHeader title={isEdit ? 'Edit product' : 'New product'} description="Manage pricing, images, stock and specifications.">
        <Link to="/admin/products" className="btn-outline px-4 py-2 text-xs"><ArrowLeft className="h-4 w-4" /> Back to products</Link>
      </AdminPageHeader>

      <form onSubmit={submit} className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <section className="rounded-card border border-line bg-white p-5">
            <h2 className="text-sm font-semibold">Basic information</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="p-name" className="label">Product name *</label>
                <input id="p-name" value={form.name} onChange={set('name')} className="input" placeholder="e.g. Samsung Galaxy A07 Smartphone" />
              </div>
              <div>
                <label htmlFor="p-brand" className="label">Brand *</label>
                <select id="p-brand" value={form.brand} onChange={set('brand')} className="input">
                  <option value="">Select brand</option>
                  {brands.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="p-category" className="label">Category *</label>
                <select id="p-category" value={form.category} onChange={set('category')} className="input">
                  <option value="">Select category</option>
                  {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="p-model" className="label">Model</label>
                <input id="p-model" value={form.model} onChange={set('model')} className="input" placeholder="e.g. A07" />
              </div>
              <div>
                <label htmlFor="p-sku" className="label">SKU <span className="font-normal text-muted">(auto if empty)</span></label>
                <input id="p-sku" value={form.sku} onChange={set('sku')} className="input" placeholder="Auto-generated" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="p-desc" className="label">Description *</label>
                <textarea id="p-desc" value={form.description} onChange={set('description')} rows={4} className="input resize-none" placeholder="Describe the product using confirmed facts only." />
              </div>
            </div>
          </section>

          <section className="rounded-card border border-line bg-white p-5">
            <h2 className="text-sm font-semibold">Pricing &amp; stock</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="p-price" className="label">Price (PKR) *</label>
                <input id="p-price" type="number" min="0" step="1" value={form.price} onChange={set('price')} className="input" />
              </div>
              <div>
                <label htmlFor="p-discount" className="label">Discount price</label>
                <input id="p-discount" type="number" min="0" step="1" value={form.discountPrice} onChange={set('discountPrice')} className="input" placeholder="Optional" />
              </div>
              <div>
                <label htmlFor="p-stock" className="label">Stock *</label>
                <input id="p-stock" type="number" min="0" step="1" value={form.stock} onChange={set('stock')} className="input" />
              </div>
              <div>
                <label htmlFor="p-low" className="label">Low stock at</label>
                <input id="p-low" type="number" min="0" step="1" value={form.lowStockThreshold} onChange={set('lowStockThreshold')} className="input" />
              </div>
            </div>
            <div className="mt-4">
              <label htmlFor="p-note" className="label">Customer note <span className="font-normal text-muted">(shown on product page)</span></label>
              <input id="p-note" value={form.dataNote} onChange={set('dataNote')} className="input" placeholder="e.g. Price is provisional – please confirm with the store." />
            </div>
          </section>

          <section className="rounded-card border border-line bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Specifications</h2>
              <button type="button" onClick={addSpec} className="inline-flex items-center gap-1 text-xs font-semibold text-primary-dark hover:underline"><Plus className="h-3.5 w-3.5" /> Add row</button>
            </div>
            {form.specifications.length === 0 ? (
              <p className="mt-3 text-xs text-muted">No specifications yet. Add only confirmed details from the packaging or the store.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {form.specifications.map((spec, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input value={spec.label} onChange={(e) => updateSpec(idx, 'label', e.target.value)} className="input flex-1 py-2" placeholder="Label (e.g. Battery)" />
                    <input value={spec.value} onChange={(e) => updateSpec(idx, 'value', e.target.value)} className="input flex-1 py-2" placeholder="Value (e.g. 5000mAh)" />
                    <button type="button" onClick={() => removeSpec(idx)} className="grid h-9 w-9 shrink-0 place-items-center self-center rounded-full text-muted hover:bg-red-50 hover:text-danger" aria-label="Remove specification"><X className="h-4 w-4" /></button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="space-y-4">
          <section className="rounded-card border border-line bg-white p-5">
            <h2 className="text-sm font-semibold">Product images</h2>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {form.images.map((img, idx) => (
                <div key={`${img}-${idx}`} className="group relative aspect-square overflow-hidden rounded-lg border border-line bg-surface">
                  <img src={resolveImage(img)} alt="" className="h-full w-full object-contain p-1" />
                  <div className="absolute inset-x-0 bottom-0 flex justify-center gap-1 bg-ink/60 p-1 opacity-0 transition-opacity group-hover:opacity-100">
                    {idx > 0 && (
                      <button type="button" onClick={() => makeMain(idx)} className="rounded bg-white/90 px-1.5 py-0.5 text-[9px] font-semibold" title="Make main image">Main</button>
                    )}
                    <button type="button" onClick={() => removeImage(idx)} className="rounded bg-white/90 px-1.5 py-0.5 text-[9px] font-semibold text-danger" title="Remove image">Remove</button>
                  </div>
                  {idx === 0 && <span className="absolute left-1 top-1 rounded bg-primary px-1.5 py-0.5 text-[9px] font-bold">MAIN</span>}
                </div>
              ))}
              <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-line text-muted hover:border-primary hover:text-primary-dark">
                {uploading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span className="text-[10px]">{uploadProgress}%</span>
                  </>
                ) : (
                  <>
                    <ImagePlus className="h-5 w-5" />
                    <span className="text-[10px]">Upload</span>
                  </>
                )}
                <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" disabled={uploading} onChange={(e) => { uploadFile(e.target.files?.[0]); e.target.value = ''; }} />
              </label>
            </div>
            <div className="mt-3 flex gap-2">
              <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="input py-2 text-xs" placeholder="Or paste an image URL" aria-label="Image URL" />
              <button type="button" onClick={addImageUrl} className="shrink-0 rounded-lg border border-line px-3 text-xs font-semibold hover:border-ink">Add</button>
            </div>
            <p className="mt-2 text-[11px] text-muted">JPEG / PNG / WEBP / GIF up to 5 MB. The first image is the main image.</p>
          </section>

          <section className="rounded-card border border-line bg-white p-5">
            <h2 className="text-sm font-semibold">Visibility</h2>
            <div className="mt-3 space-y-2.5 text-sm">
              {[
                { key: 'isActive', label: 'Active (visible in store)' },
                { key: 'isFeatured', label: 'Featured on homepage' },
                { key: 'isTrending', label: 'Trending product' },
              ].map((item) => (
                <label key={item.key} className="flex items-center gap-2.5">
                  <input type="checkbox" checked={form[item.key]} onChange={set(item.key)} className="h-4 w-4 accent-[#15D8B3]" />
                  {item.label}
                </label>
              ))}
            </div>
          </section>

          <section className="rounded-card border border-line bg-white p-5">
            <button type="submit" disabled={saving} className="btn-primary w-full">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create product'}
            </button>
            {isEdit && (
              <Link to="/admin/products" className="btn-ghost mt-2 w-full text-muted">Cancel</Link>
            )}
          </section>
        </div>
      </form>
    </div>
  );
}
