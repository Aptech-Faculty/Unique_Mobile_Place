import { useEffect, useState } from 'react';
import { ImagePlus, Save } from 'lucide-react';
import AdminPageHeader from '../components/admin/AdminPageHeader';
import { SkeletonBlock } from '../components/common/Loaders';
import { useToast } from '../context/ToastContext';
import { useSettings } from '../context/SettingsContext';
import { adminService } from '../services/adminService';
import { resolveImage } from '../utils/images';

const FIELDS = [
  { key: 'storeName', label: 'Store name' },
  { key: 'tagline', label: 'Tagline' },
  { key: 'phone', label: 'Phone number' },
  { key: 'whatsapp', label: 'WhatsApp number' },
  { key: 'email', label: 'Email address' },
  { key: 'city', label: 'City' },
];

export default function AdminSettings() {
  const toast = useToast();
  const { refresh } = useSettings();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminService
      .settings()
      .then(({ data }) => setForm(data.data.settings))
      .catch((err) => toast.error(err.friendlyMessage || 'Could not load settings'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => (key.includes('.') ? { ...f, socialLinks: { ...f.socialLinks, [key.split('.')[1]]: value } } : { ...f, [key]: value }));
  };

  const uploadLogo = async (file) => {
    if (!file) return;
    try {
      const { data } = await adminService.uploadImage(file);
      setForm((f) => ({ ...f, storeLogo: data.data.url }));
      toast.success('Logo uploaded');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Upload failed');
    }
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fields = [
        'storeName', 'storeLogo', 'tagline', 'phone', 'whatsapp', 'email', 'address', 'city', 'currency',
        'shippingFee', 'freeShippingThreshold', 'taxRate', 'codEnabled', 'onlinePaymentEnabled', 'socialLinks',
      ];
      const payload = Object.fromEntries(fields.map((f) => [f, form[f]]));
      payload.shippingFee = Number(payload.shippingFee) || 0;
      payload.freeShippingThreshold = Number(payload.freeShippingThreshold) || 0;
      payload.taxRate = Number(payload.taxRate) || 0;
      await adminService.updateSettings(payload);
      await refresh();
      toast.success('Settings saved');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not save settings');
    } finally {
      setSaving(false);
    }
  };

  if (!form) return <div className="space-y-3"><SkeletonBlock className="h-40" /><SkeletonBlock className="h-64" /></div>;

  return (
    <div>
      <AdminPageHeader title="Store settings" description="Contact details, shipping, tax and payment configuration." />
      <form onSubmit={save} className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <section className="rounded-card border border-line bg-white p-5">
            <h2 className="text-sm font-semibold">Store information</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {FIELDS.map((field) => (
                <div key={field.key} className={field.key === 'storeName' || field.key === 'tagline' ? 'sm:col-span-2' : ''}>
                  <label htmlFor={`s-${field.key}`} className="label">{field.label}</label>
                  <input id={`s-${field.key}`} value={form[field.key] || ''} onChange={set(field.key)} className="input" />
                </div>
              ))}
              <div className="sm:col-span-2">
                <label htmlFor="s-address" className="label">Street address</label>
                <input id="s-address" value={form.address || ''} onChange={set('address')} className="input" />
              </div>
              <div className="sm:col-span-2">
                <span className="label">Store logo</span>
                <div className="flex items-center gap-3">
                  {form.storeLogo ? <img src={resolveImage(form.storeLogo)} alt="" className="h-12 w-12 rounded-lg border border-line object-contain" /> : <span className="grid h-12 w-12 place-items-center rounded-lg bg-surface text-muted"><ImagePlus className="h-5 w-5" /></span>}
                  <label className="cursor-pointer rounded-lg border border-line px-3 py-2 text-xs font-semibold hover:border-ink">
                    Upload logo
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => uploadLogo(e.target.files?.[0])} />
                  </label>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-card border border-line bg-white p-5">
            <h2 className="text-sm font-semibold">Shipping &amp; tax</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="s-shipping" className="label">Delivery fee</label>
                <input id="s-shipping" type="number" min="0" value={form.shippingFee} onChange={set('shippingFee')} className="input" />
              </div>
              <div>
                <label htmlFor="s-free" className="label">Free delivery over</label>
                <input id="s-free" type="number" min="0" value={form.freeShippingThreshold} onChange={set('freeShippingThreshold')} className="input" />
              </div>
              <div>
                <label htmlFor="s-tax" className="label">Tax rate (%)</label>
                <input id="s-tax" type="number" min="0" max="100" step="0.1" value={form.taxRate} onChange={set('taxRate')} className="input" />
              </div>
            </div>
          </section>

          <section className="rounded-card border border-line bg-white p-5">
            <h2 className="text-sm font-semibold">Social links</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {['facebook', 'instagram', 'tiktok', 'youtube'].map((network) => (
                <div key={network}>
                  <label htmlFor={`s-${network}`} className="label capitalize">{network}</label>
                  <input id={`s-${network}`} value={form.socialLinks?.[network] || ''} onChange={set(`socialLinks.${network}`)} className="input" placeholder={`https://${network}.com/...`} />
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="rounded-card border border-line bg-white p-5">
            <h2 className="text-sm font-semibold">Checkout</h2>
            <div className="mt-4 space-y-3 text-sm">
              <label className="flex items-center gap-2.5">
                <input type="checkbox" checked={Boolean(form.codEnabled)} onChange={set('codEnabled')} className="h-4 w-4 accent-[#15D8B3]" />
                Cash on Delivery
              </label>
              <label className="flex items-center gap-2.5">
                <input type="checkbox" checked={Boolean(form.onlinePaymentEnabled)} onChange={set('onlinePaymentEnabled')} className="h-4 w-4 accent-[#15D8B3]" />
                Online payments enabled
              </label>
              <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-800">
                Only enable online payments after integrating a real payment provider (JazzCash, EasyPaisa, bank or card). Without credentials, orders using them are rejected by the server.
              </p>
            </div>
          </section>

          <section className="rounded-card border border-line bg-white p-5">
            <div>
              <label htmlFor="s-currency" className="label">Currency</label>
              <input id="s-currency" value={form.currency || 'PKR'} onChange={set('currency')} className="input" />
              <p className="mt-1 text-[11px] text-muted">Default currency is PKR. Keep it consistent with your payment methods.</p>
            </div>
            <button type="submit" disabled={saving} className="btn-primary mt-4 w-full">
              <Save className="h-4 w-4" /> {saving ? 'Saving…' : 'Save settings'}
            </button>
          </section>
        </aside>
      </form>
    </div>
  );
}
