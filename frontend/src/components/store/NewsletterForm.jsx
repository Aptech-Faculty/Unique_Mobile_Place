import { useState } from 'react';
import { Mail, Send } from 'lucide-react';
import { newsletterService } from '../../services/catalogService';
import { useToast } from '../../context/ToastContext';
import { Spinner } from '../common/Loaders';

export default function NewsletterForm({ variant = 'light' }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const submit = async (e) => {
    e.preventDefault();
    const value = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(value)) {
      toast.error('Please enter a valid email address');
      return;
    }
    setLoading(true);
    try {
      const { data } = await newsletterService.subscribe(value);
      toast.success(data.message || 'Subscribed successfully');
      setEmail('');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not subscribe right now');
    } finally {
      setLoading(false);
    }
  };

  const dark = variant === 'dark';
  return (
    <form onSubmit={submit} className="flex w-full max-w-md flex-col gap-2 sm:flex-row">
      <div className="relative flex-1">
        <Mail className={`pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 ${dark ? 'text-white/50' : 'text-muted'}`} />
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email address"
          aria-label="Email address"
          className={
            dark
              ? 'w-full rounded-full border border-white/20 bg-white/10 py-3 pl-11 pr-4 text-sm text-white placeholder:text-white/50 focus:border-primary focus:outline-none'
              : 'input rounded-full pl-11'
          }
        />
      </div>
      <button type="submit" disabled={loading} className="btn-primary shrink-0">
        {loading ? <Spinner className="h-4 w-4" /> : <Send className="h-4 w-4" />}
        Subscribe
      </button>
    </form>
  );
}
