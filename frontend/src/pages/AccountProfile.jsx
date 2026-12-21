import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authService } from '../services/authService';
import { formatDate } from '../utils/format';
import { Spinner } from '../components/common/Loaders';

export default function AccountProfile() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ fullName: user?.fullName || '', email: user?.email || '', phone: user?.phone || '' });
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.fullName.trim()) return toast.error('Full name is required');
    setSaving(true);
    try {
      const { data } = await authService.updateProfile(form);
      updateUser(data.data.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-semibold">My profile</h2>
        <p className="mt-1 text-sm text-muted">This information is used to prefill your checkout details.</p>
      </div>

      <form onSubmit={submit} className="rounded-card border border-line bg-white p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="profile-name" className="label">Full name</label>
            <input id="profile-name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="input" />
          </div>
          <div>
            <label htmlFor="profile-phone" className="label">Phone number</label>
            <input id="profile-phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="profile-email" className="label">Email address</label>
            <input id="profile-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input" />
          </div>
        </div>
        <div className="mt-5 flex items-center justify-between gap-3">
          <p className="text-xs text-muted">Account type: <span className="font-medium capitalize text-ink">{user?.role}</span> · Joined {formatDate(user?.createdAt)}</p>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving && <Spinner className="h-4 w-4" />} Save changes
          </button>
        </div>
      </form>
    </div>
  );
}
