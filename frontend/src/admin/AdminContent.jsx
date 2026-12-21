import { useEffect, useState } from 'react';
import { ImagePlus, Megaphone, Pencil, Plus, Quote, Trash2 } from 'lucide-react';
import AdminPageHeader from '../components/admin/AdminPageHeader';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { SkeletonBlock } from '../components/common/Loaders';
import { useToast } from '../context/ToastContext';
import { useSettings } from '../context/SettingsContext';
import { adminService } from '../services/adminService';
import { resolveImage } from '../utils/images';
import { formatDate } from '../utils/format';

const TABS = [
  { value: 'home', label: 'Homepage' },
  { value: 'banners', label: 'Banners' },
  { value: 'testimonials', label: 'Testimonials' },
];

const EMPTY_BANNER = { title: '', subtitle: '', description: '', image: '', link: '/shop', buttonText: 'Shop Now', placement: 'promo', isActive: true, sortOrder: 0 };
const EMPTY_TESTIMONIAL = { name: '', location: '', message: '', rating: 5, isActive: true };

export default function AdminContent() {
  const toast = useToast();
  const { refresh } = useSettings();
  const [tab, setTab] = useState('home');
  const [loading, setLoading] = useState(true);
  const [savingHome, setSavingHome] = useState(false);
  const [home, setHome] = useState(null);

  const [banners, setBanners] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [bannerModal, setBannerModal] = useState(false);
  const [bannerEditing, setBannerEditing] = useState(null);
  const [bannerForm, setBannerForm] = useState(EMPTY_BANNER);
  const [testimonialModal, setTestimonialModal] = useState(false);
  const [testimonialEditing, setTestimonialEditing] = useState(null);
  const [testimonialForm, setTestimonialForm] = useState(EMPTY_TESTIMONIAL);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadAll = () => {
    setLoading(true);
    Promise.all([adminService.settings(), adminService.banners(), adminService.testimonials()])
      .then(([s, b, t]) => {
        setHome(s.data.data.settings);
        setBanners(b.data.data.banners);
        setTestimonials(t.data.data.testimonials);
      })
      .catch((err) => toast.error(err.friendlyMessage || 'Could not load content'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const upload = async (file) => {
    const { data } = await adminService.uploadImage(file);
    toast.success('Image uploaded');
    return data.data.url;
  };

  const saveHome = async (e) => {
    e.preventDefault();
    setSavingHome(true);
    try {
      const fields = ['announcementText', 'announcementEnabled', 'heroTitle', 'heroSubtitle', 'heroPrimaryText', 'heroPrimaryLink', 'heroSecondaryText', 'heroSecondaryLink', 'heroImage', 'footerText'];
      const payload = Object.fromEntries(fields.map((f) => [f, home[f]]));
      const { data } = await adminService.updateSettings(payload);
      setHome(data.data.settings);
      await refresh();
      toast.success('Homepage content saved');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not save content');
    } finally {
      setSavingHome(false);
    }
  };

  const openBanner = (banner = null) => {
    setBannerEditing(banner?._id || null);
    setBannerForm(banner ? { ...EMPTY_BANNER, ...banner } : EMPTY_BANNER);
    setBannerModal(true);
  };

  const saveBanner = async (e) => {
    e.preventDefault();
    if (!bannerForm.title.trim()) return toast.error('Banner title is required');
    setSaving(true);
    try {
      if (bannerEditing) await adminService.updateBanner(bannerEditing, bannerForm);
      else await adminService.createBanner(bannerForm);
      toast.success(bannerEditing ? 'Banner updated' : 'Banner created');
      setBannerModal(false);
      const { data } = await adminService.banners();
      setBanners(data.data.banners);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not save banner');
    } finally {
      setSaving(false);
    }
  };

  const openTestimonial = (t = null) => {
    setTestimonialEditing(t?._id || null);
    setTestimonialForm(t ? { ...EMPTY_TESTIMONIAL, ...t } : EMPTY_TESTIMONIAL);
    setTestimonialModal(true);
  };

  const saveTestimonial = async (e) => {
    e.preventDefault();
    if (!testimonialForm.name.trim() || !testimonialForm.message.trim()) return toast.error('Name and message are required');
    setSaving(true);
    try {
      if (testimonialEditing) await adminService.updateTestimonial(testimonialEditing, testimonialForm);
      else await adminService.createTestimonial(testimonialForm);
      toast.success(testimonialEditing ? 'Testimonial updated' : 'Testimonial created');
      setTestimonialModal(false);
      const { data } = await adminService.testimonials();
      setTestimonials(data.data.testimonials);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not save testimonial');
    } finally {
      setSaving(false);
    }
  };

  const removeItem = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.kind === 'banner') await adminService.deleteBanner(deleteTarget.id);
      else await adminService.deleteTestimonial(deleteTarget.id);
      toast.success('Deleted successfully');
      const [b, t] = await Promise.all([adminService.banners(), adminService.testimonials()]);
      setBanners(b.data.data.banners);
      setTestimonials(t.data.data.testimonials);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not delete');
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div>
      <AdminPageHeader title="Homepage content" description="Everything customers see on the storefront can be managed here." />

      <div className="mb-4 flex gap-1.5">
        {TABS.map((t) => (
          <button key={t.value} type="button" onClick={() => setTab(t.value)} className={`rounded-full px-3.5 py-1.5 text-xs font-medium ${tab === t.value ? 'bg-ink text-white' : 'border border-line bg-white text-ink/70 hover:border-ink'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {loading || !home ? (
        <div className="space-y-3"><SkeletonBlock className="h-40" /><SkeletonBlock className="h-40" /></div>
      ) : (
        <>
          {tab === 'home' && (
            <form onSubmit={saveHome} className="space-y-4">
              <section className="rounded-card border border-line bg-white p-5">
                <h2 className="flex items-center gap-2 text-sm font-semibold"><Megaphone className="h-4 w-4 text-primary-dark" /> Announcement bar</h2>
                <div className="mt-4">
                  <label htmlFor="announcement" className="label">Message</label>
                  <input id="announcement" value={home.announcementText || ''} onChange={(e) => setHome({ ...home, announcementText: e.target.value })} className="input" />
                  <label className="mt-3 flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={Boolean(home.announcementEnabled)} onChange={(e) => setHome({ ...home, announcementEnabled: e.target.checked })} className="h-4 w-4 accent-[#15D8B3]" /> Show the announcement bar
                  </label>
                </div>
              </section>

              <section className="rounded-card border border-line bg-white p-5">
                <h2 className="text-sm font-semibold">Hero section</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label htmlFor="hero-title" className="label">Headline</label>
                    <input id="hero-title" value={home.heroTitle || ''} onChange={(e) => setHome({ ...home, heroTitle: e.target.value })} className="input" />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="hero-subtitle" className="label">Subtitle</label>
                    <textarea id="hero-subtitle" rows={2} value={home.heroSubtitle || ''} onChange={(e) => setHome({ ...home, heroSubtitle: e.target.value })} className="input resize-none" />
                  </div>
                  <div>
                    <label htmlFor="hero-primary-text" className="label">Primary button text</label>
                    <input id="hero-primary-text" value={home.heroPrimaryText || ''} onChange={(e) => setHome({ ...home, heroPrimaryText: e.target.value })} className="input" />
                  </div>
                  <div>
                    <label htmlFor="hero-primary-link" className="label">Primary button link</label>
                    <input id="hero-primary-link" value={home.heroPrimaryLink || ''} onChange={(e) => setHome({ ...home, heroPrimaryLink: e.target.value })} className="input" />
                  </div>
                  <div>
                    <label htmlFor="hero-secondary-text" className="label">Secondary button text</label>
                    <input id="hero-secondary-text" value={home.heroSecondaryText || ''} onChange={(e) => setHome({ ...home, heroSecondaryText: e.target.value })} className="input" />
                  </div>
                  <div>
                    <label htmlFor="hero-secondary-link" className="label">Secondary button link</label>
                    <input id="hero-secondary-link" value={home.heroSecondaryLink || ''} onChange={(e) => setHome({ ...home, heroSecondaryLink: e.target.value })} className="input" />
                  </div>
                  <div className="sm:col-span-2">
                    <span className="label">Hero image</span>
                    <div className="flex items-center gap-3">
                      {home.heroImage ? (
                        <img src={resolveImage(home.heroImage)} alt="" className="h-16 w-16 rounded-xl border border-line bg-surface object-contain p-1" />
                      ) : (
                        <span className="grid h-16 w-16 place-items-center rounded-xl bg-surface text-muted"><ImagePlus className="h-6 w-6" /></span>
                      )}
                      <label className="cursor-pointer rounded-lg border border-line px-3 py-2 text-xs font-semibold hover:border-ink">
                        Upload image
                        <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                          if (!e.target.files?.[0]) return;
                          try { const url = await upload(e.target.files[0]); setHome((h) => ({ ...h, heroImage: url })); } catch (err) { toast.error(err.friendlyMessage || 'Upload failed'); }
                        }} />
                      </label>
                      {home.heroImage && <button type="button" onClick={() => setHome({ ...home, heroImage: '' })} className="text-xs font-medium text-danger hover:underline">Remove</button>}
                    </div>
                  </div>
                </div>
              </section>

              <section className="rounded-card border border-line bg-white p-5">
                <h2 className="text-sm font-semibold">Footer</h2>
                <div className="mt-4">
                  <label htmlFor="footer-text" className="label">Short brand description</label>
                  <textarea id="footer-text" rows={2} value={home.footerText || ''} onChange={(e) => setHome({ ...home, footerText: e.target.value })} className="input resize-none" />
                </div>
              </section>

              <button type="submit" disabled={savingHome} className="btn-primary">{savingHome ? 'Saving…' : 'Save homepage content'}</button>
            </form>
          )}

          {tab === 'banners' && (
            <div className="rounded-card border border-line bg-white p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-semibold">{banners.length} banner{banners.length === 1 ? '' : 's'}</p>
                <button type="button" onClick={() => openBanner()} className="btn-primary px-4 py-2 text-xs"><Plus className="h-4 w-4" /> Add banner</button>
              </div>
              {banners.length === 0 ? (
                <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-muted">No banners yet. Add a promotional banner for the homepage.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {banners.map((b) => (
                    <li key={b._id} className="flex flex-wrap items-center gap-3 py-3">
                      {b.image ? <img src={resolveImage(b.image)} alt="" className="h-12 w-16 rounded-lg border border-line bg-surface object-contain p-1" /> : <span className="grid h-12 w-16 place-items-center rounded-lg bg-surface text-muted"><ImagePlus className="h-4 w-4" /></span>}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{b.title}</p>
                        <p className="text-xs text-muted">{b.placement} · {b.link || 'no link'} · {b.isActive ? 'active' : 'hidden'}</p>
                      </div>
                      <button type="button" onClick={() => openBanner(b)} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-surface hover:text-ink" aria-label={`Edit ${b.title}`}><Pencil className="h-4 w-4" /></button>
                      <button type="button" onClick={() => setDeleteTarget({ kind: 'banner', id: b._id, name: b.title })} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-red-50 hover:text-danger" aria-label={`Delete ${b.title}`}><Trash2 className="h-4 w-4" /></button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {tab === 'testimonials' && (
            <div className="rounded-card border border-line bg-white p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-semibold">{testimonials.length} testimonial{testimonials.length === 1 ? '' : 's'}</p>
                <button type="button" onClick={() => openTestimonial()} className="btn-primary px-4 py-2 text-xs"><Plus className="h-4 w-4" /> Add testimonial</button>
              </div>
              <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                Only add real customer feedback. The testimonial section stays hidden on the homepage while this list is empty.
              </p>
              {testimonials.length === 0 ? (
                <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-muted">No testimonials yet.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {testimonials.map((t) => (
                    <li key={t._id} className="flex flex-wrap items-center gap-3 py-3">
                      <Quote className="h-4 w-4 shrink-0 text-primary-dark" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{t.name} <span className="font-normal text-muted">· {t.location}</span></p>
                        <p className="line-clamp-1 text-xs text-muted">{t.message}</p>
                        <p className="text-[11px] text-muted">{t.rating}★ · {formatDate(t.createdAt)} · {t.isActive ? 'shown' : 'hidden'}</p>
                      </div>
                      <button type="button" onClick={() => openTestimonial(t)} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-surface hover:text-ink" aria-label="Edit testimonial"><Pencil className="h-4 w-4" /></button>
                      <button type="button" onClick={() => setDeleteTarget({ kind: 'testimonial', id: t._id, name: t.name })} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-red-50 hover:text-danger" aria-label="Delete testimonial"><Trash2 className="h-4 w-4" /></button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </>
      )}

      {/* Banner modal */}
      <Modal open={bannerModal} onClose={() => setBannerModal(false)} title={bannerEditing ? 'Edit banner' : 'Add banner'} size="md">
        <form onSubmit={saveBanner} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="b-title" className="label">Title *</label>
            <input id="b-title" value={bannerForm.title} onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })} className="input" />
          </div>
          <div>
            <label htmlFor="b-subtitle" className="label">Subtitle</label>
            <input id="b-subtitle" value={bannerForm.subtitle || ''} onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })} className="input" />
          </div>
          <div>
            <label htmlFor="b-button" className="label">Button text</label>
            <input id="b-button" value={bannerForm.buttonText || ''} onChange={(e) => setBannerForm({ ...bannerForm, buttonText: e.target.value })} className="input" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="b-desc" className="label">Description</label>
            <textarea id="b-desc" rows={2} value={bannerForm.description || ''} onChange={(e) => setBannerForm({ ...bannerForm, description: e.target.value })} className="input resize-none" />
          </div>
          <div>
            <label htmlFor="b-link" className="label">Link</label>
            <input id="b-link" value={bannerForm.link || ''} onChange={(e) => setBannerForm({ ...bannerForm, link: e.target.value })} className="input" placeholder="/shop" />
          </div>
          <div>
            <label htmlFor="b-placement" className="label">Placement</label>
            <select id="b-placement" value={bannerForm.placement} onChange={(e) => setBannerForm({ ...bannerForm, placement: e.target.value })} className="input">
              <option value="promo">Promo (homepage)</option>
              <option value="hero">Hero</option>
              <option value="category">Category</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <span className="label">Image</span>
            <div className="flex items-center gap-3">
              {bannerForm.image ? <img src={resolveImage(bannerForm.image)} alt="" className="h-14 w-20 rounded-lg border border-line bg-surface object-contain p-1" /> : <span className="grid h-14 w-20 place-items-center rounded-lg bg-surface text-muted"><ImagePlus className="h-5 w-5" /></span>}
              <label className="cursor-pointer rounded-lg border border-line px-3 py-2 text-xs font-semibold hover:border-ink">
                Upload image
                <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                  if (!e.target.files?.[0]) return;
                  try { const url = await upload(e.target.files[0]); setBannerForm((f) => ({ ...f, image: url })); } catch (err) { toast.error(err.friendlyMessage || 'Upload failed'); }
                }} />
              </label>
            </div>
          </div>
          <div>
            <label htmlFor="b-sort" className="label">Sort order</label>
            <input id="b-sort" type="number" value={bannerForm.sortOrder} onChange={(e) => setBannerForm({ ...bannerForm, sortOrder: Number(e.target.value) })} className="input" />
          </div>
          <label className="flex items-center gap-2 self-end pb-3 text-sm">
            <input type="checkbox" checked={bannerForm.isActive} onChange={(e) => setBannerForm({ ...bannerForm, isActive: e.target.checked })} className="h-4 w-4 accent-[#15D8B3]" /> Active
          </label>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button type="button" className="btn-outline px-4 py-2" onClick={() => setBannerModal(false)}>Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary px-4 py-2">{saving ? 'Saving…' : 'Save banner'}</button>
          </div>
        </form>
      </Modal>

      {/* Testimonial modal */}
      <Modal open={testimonialModal} onClose={() => setTestimonialModal(false)} title={testimonialEditing ? 'Edit testimonial' : 'Add testimonial'} size="sm">
        <form onSubmit={saveTestimonial} className="space-y-4">
          <div>
            <label htmlFor="t-name" className="label">Customer name *</label>
            <input id="t-name" value={testimonialForm.name} onChange={(e) => setTestimonialForm({ ...testimonialForm, name: e.target.value })} className="input" />
          </div>
          <div>
            <label htmlFor="t-location" className="label">Location</label>
            <input id="t-location" value={testimonialForm.location || ''} onChange={(e) => setTestimonialForm({ ...testimonialForm, location: e.target.value })} className="input" placeholder="e.g. Lahore" />
          </div>
          <div>
            <label htmlFor="t-message" className="label">Message *</label>
            <textarea id="t-message" rows={3} value={testimonialForm.message} onChange={(e) => setTestimonialForm({ ...testimonialForm, message: e.target.value })} className="input resize-none" />
          </div>
          <div>
            <label htmlFor="t-rating" className="label">Rating</label>
            <select id="t-rating" value={testimonialForm.rating} onChange={(e) => setTestimonialForm({ ...testimonialForm, rating: Number(e.target.value) })} className="input">
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? 's' : ''}</option>)}
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={testimonialForm.isActive} onChange={(e) => setTestimonialForm({ ...testimonialForm, isActive: e.target.checked })} className="h-4 w-4 accent-[#15D8B3]" /> Show on homepage
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-outline px-4 py-2" onClick={() => setTestimonialModal(false)}>Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary px-4 py-2">{saving ? 'Saving…' : 'Save testimonial'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={removeItem}
        title="Delete this item?"
        message={`"${deleteTarget?.name}" will be removed from the storefront.`}
        confirmLabel="Delete"
      />
    </div>
  );
}
