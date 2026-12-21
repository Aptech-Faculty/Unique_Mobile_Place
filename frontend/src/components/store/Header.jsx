import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown, Heart, LayoutDashboard, LogOut, Menu, Search, ShoppingBag, Smartphone, User, X,
} from 'lucide-react';
import Logo from '../common/Logo';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useSettings } from '../../context/SettingsContext';
import { useToast } from '../../context/ToastContext';
import SearchOverlay from './SearchOverlay';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/brands', label: 'Brands' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact Us' },
];

function CountBadge({ count }) {
  if (!count) return null;
  return (
    <span className="absolute -right-1.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-ink">
      {count > 99 ? '99+' : count}
    </span>
  );
}

export default function Header() {
  const { user, isAdmin, logout } = useAuth();
  const { itemCount, setIsOpen } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { categories } = useSettings();
  const toast = useToast();
  const navigate = useNavigate();

  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const accountRef = useRef(null);

  useEffect(() => {
    const onClick = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) setAccountOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleLogout = async () => {
    await logout();
    setAccountOpen(false);
    setMobileOpen(false);
    toast.success('Logged out successfully');
    navigate('/');
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="grid h-10 w-10 place-items-center rounded-full hover:bg-surface lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Logo />
          </div>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {NAV_LINKS.slice(0, 2).map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive ? 'bg-primary-light text-ink' : 'text-ink/80 hover:bg-surface hover:text-ink'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <div className="relative">
              <button
                type="button"
                onClick={() => setCategoriesOpen((v) => !v)}
                className="flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium text-ink/80 hover:bg-surface hover:text-ink"
                aria-expanded={categoriesOpen}
              >
                Categories <ChevronDown className={`h-3.5 w-3.5 transition-transform ${categoriesOpen ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence>
                {categoriesOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-0 top-full mt-2 w-56 rounded-xl border border-line bg-white p-2 shadow-lift"
                    onMouseLeave={() => setCategoriesOpen(false)}
                  >
                    {categories.length === 0 && <p className="px-3 py-2 text-sm text-muted">No categories yet</p>}
                    {categories.map((c) => (
                      <Link
                        key={c._id}
                        to={`/shop?category=${c.slug}`}
                        onClick={() => setCategoriesOpen(false)}
                        className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-ink hover:bg-surface"
                      >
                        {c.name}
                        <span className="text-xs text-muted">{c.productCount}</span>
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            {NAV_LINKS.slice(2).map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive ? 'bg-primary-light text-ink' : 'text-ink/80 hover:bg-surface hover:text-ink'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-0.5 sm:gap-1">
            <button
              type="button"
              className="grid h-10 w-10 place-items-center rounded-full hover:bg-surface"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
            >
              <Search className="h-5 w-5" />
            </button>

            <div className="relative hidden sm:block" ref={accountRef}>
              <button
                type="button"
                className="grid h-10 w-10 place-items-center rounded-full hover:bg-surface"
                onClick={() => (user ? setAccountOpen((v) => !v) : navigate('/login'))}
                aria-label="Account"
                aria-expanded={accountOpen}
              >
                <User className="h-5 w-5" />
              </button>
              <AnimatePresence>
                {accountOpen && user && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-line bg-white p-2 shadow-lift"
                  >
                    <div className="border-b border-line px-3 pb-2.5 pt-1">
                      <p className="truncate text-sm font-semibold">{user.fullName}</p>
                      <p className="truncate text-xs text-muted">{user.email}</p>
                    </div>
                    <Link to="/account" onClick={() => setAccountOpen(false)} className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-surface">
                      <User className="h-4 w-4" /> My account
                    </Link>
                    {isAdmin && (
                      <Link to="/admin" onClick={() => setAccountOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-surface">
                        <LayoutDashboard className="h-4 w-4" /> Admin dashboard
                      </Link>
                    )}
                    <button type="button" onClick={handleLogout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-danger hover:bg-red-50">
                      <LogOut className="h-4 w-4" /> Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link to="/wishlist" className="relative hidden h-10 w-10 place-items-center rounded-full hover:bg-surface sm:grid" aria-label="Wishlist">
              <Heart className="h-5 w-5" />
              <CountBadge count={wishlistCount} />
            </Link>

            <button
              type="button"
              className="relative grid h-10 w-10 place-items-center rounded-full hover:bg-surface"
              onClick={() => setIsOpen(true)}
              aria-label="Open cart"
            >
              <ShoppingBag className="h-5 w-5" />
              <CountBadge count={itemCount} />
            </button>
          </div>
        </div>
      </header>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-[70] lg:hidden">
            <motion.button
              type="button"
              aria-label="Close menu"
              className="absolute inset-0 bg-ink/40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="relative flex h-full w-[84%] max-w-xs flex-col overflow-y-auto bg-white"
            >
              <div className="flex items-center justify-between border-b border-line px-4 py-4">
                <Logo />
                <button type="button" onClick={() => setMobileOpen(false)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-surface" aria-label="Close menu">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex flex-col p-3" aria-label="Mobile navigation">
                {NAV_LINKS.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === '/'}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `rounded-lg px-3 py-2.5 text-sm font-medium ${isActive ? 'bg-primary-light' : 'hover:bg-surface'}`
                    }
                  >
                    {link.label}
                  </NavLink>
                ))}
                <p className="mb-1 mt-4 flex items-center gap-2 px-3 text-xs font-semibold uppercase tracking-wider text-muted">
                  <Smartphone className="h-3.5 w-3.5" /> Categories
                </p>
                {categories.map((c) => (
                  <Link
                    key={c._id}
                    to={`/shop?category=${c.slug}`}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-ink/80 hover:bg-surface"
                  >
                    {c.name}
                    <span className="text-xs text-muted">{c.productCount}</span>
                  </Link>
                ))}
              </nav>
              <div className="mt-auto border-t border-line p-4">
                {user ? (
                  <div className="space-y-2">
                    <p className="text-sm font-semibold">{user.fullName}</p>
                    <Link to="/account" onClick={() => setMobileOpen(false)} className="btn-outline w-full py-2.5">
                      My account
                    </Link>
                    {isAdmin && (
                      <Link to="/admin" onClick={() => setMobileOpen(false)} className="btn-dark w-full py-2.5">
                        Admin dashboard
                      </Link>
                    )}
                    <button type="button" onClick={handleLogout} className="btn-ghost w-full text-danger">
                      Logout
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-outline py-2.5">
                      Login
                    </Link>
                    <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary py-2.5">
                      Register
                    </Link>
                  </div>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
