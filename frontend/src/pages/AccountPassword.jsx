import { useState } from 'react';
import { KeyRound } from 'lucide-react';
import { authService } from '../services/authService';
import { useToast } from '../context/ToastContext';

export default function AccountPassword() {
  const toast = useToast();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (form.newPassword.length < 8) return toast.error('New password must be at least 8 characters');
    if (form.newPassword !== form.confirm) return toast.error('New passwords do not match');
    setSaving(true);
    try {
      await authService.changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      toast.success('Password changed successfully');
      setForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not change password');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-xl font-semibold">Change password</h2>
        <p className="mt-1 text-sm text-muted">Use a strong password you don't reuse elsewhere.</p>
      </div>
      <form onSubmit={submit} className="max-w-lg rounded-card border border-line bg-white p-5 sm:p-6">
        <div className="space-y-4">
          <div>
            <label htmlFor="current-pass" className="label">Current password</label>
            <input id="current-pass" type="password" autoComplete="current-password" value={form.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} className="input" required />
          </div>
          <div>
            <label htmlFor="new-pass" className="label">New password</label>
            <input id="new-pass" type="password" autoComplete="new-password" value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} className="input" placeholder="At least 8 characters" required />
          </div>
          <div>
            <label htmlFor="confirm-pass" className="label">Confirm new password</label>
            <input id="confirm-pass" type="password" autoComplete="new-password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} className="input" required />
          </div>
        </div>
        <button type="submit" disabled={saving} className="btn-primary mt-5">
          <KeyRound className="h-4 w-4" /> {saving ? 'Saving…' : 'Update password'}
        </button>
      </form>
    </div>
  );
}
