import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MailCheck } from 'lucide-react';
import AuthShell from '../components/store/AuthShell';
import { authService } from '../services/authService';
import { useToast } from '../context/ToastContext';
import { Spinner } from '../components/common/Loaders';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [devLink, setDevLink] = useState('');
  const toast = useToast();

  const submit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      toast.error('Please enter a valid email address');
      return;
    }
    setLoading(true);
    try {
      const { data } = await authService.forgotPassword(email.trim());
      setSent(true);
      setDevLink(data.data?.resetUrl || '');
      toast.success('If that email exists, a reset link has been generated');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not process your request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Forgot your password?"
      subtitle="Enter your account email and we will generate a secure reset link."
      footer={<span>Remembered it? <Link to="/login" className="font-semibold text-ink hover:text-primary-dark">Back to login</Link></span>}
    >
      {sent ? (
        <div className="rounded-card border border-line bg-surface/60 p-6 text-sm">
          <MailCheck className="h-7 w-7 text-primary-dark" />
          <p className="mt-3 font-semibold">Check your email</p>
          <p className="mt-1 text-muted">
            If an account exists for <span className="font-medium text-ink">{email}</span>, a password reset link has been generated. The link expires in 30 minutes.
          </p>
          {devLink && (
            <div className="mt-4 rounded-lg bg-white p-3 text-xs">
              <p className="font-semibold text-amber-700">Development mode</p>
              <p className="mt-1 text-muted">Email delivery is not configured yet, so use this link directly:</p>
              <Link to={devLink.replace(/^https?:\/\/[^/]+/, '')} className="mt-1 block break-all font-medium text-primary-dark underline">
                {devLink}
              </Link>
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label htmlFor="forgot-email" className="label">Email address</label>
            <input id="forgot-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input" placeholder="you@example.com" autoComplete="email" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading && <Spinner className="h-4 w-4" />} Send reset link
          </button>
        </form>
      )}
    </AuthShell>
  );
}
