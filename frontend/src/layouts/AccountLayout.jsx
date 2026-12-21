import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Heart, LayoutDashboard, LogOut, MapPin, Package, ShieldCheck, User, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useWishlist } from '../context/WishlistContext';
import { initials } from '../utils/format';

const LINKS = [
  { to: '/account', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/account/profile', label: 'My profile', icon: User },
  { to: '/account/orders', label: 'My orders', icon: Package },
  { to: '/account/wishlist', label: 'My wishlist', icon: Heart },
  { to: '/account/addresses', label: 'Saved addresses', icon: MapPin },
  { to: '/account/password', label: 'Change password', icon: KeyRound },
];

export default function AccountLayout() {
  const { user, logout } = useAuth();
  const { count } = useWishlist();
  const toast = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  return (
    <div className="container-page py-8 sm:py-12">
      <div className="mb-8 flex items-center gap-4">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-primary-light font-display text-lg font-bold text-primary-dark">
          {initials(user?.fullName)}
        </span>
        <div>
          <h1 className="font-display text-xl font-semibold sm:text-2xl">My account</h1>
          <p className="text-sm text-muted">{user?.fullName} · {user?.email}</p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
        <aside>
          <nav className="flex gap-1 overflow-x-auto rounded-card border border-line bg-white p-2 lg:flex-col lg:overflow-visible" aria-label="Account navigation">
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive ? 'bg-primary-light text-ink' : 'text-ink/70 hover:bg-surface hover:text-ink'
                  }`
                }
              >
                <link.icon className="h-4 w-4" />
                {link.label}
                {link.to === '/account/wishlist' && count > 0 && (
                  <span className="ml-auto rounded-full bg-primary px-1.5 text-[10px] font-bold text-ink">{count}</span>
                )}
              </NavLink>
            ))}
            {user?.role === 'admin' && (
              <NavLink to="/admin" className="flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-ink/70 hover:bg-surface hover:text-ink">
                <ShieldCheck className="h-4 w-4" /> Admin dashboard
              </NavLink>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-danger hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </nav>
        </aside>
        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
