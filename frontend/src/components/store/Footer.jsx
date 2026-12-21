import { Link } from 'react-router-dom';
import { ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import Logo from '../common/Logo';
import { useSettings } from '../../context/SettingsContext';

export default function Footer() {
  const { settings, categories } = useSettings();
  const year = new Date().getFullYear();
  const socials = [
    { key: 'facebook', label: 'Facebook' },
    { key: 'instagram', label: 'Instagram' },
    { key: 'tiktok', label: 'TikTok' },
    { key: 'youtube', label: 'YouTube' },
  ].filter((s) => settings.socialLinks?.[s.key]);

  return (
    <footer className="mt-16 border-t border-line bg-surface">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">{settings.footerText}</p>
          <div className="mt-4 space-y-2 text-sm text-muted">
            {settings.address && (
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary-dark" /> {settings.address}
                {settings.city ? `, ${settings.city}` : ''}
              </p>
            )}
            {settings.phone && (
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-primary-dark" />
                <a href={`tel:${settings.phone}`} className="hover:text-ink">{settings.phone}</a>
              </p>
            )}
            {settings.email && (
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-primary-dark" />
                <a href={`mailto:${settings.email}`} className="hover:text-ink">{settings.email}</a>
              </p>
            )}
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">Quick links</h3>
          <ul className="space-y-2.5 text-sm text-muted">
            <li><Link to="/shop" className="hover:text-ink">Shop all</Link></li>
            <li><Link to="/brands" className="hover:text-ink">Brands</Link></li>
            <li><Link to="/about" className="hover:text-ink">About us</Link></li>
            <li><Link to="/contact" className="hover:text-ink">Contact us</Link></li>
            <li><Link to="/account/orders" className="hover:text-ink">Track my order</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">Categories</h3>
          <ul className="space-y-2.5 text-sm text-muted">
            {categories.length === 0 && <li>Coming soon</li>}
            {categories.map((c) => (
              <li key={c._id}>
                <Link to={`/shop?category=${c.slug}`} className="hover:text-ink">{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">Customer support</h3>
          <ul className="space-y-2.5 text-sm text-muted">
            <li><Link to="/privacy" className="hover:text-ink">Privacy policy</Link></li>
            <li><Link to="/terms" className="hover:text-ink">Terms &amp; conditions</Link></li>
            <li><Link to="/contact" className="hover:text-ink">Help &amp; contact</Link></li>
          </ul>
          {socials.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {socials.map((s) => (
                <a
                  key={s.key}
                  href={settings.socialLinks[s.key]}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-primary hover:text-primary-dark"
                >
                  {s.label} <ExternalLink className="h-3 w-3" />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="border-t border-line py-5">
        <div className="container-page flex flex-col items-center justify-between gap-2 text-xs text-muted sm:flex-row">
          <p>© {year} {settings.storeName}. All rights reserved.</p>
          <p>Cash on Delivery available across Pakistan</p>
        </div>
      </div>
    </footer>
  );
}
