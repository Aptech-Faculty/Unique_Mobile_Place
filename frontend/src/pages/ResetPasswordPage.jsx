import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AuthShell from '../components/store/AuthShell';
import { authService } from '../services/authService';
import { useToast } from '../context/ToastContext';
import { Spinner } from '../components/common/Loaders';

export default function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (password.length < 8) return toast.error('Password must be at least 8 characters');
    if (password !== confirm) return toast.error('Passwords do not match');
    setLoading(true);
    try {
      await authService.resetPassword(token, password);
      toast.success('Password reset successfully. Please log in.');
      navigate('/login', { replace: true });
    } catch (err) {
      toast.error(err.friendlyMessage || 'This reset link is invalid or expired');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Choose a new password"
      subtitle="Make it something strong that you haven't used before."
      footer={<span><Link to="/login" className="font-semibold text-ink hover:text-primary-dark">Back to login</Link></span>}
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="reset-password" className="label">New password</label>
          <input id="reset-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input" autoComplete="new-password" placeholder="At least 8 characters" />
        </div>
        <div>
          <label htmlFor="reset-confirm" className="label">Confirm new password</label>
          <input id="reset-confirm" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="input" autoComplete="new-password" placeholder="Repeat the password" />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading && <Spinner className="h-4 w-4" />} Reset password
        </button>
      </form>
    </AuthShell>
  );
}
