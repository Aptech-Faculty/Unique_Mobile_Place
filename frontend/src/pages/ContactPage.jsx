import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import Breadcrumbs from '../components/common/Breadcrumbs';
import NewsletterForm from '../components/store/NewsletterForm';
import { useSettings } from '../context/SettingsContext';

export default function ContactPage() {
  const { settings } = useSettings();

  const items = [
    settings.phone && {
      icon: Phone,
      title: 'Call us',
      value: settings.phone,
      href: `tel:${settings.phone.replace(/\s+/g, '')}`,
    },
    settings.whatsapp && {
      icon: MessageCircle,
      title: 'WhatsApp',
      value: settings.whatsapp,
      href: `https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}`,
    },
    settings.email && {
      icon: Mail,
      title: 'Email',
      value: settings.email,
      href: `mailto:${settings.email}`,
    },
    settings.address && {
      icon: MapPin,
      title: 'Visit the store',
      value: `${settings.address}${settings.city ? `, ${settings.city}` : ''}`,
      href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${settings.address} ${settings.city}`)}`,
    },
  ].filter(Boolean);

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: 'Contact us' }]} />
      <div className="mt-4 max-w-2xl">
        <h1 className="font-display text-2xl font-semibold sm:text-3xl">Contact us</h1>
        <p className="mt-2 text-sm text-muted">
          Questions about a product, an order or availability? Reach out and the store team will help you out.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="mt-8 rounded-card border border-dashed border-line bg-surface/60 p-8 text-sm text-muted">
          Contact details have not been added yet. The store administrator can add a phone number, WhatsApp, email and
          address from the admin dashboard (Settings).
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <a
              key={item.title}
              href={item.href}
              target={item.href.startsWith('http') ? '_blank' : undefined}
              rel={item.href.startsWith('http') ? 'noreferrer' : undefined}
              className="group rounded-card border border-line bg-white p-5 transition-all hover:-translate-y-0.5 hover:shadow-lift"
            >
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-light text-primary-dark"><item.icon className="h-5 w-5" /></span>
              <p className="mt-4 text-sm font-semibold">{item.title}</p>
              <p className="mt-1 break-words text-sm text-muted group-hover:text-ink">{item.value}</p>
            </a>
          ))}
        </div>
      )}

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <div className="rounded-card border border-line bg-white p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold"><Clock className="h-5 w-5 text-primary-dark" /> Store hours</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Store timings are not published online yet. Call ahead before visiting and the team will confirm
            availability of the product you want.
          </p>
          <p className="mt-3 text-sm text-muted">Cash on Delivery orders are accepted through the website at any time.</p>
        </div>
        <div className="rounded-card border border-primary/30 bg-primary-light/50 p-6">
          <h2 className="font-display text-lg font-semibold">Get product updates</h2>
          <p className="mt-2 text-sm text-muted">Subscribe to hear about new arrivals and offers from {settings.storeName}.</p>
          <div className="mt-4"><NewsletterForm /></div>
        </div>
      </div>
    </div>
  );
}
