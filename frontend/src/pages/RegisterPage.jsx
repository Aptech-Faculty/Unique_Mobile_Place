import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import AuthShell, { AuthFooterLink } from '../components/store/AuthShell';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Spinner } from '../components/common/Loaders';

const schema = z
  .object({
    fullName: z.string().min(2, 'Full name is required').max(80),
    email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
    phone: z.string().min(7, 'Enter a valid phone number').max(20),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async ({ confirmPassword, ...values }) => {
    try {
      await registerUser(values);
      toast.success('Account created. Welcome!');
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not create your account');
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Track orders, save your wishlist and check out faster."
      footer={<AuthFooterLink text="Already have an account?" linkText="Log in" to="/login" />}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div>
          <label htmlFor="reg-name" className="label">Full name</label>
          <input id="reg-name" className="input" autoComplete="name" placeholder="Muhammad Ali" {...register('fullName')} />
          {errors.fullName && <p className="field-error">{errors.fullName.message}</p>}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="reg-email" className="label">Email address</label>
            <input id="reg-email" type="email" className="input" autoComplete="email" placeholder="you@example.com" {...register('email')} />
            {errors.email && <p className="field-error">{errors.email.message}</p>}
          </div>
          <div>
            <label htmlFor="reg-phone" className="label">Phone number</label>
            <input id="reg-phone" className="input" autoComplete="tel" placeholder="03xx xxxxxxx" {...register('phone')} />
            {errors.phone && <p className="field-error">{errors.phone.message}</p>}
          </div>
        </div>
        <div>
          <label htmlFor="reg-password" className="label">Password</label>
          <div className="relative">
            <input id="reg-password" type={show ? 'text' : 'password'} className="input pr-11" autoComplete="new-password" placeholder="At least 8 characters" {...register('password')} />
            <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-surface" aria-label={show ? 'Hide password' : 'Show password'}>
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && <p className="field-error">{errors.password.message}</p>}
        </div>
        <div>
          <label htmlFor="reg-confirm" className="label">Confirm password</label>
          <input id="reg-confirm" type={show ? 'text' : 'password'} className="input" autoComplete="new-password" placeholder="Repeat your password" {...register('confirmPassword')} />
          {errors.confirmPassword && <p className="field-error">{errors.confirmPassword.message}</p>}
        </div>
        <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
          {isSubmitting ? <Spinner className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </button>
        <p className="text-[11px] leading-relaxed text-muted">
          By registering you agree to our terms and privacy policy. Admin accounts are created only by the store owner.
        </p>
      </form>
    </AuthShell>
  );
}
